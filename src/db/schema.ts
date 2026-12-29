import { boolean, date, index, pgTable, primaryKey, text, timestamp } from 'drizzle-orm/pg-core'

const at = (name: string) => timestamp(name, { withTimezone: true })

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: at('created_at').notNull().defaultNow(),
  updatedAt: at('updated_at').notNull().defaultNow(),
})

export const session = pgTable(
  'session',
  {
    id: text('id').primaryKey(),
    expiresAt: at('expires_at').notNull(),
    token: text('token').notNull().unique(),
    createdAt: at('created_at').notNull().defaultNow(),
    updatedAt: at('updated_at').notNull().defaultNow(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
  },
  (t) => [index('session_user_id_idx').on(t.userId)],
)

export const account = pgTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: at('access_token_expires_at'),
    refreshTokenExpiresAt: at('refresh_token_expires_at'),
    scope: text('scope'),
    password: text('password'),
    createdAt: at('created_at').notNull().defaultNow(),
    updatedAt: at('updated_at').notNull().defaultNow(),
  },
  (t) => [index('account_user_id_idx').on(t.userId)],
)

export const verification = pgTable(
  'verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: at('expires_at').notNull(),
    createdAt: at('created_at').notNull().defaultNow(),
    updatedAt: at('updated_at').notNull().defaultNow(),
  },
  (t) => [index('verification_identifier_idx').on(t.identifier)],
)

export const classes = pgTable(
  'classes',
  {
    id: text('id').primaryKey(),
    track: text('track').notNull(),
    date: date('date', { mode: 'string' }).notNull(),
    title: text('title').notNull(),
    status: text('status').$type<'live' | 'recording' | 'missed' | 'off'>(),
    markedAt: at('marked_at'),
  },
  (t) => [index('classes_date_idx').on(t.date)],
)

export const classWork = pgTable(
  'class_work',
  {
    classId: text('class_id')
      .notNull()
      .references(() => classes.id, { onDelete: 'cascade' }),
    kind: text('kind').$type<'notes' | 'blog' | 'assignment'>().notNull(),
    state: text('state').$type<'done' | 'none'>().notNull(),
    url: text('url'),
    updatedAt: at('updated_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.classId, t.kind] })],
)

export const work = pgTable(
  'work',
  {
    id: text('id').primaryKey(),
    kind: text('kind').$type<'notes' | 'blog' | 'assignment'>().notNull(),
    title: text('title').notNull(),
    url: text('url'),
    date: date('date', { mode: 'string' }).notNull(),
    classId: text('class_id').references(() => classes.id, { onDelete: 'set null' }),
    createdAt: at('created_at').notNull().defaultNow(),
  },
  (t) => [index('work_date_idx').on(t.date)],
)

export const gymDays = pgTable('gym_days', {
  date: date('date', { mode: 'string' }).primaryKey(),
  status: text('status').$type<'done' | 'rest' | 'missed'>().notNull(),
  parts: text('parts').array().notNull().default([]),
  updatedAt: at('updated_at').notNull().defaultNow(),
})

export const goals = pgTable('goals', {
  key: text('key').primaryKey(),
  text: text('text').notNull(),
  updatedAt: at('updated_at').notNull().defaultNow(),
})

export const topicProgress = pgTable('topic_progress', {
  topicId: text('topic_id').primaryKey(),
  doneAt: at('done_at').notNull().defaultNow(),
})

export const posts = pgTable(
  'posts',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    tags: text('tags').array().notNull().default([]),
    cover: text('cover'),
    body: text('body').notNull().default(''),
    status: text('status').$type<'draft' | 'published'>().notNull().default('draft'),
    publishedAt: at('published_at'),
    createdAt: at('created_at').notNull().defaultNow(),
    updatedAt: at('updated_at').notNull().defaultNow(),
  },
  (t) => [index('posts_status_published_idx').on(t.status, t.publishedAt)],
)

export const images = pgTable('images', {
  id: text('id').primaryKey(),
  type: text('type').notNull(),
  data: text('data').notNull(),
  createdAt: at('created_at').notNull().defaultNow(),
})

export const views = pgTable(
  'views',
  {
    page: text('page').notNull(),
    visitor: text('visitor').notNull(),
    viewedAt: at('viewed_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.page, t.visitor] })],
)

export const answers = pgTable(
  'answers',
  {
    postId: text('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    blockId: text('block_id').notNull(),
    voter: text('voter').notNull(),
    choice: text('choice').notNull(),
    createdAt: at('created_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.postId, t.blockId, t.voter] })],
)
