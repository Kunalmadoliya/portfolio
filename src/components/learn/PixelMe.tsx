const COLORS: Record<string, string> = {
  k: '#1c1411',
  h: '#33221b',
  H: '#6b4734',
  s: '#cf8a55',
  S: '#a5622f',
  l: '#eab07b',
  g: '#6f8cab',
  w: '#f6ead6',
  b: '#3b261c',
  t: '#efe7d4',
  T: '#c9bea5',
  p: '#3b4af0',
  P: '#2733a8',
  d: 'var(--px-iron, #4a544d)',
  m: '#c3cbc4',
}

const HALF_BODY = [
  '............kkkk',
  '..........kkhhhh',
  '.........khhHhhh',
  '........khhhhHhh',
  '........khHhhhhh',
  '.......khhhhhsss',
  '.......khhhhssls',
  '.......khhgggggs',
  '.......khsgwkwgg',
  '.......kssgwwwgs',
  '........ksgggggs',
  '........kbsssssl',
  '........kbbsbbbb',
  '.........kbbbsSS',
  '..........kbbbbb',
  '...........kkbbb',
  '...........kSSSS',
  '.......kkssstsss',
  '.....kkssssttsss',
  '....ksllssstttss',
  '....kslsssttttts',
  '....kssssSttttTt',
  '.....kkssStttTTt',
  '.......kkktttttT',
  '........kTttttTt',
  '.........ktttttT',
  '.........kTtttTt',
  '.........kkkkkkk',
  '........kppppppp',
  '........kppppppp',
  '.......kpppppppP',
  '.......kppppppPk',
  '.......kpppppPk.',
  '.......kksssSk..',
  '........ksslSk..',
  '........kssSk...',
  '.......kwwwwk...',
  '.......kkkkkk...',
]

const HAIR = [
  '...........kkkk...kkkk',
  '.........kkhhhhkkkhhhhkk',
  '........khhhHHhhhhhhHhhhk',
  '.......khhHHhhhhhhhhhHhhhk',
  '......khhHhhhhHhhhhhhhhHhhk',
  '......khhhhhhHhhhhhhHhhhhhk',
  '.....khhHhhhhhhhhhhhhhHhhhhk',
  '.....khhhhhhkhhhhhkhhhhhHhhk',
  '.....khhhhhkssshhhsskhhhhhhk',
  '......khhk............khhk',
  '......khhk............khhk',
  '.......kk..............kk',
]

const ARM_UP = [
  '..kkkk.....',
  '.ksllsk....',
  '.kssssk....',
  '.kkSSkk....',
  '.ksssk.....',
  '.kslssk....',
  'ksslsskkk..',
  'ksslskllsk.',
  'ksssksllssk',
  'kssssssllss',
  'kSssssssssS',
  '.kSSsssssSS',
  '..kkSSSSSkk',
  '....kkkkk..',
]

const ARM_DOWN = [
  '....kkkss',
  '..kkslsss',
  '.kssllsss',
  '.ksllsssS',
  '.ksslssSk',
  '.kssssSk.',
  '.kkssSk..',
  '.ksslsk..',
  '.ksslsk..',
  '.kssssk..',
  '..kssSk..',
  '..kkkkk..',
  '..kslsk..',
  '..ksssk..',
  '...kkk...',
]

const DUMBBELL = ['kkk.....kkk', 'kdk.....kdk', 'kdkmmmmmkdk', 'kdk.....kdk', 'kkk.....kkk']

function paint(rows: string[], ox = 0, oy = 0) {
  const paths: Record<string, string> = {}
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/([^.])\1*/g)) {
      const n = run[0].length
      paths[run[1]] = `${paths[run[1]] ?? ''}M${run.index + ox} ${y + oy}h${n}v1h-${n}z`
    }
  })
  return Object.entries(paths)
}

const BODY = paint(HALF_BODY.map((r) => r + [...r].reverse().join('')))
const HAIRDO = paint(HAIR, 0, -2)
const UP = [...paint(DUMBBELL, -7, 9), ...paint(ARM_UP, -5, 9)]
const DOWN = [...paint(DUMBBELL, -4, 29), ...paint(ARM_DOWN, -3, 18)]

const Pixels = ({ of }: { of: [string, string][] }) => of.map(([c, d], i) => <path key={i} d={d} style={{ fill: COLORS[c] }} />)

function Arms({ flip }: { flip?: boolean }) {
  return (
    <g transform={flip ? 'matrix(-1 0 0 1 32 0)' : undefined}>
      <g className={flip ? 'curl-b' : 'curl-a'}>
        <Pixels of={UP} />
      </g>
      <g className={flip ? 'curl-a' : 'curl-b'}>
        <Pixels of={DOWN} />
      </g>
    </g>
  )
}

function Figure() {
  return (
    <g shapeRendering="crispEdges">
      <Pixels of={BODY} />
      <Pixels of={HAIRDO} />
      <Arms />
      <Arms flip />
    </g>
  )
}

export function PixelFigure() {
  return (
    <svg className="footer-me" viewBox="-8 -3 48 41" aria-hidden="true">
      <Figure />
    </svg>
  )
}

export function PixelMe({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${(x - 16 * size).toFixed(1)} ${(y - 37 * size).toFixed(1)}) scale(${size})`}>
      <ellipse cx="16" cy="37" rx="13" ry="3.2" className="pixel-shadow" />
      <Figure />
    </g>
  )
}
