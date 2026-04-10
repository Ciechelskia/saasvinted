-- Table temporaire pour les connexions Telegram en attente
CREATE TABLE public.telegram_pending_connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '15 minutes'),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_telegram_pending_token ON public.telegram_pending_connections(token);

ALTER TABLE public.telegram_pending_connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "telegram_pending_own" ON public.telegram_pending_connections
  USING (auth.uid() = user_id);
