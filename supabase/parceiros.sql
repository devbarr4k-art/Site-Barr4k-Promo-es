-- Links de parceiro: achou.io/r/gaules → marca quem veio pelo parceiro e o painel filtra o funil por ele.
-- Rode uma vez no SQL Editor do Supabase, DEPOIS do funil.sql. Pode rodar de novo sem problema.

create table if not exists parceiros (
  slug text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{1,29}$'),
  nome text not null,
  criado_em timestamptz not null default now()
);
alter table parceiros enable row level security;
grant all on parceiros to service_role;

-- cada evento do funil guarda o parceiro do link por onde a pessoa chegou (últimos 30 dias)
alter table site_eventos add column if not exists parceiro text;
create index if not exists site_eventos_parceiro_em on site_eventos (parceiro, em desc) where parceiro is not null;

-- as funções do funil ganham o filtro de parceiro (sem parceiro = tudo, como antes)
drop function if exists funil_totais(timestamptz);
drop function if exists funil_fontes(timestamptz);
drop function if exists funil_dias(timestamptz);

create or replace function funil_totais(desde timestamptz, parc text default null)
returns table (tipo text, total bigint, unicos bigint)
language sql stable as $$
  select tipo, count(*), count(distinct coalesce(visitante, id::text))
  from site_eventos where em >= desde and (parc is null or parceiro = parc) group by tipo
$$;

create or replace function funil_fontes(desde timestamptz, parc text default null)
returns table (fonte text, unicos bigint)
language sql stable as $$
  select coalesce(nullif(fonte, ''), 'direto'), count(distinct coalesce(visitante, id::text))
  from site_eventos where em >= desde and tipo = 'visita' and (parc is null or parceiro = parc)
  group by 1 order by 2 desc limit 8
$$;

create or replace function funil_dias(desde timestamptz, parc text default null)
returns table (dia date, tipo text, unicos bigint)
language sql stable as $$
  select (em at time zone 'America/Sao_Paulo')::date, tipo, count(distinct coalesce(visitante, id::text))
  from site_eventos where em >= desde and (parc is null or parceiro = parc) group by 1, 2 order by 1
$$;

-- resumo por parceiro (tabela "Links de parceiros" do painel)
create or replace function funil_parceiros(desde timestamptz)
returns table (parceiro text, tipo text, unicos bigint)
language sql stable as $$
  select parceiro, tipo, count(distinct coalesce(visitante, id::text))
  from site_eventos where em >= desde and parceiro is not null group by 1, 2
$$;

-- só o servidor (service role) lê
revoke execute on function funil_totais(timestamptz, text), funil_fontes(timestamptz, text), funil_dias(timestamptz, text), funil_parceiros(timestamptz) from public, anon, authenticated;
grant execute on function funil_totais(timestamptz, text), funil_fontes(timestamptz, text), funil_dias(timestamptz, text), funil_parceiros(timestamptz) to service_role;

-- para onde o link do parceiro leva (home, página de um grupo, Premiações…). Padrão: home.
alter table parceiros add column if not exists destino text not null default '/';
