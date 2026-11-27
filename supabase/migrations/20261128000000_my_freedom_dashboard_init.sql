-- ====================================================================
-- MY FREEDOM DASHBOARD 2031 — PRODUCTION DATABASE SCHEMA
-- Version: 1.0 (MVP)
-- Architecture: Multi-currency, Row Level Security, Strict Separation of Business & Personal
-- ====================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS
DO $$ BEGIN
  CREATE TYPE currency_code AS ENUM ('USD', 'GBP', 'THB');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE lead_stage AS ENUM (
    'new_lead',
    'researched',
    'contacted',
    'follow_up',
    'discovery_call',
    'proposal_sent',
    'negotiation',
    'won',
    'lost'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE goal_status AS ENUM ('not_started', 'in_progress', 'completed', 'on_hold');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE priority_level AS ENUM ('low', 'medium', 'high', 'critical');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 3. PROFILES & USER SETTINGS
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reporting_currency currency_code NOT NULL DEFAULT 'USD',
  supported_currencies currency_code[] NOT NULL DEFAULT ARRAY['USD', 'GBP', 'THB']::currency_code[],
  fx_update_preference TEXT NOT NULL DEFAULT 'automatic_with_fallback', -- 'automatic', 'manual', 'automatic_with_fallback'
  timezone TEXT NOT NULL DEFAULT 'UTC',
  date_format TEXT NOT NULL DEFAULT 'YYYY-MM-DD',
  theme TEXT NOT NULL DEFAULT 'warm_ivory',
  monthly_net_income_target NUMERIC(15,2) NOT NULL DEFAULT 10000.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_settings UNIQUE (user_id)
);

-- 4. CURRENCY & EXCHANGE RATES
CREATE TABLE IF NOT EXISTS exchange_rates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  from_currency currency_code NOT NULL,
  to_currency currency_code NOT NULL DEFAULT 'USD',
  rate NUMERIC(18,6) NOT NULL,
  source TEXT NOT NULL, -- 'automatic_api', 'manual_entry', 'user_override'
  retrieval_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_exchange_rates_pair ON exchange_rates(user_id, from_currency, to_currency, retrieval_date DESC);

-- 5. FINANCIAL ACCOUNTS
CREATE TABLE IF NOT EXISTS accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  account_type TEXT NOT NULL, -- 'business_checking', 'personal_checking', 'savings', 'emergency_reserve', 'investment'
  environment TEXT NOT NULL,  -- 'business', 'personal'
  currency currency_code NOT NULL DEFAULT 'USD',
  balance NUMERIC(15,2) NOT NULL DEFAULT 0.00,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. BUSINESS TRANSACTIONS
CREATE TABLE IF NOT EXISTS business_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  account_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  type TEXT NOT NULL, -- 'income', 'expense'
  category TEXT NOT NULL, -- 'client_payment', 'service_revenue', 'recurring_revenue', 'software_tools', 'marketing', 'contractor', 'operating_expense', 'other'
  description TEXT NOT NULL,
  client_id UUID,
  original_amount NUMERIC(15,2) NOT NULL,
  original_currency currency_code NOT NULL DEFAULT 'USD',
  exchange_rate_applied NUMERIC(18,6) NOT NULL DEFAULT 1.0,
  converted_usd_amount NUMERIC(15,2) NOT NULL,
  exchange_rate_source TEXT NOT NULL DEFAULT 'system_default',
  exchange_rate_retrieval_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_biz_tx_date ON business_transactions(user_id, transaction_date DESC);

-- 7. PERSONAL TRANSACTIONS
CREATE TABLE IF NOT EXISTS personal_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  account_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  type TEXT NOT NULL, -- 'income', 'expense', 'savings_deposit'
  category TEXT NOT NULL, -- 'living_costs', 'housing', 'food', 'travel', 'health', 'personal_development', 'transfer_from_business', 'direct_income', 'other'
  description TEXT NOT NULL,
  original_amount NUMERIC(15,2) NOT NULL,
  original_currency currency_code NOT NULL DEFAULT 'USD',
  exchange_rate_applied NUMERIC(18,6) NOT NULL DEFAULT 1.0,
  converted_usd_amount NUMERIC(15,2) NOT NULL,
  exchange_rate_source TEXT NOT NULL DEFAULT 'system_default',
  exchange_rate_retrieval_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_internal_transfer BOOLEAN NOT NULL DEFAULT FALSE,
  transfer_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pers_tx_date ON personal_transactions(user_id, transaction_date DESC);

-- 8. INTERNAL TRANSFERS (BUSINESS <-> PERSONAL SEPARATION & AUDIT)
CREATE TABLE IF NOT EXISTS transfers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  source_environment TEXT NOT NULL,      -- 'business'
  destination_environment TEXT NOT NULL, -- 'personal'
  source_account_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
  destination_account_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
  transfer_date DATE NOT NULL DEFAULT CURRENT_DATE,
  original_amount NUMERIC(15,2) NOT NULL,
  original_currency currency_code NOT NULL DEFAULT 'USD',
  exchange_rate_applied NUMERIC(18,6) NOT NULL DEFAULT 1.0,
  converted_usd_amount NUMERIC(15,2) NOT NULL,
  exchange_rate_source TEXT NOT NULL DEFAULT 'system_default',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. BUSINESS & SALES CRM
