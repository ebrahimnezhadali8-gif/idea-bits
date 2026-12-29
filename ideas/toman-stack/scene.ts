import * as THREE from 'three'
import { createScatter } from './scatter'
import { notes, pilesFor, type Pile } from './money'

const width = 4.2
const height = 1.94

function paperTexture(kind: 'edges' | 'shadow' | 'strap') {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')!
  if (kind === 'shadow') {
    ctx.filter = 'blur(24px)'
    ctx.fillStyle = '#151c30'
    ctx.fillRect(63, 71, 386, 370)
  } else if (kind === 'strap') {
    ctx.fillStyle = '#fff9de'
    ctx.fillRect(0, 0, 512, 512)
    ctx.fillStyle = '#f4ae31'
    for (const x of [19, 45, 460, 486]) ctx.fillRect(x, 0, 9, 512)
    ctx.fillStyle = '#d49730'
    ctx.textAlign = 'center'
    ctx.font = 'bold 34px sans-serif'
    for (let y = 36; y < 540; y += 64) ctx.fillText('◆   ◆   ◆', 256, y)
  } else {
    ctx.fillStyle = '#f9f8e9'
    ctx.fillRect(0, 0, 512, 512)
    for (let y = 0; y < 512; y += 32) {
      ctx.fillStyle = 'rgba(23, 38, 43,' + (0.32 + Math.random() * 0.42) + ')'
      ctx.fillRect(0, y, 512, 8 + Math.random() * 5)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, y + 14, 512, 9)
    }
    const tint = ctx.createLinearGradient(0, 0, 512, 0)
    tint.addColorStop(0, '#13487e22')
    tint.addColorStop(0.18, '#72999455')
    tint.addColorStop(0.6, '#c2d19915')
    tint.addColorStop(0.94, '#2d59934d')
    tint.addColorStop(1, '#ffffff33')
    ctx.fillStyle = tint
    ctx.fillRect(0, 0, 512, 512)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function faceGeometry(corners: number[] | undefined, w: number, h: number) {
  const geometry = new THREE.PlaneGeometry(width, height, 28, 8)
  const { position, uv } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i), v = uv.getY(i)
    // Slightly curled short edges, flattened under the strap.
    position.setZ(i, Math.pow(2 * u - 1, 4) * (0.04 + 0.045 * v))
    if (corners) {
      const sample = (axis: number) =>
        v * ((1-u) * corners[axis] + u * corners[axis+2]) +
        (1-v) * ((1-u) * corners[axis+6] + u * corners[axis+4])
      uv.setXY(i, sample(0) / w, 1 - sample(1) / h)
    }
  }
  geometry.computeVertexNormals()
  return geometry
}

