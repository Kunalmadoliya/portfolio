import { useQuery } from '@tanstack/react-query'
import { getLearnState } from '@/lib/learn.functions'
import type { LearnState } from '@/lib/learn.functions'

export function useLearn(initial: LearnState, keepChecking = true) {
  const { data } = useQuery({
    queryKey: ['learn'],
    queryFn: async () => {
      const next = await getLearnState()
      if (!next.ok) throw new Error('Learning data could not be loaded')
      return next
    },
    initialData: initial,
    refetchInterval: keepChecking ? 60_000 : false,
    refetchOnWindowFocus: keepChecking,
    retry: 1,
  })
  return data
}
