-- I-47 · Sementeira do Fórum: 9 conversas abertas pela equipa, a partir de
-- perguntas reais que as famílias já fizeram (doc 10, anonimizadas) e das
-- perguntas que as famílias fazem por palavras suas (doc 01 §3).
-- Nunca famílias fictícias nem testemunhos inventados: tudo sai em nome da equipa.
--
-- Correr DEPOIS de a migração 049 estar aplicada e de um membro da equipa ter
-- entrado no Fórum (escolhido o nome e aceite as regras). As conversas ficam em
-- nome do primeiro membro da equipa com perfil no Fórum. O Elton revê os textos
-- antes de correr. Idempotente: não repete um título que já exista.
begin;
do $$
declare
  v_author uuid := (select p.user_id from public.forum_profiles p
                    join public.team_admins t on t.user_id = p.user_id
                    where p.rules_accepted_at is not null
                    order by p.created_at limit 1);
  r record;
begin
  if v_author is null then
    raise exception 'Primeiro, um membro da equipa entra no Fórum e escolhe o nome.';
  end if;
  for r in select * from (values
    ('apresentacoes', true, false,
     'Quem somos: apresentem-se aqui',
     E'Este é o sítio para nos conhecermos. Contem, se quiserem: de que zona são, quantos filhos têm e de que idades, há quanto tempo fazem este caminho e o que vos trouxe até aqui.\n\nLembrem-se: aqui as crianças não têm nome, só idade.\n\nComeçamos nós, aqui em baixo.'),
    ('estudo', false, true,
     'Trabalham a partir de manuais? Como os dividem pelo ano?',
     E'É a pergunta que mais ouvimos. Muitas famílias têm os manuais e o que custa é transformá-los em semanas: quantas páginas por semana, o que fazer quando uma semana corre mal, como encaixar as férias.\n\nComo fazem? Por páginas, por temas, por semanas fixas?'),
    ('estudo', false, true,
     'Quanto tempo por dia, por criança? E em que dias?',
     E'Não há uma resposta certa, e é por isso que vale a pena ouvir várias. Quantas horas de trabalho mais estruturado fazem por dia? Todos os dias, ou têm dias livres e dias de saídas?\n\nDigam também a idade das crianças: muda tudo.'),
    ('estudo', false, true,
     'Seguem a sequência à risca ou avançam quando a criança está pronta?',
     E'Seja a do manual, a do currículo ou a de uma metodologia: seguem a ordem tal como está, ou avançam por área, ao ritmo de cada criança? E como registam isso para o portefólio?'),
    ('lei-e-escola', false, true,
     'Como correu a vossa primeira reunião com o professor-tutor?',
     E'Para quem está a começar, a primeira reunião com o professor-tutor costuma trazer nervos. O que vos perguntaram? O que levaram? O que fariam diferente?\n\nNo topo deste espaço está o guia "Direitos e deveres", com o que diz a lei.'),
    ('lei-e-escola', false, true,
     'Portefólio: em papel ou em digital? O que pede a vossa escola?',
     E'A lei diz que o acompanhamento se faz, em regra, com o portefólio, mas cada escola tem a sua maneira. A vossa pede em papel, em digital, ou deixa escolher? Com que frequência?'),
    ('dia-a-dia', false, true,
     'Como fazem com irmãos de idades diferentes ao mesmo tempo?',
     E'Um a ler, outro a precisar de ajuda, o mais novo a querer atenção. O que vos tem resultado? Atividades em conjunto, turnos, cantinhos, horas diferentes?'),
    ('dia-a-dia', false, true,
     '"E a socialização?": o que respondem e o que fazem',
     E'É talvez a pergunta que mais ouvimos de fora. Como respondem quando vos perguntam? E, sobretudo, o que fazem na prática para os vossos filhos estarem com outras crianças e outros adultos?'),
    ('perto', false, false,
     'Encontros semanais de famílias: há algum perto de vocês?',
     E'Partilhem aqui os encontros regulares que conhecem (parque, caminhadas, oficinas, grupos de brincar) e a zona. Se for um encontro com dia e hora, proponham-no também na Agenda, para aparecer a quem está perto.')
  ) as t(space, pinned, is_question, title, body)
  loop
    if not exists (select 1 from public.forum_topics where title = r.title) then
      insert into public.forum_topics (space, title, body, is_question, pinned, author_id)
      values (r.space, r.title, r.body, r.is_question, r.pinned, v_author);
    end if;
  end loop;
end $$;
commit;
