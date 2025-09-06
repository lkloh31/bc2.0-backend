DROP TABLE IF EXISTS ai_conversations CASCADE;
DROP TABLE IF EXISTS ai_preferences CASCADE;
DROP TABLE IF EXISTS game_scores CASCADE;
DROP TABLE IF EXISTS journal_entries CASCADE;
DROP TABLE IF EXISTS map CASCADE;
DROP TABLE IF EXISTS news CASCADE;
DROP TABLE IF EXISTS daily_items CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS mood_entries CASCADE;

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  location TEXT,
  created_at TIMESTAMPTZ
);

CREATE TABLE categories (
  id serial PRIMARY KEY,
  name TEXT NOT NULL,
  feature_type TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  user_id INT REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE daily_items (
  id serial PRIMARY KEY,
  title TEXT NOT NULL,
  url TEXT,
  description TEXT,
  is_favorite BOOLEAN,
  category_id INT REFERENCES categories(id) ON DELETE CASCADE,
  user_id INT REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE journal_entries (
  id serial PRIMARY KEY,
  entry_timestamp DATE,
  title TEXT,
  content TEXT,
  -- image,
  tags TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  category_id INT REFERENCES categories(id) ON DELETE CASCADE,
  user_id INT REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE map (
  id serial PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT,
  latitude DECIMAL NOT NULL,
  longitude DECIMAL NOT NULL,
  location_type TEXT DEFAULT 'been_there',
  notes TEXT,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  visited_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  category_id INT REFERENCES categories(id) ON DELETE CASCADE,
  user_id INT REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE game_scores (
  id           SERIAL PRIMARY KEY,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_key     TEXT    NOT NULL CHECK (game_key IN ('reaction','memory')),
  best_time_ms INTEGER NOT NULL,
  attempts     INTEGER NOT NULL DEFAULT 1,
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, game_key)
);

CREATE TABLE mood_entries (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mood_value INTEGER NOT NULL CHECK (mood_value BETWEEN 1 AND 8), 
  mood_date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, mood_date)
);

CREATE TABLE ai_conversations (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  conversation_id TEXT NOT NULL,
  message_role TEXT NOT NULL CHECK (message_role IN ('user', 'assistant', 'system')),
  message_content TEXT NOT NULL,
  tokens_used INTEGER DEFAULT 0,
  context_included BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ai_conversations_user_conversation ON ai_conversations(user_id, conversation_id);
CREATE INDEX idx_ai_conversations_user_created ON ai_conversations(user_id, created_at);

CREATE TABLE ai_preferences (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  preference_key TEXT NOT NULL,
  preference_value JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, preference_key)
);