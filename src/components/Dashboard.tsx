import { useState, useEffect } from 'react'
import { getPosts } from '@/api/posts'
import type { Post } from '@/api/posts'
import { commentsApi } from '@/api/comments'
import type { Comment } from '@/api/comments'

export default function Dashboard() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [commentsLoading, setCommentsLoading] = useState(false)

  useEffect(() => {
    getPosts()
      .then((result) => setPosts(result.data))
      .catch((e) => setError(e?.message ?? 'Failed to load posts'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (selectedPostId == null) {
      setComments([])
      return
    }
    setCommentsLoading(true)
    commentsApi
      .byPostId(selectedPostId)
      .then(setComments)
      .catch(() => setComments([]))
      .finally(() => setCommentsLoading(false))
  }, [selectedPostId])

  if (loading) return <div className="page">Loading posts...</div>
  if (error) return <div className="page">Error: {error}</div>

  return (
    <div className="page">
      <h1>Posts</h1>
      <ul>
        {posts.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => setSelectedPostId(p.id)}
              className={selectedPostId === p.id ? 'active' : ''}
            >
              {p.title}
            </button>
          </li>
        ))}
      </ul>
      {selectedPostId != null && (
        <section>
          <h2>Comments</h2>
          {commentsLoading ? (
            <p>Loading comments...</p>
          ) : (
            <ul>
              {comments.map((c) => (
                <li key={c.id}>{c.body}</li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