CREATE TABLE IF NOT EXISTS services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  package_type TEXT NOT NULL, -- 'one_off', 'recurring'
  price NUMERIC(15,2) NOT NULL,
  currency currency_code NOT NULL DEFAULT 'USD',
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  contact_name TEXT,
  email TEXT,
  website TEXT,
  country TEXT,
  industry TEXT,
  lead_source TEXT,
  estimated_opportunity_value NUMERIC(15,2) NOT NULL DEFAULT 0.00,
  currency currency_code NOT NULL DEFAULT 'USD',
  status lead_stage NOT NULL DEFAULT 'new_lead',
  notes TEXT,
  next_follow_up_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  company TEXT,
  email TEXT,
  services_purchased TEXT,
  contract_value NUMERIC(15,2) NOT NULL DEFAULT 0.00,
  currency currency_code NOT NULL DEFAULT 'USD',
  contract_start_date DATE,
  contract_status TEXT NOT NULL DEFAULT 'active', -- 'active', 'paused', 'completed', 'cancelled'
  payment_status TEXT NOT NULL DEFAULT 'current',  -- 'current', 'pending', 'overdue'
  recurring_support_package TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS proposals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  scope_description TEXT,
  value NUMERIC(15,2) NOT NULL,
  currency currency_code NOT NULL DEFAULT 'USD',
  sent_date DATE DEFAULT CURRENT_DATE,
  valid_until DATE,
  status TEXT NOT NULL DEFAULT 'draft', -- 'draft', 'sent', 'accepted', 'rejected', 'expired'
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. GOALS & EXECUTION
CREATE TABLE IF NOT EXISTS goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  timeframe TEXT NOT NULL, -- 'long_term_2031', 'annual', 'quarterly', 'monthly', 'weekly'
  category TEXT NOT NULL,  -- 'Financial Freedom', 'Geographical Freedom', 'Family', 'Travel', 'Home & Lifestyle', 'Personal Development', 'Wellbeing'
  start_date DATE DEFAULT CURRENT_DATE,
  target_date DATE,
  status goal_status NOT NULL DEFAULT 'in_progress',
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  priority priority_level NOT NULL DEFAULT 'high',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS goal_milestones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  goal_id UUID NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  target_date DATE,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completion_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  goal_id UUID REFERENCES goals(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  project TEXT,
  due_date DATE,
  priority priority_level NOT NULL DEFAULT 'medium',
  status goal_status NOT NULL DEFAULT 'not_started',
  completion_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. TRAVEL & EXPERIENCES
CREATE TABLE IF NOT EXISTS destinations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  country TEXT NOT NULL,
  city TEXT,
  priority priority_level NOT NULL DEFAULT 'high',
  estimated_travel_budget NUMERIC(15,2) NOT NULL DEFAULT 0.00,
  actual_cost NUMERIC(15,2) NOT NULL DEFAULT 0.00,
  amount_saved NUMERIC(15,2) NOT NULL DEFAULT 0.00,
  currency currency_code NOT NULL DEFAULT 'USD',
  planned_travel_date DATE,
  actual_travel_date DATE,
  status TEXT NOT NULL DEFAULT 'wishlist', -- 'wishlist', 'planned', 'booked', 'completed'
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS experiences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  destination_id UUID REFERENCES destinations(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  experience_date DATE,
  notes TEXT,
  highlights TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. HOME & LIFESTYLE
CREATE TABLE IF NOT EXISTS home_options (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  climate_preference TEXT,
  lifestyle_description TEXT,
  estimated_monthly_living_cost NUMERIC(15,2) NOT NULL DEFAULT 0.00,
  currency currency_code NOT NULL DEFAULT 'USD',
  preferred_environment TEXT, -- 'coastal', 'urban_cosmopolitan', 'mountains', 'quiet_suburb'
  notes TEXT,
  comparison_status TEXT NOT NULL DEFAULT 'exploring', -- 'top_choice', 'exploring', 'archived'
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. LIFE JOURNAL & REVIEWS
CREATE TABLE IF NOT EXISTS journal_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'personal_growth', -- 'personal_growth', 'financial_freedom', 'lifestyle', 'gratitude', 'reflection'
  mood TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS life_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  period_month INTEGER NOT NULL CHECK (period_month >= 1 AND period_month <= 12),
  period_year INTEGER NOT NULL,
  what_went_well TEXT,
  what_accomplished TEXT,
  what_challenged TEXT,
  what_learned TEXT,
  what_should_change TEXT,
  what_matters_most TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_monthly_review UNIQUE (user_id, period_month, period_year)
);

-- 14. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE exchange_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE goal_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE life_reviews ENABLE ROW LEVEL SECURITY;

-- Helper RLS Policy Macros
CREATE POLICY "Users access own profile" ON profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "Users access own settings" ON user_settings FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own exchange_rates" ON exchange_rates FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own accounts" ON accounts FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own business_transactions" ON business_transactions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own personal_transactions" ON personal_transactions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own transfers" ON transfers FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own services" ON services FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own leads" ON leads FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own clients" ON clients FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own proposals" ON proposals FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own goals" ON goals FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own milestones" ON goal_milestones FOR ALL USING (
  EXISTS (SELECT 1 FROM goals WHERE goals.id = goal_milestones.goal_id AND goals.user_id = auth.uid())
);
CREATE POLICY "Users access own tasks" ON tasks FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own destinations" ON destinations FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own experiences" ON experiences FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own home_options" ON home_options FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own journal_entries" ON journal_entries FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users access own life_reviews" ON life_reviews FOR ALL USING (auth.uid() = user_id);

-- Profile auto-creation trigger on auth.user created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name');

  INSERT INTO public.user_settings (user_id, reporting_currency)
  VALUES (new.id, 'USD');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
