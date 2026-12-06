// My 2026 learning recap. Each topic links to the handwritten notes in Google Drive.

const DRIVE = 'https://drive.google.com/drive/folders/'

export const NOTES_FOLDER = `${DRIVE}1NOdZ6jQmTP1m5MuWSEmDdpmSECsoDv6C`

export type NoteTopic = {
  slug: string
  name: string
  when: string
  /** ISO month the notes started, for structured data */
  started: string
  size: string
  summary: string
  /** Short index of what the notes cover */
  covered: string[]
  href: string
}

export const NOTE_TOPICS: NoteTopic[] = [
  {
    slug: 'genai',
    name: 'Generative AI',
    when: 'Oct – Dec 2026',
    started: '2026-10',
    size: '28 pages',
    summary: 'How language models work, and how to make them answer from your own documents.',
    covered: [
      'Tokens and embeddings',
      'Context windows',
      'Prompting styles',
      'Structured output',
      'RAG pipeline',
      'Query rewriting and HyDE',
      'Reranking',
      'Corrective RAG',
      'Vectorless RAG',
      'Agent memory',
      'MCP',
      'Prompt injection',
      'Guardrails',
    ],
    href: `${DRIVE}1PqP_o7d7tpMYWeoNCm7rjRHlMIs0pY5K`,
  },
  {
    slug: 'system-design',
    name: 'System design',
    when: 'Nov 2026',
    started: '2026-11',
    size: '38 pages',
    summary: 'What changes as an app grows from a hundred users to millions.',
    covered: [
      'Latency and throughput',
      'Estimating load',
      'Scaling up and out',
      'Load balancers',
      'Stateless servers',
      'Caching',
      'Cache problems',
      'Replication',
      'Queues',
      'Sharding',
      'Indexes',
      'SQL vs NoSQL',
    ],
    href: `${DRIVE}17VvXu0ofP3a8cMyJ5e6G07UMUyJAIr06`,
  },
  {
    slug: 'docker',
    name: 'Docker',
    when: 'Oct 2026',
    started: '2026-10',
    size: '13 pages',
    summary: 'Packaging an app so it runs the same everywhere.',
    covered: ['Containers vs VMs', 'Images', 'Commands', 'Dockerfile', 'Port mapping', 'Networks', 'Docker Compose'],
    href: `${DRIVE}1Rh7v4FFJvkFm6p0zbwzjmVkgb2-8O30q`,
  },
  {
    slug: 'javascript',
    name: 'JavaScript',
    when: 'Sep – Oct 2026',
    started: '2026-09',
    size: '40 pages',
    summary: 'What the engine actually does with my code.',
    covered: [
      'Execution context',
      'Call stack',
      'Hoisting',
      'Closures',
      'this, call, bind, apply',
      'Prototypes and classes',
      'Promises',
      'Event loop',
    ],
    href: `${DRIVE}1gAfvdAnxBKcMSaYpqm4pVBET8X5aHYoB`,
  },
  {
    slug: 'html',
    name: 'HTML',
    when: 'Sep 2026',
    started: '2026-09',
    size: '36 pages',
    summary: 'Common interview questions, answered in my own words.',
    covered: ['Semantic tags', 'Accessibility', 'SEO', 'Forms', 'Defer vs async', 'Web storage'],
    href: `${DRIVE}1-DlK6gywaDxXv7qBrl9pDjCHgbBYgFr5`,
  },
  {
    slug: 'sql',
    name: 'SQL and databases',
    when: 'Aug – Sep 2026',
    started: '2026-08',
    size: '15 chapters',
    summary: 'From the first table to fast queries.',
    covered: ['Tables and constraints', 'Clauses and functions', 'Transactions', 'Users', 'Backups', 'Normalisation', 'Indexes and views', 'Query optimisation'],
    href: `${DRIVE}1PKCm_wavr3a31SxzwNWCLGwOeFfnLB9c`,
  },
  {
    slug: 'dsa',
    name: 'Data structures and algorithms',
    when: 'Jun – Aug 2026',
    started: '2026-06',
    size: '6 topics',
    summary: 'Where the year started.',
    covered: ['Time and space complexity', 'Arrays', 'Hashing', 'Stacks and queues', 'Linked lists', 'Heaps'],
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

export type NoteSeo = {
  /** Page title, written the way people search for it */
  title: string
  description: string
  /** Two or three plain sentences about what the notes cover */
  intro: string
  keywords: string[]
}

export const NOTE_SEO: Record<string, NoteSeo> = {
  genai: {
    title: 'Generative AI Notes: LLMs, Prompting, RAG and AI Agents',
    description:
      'Free handwritten Generative AI notes in plain English: how LLMs work, prompt engineering, RAG pipelines, reranking, agent memory, MCP and guardrails.',
    intro:
      'These are my notes from learning how AI models work and how to build with them. They start with tokens and embeddings, move through prompting, and spend most of their pages on RAG: getting a model to answer from your own documents and fixing it when it answers badly. They end with agents, MCP and keeping AI apps safe from prompt injection.',
    keywords: ['generative AI notes', 'GenAI notes', 'RAG notes', 'LLM notes', 'prompt engineering notes', 'AI agents notes', 'MCP notes', 'handwritten AI notes'],
  },
  'system-design': {
    title: 'System Design Notes: Caching, Sharding, Load Balancing',
    description:
      'Free handwritten system design notes for beginners and interviews: scaling, load balancers, caching and its problems, replication, queues, sharding and indexes.',
    intro:
      'These notes follow one app as it grows from a hundred users to millions, and what breaks at each step. They cover measuring a system, scaling up and out, load balancers, caching (and the five problems it brings), replication, queues, sharding and database indexes, with the trade-off behind each choice.',
    keywords: ['system design notes', 'system design notes for beginners', 'system design interview notes', 'caching notes', 'sharding notes', 'load balancing notes', 'handwritten system design notes'],
  },
  docker: {
    title: 'Docker Notes: Images, Containers, Dockerfile and Compose',
    description:
      'Free handwritten Docker notes for beginners: containers vs virtual machines, images, common commands, writing a Dockerfile, port mapping, networks and Docker Compose.',
    intro:
      'These notes cover Docker from zero: what a container is and how it differs from a virtual machine, images and containers, the commands I use most, writing a Dockerfile line by line, port mapping, Docker networks and running several services with Docker Compose.',
    keywords: ['Docker notes', 'Docker notes for beginners', 'Dockerfile notes', 'Docker Compose notes', 'DevOps notes', 'handwritten Docker notes'],
  },
  javascript: {
    title: 'JavaScript Notes: Event Loop, Closures, Promises, Hoisting',
    description:
      'Free handwritten JavaScript notes on how JS really works: execution context, call stack, hoisting, closures, this, call/bind/apply, prototypes, promises and the event loop.',
    intro:
      'These notes are about what the JavaScript engine does with your code, the parts that come up in interviews and in real bugs. They cover execution context and the call stack, hoisting, closures, how "this" works, call, bind and apply, prototypes and classes, promises and the event loop.',
    keywords: ['JavaScript notes', 'JavaScript interview notes', 'event loop notes', 'closures notes', 'promises notes', 'hoisting notes', 'handwritten JavaScript notes'],
  },
  html: {
    title: 'HTML Interview Questions and Notes: Semantics, SEO, Forms',
    description:
      'Free handwritten HTML notes and interview questions with answers: semantic tags, accessibility and ARIA, SEO basics, forms, defer vs async and web storage.',
    intro:
      'These notes answer the HTML questions interviewers actually ask, in my own words. They cover semantic tags, accessibility and ARIA, SEO basics like alt text and hreflang, forms and how their data is sent, defer versus async, and local and session storage.',
    keywords: ['HTML notes', 'HTML interview questions', 'HTML interview questions and answers', 'semantic HTML notes', 'handwritten HTML notes'],
  },
  sql: {
    title: 'SQL Notes: Queries, Transactions, Indexes, Normalisation',
    description:
      'Free handwritten SQL notes in 15 chapters: tables and constraints, clauses and functions, transactions, users, backups, normalisation, indexes, views and query optimisation.',
    intro:
      'These notes take SQL from the first table to fast queries, in fifteen chapters. They cover tables, data types and constraints, foreign keys, clauses and functions, transactions, users and permissions, backups, normalisation, indexes and views, and making slow queries fast.',
    keywords: ['SQL notes', 'SQL notes for beginners', 'DBMS notes', 'database notes', 'normalisation notes', 'handwritten SQL notes'],
  },
  dsa: {
    title: 'DSA Notes: Arrays, Hashing, Linked Lists, Stacks, Heaps',
    description:
      'Free handwritten DSA notes for beginners: time and space complexity, arrays, hashing, stacks and queues, linked lists and heaps.',
    intro:
      'This is where my year started: the basics of solving problems with code and telling whether a solution is fast. The notes cover time and space complexity, arrays, hashing, stacks and queues, linked lists and heaps.',
    keywords: ['DSA notes', 'data structures notes', 'DSA notes for beginners', 'time complexity notes', 'linked list notes', 'handwritten DSA notes'],
  },
}

export function topicBySlug(slug: string) {
  const t = NOTE_TOPICS.find((x) => x.slug === slug)
  return t ? { ...t, seo: NOTE_SEO[slug] } : null
}

/** Article tags that belong to a topic, for "related articles". */
export function articleMatchesTopic(tags: string[], slug: string) {
  return tags.some((t) => TAG_TO_TOPIC[t.toLowerCase()] === slug)
}
