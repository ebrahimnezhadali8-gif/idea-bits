import * as THREE from 'three'
import { maxAmount } from './money'

const limit = 120
const fadeSteps = 12
function density(amount: number) {
  const levels = Math.max(0, Math.log10(amount / 10_000))
  return Math.round(limit * (levels / Math.log10(maxAmount / 10_000)) ** 1.45)
}

type Bill = {
  value: number
  birth: number
  duration: number
  x: number
  size: number
  tilt: number
  phase: number
  spin: number
  arc: number
  opacity: number
  position: THREE.Vector3
  rotation: THREE.Euler
}

export function createScatter(
  scene: THREE.Scene,
  camera: THREE.OrthographicCamera,
  getFace: (value: number) => THREE.Mesh,
) {
  const batches = new Map<number, THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material>>()
  const bills: Bill[] = []
  const transform = new THREE.Object3D()
  let exitTime: number | null = null

  // Instances sharing a texture and opacity can be drawn in one call.
  function batchFor(value: number, opacity: number) {
    const step = Math.ceil(opacity * fadeSteps)
    const key = value * (fadeSteps + 1) + step
    let batch = batches.get(key)
    if (!batch) {
      const face = getFace(value)
      const material = (face.material as THREE.MeshBasicMaterial).clone()
      material.transparent = true
      material.depthWrite = false
      material.opacity = step / fadeSteps
      material.forceSinglePass = true
      batch = new THREE.InstancedMesh(face.geometry, material, limit)
      batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      batch.frustumCulled = false
      batch.count = 0
      scene.add(batch)
      batches.set(key, batch)
    }
    return batch
  }

  function update(amount: number, time: number, growing: boolean) {
    if (!growing || exitTime !== null) bills.length = 0
    exitTime = null
    const target = density(amount)
    if (!target || !growing) return
    const values = [100_000, 200_000, 50_000, 100_000, 500_000, 1_000_000, 10_000]
      .filter(value => value <= amount)
    // Keep airborne sheets on rapid keystrokes and replace queued ones.
    for (let i = bills.length - 1; i >= 0; i--) {
      if (bills[i].birth > time) bills.splice(i, 1)
    }
    const count = Math.min(limit - bills.length, Math.max(6, target - bills.length))
    for (let i = 0; i < count; i++) {
      bills.push({
        value: values[i % values.length],
        birth: time + i * Math.min(34, 560 / count),
        duration: 980 + Math.random() * 850,
        x: Math.random() * 1.13 - 0.065,
        size: 0.075 + Math.random() * 0.055,
        tilt: (Math.random() - 0.5) * 1.65,
        phase: Math.random() * Math.PI * 2,
        spin: (i % 2 ? -1 : 1) * (1 + Math.random()) * Math.PI * 2,
        arc: 0.18 + Math.random() * 0.49,
        opacity: 0,
        position: new THREE.Vector3(),
        rotation: new THREE.Euler(),
      })
    }
  }

  function animate(time: number, reduced: boolean) {
    for (const batch of batches.values()) batch.count = 0
    const w = camera.right - camera.left
    const h = camera.top - camera.bottom
    if (reduced) bills.length = 0
    for (let i = bills.length - 1; i >= 0; i--) {
      const bill = bills[i]
      const { x, phase, spin, tilt, position, rotation } = bill
      const p = exitTime !== null
        ? Math.max(0, (time - exitTime - 120 * (1 + Math.sin(phase))) / 880)
        : (time - bill.birth) / bill.duration
      if (p >= 1) {
        bills.splice(i, 1)
        continue
      }
      if (p < 0) continue
      const flight = Math.sin(Math.PI * p)
      let scale = bill.size * w / 4.2
      let opacity = bill.opacity
      if (exitTime === null) {
        // Start at the pile. Gravity carries every note past the bottom edge.
        const drift = Math.sin(phase + p * 8) * flight
        position.set(
          (camera.left + x * w) * (1 - (1 - p) ** 2) + drift * w * 0.07,
          (camera.bottom - 0.16 * h) * p ** 2 + h * (3 * bill.arc * p * (1 - p) + 0.06 * drift),
          -4 + 2 * i / limit + 6 * flight,
        )
        rotation.set(tilt * 0.75 + spin * (1 - p), drift, tilt + spin * 0.5 * (1 - p))
        transform.position.copy(position)
        transform.rotation.copy(rotation)
        opacity = bill.opacity = Math.min(1, p * 8) * (1 - THREE.MathUtils.smoothstep(p, 0.64, 1))
      } else {
        transform.position.set(
          position.x + (camera.right + w * 0.16 - position.x) * p ** 2,
          position.y + (camera.top - position.y) * p + flight * h * (0.12 + 0.11 * Math.cos(phase)),
          position.z + 6 * flight,
        )
        transform.rotation.set(rotation.x + spin * p, rotation.y + flight, rotation.z + tilt * p)
        opacity *= 1 - THREE.MathUtils.smoothstep(p, 0.7, 1)
        scale *= 1 - p * 0.38
      }
      if (!opacity) continue
      transform.scale.setScalar(scale)
      transform.updateMatrix()
      const batch = batchFor(bill.value, opacity)
      batch.setMatrixAt(batch.count++, transform.matrix)
    }
    for (const batch of batches.values()) {
      batch.visible = batch.count > 0
      if (batch.visible) batch.instanceMatrix.needsUpdate = true
    }
    return bills.length > 0
  }

  return {
    update,
    animate,
    send(time: number) {
      exitTime = time
      for (let i = bills.length - 1; i >= 0; i--) {
        if (!bills[i].opacity) bills.splice(i, 1)
      }
    },
    dispose() {
      for (const batch of batches.values()) {
        batch.material.dispose()
        batch.dispose()
      }
    },
  }
}
