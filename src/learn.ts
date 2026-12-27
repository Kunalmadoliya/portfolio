export type TrackSlug = 'sde' | 'dsa' | 'system-design' | 'genai'

export type Topic = { id: string; name: string }
export type Module = { slug: string; name: string; topics: Topic[] }
export type Track = {
  slug: TrackSlug
  name: string
  summary: string
  starts: string
  source: { label: string; href: string } | null
  modules: Module[]
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function build(track: TrackSlug, modules: [string, string[]][]): Module[] {
  return modules.map(([name, topics]) => {
    const slug = slugify(name)
    return { slug, name, topics: topics.map((t) => ({ id: `${track}/${slug}/${slugify(t)}`, name: t })) }
  })
}

export const TRACKS: Track[] = [
  {
    slug: 'sde',
    name: 'Software development',
    summary: 'The full path from how a computer reads code to shipping real products.',
    starts: 'Starts 16 Jan 2027',
    source: { label: 'ChaiCode Software Development cohort', href: 'https://www.chaicode.com/cohorts/software-dev' },
    modules: build('sde', [
      ['How software works', ['Binary and encoding', 'Compilers and interpreters', 'Client and server', 'DNS', 'TCP and UDP', 'HTTP', 'HTTPS and TLS']],
      ['Developer toolkit', ['Terminal', 'Git branches and merges', 'GitHub pull requests', 'Editor setup', 'AI coding assistants']],
      ['Building blocks', ['Semantic HTML', 'Forms and validation', 'Browser DevTools', 'Box model', 'Flexbox and Grid', 'Responsive design', 'Transitions and animations', 'Tailwind CSS']],
      ['Interacting with the browser', ['Types and operators', 'Functions', 'Scope and closures', 'Arrays, objects and JSON', 'ES6 and modules', 'Classes and this', 'Prototypes', 'Promises and async', 'DOM and events', 'Fetch and CORS']],
      ['TypeScript essentials', ['Types and interfaces', 'Unions and narrowing', 'Generics', 'tsconfig', 'Linting and formatting']],
      ['Backend engineering', ['Event loop in Node', 'First HTTP server', 'Express routes', 'Middleware', 'REST and status codes', 'Input validation', 'File uploads', 'Sessions and JWT', 'Role-based access', 'OAuth 2.0', 'Logging and monitoring']],
      ['Databases', ['Tables and keys', 'CRUD', 'Joins and aggregates', 'Indexes', 'Transactions', 'Schema design', 'Migrations', 'ORMs', 'NoSQL']],
      ['Building modern frontend', ['Components and state', 'Hooks', 'Routing and forms', 'React Query', 'Context', 'React performance', 'Next.js App Router', 'Server and client components', 'SSR, SSG and ISR']],
      ['Real-time systems', ['Polling, SSE and WebSockets', 'Socket.IO', 'Redis caching', 'Redis streams', 'BullMQ jobs', 'Kafka basics']],
      ['DevOps for developers', ['AWS and IAM', 'EC2 and security groups', 'Docker images', 'Docker Compose', 'CI/CD pipelines', 'Reverse proxy', 'Domains and HTTPS']],
      ['Applied AI', ['Tokens and context', 'Streaming', 'Structured output', 'Tool calling', 'Embeddings and RAG', 'A simple agent loop', 'Cost and evals']],
      ['Spec-driven development', ['Writing a PRD', 'Spec to tasks', 'Reading unfamiliar code', 'Reviewing pull requests']],
      ['Projects', ['E-commerce platform', 'AI coding agent', 'Personal AI assistant', 'Cloud sandbox platform']],
    ]),
  },
  {
    slug: 'dsa',
    name: 'Data structures and algorithms',
    summary: 'Solving problems with code, one pattern at a time.',
    starts: 'My own plan',
    source: null,
    modules: build('dsa', [
      ['Foundations', ['Time complexity', 'Space complexity', 'Recursion basics']],
      ['Arrays and strings', ['Two pointers', 'Sliding window', 'Prefix sums', 'Kadane’s algorithm']],
      ['Hashing', ['Hash maps', 'Hash sets', 'Frequency counting']],
      ['Searching and sorting', ['Binary search', 'Binary search on the answer', 'Merge sort', 'Quick sort']],
      ['Linked lists', ['Reversal', 'Fast and slow pointers', 'Merging lists']],
      ['Stacks and queues', ['Monotonic stack', 'Queue with stacks', 'Deque']],
      ['Trees', ['Traversals', 'Binary search trees', 'Lowest common ancestor', 'Tries']],
      ['Heaps', ['Priority queue', 'Top K problems', 'Merge K lists']],
      ['Backtracking', ['Subsets', 'Permutations', 'N-Queens']],
      ['Graphs', ['BFS and DFS', 'Topological sort', 'Shortest paths', 'Union find', 'Minimum spanning tree']],
      ['Greedy', ['Intervals', 'Jump game', 'Scheduling']],
      ['Dynamic programming', ['1D problems', 'Grid problems', 'Knapsack', 'Subsequences', 'DP on trees']],
    ]),
  },
  {
    slug: 'system-design',
    name: 'System design',
    summary: 'How big systems stay fast, and what happens when parts of them break.',
    starts: 'Starts 1 Feb 2027',
    source: { label: 'ChaiCode System Design cohort', href: 'https://www.chaicode.com/cohorts/system-design' },
    modules: build('system-design', [
      ['Fundamentals', ['Approaching a design problem', 'HLD and LLD', 'Reliability and availability', 'Latency and throughput']],
      ['Scaling building blocks', ['Vertical and horizontal scaling', 'Stateless services', 'Monolith and microservices', 'Capacity estimation']],
      ['First designs', ['URL shortener', 'Pastebin', 'The path of a request']],
      ['Load balancing', ['L4 and L7', 'Balancing algorithms', 'Health checks and failover', 'Auto-scaling']],
      ['Caching', ['Cache patterns', 'Eviction', 'Invalidation', 'CDN and edge caching']],
      ['Traffic spikes', ['Rate limiter', 'Design a CDN', 'Cache stampede', 'Request coalescing']],
      ['Database internals', ['Indexes and B-trees', 'Replication', 'Connection pooling', 'ACID', 'CAP']],
      ['Sharding', ['Partitioning', 'Sharding strategies', 'Hot partitions', 'Resharding']],
      ['Database storage designs', ['Feed storage', 'Message storage', 'Key-value store']],
      ['Distributed systems', ['Partial failures', 'Consistency models', 'Quorum', 'Leader election', 'Heartbeats']],
      ['Resilience', ['Distributed locks', 'Raft and Paxos', 'Idempotency', 'Retries and backoff', 'Circuit breakers']],
      ['Designing for failure', ['Lock service', 'Fault-tolerant payments', 'Retry storms']],
      ['Queues and Kafka', ['Queues and event streams', 'Partitions and consumer groups', 'Ordering']],
      ['Delivery semantics', ['Delivery guarantees', 'Dead-letter queues', 'Backpressure']],
      ['Event-driven patterns', ['CQRS', 'Event sourcing', 'Saga', 'Transactional outbox']],
      ['Async system designs', ['Order processing', 'Notification platform', 'Food delivery', 'Analytics pipeline']],
      ['Advanced storage', ['Consistent hashing', 'Bloom filters', 'Write-ahead log', 'LSM trees', 'Merkle trees', 'Gossip and vector clocks']],
      ['Multi-region', ['Geo-replication', 'Active-active and active-passive', 'Read your writes', 'Two-phase commit']],
      ['Distributed storage designs', ['Distributed cache', 'Global counter', 'Unique ID generator', 'Hot keys']],
      ['Design YouTube', ['Upload and transcoding', 'HLS streaming', 'View counters']],
      ['Design Instagram', ['Feed generation', 'Fan-out', 'Media storage']],
      ['Design WhatsApp', ['Message delivery', 'Presence', 'Offline queues and receipts']],
      ['Design Uber', ['Location tracking', 'Geospatial index', 'Matching and surge']],
      ['Design Discord', ['Persistent connections', 'Message storage at scale', 'Presence at scale']],
      ['Design Zoom', ['Signaling and media servers', 'WebRTC', 'SFU and MCU', 'Recording']],
      ['Interview framework', ['Clarifying requirements', 'API design', 'High-level architecture']],
      ['Interview deep dive', ['Finding bottlenecks', 'Discussing trade-offs']],
      ['Interview practice', ['Mock interviews', 'Working under time limits']],
    ]),
  },
  {
    slug: 'genai',
    name: 'Generative AI',
    summary: 'Going deeper on the AI work I already do: better answers, better agents, real evals.',
    starts: 'My own plan',
    source: null,
    modules: build('genai', [
      ['How models work', ['Tokens and embeddings', 'Attention and transformers', 'Context windows', 'Sampling']],
      ['Prompting', ['Prompt patterns', 'Structured output', 'Prompt caching']],
      ['RAG', ['Chunking', 'Vector and hybrid search', 'Query rewriting', 'Reranking', 'Corrective RAG', 'Graph RAG']],
      ['Agents', ['Tool calling', 'Agent loops', 'Memory', 'MCP', 'Multi-agent systems', 'Human approval']],
      ['Evals', ['Test sets', 'LLM as a judge', 'Tracing', 'Regression checks']],
      ['Safety', ['Prompt injection', 'Guardrails', 'Private data']],
      ['Voice and vision', ['Speech to text', 'Text to speech', 'Real-time voice', 'Reading images and documents']],
      ['Models of my own', ['Fine-tuning', 'LoRA', 'Quantisation', 'Running models locally']],
      ['In production', ['Latency and streaming', 'Cost control', 'Fallbacks', 'Monitoring']],
    ]),
  },
]

export const TOPIC_IDS = new Set(TRACKS.flatMap((t) => t.modules.flatMap((m) => m.topics.map((x) => x.id))))

export function trackBySlug(slug: string) {
  return TRACKS.find((t) => t.slug === slug) ?? null
}

export function topicCount(track: Track) {
  return track.modules.reduce((n, m) => n + m.topics.length, 0)
}

export type ClassSeed = { id: string; track: TrackSlug; date: string; title: string }

export function cohortClasses(): ClassSeed[] {
  const out: ClassSeed[] = [{ id: 'sde-2026-12-27', track: 'sde', date: '2026-12-27', title: 'Orientation' }]
  const day = 86_400_000
  const first = Date.UTC(2027, 0, 16)
  for (let i = 0; i < 52; i++) {
    const date = new Date(first + (Math.floor(i / 2) * 7 + (i % 2)) * day).toISOString().slice(0, 10)
    out.push({ id: `sde-${date}`, track: 'sde', date, title: `Class ${i + 1}` })
  }
  return out
}
