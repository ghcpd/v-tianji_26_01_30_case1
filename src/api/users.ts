const BASE = 'https://jsonplaceholder.typicode.com'

export interface User {
  id: number
  name: string
  email: string
  username?: string
}

export function fetchUser(id: number): Promise<User[]> {
  return fetch(`${BASE}/users?id=${id}`)
    .then((r) => r.json())
    .then((json) => (Array.isArray(json) ? json : [json]))
}

export function loadUsers() {
  return fetch(`${BASE}/users`)
    .then((res) => {
      if (!res.ok) throw { message: res.statusText, code: res.status }
      return res.json()
    })
}
