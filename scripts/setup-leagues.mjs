import { neon } from "@neondatabase/serverless";

// Additive migration for league divisions. Safe to run on every deploy: the
// existing league rows are preserved and the new columns are only created once.
if (process.env.VERCEL_ENV === "production" || process.argv.includes("--apply")) {
  if (!process.env.DATABASE_URL) throw new Error("Neon não configurado.");
  const sql = neon(process.env.DATABASE_URL);

  await sql.transaction([
    sql`CREATE TABLE IF NOT EXISTS public.sport_leagues (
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
    )`,
    sql`ALTER TABLE public.sport_leagues ADD COLUMN IF NOT EXISTS parent_id TEXT`,
    sql`ALTER TABLE public.sport_leagues ADD COLUMN IF NOT EXISTS division_level INTEGER`,
    sql`ALTER TABLE public.sport_leagues ADD COLUMN IF NOT EXISTS discovery JSONB NOT NULL DEFAULT '{}'::jsonb`,
    sql`CREATE INDEX IF NOT EXISTS sport_leagues_parent_idx
      ON public.sport_leagues (sport, parent_id)`,
  ]);

  console.log("Ligas e divisões preparadas. Cadastros anteriores preservados.");
} else console.log("Ligas e divisões: configuração reservada à produção.");
