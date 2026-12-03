-- 043 — Quem entra por convite fica na família que o convidou (T-16, 3 dez 2026)
--
-- O problema: cada conta nova ganhava uma família própria (trigger da 019),
-- com o nome tirado do email. O convite (generateLink "invite") também cria a
-- conta, por isso o convidado ficava com duas famílias: a própria, vazia, e a
-- do convite. Como my_family_id() e a app (AuthContext) escolhem primeiro a
-- família de que se é dono, o convidado entrava sempre na família vazia.
--
-- Baseado na 035 do Gil (ramo fix/convite-sem-onboarding), com três diferenças:
--   - o trigger só salta a família quando há mesmo um convite pendente para
--     aquele email e aquela família (os metadados podem ser escritos por quem
--     se regista);
--   - aceitar o convite apaga a família própria se não tiver dados, mesmo que
--     o arranque tenha sido feito (foi o caso de 25 nov);
--   - se a família própria tiver dados, o convite é recusado com uma mensagem
--     clara, em vez de deixar a pessoa presa na família errada. Nada se apaga.
-- A limpeza em massa da 035 fica de fora (T-12 continua parado).
--
-- Não apaga dados existentes. Idempotente. Aplicar dentro de begin; … commit;

-- 1. Conta nova vinda de um convite: sem família própria
create or replace function public.handle_new_user_family()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
as $function$
declare
  v_invited uuid := nullif(new.raw_user_meta_data->>'family_id', '')::uuid;
begin
  if v_invited is not null and exists (
    select 1 from public.family_invites i
    where i.family_id = v_invited
      and lower(i.email) = lower(new.email)
      and i.status = 'pending'
  ) then
    return new;  -- junta-se à família que o convidou em accept_family_invite
  end if;

  insert into public.families (user_id, name, email)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'family_name', ''), split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (user_id) do nothing;
  return new;
exception
  when invalid_text_representation then
    -- family_id nos metadados que não é um uuid: segue o caminho normal
    insert into public.families (user_id, name, email)
    values (new.id, split_part(new.email, '@', 1), new.email)
    on conflict (user_id) do nothing;
    return new;
end;
$function$;

revoke execute on function public.handle_new_user_family() from public, anon, authenticated;

-- 2. Aceitar o convite: a família própria sem dados sai; com dados, recusa
create or replace function public.accept_family_invite(p_family_id uuid)
  returns void
  language plpgsql
  security definer
  set search_path = ''
as $function$
declare
  v_email text;
  v_own uuid;
begin
  select email into v_email from auth.users where id = auth.uid();

  if not exists (
    select 1 from public.family_invites
    where family_id = p_family_id
      and lower(email) = lower(v_email)
      and status = 'pending'
  ) then
    raise exception 'Convite não encontrado ou já utilizado';
  end if;

  select id into v_own from public.families
  where user_id = auth.uid() and id <> p_family_id;

  if v_own is not null then
    if exists (select 1 from public.children where family_id = v_own)
       or exists (select 1 from public.weekly_plans where family_id = v_own)
       or exists (select 1 from public.activities where family_id = v_own)
       or exists (select 1 from public.calendar_events where family_id = v_own)
    then
      raise exception 'Esta conta já tem uma família com crianças ou planos. Para se juntar a outra família, fale connosco: não apagamos nada sem confirmar.'
        using errcode = 'P0001';
    end if;
    -- Família criada automaticamente e sem dados: sai, para não tapar a do convite
    delete from public.families where id = v_own;
  end if;

  insert into public.family_members (family_id, user_id, email, role)
  values (p_family_id, auth.uid(), v_email, 'member')
  on conflict (family_id, user_id)
  do update set email = excluded.email;

  update public.family_invites
  set status = 'accepted'
  where family_id = p_family_id and lower(email) = lower(v_email);
end;
$function$;

revoke execute on function public.accept_family_invite(uuid) from public, anon;
grant execute on function public.accept_family_invite(uuid) to authenticated;
