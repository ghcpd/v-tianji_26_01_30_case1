export type Task = { id: string; title: string; done: boolean }

const tasks: Task[] = []
const listeners: (() => void)[] = []

export function getTasks(): Task[] {
  return [...tasks]
}

export function addTask(title: string): void {
  tasks.push({ id: crypto.randomUUID(), title, done: false })
  listeners.forEach((l) => l())
}

export function toggleTask(id: string): void {
  const t = tasks.find((x) => x.id === id)
  if (t) t.done = !t.done
  listeners.forEach((l) => l())
}

export function subscribe(listener: () => void): () => void {
  listeners.push(listener)
  return () => {
    const i = listeners.indexOf(listener)
    if (i >= 0) listeners.splice(i, 1)
  }
}
