import {
  FileCode2, Palette, Braces, Atom, Layers, Wind, LayoutGrid, MonitorSmartphone,
  PenTool, Hexagon, Server, Terminal, Cable, Lock, ShieldCheck, Share2, Leaf,
  Database, Table2, Zap, Flame, Workflow, Blocks, Sparkles, Bot, MessageCircle,
  Webhook, MessagesSquare, Settings2, GitBranch, Container, Triangle, Cloud,
  TrainFront, Send, Code2,
} from 'lucide-react'

const icons = {
  FileCode2, Palette, Braces, Atom, Layers, Wind, LayoutGrid, MonitorSmartphone,
  PenTool, Hexagon, Server, Terminal, Cable, Lock, ShieldCheck, Share2, Leaf,
  Database, Table2, Zap, Flame, Workflow, Blocks, Sparkles, Bot, MessageCircle,
  Webhook, MessagesSquare, Settings2, GitBranch, Container, Triangle, Cloud,
  TrainFront, Send, Code2,
}

export default function TechIcon({ name, size = 18, ...props }) {
  const Icon = icons[name] || Code2
  return <Icon size={size} strokeWidth={1.75} aria-hidden="true" {...props} />
}
