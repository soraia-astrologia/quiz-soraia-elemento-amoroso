-- Quiz "Qual é o seu Elemento Amoroso?" — tabela de leads
-- Rode no Supabase: SQL Editor → New query → cole tudo → Run.

create extension if not exists pgcrypto;

create table if not exists public.leads (
  id                       uuid primary key default gen_random_uuid(),
  created_at               timestamptz not null default now(),
  updated_at               timestamptz,

  first_name               text not null,
  instagram_handle         text not null,           -- sem "@", minúsculas
  email                    text not null,           -- minúsculas

  element                  text not null check (element in ('fogo', 'terra', 'ar', 'agua')),
  scores                   jsonb not null,          -- {"fogo":3,"terra":1,"ar":2,"agua":3}
  answers                  jsonb not null,          -- {"q1":"q1_agua", ...}
  main_pain                text check (main_pain in (
                             'padrao_repetido', 'ansiedade_espera', 'termino_recente',
                             'relacao_indefinida', 'dificuldade_entrega')),

  birth_date               date,
  birth_time               time,
  birth_time_unknown       boolean not null default false,
  birth_city               text,

  is_adult                 boolean not null,
  consent_privacy_at       timestamptz not null,
  consent_privacy_version  text not null,
  consent_marketing        boolean not null default false,

  utm_source               text,
  utm_medium               text,
  utm_campaign             text,
  utm_content              text,
  utm_term                 text,
  kw                       text,                    -- ?kw= do reel (PADRAO, AGUA, FOGO, TERRA, AR)

  clicked_direct_at        timestamptz,             -- primeiro clique no botão do Direct
  shared_result_at         timestamptz,             -- primeiro uso do compartilhar
  user_agent               text,

  constraint leads_is_adult_true check (is_adult = true),
  constraint leads_handle_format check (instagram_handle ~ '^[a-z0-9._]{1,30}$')
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_instagram_idx  on public.leads (instagram_handle);
create index if not exists leads_email_idx      on public.leads (email);
create index if not exists leads_element_idx    on public.leads (element);

-- RLS ligado e SEM políticas: ninguém lê nem grava com a chave pública (anon).
-- A função /api/lead usa a service role, que ignora RLS.
alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;

-- Atalho para atendimento: um lead por linha, mais recentes primeiro.
create or replace view public.leads_atendimento
with (security_invoker = true) as
select
  created_at,
  first_name,
  '@' || instagram_handle            as instagram,
  email,
  element,
  main_pain,
  birth_date,
  birth_time,
  birth_time_unknown,
  birth_city,
  clicked_direct_at,
  kw,
  utm_source,
  utm_campaign,
  consent_marketing
from public.leads
order by created_at desc;

revoke all on public.leads_atendimento from anon, authenticated;
