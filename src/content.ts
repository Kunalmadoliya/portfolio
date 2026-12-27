export const PROFILE = {
  name: 'Kunal Madoliya',
  email: 'madoliyakunal2005@gmail.com',
  cv: '/kunalmadoliya-resume.pdf',
  avatar: '/kunal-pixel.webp',
  avatarHero: '/kunal-pixel-288.webp',
  avatarSmall: '/kunal-pixel-108.webp',
  github: 'https://github.com/Kunalmadoliya',
  githubUser: 'Kunalmadoliya',
  linkedin: 'https://www.linkedin.com/in/kunal-madoliya-0378133b4/',
  x: 'https://x.com/Kunalmadoliya',
  xHandle: '@Kunalmadoliya',
  devto: 'https://dev.to/kunal_dev',
  devtoUser: 'kunal_dev',
}

export const MANUAL_STATS = {
  blogViews: '2k+',
  xFollowers: 266 as number | null,
  xFollowing: 70 as number | null,
  linkedinFollowers: 442 as number | null,
  linkedinConnections: 410 as number | null,
}

export type Stage = { name: string; detail: string }

export type Project = {
  slug: string
  name: string
  summary: string
  kind: string
  why: string
  pipeline: Stage[]
  results: string[]
  preview: string
  demo?: string
  code?: string
}

