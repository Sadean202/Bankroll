-- =====================================================
-- BankrollPro - Supabase Database Schema
-- =====================================================
-- Jalankan SQL ini di Supabase SQL Editor (https://supabase.com/dashboard)
-- =====================================================

-- 1. Tabel profil pengguna (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  currency TEXT DEFAULT 'IDR',
  default_stake_pct NUMERIC DEFAULT 5,
  theme TEXT DEFAULT 'dark',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel bankroll
CREATE TABLE IF NOT EXISTS bankrolls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  initial_balance NUMERIC NOT NULL DEFAULT 0,
  current_balance NUMERIC NOT NULL DEFAULT 0,
  currency TEXT DEFAULT 'IDR',
  color TEXT DEFAULT '#6366f1',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel taruhan
CREATE TABLE IF NOT EXISTS bets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  bankroll_id UUID REFERENCES bankrolls(id) ON DELETE CASCADE NOT NULL,
  event_name TEXT NOT NULL,
  sport TEXT,
  bet_type TEXT,
  odds NUMERIC NOT NULL,
  stake NUMERIC NOT NULL,
  result TEXT CHECK (result IN ('won', 'lost', 'pending', 'void')) DEFAULT 'pending',
  profit_loss NUMERIC DEFAULT 0,
  notes TEXT,
  placed_at TIMESTAMPTZ DEFAULT NOW(),
  settled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Indexes
CREATE INDEX idx_bets_user ON bets(user_id);
CREATE INDEX idx_bets_bankroll ON bets(bankroll_id);
CREATE INDEX idx_bets_placed ON bets(placed_at DESC);
CREATE INDEX idx_bankrolls_user ON bankrolls(user_id);

-- 5. Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bankrolls ENABLE ROW LEVEL SECURITY;
ALTER TABLE bets ENABLE ROW LEVEL SECURITY;

-- Profiles: user can only see/edit their own
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Bankrolls: user can only manage their own
CREATE POLICY "Users can view own bankrolls" ON bankrolls FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create bankrolls" ON bankrolls FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own bankrolls" ON bankrolls FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own bankrolls" ON bankrolls FOR DELETE USING (auth.uid() = user_id);

-- Bets: user can only manage their own
CREATE POLICY "Users can view own bets" ON bets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create bets" ON bets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own bets" ON bets FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own bets" ON bets FOR DELETE USING (auth.uid() = user_id);

-- 6. Trigger: auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, username) VALUES (NEW.id, NEW.raw_user_meta_data->>'username');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
