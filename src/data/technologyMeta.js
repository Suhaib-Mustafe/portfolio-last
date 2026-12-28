// Concise, factual purpose labels for the existing technology list.
// Icons are generic Lucide icons (ISC licence) mapped in TechIcon.jsx.
export const technologyMeta = {
  // Frontend Development
  'HTML5': { icon: 'FileCode2', purpose: 'Semantic structure for web pages.' },
  'CSS3': { icon: 'Palette', purpose: 'Layout, styling and responsive presentation.' },
  'JavaScript': { icon: 'Braces', purpose: 'Interactive behaviour and application logic.' },
  'React.js': { icon: 'Atom', purpose: 'Component-driven user interfaces.' },
  'Next.js': { icon: 'Layers', purpose: 'React applications with routing and rendering options.' },
  'Tailwind CSS': { icon: 'Wind', purpose: 'Utility-first styling for fast, consistent interfaces.' },
  'Bootstrap': { icon: 'LayoutGrid', purpose: 'Responsive layout and UI components.' },
  'Responsive Design': { icon: 'MonitorSmartphone', purpose: 'Layouts that adapt across screen sizes.' },
  'UI/UX Design': { icon: 'PenTool', purpose: 'Clear, usable interface and interaction design.' },
  // Backend Development
  'Node.js': { icon: 'Hexagon', purpose: 'JavaScript runtime for server-side applications.' },
  'Express.js': { icon: 'Server', purpose: 'Lightweight web APIs and server routing.' },
  'Python': { icon: 'Terminal', purpose: 'Scripting, automation and backend logic.' },
  'REST APIs': { icon: 'Cable', purpose: 'Structured communication between clients and services.' },
  'Authentication & Authorization': { icon: 'Lock', purpose: 'Securing accounts, roles and protected routes.' },
  'JWT': { icon: 'ShieldCheck', purpose: 'Token-based session and identity verification.' },
  'Socket.io': { icon: 'Share2', purpose: 'Real-time, event-based client communication.' },
  // Databases
  'MongoDB': { icon: 'Leaf', purpose: 'Flexible document-oriented data storage.' },
  'PostgreSQL': { icon: 'Database', purpose: 'Reliable relational data and SQL queries.' },
  'MySQL': { icon: 'Table2', purpose: 'Structured relational database management.' },
  'Supabase': { icon: 'Zap', purpose: 'Postgres database and backend services.' },
  'Firebase': { icon: 'Flame', purpose: 'Hosted backend, auth and real-time data tools.' },
  // AI & Automation
  'n8n': { icon: 'Workflow', purpose: 'Visual, node-based workflow automation.' },
  'Make.com': { icon: 'Blocks', purpose: 'Connect apps with scenario automation.' },
  'Zapier': { icon: 'Zap', purpose: 'Trigger-based links between business tools.' },
  'OpenAI API': { icon: 'Sparkles', purpose: 'Language model capabilities inside applications.' },
  'AI Agents': { icon: 'Bot', purpose: 'Goal-driven assistants that use tools and context.' },
  'Prompt Engineering': { icon: 'MessageCircle', purpose: 'Clear instructions for reliable AI outputs.' },
  'Webhooks': { icon: 'Webhook', purpose: 'Event-driven notifications between systems.' },
  'WhatsApp Automation': { icon: 'MessagesSquare', purpose: 'Automated messaging flows on WhatsApp.' },
  'Workflow Automation': { icon: 'Settings2', purpose: 'Connected processes that reduce manual steps.' },
  // Tools & Deployment
  'Git': { icon: 'GitBranch', purpose: 'Version control for tracking code changes.' },
  'GitHub': { icon: 'GitBranch', purpose: 'Repositories, collaboration and code review.' },
  'Docker': { icon: 'Container', purpose: 'Consistent, packaged application environments.' },
  'Vercel': { icon: 'Triangle', purpose: 'Deployment platform for frontend applications.' },
  'Render': { icon: 'Cloud', purpose: 'Cloud hosting for web services and APIs.' },
  'Railway': { icon: 'TrainFront', purpose: 'Deploying and managing backend services.' },
  'Postman': { icon: 'Send', purpose: 'Testing and documenting API requests.' },
  'Figma': { icon: 'PenTool', purpose: 'Interface design, prototyping and handoff.' },
  'Linux': { icon: 'Terminal', purpose: 'Command-line environment and server basics.' },
}

export const SKILL_ICON_NAMES = [...new Set(Object.values(technologyMeta).map((item) => item.icon))]
