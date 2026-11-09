-- BACK-END · 2/3 · SEGURANÇA (RLS). Quem pode o quê:
--   visitante/cliente: LÊ loja e produtos; logado, CRIA os próprios pedidos e edita o próprio perfil.
--   admin (perfis.role = 'admin'): lê e altera tudo e envia fotos.
alter table perfis enable row level security;
alter table loja enable row level security;
alter table produtos enable row level security;
alter table pedidos enable row level security;
create or replace function public.is_admin() returns boolean language sql security definer set search_path = public stable as $$ select exists(select 1 from perfis where id = auth.uid() and role = 'admin') $$;
drop policy if exists "todos leem loja" on loja; drop policy if exists "dono grava loja" on loja;
drop policy if exists "todos leem produtos" on produtos; drop policy if exists "dono grava produtos" on produtos;
drop policy if exists "cliente cria pedido" on pedidos; drop policy if exists "dono le pedidos" on pedidos; drop policy if exists "dono atualiza pedidos" on pedidos; drop policy if exists "ver pedidos" on pedidos; drop policy if exists "admin atualiza pedidos" on pedidos;
drop policy if exists "ver perfil" on perfis; drop policy if exists "criar perfil" on perfis; drop policy if exists "editar perfil" on perfis;
create policy "todos leem loja" on loja for select using (true);
create policy "dono grava loja" on loja for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "todos leem produtos" on produtos for select using (true);
create policy "dono grava produtos" on produtos for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "ver perfil" on perfis for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "criar perfil" on perfis for insert to authenticated with check (id = auth.uid() and role = 'cliente');
create policy "editar perfil" on perfis for update to authenticated using (id = auth.uid()) with check (id = auth.uid() and role = (select p.role from perfis p where p.id = auth.uid()));
create policy "cliente cria pedido" on pedidos for insert to authenticated with check (user_id = auth.uid() and status = 'Novo');
create policy "ver pedidos" on pedidos for select to authenticated using (public.is_admin() or user_id = auth.uid());
create policy "admin atualiza pedidos" on pedidos for update to authenticated using (public.is_admin()) with check (public.is_admin());
-- Fotos dos produtos (Storage): todos veem, só o admin envia/apaga
insert into storage.buckets(id, name, public) values ('produtos', 'produtos', true) on conflict (id) do nothing;
drop policy if exists "admin envia fotos" on storage.objects; drop policy if exists "admin apaga fotos" on storage.objects;
create policy "admin envia fotos" on storage.objects for insert to authenticated with check (bucket_id = 'produtos' and public.is_admin());
create policy "admin apaga fotos" on storage.objects for delete to authenticated using (bucket_id = 'produtos' and public.is_admin());
