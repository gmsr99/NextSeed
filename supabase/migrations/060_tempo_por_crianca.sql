-- 060 · P-04 · Tempo de estudo por criança e verão com menos tempo
-- Spec: docs/specs/P-04_minutos_inverno_verao.md
--
-- Aditiva e idempotente: duas colunas opcionais, sem tabelas novas e sem
-- mexer em políticas. As políticas atuais de children e family_week_routines
-- (só a própria família, por my_family_id()) cobrem as colunas novas; o
-- export e o apagamento em cascata passam pelas tabelas que já lá estão.
--
-- children.daily_minutes: "Quanto tempo de estudo por dia?" (30, 60, 120 ou
--   180 minutos). Null = sem escolha: o plano fica como antes.
-- family_week_routines.summer: "No verão, menos tempo?"
--   {"from": "06-15", "to": "09-15", "factor": 0.66 | 0.5}. Null = desligado.
--   O formato valida-se no cliente (src/lib/familyRoutine.ts); um valor
--   inválido é ignorado e o plano fica como sem verão.
begin;

alter table public.children add column if not exists daily_minutes smallint;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'children_daily_minutes_check' and conrelid = 'public.children'::regclass) then
    alter table public.children add constraint children_daily_minutes_check
      check (daily_minutes is null or daily_minutes in (30, 60, 120, 180));
  end if;
end $$;

comment on column public.children.daily_minutes is
  'P-04: tempo de estudo por dia escolhido pela família (30, 60, 120, 180). Null = sem escolha. Ao Gemini vai só o número de minutos por atividade.';

alter table public.family_week_routines add column if not exists summer jsonb;

comment on column public.family_week_routines.summer is
  'P-04: verão com menos tempo, {"from":"MM-DD","to":"MM-DD","factor":0.66|0.5}. Null = desligado.';

commit;
