import { useState } from 'react'
import { useUser } from '@/context/UserContext'
import { loadUsers } from '@/api/users'

export default function UserPanel() {
  const { user, loading, error, loadUser } = useUser()
  const [usersList, setUsersList] = useState<unknown[]>([])
  const [listError, setListError] = useState<string | null>(null)

  const handleLoadAll = () => {
    setListError(null)
    loadUsers()
      .then((res) => res.json())
      .then(setUsersList)
      .catch((err) => setListError(err?.message ?? err?.code ?? 'Error'))
  }

  return (
    <div className="panel">
      <h2>User</h2>
      <div>
        <button type="button" onClick={() => loadUser(1)}>
          Load user 1
        </button>
        <button type="button" onClick={handleLoadAll}>
          Load all users
        </button>
      </div>
      {loading && <p>Loading user...</p>}
      {error && <p>Error: {error}</p>}
      {user && (
        <div>
          <strong>{user.name}</strong> – {user.email}
        </div>
      )}
      {listError && <p>List error: {listError}</p>}
      {usersList.length > 0 && (
        <ul>
          {(usersList as { id: number; name: string }[]).slice(0, 3).map((u) => (
            <li key={u.id}>{u.name}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
