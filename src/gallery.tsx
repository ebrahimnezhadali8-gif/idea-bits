import { TomanStack } from '../ideas/toman-stack'
import tomanStackPrompt from '../ideas/toman-stack/PROMPT.md?raw'

export const gallery = [
  {
    slug: 'toman-stack',
    title: 'Toman Stack',
    description: 'ورودی مبلغ با اسکناس‌های سه‌بعدی',
    notice: 'ارسال در این دمو فقط نمایشی است',
    Preview: () => <TomanStack defaultValue={20_000_000} />,
    prompt: tomanStackPrompt.trim(),
    install: 'npm install three@0.187.0\nnpm install -D @types/three@0.187.0',
    example: `import { TomanStack } from './toman-stack'

export default function App() {
  return <TomanStack defaultValue={20_000_000} />
}`,
  },
]

export function currentIdea() {
  return gallery.find(idea => location.hash === '#/' + idea.slug) ?? gallery[0]
}
