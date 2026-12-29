import { strToU8, zipSync } from 'fflate'

const sources = import.meta.glob<string>('../ideas/**/*.{ts,tsx,css,md}', { query: '?raw', import: 'default' })
const images = import.meta.glob<string>('../ideas/**/*.{jpg,png,webp,svg}', { query: '?url', import: 'default' })

export async function download(slug: string) {
  const files: Record<string, Uint8Array> = {}
  const folder = '../ideas/' + slug + '/'
  for (const [name, read] of Object.entries(sources)) {
    if (!name.startsWith(folder)) continue
    files[name.replace('../ideas/', '')] = strToU8(await read())
  }
  await Promise.all(Object.entries(images).map(async ([name, url]) => {
    if (!name.startsWith(folder)) return
    const response = await fetch(await url())
    if (!response.ok) throw new Error(name)
    files[name.replace('../ideas/', '')] = new Uint8Array(await response.arrayBuffer())
  }))
  const anchor = document.createElement('a')
  anchor.href = URL.createObjectURL(new Blob([new Uint8Array(zipSync(files))], { type: 'application/zip' }))
  anchor.download = slug + '.zip'
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(anchor.href), 30000)
}