export function createScene(host: HTMLElement, fail: () => void) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio, 1.5), 2))
  const canvas = renderer.domElement
  host.appendChild(canvas)
  canvas.addEventListener('webglcontextlost', fail)
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-4, 4, 2.5, -2.5, 0.1, 60)
  camera.position.z = 25
  const table = new THREE.Group()
  table.rotation.x = -0.81
  scene.add(table)
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe5edff, 2.18))
  const key = new THREE.DirectionalLight(0xfffbf3, 1.03)
  key.position.set(-4, 7, 6)
  scene.add(key)

  const textures: THREE.Texture[] = [paperTexture('edges'), paperTexture('shadow'), paperTexture('strap')]
  const [edges, shadow, strap] = textures
  edges.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  const plane = new THREE.PlaneGeometry()
  const block = new THREE.BoxGeometry()
  const side = new THREE.MeshStandardMaterial({ map: edges })
  const paper = new THREE.MeshStandardMaterial({ color: 0xeeeade })
  const belt = new THREE.MeshStandardMaterial({ map: strap })
  const shade = new THREE.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false, opacity: 0.23 })
  const materials: THREE.Material[] = [side, paper, belt, shade]
  const geometries: THREE.BufferGeometry[] = [plane, block]
  const faces = new Map<number, THREE.Mesh>()
  const loader = new THREE.TextureLoader()
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  let disposed = false
  let frame = 0
  let amount = 0
  let sending = false
  let ready = false

  function draw() {
    if (!disposed && ready) renderer.render(scene, camera)
  }

  function getFace(value: number) {
    const cached = faces.get(value)
    if (cached) return cached.clone()
    const note = notes.find(n => n.value === value)!
    const texture = loader.load(note.url, loaded => {
      if (disposed) return
      const { width, height } = loaded.image
      const corrected = faceGeometry(note.corners, width, height)
      geometry.copy(corrected)
      corrected.dispose()
      draw()
    }, undefined, () => { if (!disposed) fail() })
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
    textures.push(texture)
    const geometry = faceGeometry(undefined, 1, 1)
    geometries.push(geometry)
    const material = new THREE.MeshStandardMaterial({ map: texture, side: THREE.DoubleSide, color: 0xf6f7fb })
    materials.push(material)
    const face = new THREE.Mesh(geometry, material)
    faces.set(value, face)
    return face.clone()
  }

  function makePile({ value, count }: Pile, depth: number) {
    const group = new THREE.Group()
    const floor = new THREE.Mesh(plane, shade)
    floor.scale.set(width * 1.35, height * 1.55, 1)
    floor.position.set(0.06, -0.13, -0.012)
    group.add(floor)
    const wrapped = count >= 10
    if (wrapped) {
      const body = new THREE.Mesh(block, [side, side, paper, paper, side, side])
      body.rotation.x = Math.PI / 2
      body.scale.set(width, depth, height)
      body.position.z = depth / 2
      group.add(body)
      const band = new THREE.Mesh(block, belt)
      band.scale.set(0.62, height + 0.034, depth + 0.098)
      band.position.set(-0.32, 0, depth / 2 + 0.033)
      group.add(band)
    }
    const layers = wrapped ? 4 : count
    for (let j = 0; j < layers; j++) {
      const sheet = getFace(value)
      const tilt = Math.sin(j * 17)
      sheet.position.z = wrapped ? depth + 0.007 + j * 0.017 : j * 0.043
      sheet.rotation.z = wrapped ? tilt * 0.009 : tilt * 0.115
      sheet.position.x = wrapped ? tilt * 0.012 : j * 0.033
      group.add(sheet)
    }
    return group
  }

  const scatter = createScatter(scene, camera, getFace)
  const departures: {
    group: THREE.Group
    start: number
    origin: THREE.Vector3
    angle: number
    size: number
  }[] = []

  type Landing = { sheet: THREE.Object3D; start: number; z: number; angle: number }
  type Placement = {
    group: THREE.Group
    born: number
    z: number
    angle: number
    x: number
    pile: Pile
    landings: Landing[]
  }
  let items: Placement[] = []
  function animate(time: number) {
    frame = 0
    let moving = false
    for (const { group, start, origin, angle, size } of departures) {
      const p = reduce.matches ? 1 : THREE.MathUtils.clamp((time - start) / 850, 0, 1)
      moving ||= p < 1
      group.visible = p < 1
      group.position.x = origin.x + (camera.right + 4 - origin.x) * p ** 2
      group.position.y = origin.y + (camera.top - origin.y) * p + Math.sin(Math.PI * p) * 0.8
      group.rotation.z = angle + 0.55 * p
      group.rotation.y = Math.sin(Math.PI * p) * 0.45
      group.scale.setScalar(size * (1 - p * 0.75))
    }
    for (const {group, born, z, angle, x, landings} of items) {
      const p = reduce.matches ? 1 : THREE.MathUtils.clamp((time - born) / 475, 0, 1)
      moving ||= p < 1
      const t = (1 - p) ** 3
      group.visible = time >= born || reduce.matches
      group.position.z = z + t * 3.1
      group.position.x = x + t * 0.95
      group.rotation.x = t * 0.55
      group.rotation.z = angle + t * 0.5
      for (const landing of landings) {
        const elapsed = time - landing.start
        const lift = reduce.matches ? 0 : Math.max(0, 1 - elapsed / 380) ** 2
        moving ||= lift > 0
        landing.sheet.visible = elapsed >= 0 || reduce.matches
        landing.sheet.position.z = landing.z + lift * 3.2
        landing.sheet.rotation.z = landing.angle - lift * 0.55
        landing.sheet.rotation.y = lift * 0.48
      }
    }
    const flying = scatter.animate(time, reduce.matches)
    draw()
    if (moving || flying) frame = requestAnimationFrame(animate)
  }

  function update(next: number, send: boolean) {
    const time = performance.now()
    if (send) {
      if (sending) return
      scatter.send(time)
      items.forEach(({group}, i) => {
        if (!group.visible) return
        scene.attach(group)
        departures.push({
          group, origin: group.position.clone(), angle: group.rotation.z,
          size: group.scale.x, start: time + 320 + (items.length - 1 - i) * 22,
        })
      })
      items = []
      table.clear()
    } else {
      const piles = pilesFor(next)
      for (const { group } of departures) scene.remove(group)
      departures.length = 0
      scatter.update(next, time, next > amount)
      const previous = items
      table.clear()
      let z = 0
      items = piles.map((pile, i) => {
        const depth = pile.count >= 10 ? 0.33 + pile.count * 0.004 : (pile.count - 1) * 0.043
        const prior = previous[i]
        const sameNote = prior?.pile.value === pile.value
        const keep = sameNote && prior.pile.count === pile.count
        const group = keep ? prior.group : makePile(pile, depth)
        const x = piles.length === 1 ? 0 : (i % 2 ? 1 : -1) * (i < 2 ? 0.58 : 0.28)
        const angle = piles.length === 1 ? -0.22 : (i % 2 ? -0.27 : 0.22) + Math.sin(i * 7) * 0.04
        group.position.y = i % 2 ? -0.1 : 0.1
        table.add(group)
        const loose = pile.count < 10
        const previousCount = sameNote && prior.pile.count < 10 ? prior.pile.count : 0
        const delay = Math.min(i * 60, 300)
        // Loose piles contain a contact shadow followed by the individual sheets.
        const landings = keep ? prior.landings : loose
          ? group.children.slice(1 + previousCount).map((sheet, j) => ({
              sheet, z: sheet.position.z, angle: sheet.rotation.z, start: time + delay + j * 48,
            }))
          : []
        const born = keep ? prior.born : loose ? time - 500 : time + delay
        const item = { group, z, x, angle, born, pile, landings }
        z += depth + (pile.count >= 10 ? 0.095 : 0.065)
        return item
      })
      table.position.y = -z * 0.35 - 0.04
      table.scale.setScalar(Math.min(1.11, 4.6 / (2.55 + z * 0.75)))
      table.position.y *= table.scale.y
    }
    amount = next
    sending = send
    cancelAnimationFrame(frame)
    animate(time)
  }

  // Keep the pile centred on its original slot while rendering to the entire card.
  const card = host.parentElement!
  function resize() {
    const w = card.clientWidth, h = card.clientHeight
    if (!w || !h || !host.clientHeight || !host.clientWidth) return
    const units = Math.max(4.84 / host.clientHeight, 6.96 / host.clientWidth)
    camera.top = (host.offsetTop + host.clientHeight / 2) * units
    camera.bottom = camera.top - h * units
    camera.left = -(host.offsetLeft + host.clientWidth / 2) * units
    camera.right = camera.left + w * units
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    ready = true
    cancelAnimationFrame(frame)
    animate(performance.now())
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  observer.observe(card)
  resize()
  return {
    update,
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', fail)
      canvas.remove()
      geometries.forEach(g => g.dispose())
      materials.forEach(m => m.dispose())
      textures.forEach(t => t.dispose())
      scatter.dispose()
      renderer.dispose()
    },
  }
}
