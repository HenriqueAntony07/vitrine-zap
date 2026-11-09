-- BACK-END · 1/3 · ESTRUTURA do banco (tabelas e validações). Rode primeiro no SQL Editor do Supabase.
-- perfis: dados do cliente/admin (nome, telefone, endereço, papel). Ligada ao login (auth.users).
create table if not exists perfis(id uuid primary key references auth.users on delete cascade, nome text not null check(char_length(nome) between 2 and 80), telefone text not null check(char_length(telefone) between 8 and 30), endereco text not null check(char_length(endereco)<=200), role text not null default 'cliente' check(role in ('cliente','admin')));
create table if not exists loja(id int primary key default 1 check(id=1), nome text not null, zap text not null);
create table if not exists produtos(id bigint primary key, nome text not null check(char_length(nome) between 2 and 120), preco numeric not null check(preco>0), cat text default 'Geral', emoji text default '🛍️', ok boolean default true, foto text);
create table if not exists pedidos(id bigint primary key, data bigint not null, nome text not null check(char_length(nome) between 2 and 80), zap text not null check(char_length(zap)<=30), obs text check(char_length(obs)<=300), total numeric not null check(total>=0), status text not null default 'Novo', itens jsonb not null, user_id uuid references auth.users default auth.uid(), tipo text not null default 'Entrega' check(tipo in ('Entrega','Retirada')), endereco text check(char_length(endereco)<=200));
-- Se você já rodou a versão antiga, estas linhas acrescentam as colunas novas:
alter table produtos add column if not exists foto text;
alter table pedidos add column if not exists user_id uuid references auth.users default auth.uid();
alter table pedidos add column if not exists tipo text not null default 'Entrega';
alter table pedidos add column if not exists endereco text;
