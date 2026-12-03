-- Segurança do site (rode uma vez no SQL Editor do Supabase; pode rodar de novo sem problema).
-- 1) Limite de tentativas por IP (anti-spam no cadastro, anti-chute de senha no painel)
-- 2) Senha do cron: só o pg_cron do Supabase consegue disparar o robô (/api/automacao/ciclo)

-- 1) contador por chave ("login:<ip>", "lead:<ip>"…) numa janela de tempo
create table if not exists public.limites (
  chave text primary key,
  contagem int not null default 0,
  inicio timestamptz not null default now()
);
alter table public.limites enable row level security; -- sem políticas: só o servidor (service role) mexe

create or replace function public.bater_limite(p_chave text, p_max int, p_janela int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  c int;
begin
  insert into limites as l (chave, contagem, inicio)
  values (p_chave, 1, now())
  on conflict (chave) do update set
    contagem = case when l.inicio < now() - make_interval(secs => p_janela) then 1 else l.contagem + 1 end,
    inicio   = case when l.inicio < now() - make_interval(secs => p_janela) then now() else l.inicio end
  returning contagem into c;
  -- faxina de vez em quando
  if random() < 0.01 then
    delete from limites where inicio < now() - interval '2 days';
  end if;
  return c <= p_max;
end;
$$;
revoke all on function public.bater_limite(text, int, int) from public, anon, authenticated;
grant execute on function public.bater_limite(text, int, int) to service_role;

-- 2) senha do cron, gerada aqui mesmo (ninguém precisa copiar nada)
alter table public.auto_config add column if not exists cron_segredo text;
update public.auto_config set cron_segredo = replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '') where id = 1 and cron_segredo is null;

select cron.unschedule('achou-ciclo') where exists (select 1 from cron.job where jobname = 'achou-ciclo');
select cron.schedule('achou-ciclo', '* * * * *', $$
  select net.http_get(
    'https://www.achou.io/api/automacao/ciclo',
    headers := jsonb_build_object('x-cron', (select cron_segredo from public.auto_config where id = 1)),
    timeout_milliseconds := 55000
  )
$$);

-- confere: deve listar o achou-ciclo com o header novo
select jobname, schedule, command from cron.job where jobname = 'achou-ciclo';