export const PROJECTS: Project[] = [
  {
    slug: 'joblessly',
    name: 'Joblessly',
    summary: 'Find a company’s HR email and phone number, then write to them from your own Gmail.',
    kind: 'AI job search',
    why: 'Job portals turn most freshers away before a person reads a word, and referrals need contacts most people don’t have. A call or a direct email still works, but finding the right person takes hours. Joblessly does the finding.',
    pipeline: [
      { name: 'Search', detail: 'Type a company name or website' },
      { name: 'Read', detail: 'Reads its contact, careers, about and team pages' },
      { name: 'Label', detail: 'Marks every contact as Official, Web or Guessed' },
      { name: 'Write', detail: 'AI drafts a short email using only facts from your resume' },
      { name: 'Send', detail: 'You edit it, and it goes out from your own Gmail' },
      { name: 'Follow up', detail: 'Reminds you to call back, with the number ready' },
    ],
    results: [
      'Shows the page each email and phone number came from.',
      'Nothing is sent until you press send, and it can’t read your inbox.',
      'Free to start. Paid passes last 30 days and never renew on their own.',
    ],
    preview: '/previews/joblessly.webp',
    demo: 'https://joblessly.kunalmadoliya.me',
    code: 'https://github.com/Kunalmadoliya/Joblessly',
  },
  {
    slug: 'policyextract',
    name: 'PolicyExtract',
    summary: 'Ask a question about a company policy and get the answer with the exact page.',
    kind: 'Document Q&A',
    why: 'At my internship I was handed a thick policy booklet that nobody wanted to read. So I built an app you can just ask. It answers from the documents and shows the clause and page it used, so you can check it.',
    pipeline: [
      { name: 'Safety check', detail: 'Stops questions that try to trick the AI' },
      { name: 'Understand', detail: 'Small talk gets a quick reply, real questions go on' },
      { name: 'Rephrase', detail: 'Asks the question a few different ways to find more' },
      { name: 'Search', detail: 'Looks only inside your own private documents' },
      { name: 'Merge', detail: 'Combines the results from every version of the question' },
      { name: 'Re-rank', detail: 'A second model puts the best passages on top' },
      { name: 'Answer', detail: 'Writes the reply live, using only those passages' },
      { name: 'Cite', detail: 'Every claim points to its clause and page' },
      { name: 'Double-check', detail: 'Blocks any claim the documents don’t support' },
    ],
    results: [
      'Works with scanned PDFs too. I made reading scanned pages about 3x faster: a 4-page scan went from 13.5s to 4s.',
      'Each person’s documents are kept in their own private space.',
      'Also turns a one-paragraph idea into a 7-slide pitch deck with pictures, in about 20–30 seconds for about $0.04.',
    ],
    preview: '/previews/policyextract.webp',
    demo: 'https://company.kunalmadoliya.me',
    code: 'https://github.com/Kunalmadoliya/pitch-deck',
  },
  {
    slug: 'fillthform',
    name: 'FillTheForm',
    summary: 'Type one sentence and get a complete form, ready to share.',
    kind: 'AI form builder',
    why: 'Google Forms felt cluttered, and adding every question by hand took forever. So I built my own form builder, and then made the AI write the whole form for you.',
    pipeline: [
      { name: 'Describe', detail: 'You write what the form is for, in one line' },
      { name: 'Queue', detail: 'The request runs in the background, so nothing freezes' },
      { name: 'Generate', detail: 'The AI picks the questions and the right field types' },
      { name: 'Check', detail: 'Every field is checked against what the builder supports' },
      { name: 'Save', detail: 'You get an editable form you can publish and share' },
    ],
    results: [
      'Editing a live form never breaks old answers: every publish saves its own version.',
      'Share links, live view and submission counts, and a page to read every response.',
      'Fair-use limits built in: 10 AI forms per person per day, up to 100 fields each.',
    ],
    preview: '/previews/ftheform.webp',
    demo: 'https://ftheform.kunalmadoliya.me',
    code: 'https://github.com/Kunalmadoliya/ftheform',
  },
  {
    slug: 'copypen',
    name: 'CopyPenLM',
    summary: 'A study space that answers from your own PDFs, links and videos.',
    kind: 'AI study space',
    why: 'My study material was spread across PDFs, websites and YouTube, and normal chatbots gave answers I couldn’t trace back to anything. So I built a place where you add your sources and every answer points back to them.',
    pipeline: [
      { name: 'Add', detail: 'PDFs, websites, YouTube videos, text or Markdown' },
      { name: 'Read', detail: 'Pulls the text out in the background, retrying on failure' },
      { name: 'Split', detail: 'Cuts it into small overlapping pieces' },
      { name: 'Index', detail: 'Stores the pieces so they can be found by meaning' },
      { name: 'Answer', detail: 'Finds the best pieces and replies with citations' },
    ],
    results: [
      'Remembers you between sessions, and can search the web when your sources run out.',
      'Makes 6 kinds of study material for you: summaries, takeaways, flashcards, quizzes, mind maps and reports.',
    ],
    preview: '/previews/copypen.webp',
    code: 'https://github.com/Kunalmadoliya/copy-pen-lm',
  },
  {
    slug: 'almostfiesta',
    name: 'AlmostFiesta',
    summary: 'Asks three AI models the same question and lets a judge pick the best answer.',
    kind: 'AI judge',
    why: 'Picking an AI model is usually a guess. I wanted to see the answers side by side and have them scored the same way every time.',
    pipeline: [
      { name: 'Ask', detail: 'You type one question' },
      { name: 'Fan out', detail: 'Three different models answer at the same time' },
      { name: 'Judge', detail: 'A fourth model scores accuracy, clarity and completeness' },
      { name: 'Decide', detail: 'You see the winner, the scores and the reason' },
    ],
    results: ['All three answers come back in parallel, so comparing costs no extra waiting.'],
    preview: '/previews/almostfiesta.webp',
    demo: 'https://judge-app-teal.vercel.app',
    code: 'https://github.com/Kunalmadoliya/judgeApp',
  },
  {
    slug: 'gitwiki',
    name: 'GitWiki',
    summary: 'Paste a GitHub link and ask questions about the code.',
    kind: 'Code Q&A',
    why: 'Joining a new codebase means reading hundreds of files. The answers are already in the code; they just need to be easy to find.',
    pipeline: [
      { name: 'Check', detail: 'Makes sure the repository can be read' },
      { name: 'Fetch', detail: 'Downloads the files that matter' },
      { name: 'Split', detail: 'Cuts the code into searchable pieces' },
      { name: 'Index', detail: 'Stores them so they can be found by meaning' },
      { name: 'Answer', detail: 'Replies from the code, once indexing is done' },
    ],
    results: [
      'Shows real progress while indexing: which stage, how many files, how many pieces.',
      'Picks up where it left off if the server restarts. Works with private repositories too.',
    ],
    preview: '/previews/gitwiki.webp',
    code: 'https://github.com/Kunalmadoliya/Git-wikki',
  },
  {
    slug: 'voice',
    name: 'Voice agent',
    summary: 'Talk to an AI in English or Hinglish and hear it reply fast.',
    kind: 'Voice AI',
    why: 'Voice assistants feel slow when they wait for the full answer before speaking. I wanted one that starts replying almost right away.',
    pipeline: [
      { name: 'Listen', detail: 'Records your voice in the browser' },
      { name: 'Transcribe', detail: 'Turns speech into text on my own GPU' },
      { name: 'Think', detail: 'The AI replies word by word' },
      { name: 'Split', detail: 'Cuts the reply into sentences as they arrive' },
      { name: 'Speak', detail: 'Each finished sentence can be spoken right away' },
    ],
    results: ['Understands Hinglish, and writes it back in English letters.'],
    preview: '/previews/voice.webp',
    code: 'https://github.com/Kunalmadoliya/real-voice-agent',
  },
  {
    slug: 'persona',
    name: 'Persona',
    summary: 'Chat with AI versions of coding teachers, in their own teaching style.',
    kind: 'AI personas',
    why: 'A normal chatbot answers like nobody in particular. I wanted answers that sound like the teachers I learned from, with links to their videos.',
    pipeline: [
      { name: 'Ask', detail: 'Pick a teacher and ask a question' },
      { name: 'Persona', detail: 'The AI takes on that teacher’s style' },
      { name: 'Search', detail: 'Looks up their YouTube videos when useful' },
      { name: 'Answer', detail: 'Replies in their voice, with videos to watch' },
    ],
    results: ['The AI decides on its own when a video would help, and fetches it.'],
    preview: '/previews/persona.webp',
    demo: 'https://persona.kunalmadoliya.me',
    code: 'https://github.com/Kunalmadoliya/persona',
  },
  {
    slug: 'nexus',
    name: 'Nexus AI',
    summary: 'A full chat app, like ChatGPT, with live replies and saved chats.',
    kind: 'AI chat',
    why: 'The basics every AI product needs, built properly: fast streaming replies, chat history, and answers that can show code, math and diagrams.',
    pipeline: [
      { name: 'Send', detail: 'You send a message' },
      { name: 'Stream', detail: 'The reply appears word by word' },
      { name: 'Render', detail: 'Code, math and diagrams display as they arrive' },
      { name: 'Save', detail: 'The chat is stored so you can come back to it' },
    ],
    results: ['Handles half-finished code blocks and diagrams while the reply is still coming in.'],
    preview: '/previews/nexus.webp',
    demo: 'https://chatgpt.kunalmadoliya.me/',
    code: 'https://github.com/Kunalmadoliya/chatGpt-clone',
  },
  {
    slug: 'pr-inspector',
    name: 'PR Inspector',
    summary: 'Reviews a GitHub pull request with AI and comments on the exact lines.',
    kind: 'AI code review',
    why: 'Code review takes time, and a lot of it goes on small mistakes a machine can catch. This does the first pass, so people can spend their time on the bigger decisions.',
    pipeline: [
      { name: 'Open', detail: 'Someone opens a pull request on GitHub' },
      { name: 'Verify', detail: 'Checks that the message really came from GitHub' },
      { name: 'Read', detail: 'Gets only the lines that changed' },
      { name: 'Review', detail: 'AI looks for bugs and security risks' },
      { name: 'Comment', detail: 'Posts what it found next to the code' },
    ],
    results: ['Works inside GitHub, so there is no new tool to check.'],
    preview: '/previews/prinspector.webp',
    demo: 'https://coderabbit-blue.vercel.app',
    code: 'https://github.com/Kunalmadoliya/PR-Inspector',
  },
  {
    slug: 'platter',
    name: 'Platter',
    summary: 'A food ordering app that tests two checkouts and keeps the better one.',
    kind: 'Hackathon',
    why: 'Built for the Flagsmith Toggle Wars hackathon. I wanted to answer one question properly: do more people order when checkout takes one step instead of two?',
    pipeline: [
      { name: 'Split', detail: 'Half the customers see a one-step checkout, half see two steps' },
      { name: 'Record', detail: 'Counts a person only when the cart is really on screen' },
      { name: 'Order', detail: 'The server records each order, so it can’t be faked' },
      { name: 'Compare', detail: 'The admin page shows how both versions are doing' },
      { name: 'Ship', detail: 'One button gives the winner to everyone' },
    ],
    results: [
      'The admin can pause all ordering or switch features off without a new release.',
      'The test ran on 2,000 simulated customers, not real ones.',
    ],
    preview: '/previews/platter.webp',
    code: 'https://github.com/Kunalmadoliya/hackathon',
  },
  {
    slug: 'spamurai',
    name: 'Spamurai',
    summary: 'One place for your Gmail and calendar, with an AI assistant. Still in progress.',
    kind: 'Hackathon',
    why: 'Email, calendar and AI tools all live in different tabs. I wanted one place where you can just say what you need.',
    pipeline: [
      { name: 'Sign in', detail: 'Use your email or Google account' },
      { name: 'Connect', detail: 'Link your Gmail' },
      { name: 'Ask', detail: 'Tell the assistant what you need in plain words' },
      { name: 'Act', detail: 'It works with your email and calendar for you' },
    ],
    results: ['Sign-in and connecting Gmail are done. Calendar and inbox sync are still being built.'],
    preview: '/previews/spamurai.webp',
    code: 'https://github.com/Kunalmadoliya/corsair-hackathon',
  },
]

