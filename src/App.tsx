import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { UserProvider } from '@/context/UserContext'
import Dashboard from '@/components/Dashboard'
import PostDetail from '@/components/PostDetail'
import UserPanel from '@/components/UserPanel'
import TaskList from '@/components/TaskList'

export default function App() {
  return (
    <BrowserRouter>
      <UserProvider>
        <nav style={{ padding: 8, borderBottom: '1px solid #ccc' }}>
          <Link to="/" style={{ marginRight: 12 }}>Dashboard</Link>
          <Link to="/post/1" style={{ marginRight: 12 }}>Post 1</Link>
        </nav>
        <main style={{ padding: 16, display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 400px' }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/post/:id" element={<PostDetail />} />
            </Routes>
          </div>
          <aside style={{ minWidth: 280 }}>
            <UserPanel />
            <TaskList />
          </aside>
        </main>
      </UserProvider>
    </BrowserRouter>
  )
}
