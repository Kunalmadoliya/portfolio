import { useState } from 'react'
import { createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { AdminDesk } from '@/components/learn/AdminDesk'
import { PostList } from '@/components/blog/PostList'
import { ViewsDesk } from '@/components/blog/ViewsDesk'
import { authClient } from '@/lib/auth-client'
import { getAdminState } from '@/lib/learn.functions'
import { getBlogData } from '@/lib/data'
import { listPosts } from '@/lib/posts.functions'
import { getViewReport } from '@/lib/views.functions'

export const Route = createFileRoute('/logintheblog/')({
  validateSearch: (s: Record<string, unknown>): { error?: string } => ({
    error: typeof s.error === 'string' ? s.error : undefined,
  }),
  beforeLoad: ({ search }) => {
    if (search.error === 'unable_to_get_user_info') throw redirect({ to: '/' })
  },
  loader: async () => {
    const admin = await getAdminState()
    if (admin.access !== 'admin') return { ...admin, posts: null, report: null, titles: {} as Record<string, string> }
    const [posts, report, titles] = await Promise.all([
      listPosts().catch(() => null),
      getViewReport().catch(() => null),
      getBlogData()
        .then(({ articles }): Record<string, string> => Object.fromEntries(articles.map((a) => [a.slug, a.title])))
        .catch((): Record<string, string> => ({})),
    ])
    return { ...admin, posts, report, titles }
  },
  gcTime: 0,
  head: () => ({ meta: [{ title: 'Sign in | Kunal Madoliya' }, { name: 'robots', content: 'noindex, nofollow' }] }),
  component: AdminPage,
})

function AdminPage() {
  const data = Route.useLoaderData()
  const router = useRouter()

  if (data.access === 'admin') {
    return (
      <main id="main" className="blog wrap">
        <header className="admin-head">
          <h1 className="blog-title">Your desk</h1>
          <button
            type="button"
            className="btn"
            onClick={async () => {
              await authClient.signOut()
              await router.invalidate()
            }}
          >
            Sign out
          </button>
        </header>
        <PostList posts={data.posts} />
        <ViewsDesk report={data.report} titles={data.titles} />
        <AdminDesk
          initial={data.state}
          links={(data.posts ?? []).filter((p) => p.status === 'published').map((p) => ({ url: `/blog/${p.slug}`, title: p.title }))}
        />
      </main>
    )
  }

  return (
    <main id="main" className="blog wrap">
      <div className="admin-gate">
        <h1 className="blog-title">Sign in</h1>
        {data.access === 'setup' ? <p>Sign-in isn’t set up yet. Add the GitHub and Better Auth keys to the environment.</p> : <SignIn />}
      </div>
    </main>
  )
}

function SignIn() {
  const { error } = Route.useSearch()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  return (
    <>
      <p>Only Kunal’s GitHub account can sign in here.</p>
      {(error || failed) && (
        <p role="alert" className="admin-error">
          {failed ? 'GitHub sign-in couldn’t start. Try again.' : 'That sign-in didn’t work. Use the GitHub account that owns this site.'}
        </p>
      )}
      <button
        type="button"
        className="btn btn-solid"
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          setFailed(false)
          const res = await authClient.signIn
            .social({ provider: 'github', callbackURL: '/logintheblog', errorCallbackURL: '/logintheblog' })
            .catch(() => ({ error: true }))
          if (res.error) {
            setFailed(true)
            setBusy(false)
          }
        }}
      >
        {busy ? 'Opening GitHub' : 'Sign in with GitHub'}
      </button>
    </>
  )
}
