// Shared interaction state. HTML panels write here, the persistent WebGL scene reads
// it each frame. Keeping it outside React avoids re-rendering the 3D tree.
export const ui = {
  skillIndex: 0,
  habit: [false, false, false],
  habitVersion: 0,
  pointerX: 0,
  pointerY: 0,
  print: { start: 0, active: false, done: false, run: 0 },
  workflow: { start: 0, active: false, done: false, run: 0 },
  modalOpen: false,
}

export const HABITS = ['Morning reading', 'Plan tomorrow', 'Drink water']

export const PRINT_TIMING = Object.freeze({
  approach: 0,
  receive: 900,
  activate: 1600,
  feed: 2300,
  complete: 4700,
  total: 5600,
})

export const WORKFLOW_TIMING = Object.freeze({
  steps: [0, 650, 1450, 2450, 3450],
  complete: 4500,
  total: 5300,
  labels: ['Incoming Request', 'Data Processing', 'AI Analysis', 'Automated Action', 'Result'],
})

export function startPrintDemo(now = performance.now()) {
  ui.print.start = now
  ui.print.active = true
  ui.print.done = false
  ui.print.run += 1
}

export function startWorkflowDemo(now = performance.now()) {
  ui.workflow.start = now
  ui.workflow.active = true
  ui.workflow.done = false
  ui.workflow.run += 1
}

export function demoElapsed(demo, now = performance.now()) {
  if (!demo.active && !demo.done) return -1
  return Math.max(0, now - demo.start)
}

export function demoStepIndex(elapsed, steps) {
  let index = -1
  for (let i = 0; i < steps.length; i++) if (elapsed >= steps[i]) index = i
  return index
}

export function toggleHabit(index) {
  ui.habit = ui.habit.map((value, i) => (i === index ? !value : value))
  ui.habitVersion += 1
}

export function resetHabits() {
  ui.habit = [false, false, false]
  ui.habitVersion += 1
}

export function cancelPrintDemo() {
  ui.print.active = false
  ui.print.done = false
  ui.print.start = 0
  ui.print.run += 1
}

export function cancelWorkflowDemo() {
  ui.workflow.active = false
  ui.workflow.done = false
  ui.workflow.start = 0
  ui.workflow.run += 1
}
