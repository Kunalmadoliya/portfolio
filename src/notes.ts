// My 2026 learning recap. Each topic links to the handwritten notes in Google Drive.

const DRIVE = 'https://drive.google.com/drive/folders/'

export const NOTES_FOLDER = `${DRIVE}1NOdZ6jQmTP1m5MuWSEmDdpmSECsoDv6C`

export type NoteGroup = { title: string; points: string[] }

export type NoteTopic = {
  slug: string
  name: string
  when: string
  /** ISO month the notes started, for structured data */
  started: string
  size: string
  summary: string
  groups: NoteGroup[]
  href: string
}

export const NOTE_TOPICS: NoteTopic[] = [
  {
    slug: 'genai',
    name: 'Generative AI',
    when: 'Oct – Dec 2026',
    started: '2026-10',
    size: '28 pages',
    summary:
      'How language models actually work, how to talk to them, how to keep them safe, and how to make them answer from your own documents.',
    groups: [
      {
        title: 'How a model thinks',
        points: [
          'A model reads text as tokens and predicts the next one, over and over',
          'Embeddings turn words into numbers that carry meaning',
          'Positional encoding is why “Kunal eats banana” and “banana eats Kunal” mean different things',
          'The context window is a hard limit, and stuffing it too full makes answers worse',
        ],
      },
      {
        title: 'Prompting',
        points: [
          'Zero-shot, few-shot, chain of thought and role-play prompts, and when each helps',
          'Self-consistency: ask several times and keep the answer that agrees most',
          'Structured output, so the reply comes back in a shape code can use',
        ],
      },
      {
        title: 'Answering from your own documents (RAG)',
        points: [
          'Indexing: split documents into chunks, embed them, store them in a vector database',
          'Fixing vague questions: step-back prompts, sub-questions, rewriting, and HyDE',
          'Query routing to the right source, then reciprocal rank fusion and reranking',
          'Corrective RAG, which checks an answer and fetches again when it is weak',
          'Vectorless RAG and the LLM wiki idea, for when chunking loses the context',
        ],
      },
      {
        title: 'Agents and safety',
        points: [
          'Why agents need memory: short-term, long-term, facts and episodes',
          'MCP, a standard way to give a model tools like files, GitHub and email',
          'Prompt injection and jailbreaks, and how input and output guardrails stop them',
          'Letting each user call only the tools they are allowed to',
        ],
      },
    ],
    href: `${DRIVE}1PqP_o7d7tpMYWeoNCm7rjRHlMIs0pY5K`,
  },
  {
    slug: 'system-design',
    name: 'System design',
    when: 'Nov 2026',
    started: '2026-11',
    size: '38 pages',
    summary:
      'What happens to an app as it grows from a hundred users to millions, and the trade-off behind every fix.',
    groups: [
      {
        title: 'Measuring a system',
        points: [
          'Latency, throughput and bandwidth, and why you judge by p95 and p99, never the average',
          'Estimating load on the back of a page, worked through for a WhatsApp-sized app',
          'Read-heavy versus write-heavy apps, and why that choice drives the design',
        ],
      },
      {
        title: 'Growing step by step',
        points: [
          'Splitting the app into layers, then scaling up, then scaling out',
          'Load balancers: round robin, weighted, and least-loaded',
          'Stateless servers with tokens, so any server can answer any request',
          'Replicas for reads, object storage for files, queues for slow jobs',
        ],
      },
      {
        title: 'Caching, and its five new problems',
        points: [
          'Cache-aside, read-through, write-through and write-back',
          'Eviction: LRU, LFU, FIFO and TTL',
          'Race conditions, thundering herds, cache penetration, hot keys and avalanches',
          'Keeping the cache and database in sync: update the database, then delete the key',
        ],
      },
      {
        title: 'Databases at scale',
        points: [
          'Indexes, and what they cost on every write',
          'Sharding by hash, range, directory or region, and how requests find the right shard',
          'SQL or NoSQL, ACID or BASE, and when each one fits',
        ],
      },
    ],
    href: `${DRIVE}17VvXu0ofP3a8cMyJ5e6G07UMUyJAIr06`,
  },
  {
    slug: 'docker',
    name: 'Docker',
    when: 'Oct 2026',
    started: '2026-10',
    size: '13 pages',
    summary: 'Packaging an app once so it runs the same on my laptop, a teammate’s laptop and a server.',
    groups: [
      {
        title: 'What I covered',
        points: [
          'Containers versus virtual machines, and what a hypervisor does',
          'Images are the blueprint, containers are the running copy',
          'What happens between typing “docker run” and the app starting',
          'Writing a Dockerfile line by line, and why package files are copied first',
          'Port mapping, and the five network types from bridge to macvlan',
          'Docker Compose to run several services with one command',
        ],
      },
    ],
    href: `${DRIVE}1Rh7v4FFJvkFm6p0zbwzjmVkgb2-8O30q`,
  },
  {
    slug: 'javascript',
    name: 'JavaScript, under the hood',
    when: 'Sep – Oct 2026',
    started: '2026-09',
    size: '40 pages',
    summary: 'Not the syntax, but what the engine does with my code and why it sometimes surprises me.',
    groups: [
      {
        title: 'How code runs',
        points: [
          'Parsing, the syntax tree, execution contexts and the call stack',
          'Hoisting, and the temporal dead zone for let and const',
          'Why sync code runs first, then promises, then timers',
        ],
      },
      {
        title: 'The tricky parts',
        points: [
          'Closures, and pure versus impure functions',
          '“this”, arrow functions, and call, bind and apply',
          'Prototypes, classes, the new keyword and factory functions',
          'Shallow and deep copies, Symbols, and null versus undefined',
          'From callback hell to promises, promise helpers and error handling',
        ],
      },
    ],
    href: `${DRIVE}1gAfvdAnxBKcMSaYpqm4pVBET8X5aHYoB`,
  },
  {
    slug: 'html',
    name: 'HTML, properly',
    when: 'Sep 2026',
    started: '2026-09',
    size: '36 pages',
    summary: 'The questions interviewers ask about HTML, answered in my own words.',
    groups: [
      {
        title: 'What I covered',
        points: [
          'Semantic tags, and why they matter for screen readers and search engines',
          'Accessibility: ARIA labels, tabindex, and em versus i',
          'SEO: alt text, hreflang, rel="alternate" and lazy loading',
          'Forms, encoding types, and GET versus POST',
          'Scripts: defer versus async, noscript, template and canvas',
          'Data attributes, local and session storage, URL encoding and entities',
        ],
      },
    ],
    href: `${DRIVE}1-DlK6gywaDxXv7qBrl9pDjCHgbBYgFr5`,
  },
  {
    slug: 'sql',
    name: 'SQL and databases',
    when: 'Aug – Sep 2026',
    started: '2026-08',
    size: '15 chapters',
    summary: 'Databases from the first table to keeping data safe and queries fast.',
    groups: [
      {
        title: 'Chapters',
        points: [
          'Tables, data types and constraints',
          'Foreign keys and what happens on delete or update',
          'Clauses, comparison operators and functions',
          'Transactions, users and permissions',
          'Backups and restoring them',
          'Normalisation, denormalisation, indexes and views',
          'Making slow queries fast',
        ],
      },
    ],
    href: `${DRIVE}1PKCm_wavr3a31SxzwNWCLGwOeFfnLB9c`,
  },
  {
    slug: 'dsa',
    name: 'Data structures and algorithms',
    when: 'Jun – Aug 2026',
    started: '2026-06',
    size: '6 topics',
    summary: 'Where the year started: the basics of solving problems with code, and how to tell if a solution is fast.',
    groups: [
      {
        title: 'Topics',
        points: [
          'Time and space complexity',
          'Arrays and hashing',
          'Stacks and queues',
          'Linked lists',
          'Heaps',
        ],
      },
    ],
    href: `${DRIVE}1NVPX_7lX6I1BLG3dG78kXbT5LNqeWy3q`,
  },
]

const TAG_TO_TOPIC: Record<string, string> = {
  ai: 'genai', genai: 'genai', llm: 'genai', rag: 'genai', machinelearning: 'genai', openai: 'genai', agents: 'genai', mcp: 'genai',
  systemdesign: 'system-design', architecture: 'system-design', performance: 'system-design', database: 'sql', backend: 'system-design',
  docker: 'docker', devops: 'docker', kubernetes: 'docker',
  javascript: 'javascript', node: 'javascript', nodejs: 'javascript', typescript: 'javascript',
  html: 'html', css: 'html', seo: 'html',
  sql: 'sql', postgres: 'sql', mysql: 'sql',
  dsa: 'dsa', algorithms: 'dsa', datastructures: 'dsa', leetcode: 'dsa',
}

/** Note topics related to an article, by its tags, at most two. */
export function notesForTags(tags: string[]) {
  const slugs = [...new Set(tags.map((t) => TAG_TO_TOPIC[t.toLowerCase()]).filter(Boolean))]
  return slugs.map((s) => NOTE_TOPICS.find((t) => t.slug === s)!).slice(0, 2)
}
