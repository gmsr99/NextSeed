-- 062 · I-67 · "Foi engano" no último "Vi isto" das Missões do Mundo
-- Spec: docs/specs/I-67.md (peça do I-29, migração 061)
--
-- Aditiva e idempotente: uma função nova. As tabelas, a RLS e os grant da 061
-- não mudam: a app continua sem update nem delete diretos nos passos. Esta
-- função é a única porta para apagar um registo, e só o último de cada missão,
-- com 7 dias ou menos, da família de quem chama (o responsável ou um membro).
-- Apaga o registo e a nota; o passo volta ao anterior. Nada fica guardado do
-- registo apagado. É o direito de retificação feito pela própria família
-- (doc 04, linha do I-29: tem de estar atualizada antes desta migração).
--
-- Devolve o passo novo (0 = ainda por começar).
-- Erros: 42501 registo não encontrado (inclui o de outra família, sem o dizer);
--        22023 não é o último da missão, ou passaram mais de 7 dias.
-- Reverter: supabase/rollback/062_missoes_foi_engano.sql

create or replace function public.mission_mastery_undo_last(p_event_id uuid)
returns smallint
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  fam uuid := public.my_family_id();
  ev public.mission_mastery_events%rowtype;
  atual smallint;
  novo smallint;
  antes timestamptz;
begin
  if fam is null or p_event_id is null then
    raise exception 'registo não encontrado' using errcode = '42501';
  end if;

  select * into ev from public.mission_mastery_events e
    where e.id = p_event_id and e.family_id = fam;
  if not found then
    raise exception 'registo não encontrado' using errcode = '42501';
  end if;

  -- O passo da missão, bloqueado (dois adultos ao mesmo tempo não desfazem duas vezes)
  select m.level into atual from public.mission_mastery m
    where m.child_id = ev.child_id and m.mission_id = ev.mission_id
    for update;

  -- Cada "Vi isto" sobe exatamente um passo: o último registo é o do passo atual
  if atual is null or ev.level <> atual then
    raise exception 'só o último "Vi isto" de cada missão se pode apagar' using errcode = '22023';
  end if;
  if ev.observed_at < now() - interval '7 days' then
    raise exception 'passaram mais de 7 dias sobre este registo' using errcode = '22023';
  end if;

  delete from public.mission_mastery_events where id = ev.id;

  novo := ev.level - 1;
  if novo = 0 then
    -- Volta a ser deduzido: 1 se a missão foi concluída, 0 se não (como no I-29)
    delete from public.mission_mastery where child_id = ev.child_id and mission_id = ev.mission_id;
    return case when exists (
      select 1 from public.mission_completions mc
      where mc.child_id = ev.child_id and mc.template_mission_id = ev.mission_id
    ) then 1 else 0 end;
  end if;

  select max(e.observed_at) into antes from public.mission_mastery_events e
    where e.child_id = ev.child_id and e.mission_id = ev.mission_id;
  update public.mission_mastery
    set level = novo, updated_at = coalesce(antes, now())
    where child_id = ev.child_id and mission_id = ev.mission_id;
  return novo;
end $$;

comment on function public.mission_mastery_undo_last(uuid) is
  'I-67: apaga o último "Vi isto" de uma missão (7 dias ou menos, da própria família) e o passo volta ao anterior. Nada fica guardado do registo apagado.';

revoke all on function public.mission_mastery_undo_last(uuid) from public, anon;
grant execute on function public.mission_mastery_undo_last(uuid) to authenticated;
