const API_ROOT = 'https://jsonplaceholder.typicode.com'

export type Comment = { id: number; postId: number; name: string; email: string; body: string }

export const commentsApi = {
  byPostId(postId: number) {
    return fetch(`${API_ROOT}/posts/${postId}/comments`).then((r) => {
      if (!r.ok) return Promise.reject(new Error(String(r.status)))
      return r.json() as Promise<Comment[]>
    })
  },
}
