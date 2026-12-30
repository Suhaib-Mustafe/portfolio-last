import { ArrowDown } from 'lucide-react'

export default function ScrollIndicator() {
  return (
    <div className="scroll-indicator" aria-hidden="true">
      <ArrowDown size={24} strokeWidth={1.4} />
      <span>Scroll to explore my world</span>
    </div>
  )
}
