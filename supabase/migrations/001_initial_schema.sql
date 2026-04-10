-- Extension UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE : users (profil étendu, lié à auth.users)
-- ============================================================
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  plan TEXT NOT NULL DEFAULT 'trial' CHECK (plan IN ('trial', 'starter', 'pro')),
  trial_ends_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '15 days'),
  stripe_customer_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger auto-création profil à l'inscription
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- TABLE : subscriptions
-- ============================================================
CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT UNIQUE,
  plan TEXT NOT NULL CHECK (plan IN ('starter', 'pro')),
  status TEXT NOT NULL CHECK (status IN ('trialing', 'active', 'canceled', 'past_due', 'incomplete')),
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE : listings (articles)
-- ============================================================
CREATE TABLE public.listings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT,
  description TEXT,
  style TEXT CHECK (style IN ('simple', 'premium', 'vente_rapide')),
  brand TEXT,
  category TEXT,
  size TEXT,
  condition TEXT CHECK (condition IN ('neuf_avec_etiquette', 'neuf_sans_etiquette', 'tres_bon_etat', 'bon_etat', 'satisfaisant')),
  color TEXT,
  keywords TEXT[],
  price_fast DECIMAL(10,2),
  price_standard DECIMAL(10,2),
  price_max DECIMAL(10,2),
  speed_estimate TEXT CHECK (speed_estimate IN ('fast', 'moderate', 'slow')),
  ai_confidence TEXT CHECK (ai_confidence IN ('haute', 'moyenne', 'faible')),
  ai_warning TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'ready', 'published', 'sold')),
  published_at TIMESTAMPTZ,
  sold_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE : listing_images
-- ============================================================
CREATE TABLE public.listing_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  storage_url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE : ai_generations (historique IA)
-- ============================================================
CREATE TABLE public.ai_generations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  prompt_used TEXT,
  raw_output JSONB,
  style TEXT,
  tokens_used INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE : telegram_connections
-- ============================================================
CREATE TABLE public.telegram_connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  telegram_chat_id TEXT UNIQUE NOT NULL,
  connected_at TIMESTAMPTZ DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE
);

-- ============================================================
-- TABLE : notifications_log
-- ============================================================
CREATE TABLE public.notifications_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('daily_recap', 'price_drop', 'deal_alert')),
  sent_at TIMESTAMPTZ DEFAULT NOW(),
  content TEXT
);

-- ============================================================
-- TABLE : market_data (données prix — alimentées par Apify/n8n)
-- ============================================================
CREATE TABLE public.market_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand TEXT NOT NULL,
  category TEXT NOT NULL,
  size TEXT,
  condition TEXT,
  price DECIMAL(10,2) NOT NULL,
  scraped_at TIMESTAMPTZ DEFAULT NOW(),
  source_url TEXT,
  is_active BOOLEAN DEFAULT TRUE
);

-- ============================================================
-- TABLE : daily_reports
-- ============================================================
CREATE TABLE public.daily_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  active_listings INTEGER DEFAULT 0,
  sales_count INTEGER DEFAULT 0,
  revenue DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- ============================================================
-- INDEX
-- ============================================================
CREATE INDEX idx_listings_user_id ON public.listings(user_id);
CREATE INDEX idx_listings_status ON public.listings(status);
CREATE INDEX idx_listings_user_status ON public.listings(user_id, status);
CREATE INDEX idx_market_data_brand_category ON public.market_data(brand, category);
CREATE INDEX idx_market_data_scraped_at ON public.market_data(scraped_at);
CREATE INDEX idx_market_data_active ON public.market_data(is_active);
CREATE INDEX idx_notifications_log_user_sent ON public.notifications_log(user_id, sent_at);
CREATE INDEX idx_notifications_log_listing ON public.notifications_log(listing_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listing_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telegram_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_data ENABLE ROW LEVEL SECURITY;

-- Users : lecture/update de son propre profil uniquement
CREATE POLICY "users_own_profile" ON public.users
  USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Subscriptions
CREATE POLICY "subscriptions_own" ON public.subscriptions
  USING (auth.uid() = user_id);

-- Listings
CREATE POLICY "listings_own" ON public.listings
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Listing images
CREATE POLICY "listing_images_own" ON public.listing_images
  USING (auth.uid() = (SELECT user_id FROM public.listings WHERE id = listing_id));

-- AI generations
CREATE POLICY "ai_generations_own" ON public.ai_generations
  USING (auth.uid() = (SELECT user_id FROM public.listings WHERE id = listing_id));

-- Telegram
CREATE POLICY "telegram_own" ON public.telegram_connections
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Notifications log
CREATE POLICY "notifications_own" ON public.notifications_log
  USING (auth.uid() = user_id);

-- Daily reports
CREATE POLICY "daily_reports_own" ON public.daily_reports
  USING (auth.uid() = user_id);

-- Market data : lecture publique (authentifié), écriture service role seulement
CREATE POLICY "market_data_read" ON public.market_data
  FOR SELECT USING (auth.role() = 'authenticated');

-- ============================================================
-- STORAGE : bucket pour les photos d'articles
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('listing-images', 'listing-images', false);

CREATE POLICY "listing_images_upload" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'listing-images' AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "listing_images_read" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'listing-images' AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "listing_images_delete" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'listing-images' AND auth.uid()::text = (storage.foldername(name))[1]
  );
