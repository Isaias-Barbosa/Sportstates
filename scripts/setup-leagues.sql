-- Executar na branch de desenvolvimento do Neon antes de testar o cadastro.
-- A migração é idempotente: pode ser executada novamente sem apagar dados.
CREATE TABLE IF NOT EXISTS public.sport_leagues (
  sport TEXT NOT NULL,
  id TEXT NOT NULL,
  name TEXT NOT NULL,
  logo_url TEXT NOT NULL DEFAULT '',
  logo_data BYTEA,
  logo_mime TEXT,
  parent_id TEXT,
  division_level INTEGER,
  discovery JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (sport, id),
  CONSTRAINT sport_leagues_logo_size CHECK (logo_data IS NULL OR octet_length(logo_data) <= 262144),
  CONSTRAINT sport_leagues_logo_type CHECK (logo_mime IS NULL OR logo_mime IN ('image/png','image/jpeg','image/webp')),
  CONSTRAINT sport_leagues_division_level CHECK (division_level IS NULL OR division_level BETWEEN 1 AND 20),
  CONSTRAINT sport_leagues_discovery_object CHECK (jsonb_typeof(discovery) = 'object')
);

-- Bancos criados antes das divisões recebem as colunas novas sem perder dados.
ALTER TABLE public.sport_leagues ADD COLUMN IF NOT EXISTS parent_id TEXT;
ALTER TABLE public.sport_leagues ADD COLUMN IF NOT EXISTS division_level INTEGER;
ALTER TABLE public.sport_leagues ADD COLUMN IF NOT EXISTS discovery JSONB NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS sport_leagues_parent_idx
  ON public.sport_leagues (sport, parent_id);

-- Identidade canônica dos times (provedor + ID no provedor). O ID segue sendo
-- a chave primária, mas a deduplicação de divisões usa esta chave.
ALTER TABLE public.sport_teams ADD COLUMN IF NOT EXISTS provider TEXT NOT NULL DEFAULT '';
ALTER TABLE public.sport_teams ADD COLUMN IF NOT EXISTS provider_team_id TEXT NOT NULL DEFAULT '';

UPDATE public.sport_teams
SET provider = 'espn', provider_team_id = id
WHERE provider = '' AND sport = 'soccer' AND id ~ '^[0-9]{1,12}$';

UPDATE public.sport_teams
SET provider_team_id = id
WHERE provider <> '' AND provider_team_id = '';

CREATE UNIQUE INDEX IF NOT EXISTS sport_teams_identity_idx
  ON public.sport_teams (sport, league, provider, provider_team_id)
  WHERE provider <> '' AND provider_team_id <> '';
