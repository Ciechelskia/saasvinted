-- Migration 004 : Colonnes onboarding utilisateur
-- À exécuter dans Supabase Dashboard → SQL Editor

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS onboarding_profile TEXT,
  ADD COLUMN IF NOT EXISTS onboarding_categories TEXT[],
  ADD COLUMN IF NOT EXISTS onboarding_platforms TEXT[];

-- Commentaire : colonnes pour stocker les réponses d'onboarding
-- onboarding_profile : 'fulltime' | 'parttime' | 'hobby'
-- onboarding_categories : ex: ['clothes_women', 'shoes']
-- onboarding_platforms : ex: ['vinted', 'leboncoin', 'facebook']
