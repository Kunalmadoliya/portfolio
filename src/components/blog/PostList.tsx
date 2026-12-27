import { Link } from '@tanstack/react-router'
import type { listPosts } from '@/lib/posts.functions'

export function PostList({ posts }: { posts: Awaited<ReturnType<typeof listPosts>> | null }) {
  return (
    <section aria-labelledby="posts-title" className="learn-block">
      <div className="learn-block-head">
        <h2 id="posts-title">Blog posts</h2>
        <Link to="/logintheblog/write/$id" params={{ id: 'new' }} className="btn btn-solid">
          Write a post
        </Link>
      </div>
      {posts === null ? (
        <p className="learn-rule">Posts couldn’t be loaded. If you haven’t since the last update, run npm run db:setup.</p>
      ) : posts.length === 0 ? (
        <p className="learn-rule">Nothing written here yet. Your dev.to articles stay on the blog as they are.</p>
      ) : (
        <ul className="desk">
          {posts.map((p) => (
            <li key={p.id} className="desk-row">
              <div className="desk-id">
                <Link to="/logintheblog/write/$id" params={{ id: p.id }} className="desk-title">
                  {p.title}
                </Link>
                <span className="desk-date">
                  Edited {new Date(p.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })}, {p.answers}{' '}
                  {p.answers === 1 ? 'answer' : 'answers'}
                </span>
              </div>
              <span className={`editor-status${p.status === 'published' ? ' is-live' : ''}`}>{p.status === 'published' ? 'Live' : 'Draft'}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
