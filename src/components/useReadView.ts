import { useEffect } from 'react'
import { READ_SECONDS } from '@/lib/views'
import { recordView } from '@/lib/views.functions'

export function useReadView(page: string) {
  useEffect(() => {
    if (navigator.webdriver) return
    let seconds = 0
    const start = window.scrollY
    let scrolled = document.documentElement.scrollHeight <= window.innerHeight + 200
    const onScroll = () => {
      if (Math.abs(window.scrollY - start) > 150) scrolled = true
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      seconds += 1
      if (seconds < READ_SECONDS || !scrolled) return
      stop()
      void recordView({ data: { page } }).catch(() => undefined)
    }, 1000)
    function stop() {
      window.clearInterval(timer)
      window.removeEventListener('scroll', onScroll)
    }
    return stop
  }, [page])
}
