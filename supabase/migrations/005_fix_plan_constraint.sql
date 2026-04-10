-- Migration 005 : Ajout du plan 'growth' dans les contraintes
-- À exécuter dans Supabase Dashboard → SQL Editor

-- 1. Mettre à jour la contrainte CHECK sur users.plan
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_plan_check;
ALTER TABLE public.users ADD CONSTRAINT users_plan_check
  CHECK (plan IN ('trial', 'starter', 'growth', 'pro'));

-- 2. Mettre à jour la contrainte CHECK sur subscriptions.plan
ALTER TABLE public.subscriptions DROP CONSTRAINT IF EXISTS subscriptions_plan_check;
ALTER TABLE public.subscriptions ADD CONSTRAINT subscriptions_plan_check
  CHECK (plan IN ('starter', 'growth', 'pro'));
