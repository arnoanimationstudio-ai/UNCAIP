-- Cloudflare D1 (SQLite) Schema for EulerLab Academic AI Assistant
-- Privacy Rule: Stores ONLY plain-text conversation prompts and AI text responses.
-- Binary files, images, and attachments are strictly excluded by schema and worker validation.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  phone TEXT DEFAULT '',
  display_name TEXT NOT NULL DEFAULT 'Mathematics Scholar',
  preferred_lang TEXT NOT NULL DEFAULT 'en' CHECK (preferred_lang IN ('en', 'fa')),
  preferred_theme TEXT NOT NULL DEFAULT 'light' CHECK (preferred_theme IN ('light', 'dark', 'christmas')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_login_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS chats (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  model_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_chats_user_updated ON chats(user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  chat_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content_text TEXT NOT NULL,
  model_id TEXT,
  estimated_tokens INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_messages_chat_created ON messages(chat_id, created_at ASC);

CREATE TABLE IF NOT EXISTS usage_quotas (
  user_id TEXT PRIMARY KEY,
  period_ym TEXT NOT NULL,
  messages_sent INTEGER NOT NULL DEFAULT 0,
  tokens_used INTEGER NOT NULL DEFAULT 0,
  monthly_message_limit INTEGER NOT NULL DEFAULT 300,
  monthly_token_limit INTEGER NOT NULL DEFAULT 250000,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tickets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  subject TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('proof_bug', 'account', 'feature_request', 'academic_feedback')),
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'resolved')),
  admin_reply TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_tickets_user_created ON tickets(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_fa TEXT NOT NULL,
  body_en TEXT NOT NULL,
  body_fa TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'academic' CHECK (category IN ('academic', 'model_update', 'system')),
  published_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Seed initial academic announcements
INSERT OR IGNORE INTO announcements (id, title_en, title_fa, body_en, body_fa, category, published_at)
VALUES
  (
    'ann-1',
    'Fall Semester Real Analysis & PDE Assistant Pack',
    'بسته دستیار پژوهشی آنالیز حقیقی و معادلات دیفرانسیل جزئی',
    'All Mathematics and Applications students now have streaming LaTeX proof checking across Meta Llama 3.3, Google Gemma 3, and Qwen 2.5 Coder.',
    'تمامی دانشجویان رشته ریاضی و کاربردها اکنون به بررسی برهان‌های ریاضی با رندر زنده LaTeX روی مدل‌های رایگان دسترسی دارند.',
    'academic',
    '2026-12-01T09:00:00Z'
  ),
  (
    'ann-2',
    'DeepSeek R1 & Qwen 2.5 Math Reasoning Added',
    'افزوده شدن مدل‌های استدلال ریاضی DeepSeek R1 و Qwen 2.5',
    'Switch models directly in the workspace header for symbolic derivations, numerical methods in Python/MATLAB, and theorem verification.',
    'برای اثبات‌های نمادین، روش‌های عددی در پایتون و متلب و بررسی قضایا می‌توانید مدل هوش مصنوعی را مستقیماً از نوار بالا تغییر دهید.',
    'model_update',
    '2026-12-05T14:30:00Z'
  ),
  (
    'ann-3',
    'Text-Only Academic Privacy Guarantee',
    'تضمین حریم خصوصی و ذخیره‌سازی صرفاً متنی گفتگوها',
    'Per university data governance rules, only plain-text prompts and responses are persisted in Cloudflare D1; no files or binary uploads are ever stored.',
    'مطابق قوانین حریم خصوصی دانشگاه، تنها متن خالص پرسش و پاسخ‌ها در پایگاه داده ذخیره می‌شود و هیچ فایل یا تصویر باینری نگهداری نمی‌گردد.',
    'system',
    '2026-12-09T11:15:00Z'
  );
