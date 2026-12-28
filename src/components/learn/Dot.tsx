const TICK = 'M6 12.5 10.5 17 18 8'
const CROSS = 'M7 7 17 17M17 7 7 17'
const CLOCK = 'M12 6.5v6l4 2.2'

const MARK: Record<string, string> = { live: TICK, done: TICK, missed: CROSS, pending: CLOCK }

export function Dot({ look }: { look: string }) {
  return (
    <i className={`dot dot-${look}`} aria-hidden="true">
      {look in MARK && (
        <svg viewBox="0 0 24 24">
          <path d={MARK[look]} />
        </svg>
      )}
    </i>
  )
}
