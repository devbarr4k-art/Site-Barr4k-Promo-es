-- Automação por nicho: cada oferta tem um nicho e cada grupo de destino posta um nicho só.
-- Rode uma vez no SQL Editor do Supabase.

alter table public.auto_ofertas add column if not exists nicho text;
alter table public.auto_grupos add column if not exists nicho text;

create index if not exists auto_ofertas_nicho on public.auto_ofertas(nicho, status, criado_em);
