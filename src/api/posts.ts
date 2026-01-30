const BASE = 'https://jsonplaceholder.typicode.com'

export type Post = { id: number; title: string; body: string; userId: number }

export async function getPosts(): Promise<{ data: Post[] }> {
  const res = await fetch(`${BASE}/posts?_limit=5`)
  if (!res.ok) throw new Error(res.statusText)
  const data = await res.json()
  return { data }
}

export async function getPost(id: string): Promise<Post> {
  const res = await fetch(`${BASE}/posts/${id}`)
  if (!res.ok) throw new Error(res.statusText)
  return res.json()
}
