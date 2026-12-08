-- Dados fictícios para os testes com o Supabase LOCAL (CI). Nunca produção.
-- Os dois utilizadores já existem (criados pelo setup.mjs); o gatilho criou
-- uma família para cada um.
do $$
declare
  eq uuid := (select id from auth.users where email = 'equipa.teste@exemplo.invalid');
  fa uuid := (select id from auth.users where email = 'familia.teste@exemplo.invalid');
begin
  insert into public.team_admins (user_id, note) values (eq, 'fictício, só testes locais') on conflict do nothing;
  update public.families set onboarding_completed_at = now(), name = 'Família de teste'
   where user_id in (eq, fa);
  insert into public.children (family_id, name, birth_date, school_year)
  select f.id, x.name, x.birth::date, x.year
    from public.families f,
         (values ('C1', '2019-03-10', '2º ano'), ('C2', '2021-05-20', 'Pré-escolar')) as x(name, birth, year)
   where f.user_id in (eq, fa);
  -- um nome com acento, para o aviso do nome da criança no Fórum
  insert into public.children (family_id, name, birth_date, school_year)
  select f.id, 'Inês', '2018-02-01', '3º ano' from public.families f where f.user_id = eq;
  insert into public.forum_config (id, aberto) values (true, false) on conflict (id) do update set aberto = false;
  insert into public.app_config (id) values (true) on conflict (id) do nothing;
end $$;
