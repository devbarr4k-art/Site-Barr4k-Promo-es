-- Liga o RLS em TODAS as tabelas do schema public (pode rodar de novo sem problema).
-- O site só fala com o banco pelo servidor, com a chave service_role, que ignora o RLS:
-- nada no site muda. Sem políticas, quem tiver só a chave anon/authenticated não lê nem grava nada.
do $$
declare t record;
begin
  for t in select schemaname, tablename from pg_tables where schemaname = 'public' and not rowsecurity loop
    execute format('alter table %I.%I enable row level security', t.schemaname, t.tablename);
    raise notice 'RLS ligado em %', t.tablename;
  end loop;
end $$;

-- confere: todas devem sair com rls = true
select tablename, rowsecurity as rls,
  (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = t.tablename) as politicas
from pg_tables t where schemaname = 'public' order by 1;
