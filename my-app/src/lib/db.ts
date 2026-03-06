import fs from 'fs';
import path from 'path';
import { Database, ScheduledPost, TikTokAccount } from '@/types';

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

function ensureDbFile(): void {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const empty: Database = { account: null, posts: [] };
    fs.writeFileSync(DB_PATH, JSON.stringify(empty, null, 2));
  }
}

export function readDb(): Database {
  ensureDbFile();
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw) as Database;
  } catch {
    const empty: Database = { account: null, posts: [] };
    return empty;
  }
}

function writeDb(db: Database): void {
  ensureDbFile();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

// Account
export function getAccount(): TikTokAccount | null {
  return readDb().account;
}

export function saveAccount(account: TikTokAccount): void {
  const db = readDb();
  db.account = account;
  writeDb(db);
}

export function clearAccount(): void {
  const db = readDb();
  db.account = null;
  writeDb(db);
}

// Posts
export function getPosts(): ScheduledPost[] {
  return readDb().posts;
}

export function getPost(id: string): ScheduledPost | undefined {
  return readDb().posts.find((p) => p.id === id);
}

export function savePost(post: ScheduledPost): void {
  const db = readDb();
  const idx = db.posts.findIndex((p) => p.id === post.id);
  if (idx >= 0) {
    db.posts[idx] = post;
  } else {
    db.posts.unshift(post);
  }
  writeDb(db);
}

export function deletePost(id: string): boolean {
  const db = readDb();
  const before = db.posts.length;
  db.posts = db.posts.filter((p) => p.id !== id);
  writeDb(db);
  return db.posts.length < before;
}

export function getDuePosts(): ScheduledPost[] {
  const now = new Date();
  return readDb().posts.filter((p) => {
    if (p.status !== 'scheduled') return false;
    if (!p.scheduledAt) return false;
    return new Date(p.scheduledAt) <= now;
  });
}
