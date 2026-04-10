-- Activer pg_cron (nécessite d'être activé dans Supabase Dashboard > Extensions d'abord)
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Résumé quotidien à 20h00
SELECT cron.schedule(
  'daily-recap',
  '0 20 * * *',
  $$SELECT net.http_post(
    url := 'https://TON_PROJET_REF.supabase.co/functions/v1/daily-recap',
    headers := '{"Authorization": "Bearer TON_SERVICE_ROLE_KEY"}'::jsonb
  )$$
);

-- Rappels prix toutes les heures
SELECT cron.schedule(
  'price-drop-reminders',
  '0 * * * *',
  $$SELECT net.http_post(
    url := 'https://TON_PROJET_REF.supabase.co/functions/v1/price-drop-reminders',
    headers := '{"Authorization": "Bearer TON_SERVICE_ROLE_KEY"}'::jsonb
  )$$
);

-- Alertes bonnes affaires toutes les 5 minutes
SELECT cron.schedule(
  'deal-alerts',
  '*/5 * * * *',
  $$SELECT net.http_post(
    url := 'https://TON_PROJET_REF.supabase.co/functions/v1/deal-alerts',
    headers := '{"Authorization": "Bearer TON_SERVICE_ROLE_KEY"}'::jsonb
  )$$
);
