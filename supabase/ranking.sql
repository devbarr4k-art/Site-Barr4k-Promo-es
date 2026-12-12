-- Sorteio de compradores (achou.io/sorteio). Rodar no SQL Editor do Supabase (pode rodar de novo, não apaga dados).
--
-- Como funciona:
--   1. A pessoa compra pelo link da ACHOU e manda o ID do pedido (rk_envios).
--   2. O site puxa as vendas do painel de afiliado do Mercado Livre (rk_vendas, pela sessão da extensão).
--   3. ID bate com uma venda do período do sorteio → aprovado sozinho; R$ 1 = 1 entrada.
--   4. No dia do sorteio, cada prêmio é sorteado no painel (rk_giros): quanto mais entradas, mais chance.
-- O site só fala com estas tabelas pelo servidor (service_role). RLS ligado e sem políticas = ninguém de fora lê.

create table if not exists public.rk_sorteios (
  id           uuid primary key default gen_random_uuid(),
  titulo       text not null,
  premio       text not null,                        -- prêmio do 1º lugar
  premio2      text,                                 -- 2º lugar
  premio3      text,                                 -- 3º lugar
  descricao    text,
  imagem       text,
  inicio       timestamptz not null default now(),   -- compras a partir de
  fim          timestamptz not null,                 -- compras até (e fim dos envios)
  sorteio_em   timestamptz,                          -- dia e hora do sorteio (contagem regressiva da página)
  status       text not null default 'aberto' check (status in ('aberto', 'encerrado', 'sorteado')),
  criado_em    timestamptz not null default now()
);
create index if not exists rk_sorteios_recentes on public.rk_sorteios (criado_em desc);

-- Pessoa = telefone (só dígitos, com DDD). Nome e e-mail ficam pra contato.
create table if not exists public.rk_pessoas (
  id         uuid primary key default gen_random_uuid(),
  telefone   text not null unique,
  nome       text not null,
  email      text,
  criado_em  timestamptz not null default now()
);

-- Vendas puxadas do painel de afiliado do ML (o ML só mostra uns 30 dias: aqui elas ficam guardadas)
create table if not exists public.rk_vendas (
  pedido        text primary key,        -- "2000019878014632"
  data          date,
  valor         numeric(12, 2) not null default 0,
  status        text,                     -- IN_REVIEW, APPROVED, REJECTED, CANCELED
  produto       text,
  imagem        text,
  loja          text,
  visto_em      timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table if not exists public.rk_envios (
  id           uuid primary key default gen_random_uuid(),
  sorteio_id   uuid not null references public.rk_sorteios (id) on delete cascade,
  pessoa_id    uuid not null references public.rk_pessoas (id) on delete cascade,
  pedido       text not null,
  comprovante  text,                      -- caminho no bucket privado "comprovantes"
  status       text not null default 'pendente' check (status in ('pendente', 'aprovado', 'recusado')),
  motivo       text,
  valor        numeric(12, 2),            -- valor da venda no ML (não o que a pessoa digitou)
  chances      integer not null default 0,   -- entradas no sorteio (R$ 1 = 1 entrada)
  auto         boolean not null default false,   -- aprovado/recusado pelo robô (não pelo Barr4k)
  criado_em    timestamptz not null default now(),
  decidido_em  timestamptz
);
create index if not exists rk_envios_lista on public.rk_envios (sorteio_id, status, criado_em desc);
create index if not exists rk_envios_pessoa on public.rk_envios (pessoa_id);
-- um pedido só vale uma vez (recusado pode ser enviado de novo)
create unique index if not exists rk_envios_pedido_unico on public.rk_envios (pedido) where status <> 'recusado';

-- (tabela de uma versão antiga, sem uso)
drop table if exists public.rk_draws;

-- quem já rodou a versão anterior: prêmios do 2º e 3º lugar
alter table public.rk_sorteios add column if not exists premio2 text;
alter table public.rk_sorteios add column if not exists premio3 text;
-- textos da página /sorteio editados no painel (em branco = padrão de lib/ranking/textos.ts)
alter table public.rk_sorteios add column if not exists textos jsonb;

alter table public.rk_sorteios enable row level security;
alter table public.rk_pessoas  enable row level security;
alter table public.rk_vendas   enable row level security;
alter table public.rk_envios   enable row level security;

-- quando o site puxou as vendas do ML pela última vez (e o erro, se deu)
alter table public.auto_config add column if not exists rk_sync_em timestamptz;
alter table public.auto_config add column if not exists rk_sync_erro text;

-- Comprovantes: bucket PRIVADO (só o painel abre, com link assinado)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('comprovantes', 'comprovantes', false, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf'])
on conflict (id) do update set public = false;

-- tabelas novas neste projeto não dão acesso automático: libera só pro servidor (service_role)
grant select, insert, update, delete on public.rk_sorteios, public.rk_pessoas, public.rk_vendas, public.rk_envios to service_role;

-- ───────── Sorteio verificável: cada giro da roleta fica gravado aqui ─────────
-- Como o ganhador é escolhido (qualquer pessoa refaz a conta no botão "Conferir" da página):
--   1. A lista de participantes (nome:entradas) é congelada e gravada, com o SHA-256 dela, ANTES do número público existir.
--   2. O número público é uma rodada futura do drand (mantido por Cloudflare, Protocol Labs, universidades etc.;
--      ninguém, nem a ACHOU, sabe o valor antes de ele sair).
--   3. SHA-256(hash_da_lista:número_público) vira um bilhete entre 0 e o total de entradas; o dono do bilhete ganha.
create table if not exists public.rk_giros (
  id               uuid primary key default gen_random_uuid(),
  sorteio_id       uuid not null references public.rk_sorteios (id) on delete cascade,
  premio           smallint not null check (premio between 1 and 3),   -- 1º, 2º ou 3º prêmio
  lista            jsonb not null,            -- [{ "label": "Lucas M. #3f9a2c", "weight": 120 }, ...] na ordem usada (pública)
  donos            jsonb not null,            -- id da pessoa de cada linha da lista, na mesma ordem (só o servidor lê)
  total            integer not null check (total > 0),
  hash_lista       text not null,
  drand_rodada     bigint not null,
  drand_aleatorio  text,
  drand_assinatura text,
  bilhete          text,
  ganhador_id      uuid references public.rk_pessoas (id) on delete set null,
  ganhador_label   text,
  status           text not null default 'esperando' check (status in ('esperando', 'sorteado', 'confirmado', 'descartado')),
  criado_em        timestamptz not null default now(),
  sorteado_em      timestamptz
);
create index if not exists rk_giros_sorteio on public.rk_giros (sorteio_id, criado_em);
alter table public.rk_giros enable row level security;
grant select, insert, update, delete on public.rk_giros to service_role;

-- textos da página Premiações (/sorteio) editados no painel em "Editar site": valem pra qualquer sorteio
-- (em branco = padrão de lib/ranking/textos.ts)
alter table public.auto_config add column if not exists rk_textos jsonb;
