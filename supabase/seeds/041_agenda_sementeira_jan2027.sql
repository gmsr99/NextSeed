-- Sementeira de janeiro da Agenda (I-03b, etapa 0): eventos reais e públicos, para a triagem.
-- Entram como PENDENTES; só aparecem às famílias depois de publicados em /agenda/triagem.
--
-- Regras (AGENDA_Especificacao §3.6): só informação pública; descrição escrita por nós;
-- ligação ao original; sem imagens; sem contactos pessoais.
-- Verificado a 15 dez 2026 nas páginas oficiais (source_url): datas, horas, locais, idades e
-- preços. Os agregadores serviram só para descobrir; a fonte é sempre a página do organizador.
-- Onde o preço ou as idades não estavam na página: "Consultar na ligação" e idades em aberto.
-- Hora de Lisboa em janeiro a março = UTC+0.
--
-- Uso: psql ... -v elton="'<uuid da conta do Elton>'" -f 041_agenda_sementeira_jan2027.sql
-- (o uuid não fica no repositório público). Idempotente: não repete título + início.

begin;

insert into public.community_events
  (kind, title, description, organizer_name, municipality_code, venue, starts_at, ends_at, all_day,
   recurrence, recurrence_until, age_min, age_max, categories, is_free, price_text, url, source, source_url,
   status, declaration_accepted, submitted_by)
select v.kind, v.title, v.description, v.organizer_name, v.municipality_code, v.venue,
       v.starts_at::timestamptz, v.ends_at::timestamptz, v.all_day, v.recurrence, v.recurrence_until::date,
       v.age_min, v.age_max, v.categories::text[], v.is_free, v.price_text, v.url, 'manual', v.url,
       'pendente', true, :elton
