import { useState, useEffect } from 'react'
import {
  getTasks,
  addTask,
  toggleTask,
  subscribe,
  type Task,
} from '@/store/tasksStore'

export default function TaskList() {
  const [tasks, setTasks] = useState<Task[]>(getTasks())
  const [input, setInput] = useState('')

  useEffect(() => {
    setTasks(getTasks())
    const unsub = subscribe(() => setTasks(getTasks()))
    return unsub
  }, [])

  const handleAdd = () => {
    if (!input.trim()) return
    addTask(input.trim())
    setInput('')
  }

  return (
    <div className="panel">
      <h2>Tasks</h2>
      <div>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="New task"
        />
        <button type="button" onClick={handleAdd}>
          Add
        </button>
      </div>
      <ul>
        {tasks.map((t) => (
          <li key={t.id}>
            <label>
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => toggleTask(t.id)}
              />
              <span className={t.done ? 'done' : ''}>{t.title}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}
