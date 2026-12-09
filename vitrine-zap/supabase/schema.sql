create table if not exists loja(id int primary key default 1 check(id=1), nome text not null, zap text not null);
create table if not exists produtos(id bigint primary key, nome text not null check(char_length(nome) between 2 and 120), preco numeric not null check(preco>0), cat text default 'Geral', emoji text default '🛍️', ok boolean default true);
create table if not exists pedidos(id bigint primary key, data bigint not null, nome text not null check(char_length(nome) between 2 and 80), zap text not null check(char_length(zap)<=30), obs text check(char_length(obs)<=300), total numeric not null check(total>=0), status text not null default 'Novo', itens jsonb not null);
alter table loja enable row level security; alter table produtos enable row level security; alter table pedidos enable row level security;
create policy "todos leem loja" on loja for select using (true);
create policy "dono grava loja" on loja for all to authenticated using (true) with check (true);
create policy "todos leem produtos" on produtos for select using (true);
create policy "dono grava produtos" on produtos for all to authenticated using (true) with check (true);
create policy "cliente cria pedido" on pedidos for insert to anon, authenticated with check (status='Novo');
create policy "dono le pedidos" on pedidos for select to authenticated using (true);
create policy "dono atualiza pedidos" on pedidos for update to authenticated using (true) with check (true);
insert into loja values (1,'Doces da Ana','5548999990000') on conflict do nothing;
insert into produtos(id,nome,preco,cat,emoji) values
(1,'Brigadeiro gourmet (caixa 6)',24,'Doces','🍫'),(2,'Bolo de pote',12.5,'Doces','🍰'),
(3,'Colar de crochê',35,'Artesanato','📿'),(4,'Bolsa de tecido',59.9,'Artesanato','👜') on conflict do nothing;
