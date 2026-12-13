-- Base de clientes: "Avísame de la próxima carrera" (landing /medalleros).
-- Correr una vez en Supabase → SQL Editor. Los visitantes solo pueden INSERTAR;
-- leer los datos se hace desde el panel de Supabase (Table Editor) o con la service key.

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nombre text not null check (char_length(nombre) between 2 and 80),
  whatsapp text not null check (whatsapp ~ '^[0-9 +]{7,20}$'),
  ciudad text check (char_length(ciudad) <= 60),
  interes text check (char_length(interes) <= 120),
  origen text default 'web-medalleros' check (char_length(origen) <= 40),
  acepta_datos boolean not null default false check (acepta_datos)
);

alter table public.leads enable row level security;

drop policy if exists "leads_insert_publico" on public.leads;
create policy "leads_insert_publico" on public.leads
  for insert to anon, authenticated
  with check (acepta_datos);
-- Sin política de SELECT/UPDATE/DELETE: nadie desde la web puede leer ni cambiar los contactos.