from (values
  -- ── Leiria ─────────────────────────────────────────────────────────────
  ('evento', 'Ria em Leiria: Miúdos e Graúdos',
   'Uma tarde de stand-up para toda a família, com um convidado diferente em cada sessão. Para maiores de 6.',
   'Teatro José Lúcio da Silva', '1009', 'Black Box, Teatro José Lúcio da Silva',
   '2027-01-10 16:00+00', '2027-01-10 17:00+00', false, 'none', null, 6, null::smallint,
   '{teatro_espetaculos}', true, 'Entrada livre, sujeita à lotação',
   'https://www.teatrojlsilva.pt/evento/ria-em-leiria-miudos-e-graudos'),

  ('evento', 'Ideias e Brincadeiras: «Perdido ou achado»',
   'Sessão com jogos sobre o que é sentir-se perdido e como nos podemos ajudar a encontrar o caminho. Inscrição gratuita e obrigatória, a partir de 4 de janeiro.',
   'Biblioteca Municipal Afonso Lopes Vieira', '1009', 'Ludoteca Municipal de Leiria',
   '2027-01-16 15:00+00', '2027-01-16 16:00+00', false, 'none', null, 4, 10,
   '{livros_historias}', true, null,
   'https://leiriagenda.cm-leiria.pt/pt/agenda/ideias-e-brincadeiras--perdido-ou-achado'),

  ('evento', 'Bebeteca na Ludoteca: «Senhor Neves»',
   'Leitura para bebés e quem os acompanha, à volta de um boneco de neve que derrete. Inscrição gratuita e obrigatória, a partir de 4 de janeiro.',
   'Biblioteca Municipal Afonso Lopes Vieira', '1009', 'Ludoteca Municipal de Leiria',
   '2027-01-22 18:30+00', '2027-01-22 19:15+00', false, 'none', null, 0, 3,
   '{livros_historias}', true, null,
   'https://leiriagenda.cm-leiria.pt/pt/agenda/bebeteca-extra-na-ludoteca--senhor-neves'),

  ('evento', 'Hora do Conto: «Brrr, que frio!?»',
   'Hora do conto sobre o frio e o que fazemos para o espantar. Inscrição gratuita e obrigatória, a partir de 4 de janeiro.',
   'Biblioteca Municipal Afonso Lopes Vieira', '1009', 'Biblioteca Municipal Afonso Lopes Vieira',
   '2027-01-23 15:00+00', '2027-01-23 16:00+00', false, 'none', null, 4, 10,
   '{livros_historias}', true, null,
   'https://leiriagenda.cm-leiria.pt/pt/agenda/hora-do-conto--brrr-que-frio'),

  -- ── Oeste (Caldas da Rainha) ───────────────────────────────────────────
  ('evento', 'Curupira, ternura selvagem',
   'Teatro sobre o desaparecimento de Curupira, guardião da floresta, que junta conto oral e Língua Gestual Portuguesa. Sessão aberta ao público ao sábado às 16h.',
   'CCC – Centro Cultural e de Congressos das Caldas da Rainha', '1006', 'CCC, Pequeno Auditório',
   '2027-02-13 16:00+00', '2027-02-13 17:00+00', false, 'none', null, 6, null,
   '{teatro_espetaculos,natureza}', false, '10 € (estudantes 7,50 €)',
   'https://ccc.com.pt/programacao/teatro/curupira-ternura-selvagem'),

  ('evento', 'Ainda nada?',
   'Teatro de marionetas para os mais pequenos: um jardineiro semeia e espera, impaciente, que a semente cresça. 40 minutos. Sessões às 11h e às 14h30, numa sexta-feira.',
   'CCC – Centro Cultural e de Congressos das Caldas da Rainha', '1006', 'CCC, Pequeno Auditório',
   '2027-02-26 11:00+00', '2027-02-26 11:40+00', false, 'none', null, 3, null,
   '{teatro_espetaculos,natureza}', false, '5 € (2 bilhetes: 7,50 €)',
   'https://ccc.com.pt/programacao/teatro/ainda-nada'),

  -- ── Lisboa ─────────────────────────────────────────────────────────────
  ('evento', 'Mowgli, o Livro da Selva',
   'Teatro infantil do TIL, todos os fins de semana: sábado às 15h e domingo às 11h, até 30 de maio.',
   'Teatro Infantil de Lisboa', '1106', 'Teatro Armando Cortez',
   '2027-01-09 15:00+00', '2027-01-09 16:00+00', false, 'weekly', '2027-05-29', null, null,
   '{teatro_espetaculos}', false, '14,50 € a 17,50 €',
   'https://www.visitlisboa.com/pt-pt/eventos/mowgli-o-livro-da-selva'),

  ('evento', 'Exposição de modelos LEGO na Cordoaria',
   'Exposição de grandes modelos construídos com peças LEGO, com zona para brincar. Últimos dias.',
   'Agenda Cultural de Lisboa', '1106', 'Cordoaria Nacional',
   '2026-07-25 00:00+00', '2027-01-10 23:59+00', true, 'none', null, null, null,
   '{arte_manuais}', false, 'Consultar na ligação',
   'https://www.agendalx.pt/events/event/a-maior-exposicao-de-modelos-feitos-com-pecas-de-lego-da-europa/'),

  ('evento', 'Desenho para mentes curiosas',
   'Oficina de desenho a partir das obras do Museu Gulbenkian. Cada sessão é independente; traz-se o próprio material de desenho. Outras datas: 13 e 27 fev, 6 e 20 mar.',
   'Fundação Calouste Gulbenkian', '1106', 'Museu Calouste Gulbenkian',
   '2027-01-09 10:30+00', '2027-01-09 12:00+00', false, 'none', null, 7, 15,
   '{arte_manuais}', false, '12 € por sessão',
   'https://gulbenkian.pt/agenda/desenho-para-mentes-curiosas/'),

  ('evento', 'Desenho para mentes curiosas (23 jan)',
   'Oficina de desenho a partir das obras do Museu Gulbenkian. Cada sessão é independente; traz-se o próprio material de desenho.',
   'Fundação Calouste Gulbenkian', '1106', 'Museu Calouste Gulbenkian',
   '2027-01-23 10:30+00', '2027-01-23 12:00+00', false, 'none', null, 7, 15,
   '{arte_manuais}', false, '12 € por sessão',
   'https://gulbenkian.pt/agenda/desenho-para-mentes-curiosas/'),

  ('evento', 'ZAF: Zona Artística Familiar',
   'Oficina mensal e gratuita para famílias: experimentar técnicas de impressão com o coletivo Oficina do Cego. Manhã (10h–13h) ou tarde (14h30–17h30), sem inscrição.',
   'Fundação Calouste Gulbenkian', '1106', 'Centro de Arte Moderna Gulbenkian, Espaço Educativo',
   '2027-01-10 10:00+00', '2027-01-10 17:30+00', false, 'none', null, 5, null,
   '{arte_manuais}', true, 'Entrada livre, sujeita à lotação',
   'https://gulbenkian.pt/agenda/zaf-zona-artistica-familiar/'),

  ('evento', 'ZAF: Zona Artística Familiar (fevereiro)',
   'Oficina mensal e gratuita para famílias: experimentar técnicas de impressão. Manhã (10h–13h) ou tarde (14h30–17h30), sem inscrição.',
   'Fundação Calouste Gulbenkian', '1106', 'Centro de Arte Moderna Gulbenkian, Espaço Educativo',
   '2027-02-14 10:00+00', '2027-02-14 17:30+00', false, 'none', null, 5, null,
   '{arte_manuais}', true, 'Entrada livre, sujeita à lotação',
   'https://gulbenkian.pt/agenda/zaf-zona-artistica-familiar/'),

  ('evento', 'ZAF: Zona Artística Familiar (março)',
   'Oficina mensal e gratuita para famílias: experimentar técnicas de impressão. Manhã (10h–13h) ou tarde (14h30–17h30), sem inscrição.',
   'Fundação Calouste Gulbenkian', '1106', 'Centro de Arte Moderna Gulbenkian, Espaço Educativo',
   '2027-03-14 10:00+00', '2027-03-14 17:30+00', false, 'none', null, 5, null,
   '{arte_manuais}', true, 'Entrada livre, sujeita à lotação',
   'https://gulbenkian.pt/agenda/zaf-zona-artistica-familiar/')
) as v(kind, title, description, organizer_name, municipality_code, venue, starts_at, ends_at, all_day,
       recurrence, recurrence_until, age_min, age_max, categories, is_free, price_text, url)
where not exists (
  select 1 from public.community_events e
  where e.title = v.title and e.starts_at = v.starts_at::timestamptz
);

-- Por confirmar e de fora (15 dez): Óbidos, Peniche, Torres Vedras e a Biblioteca das Caldas
-- ainda não publicaram janeiro. Entram na recolha semanal (etapa 1) ou numa segunda ronda.

commit;