export type ClientWork = {
  name: string
  role: string
  when: string
  what: string
  points: string[]
  href?: string
  hrefLabel?: string
  preview?: string
  shotNote?: string
}

export const CLIENT_WORK: ClientWork[] = [
  {
    name: 'Singaway Career',
    role: 'Freelance',
    when: 'May – Jun 2026',
    what: 'The website for a Singapore work-permit and visa consultancy, built to bring in leads.',
    points: [
      'Cut image sizes by 93%, from 4.96 MB to 0.36 MB, so the site loads fast.',
      'Set it up to show up in Google and in AI search tools like ChatGPT and Perplexity.',
    ],
    href: 'https://www.singawaycareer.com',
    hrefLabel: 'Visit singawaycareer.com',
    preview: '/previews/singaway.webp',
  },
  {
    name: 'Dairyfy',
    role: 'Freelance',
    when: '2026',
    what: 'The brand and investor website for a startup that delivers farm-fresh milk to homes.',
    points: [
      'Seven sections that tell the story, from the farms to the investor pitch.',
      'Smooth scroll animations, counting numbers and an animated milk-wave hero.',
    ],
    href: 'https://www.dairyfy.me',
    hrefLabel: 'Visit dairyfy.me',
    preview: '/previews/dairyfy.webp',
  },
  {
    name: 'Nimit Technologies',
    role: 'Internship',
    when: 'Nov 2026 – Jan 2027',
    what: 'Custom web apps for businesses whose work doesn’t fit off-the-shelf software.',
    points: [
      'Nimit is an Authorized Zoho Partner that builds CRM, ERP and automation tools.',
      'I work on the whole app: the screens, the server and the database. The apps are private, so I can’t link them.',
    ],
    href: 'https://nimittech.com',
    hrefLabel: 'Visit nimittech.com',
    preview: '/previews/nimit.webp',
    shotNote: 'Nimit’s website',
  },
]

