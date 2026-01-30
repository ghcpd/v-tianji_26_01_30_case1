import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getPost } from '@/api/posts'
import type { Post } from '@/api/posts'

export default function PostDetail() {
  const { id } = useParams<{ id: string }>()
  const [post, setPost] = useState<Post | null>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    getPost(id).then(setPost).catch((e) => setErr(e?.message ?? 'Error'))
  }, [id])

  if (err) return <div className="page">Error: {err}</div>
  if (!post) return <div className="page">Loading...</div>

  return (
    <div className="page">
      <h1>{post.title}</h1>
      <p>{post.body}</p>
      <p><small>UserId: {post.userId}</small></p>
    </div>
  )
}
