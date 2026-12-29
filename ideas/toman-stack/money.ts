export const maxAmount = 999_999_999_999
export const format = new Intl.NumberFormat('fa-IR').format

export function digits(input: string) {
  return input.replace(/[۰-۹٠-٩]/g, d => String(d.charCodeAt(0) & 15)).replace(/\D/g, '')
}

export function normalize(value: number) {
  return Number.isFinite(value) ? Math.min(maxAmount, Math.max(0, Math.trunc(value))) : 0
}

// Corners in source pixels, clockwise from top left. Some photos contain two notes.
export const notes = [
  { value: 1_000_000, url: new URL('./notes/1000000.jpg', import.meta.url).href, corners: [30,140,415,134,430,299,18,306] },
  { value: 500_000, url: new URL('./notes/500000.jpg', import.meta.url).href, corners: [1,22,443,13,441,217,2,221] },
  { value: 200_000, url: new URL('./notes/200000.jpg', import.meta.url).href, corners: [4,5,229,5,229,99,4,99] },
  { value: 100_000, url: new URL('./notes/100000.jpg', import.meta.url).href, corners: [0,0,270,0,270,132,0,132] },
  { value: 50_000, url: new URL('./notes/50000.jpg', import.meta.url).href, corners: [0,0,165,0,165,69,0,69] },
  { value: 10_000, url: new URL('./notes/10000.jpg', import.meta.url).href },
  { value: 5_000, url: new URL('./notes/5000.jpg', import.meta.url).href },
  { value: 2_000, url: new URL('./notes/2000.jpg', import.meta.url).href },
  { value: 1_000, url: new URL('./notes/1000.jpg', import.meta.url).href },
]

export type Pile = { value: number; count: number }
const bundle = 10_000_000
const bundleNotes = [200_000, 100_000, 500_000, 1_000_000]

export function pilesFor(amount: number) {
  const piles: Pile[] = []
  // A fixed number of visible bundles keeps geometry bounded on large inputs.
  const bundles = Math.min(6, Math.floor(amount / bundle))
  for (let i = 0; i < bundles; i++) {
    const value = bundleNotes[i % bundleNotes.length]
    piles.push({ value, count: bundle / value })
  }
  let left = amount % bundle
  for (const { value } of notes) {
    const count = Math.floor(left / value)
    if (count) piles.push({ value, count })
    left %= value
  }
  return piles
}