export type Certificate = {
  name: string
  issuer: string
  year: string
  note: string
  verify: string
  image: string
  thumb: string
  tiny: string
}

export const CERTIFICATES: Certificate[] = [
  {
    name: 'GenAI with JavaScript',
    issuer: 'ChaiCode',
    year: '2026',
    note: 'Building AI apps with JavaScript: prompting, RAG, agents and guardrails.',
    verify: 'https://courses.chaicode.com/learn/certificate/10355358-270594',
    image: '/certificates/genai-with-javascript-2026.webp',
    thumb: '/certificates/genai-with-javascript-2026-600.webp',
    tiny: '/certificates/genai-with-javascript-2026-240.webp',
  },
  {
    name: 'Full Stack Web Development Cohort',
    issuer: 'ChaiCode',
    year: '2026',
    note: 'A hands-on program covering the whole web stack, from the browser to the database.',
    verify: 'https://courses.chaicode.com/learn/certificate/10355358-250927',
    image: '/certificates/web-dev-cohort-2026.webp',
    thumb: '/certificates/web-dev-cohort-2026-600.webp',
    tiny: '/certificates/web-dev-cohort-2026-240.webp',
  },
]

export const UPCOMING_CERTIFICATES = [
  {
    name: 'Software Development Cohort',
    short: 'Software Dev',
    issuer: 'ChaiCode',
    starts: 'starts 16 Jan 2027',
    href: 'https://www.chaicode.com/cohorts/software-dev',
  },
  {
    name: 'System Design Cohort',
    short: 'System Design',
    issuer: 'ChaiCode',
    starts: 'starts 1 Feb 2027',
    href: 'https://www.chaicode.com/cohorts/system-design',
  },
]

export type Job = {
  when: string
  title: string
  org: string
  note: string
  href?: string
  preview?: string
}

export const EXPERIENCE: Job[] = [
  {
    when: 'Nov 2026 – Jan 2027',
    title: 'Software Development Engineer Intern',
    org: 'Nimit Technologies',
    href: 'https://nimittech.com',
    preview: '/previews/nimit.webp',
    note: 'I build web apps for businesses whose work doesn’t fit off-the-shelf software, from the screens people use to the server and the database behind them.',
  },
  {
    when: 'May – Jun 2026',
    title: 'Frontend Developer',
    org: 'Singaway Career, freelance',
    note: 'Built and launched their website. See it above in my freelance work.',
    href: 'https://www.singawaycareer.com',
    preview: '/previews/singaway.webp',
  },
  {
    when: '2026',
    title: 'Frontend Developer',
    org: 'Dairyfy, freelance',
    note: 'Built their brand and investor website. See it above in my freelance work.',
    href: 'https://www.dairyfy.me',
    preview: '/previews/dairyfy.webp',
  },
  {
    when: '2023 – 2027',
    title: 'B.Tech, Information Technology',
    org: 'Dr. Akhilesh Das Gupta Institute of Professional Studies, New Delhi',
    note: 'Graduating in 2027.',
  },
]
