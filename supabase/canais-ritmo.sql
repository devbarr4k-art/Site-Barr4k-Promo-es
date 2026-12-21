-- Canal de origem que faz spam: pega só 1 a cada N ofertas dele (Automação › Telegram › Canais monitorados).
-- a_cada = 1 pega tudo (padrão). contador = quantas ofertas com link do ML já passaram por ele.
alter table public.auto_grupos add column if not exists a_cada int not null default 1;
alter table public.auto_grupos add column if not exists contador int not null default 0;
alter table public.auto_grupos drop constraint if exists auto_grupos_a_cada_ck;
alter table public.auto_grupos add constraint auto_grupos_a_cada_ck check (a_cada between 1 and 20);
