import { Link, createFileRoute, redirect } from '@tanstack/react-router'
import { Editor } from '@/components/blog/Editor'
import { getPostForEdit } from '@/lib/posts.functions'

export const Route = createFileRoute('/logintheblog/write/$id')({
  loader: async ({ params }) => {
    const { access, post } = await getPostForEdit({ data: params.id })
    if (!access) throw redirect({ to: '/logintheblog' })
    return { post, missing: !post && params.id !== 'new' }
  },
  gcTime: 0,
  head: () => ({ meta: [{ title: 'Write | Kunal Madoliya' }, { name: 'robots', content: 'noindex, nofollow' }] }),
  component: WritePage,
})

function WritePage() {
  const { post, missing } = Route.useLoaderData()
  const { id } = Route.useParams()
  return (
    <main id="main" className="blog wrap">
      {missing ? (
        <div className="empty not-found">
          <h1 className="blog-title">That post isn’t here</h1>
          <p>It may have been deleted.</p>
          <Link to="/logintheblog" className="btn btn-solid">
            All posts
          </Link>
        </div>
      ) : (
        <Editor key={id} initial={post} />
      )}
    </main>
  )
}
