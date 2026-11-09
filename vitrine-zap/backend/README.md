# Back-end (Supabase)

O back-end é o **Supabase** (Postgres + Auth + Storage + API automática). Aqui ficam os scripts para recriar o ambiente do zero.

| Arquivo | Para quê |
|---|---|
| `schema.sql` | Tabelas `perfis`, `loja`, `produtos`, `pedidos` e validações |
| `policies.sql` | Segurança (RLS) e pasta de fotos: cliente só lê produtos e cria os próprios pedidos; só o admin altera produtos e envia fotos |
| `seed.sql` | Loja e produtos de exemplo (opcional) |
| `make_admin.sql` | Promove um usuário a administrador |

**Ordem:** `schema.sql` → `policies.sql` → `seed.sql` no *SQL Editor*.

**Login (Authentication → Sign In / Providers → Email):** deixe *Allow new users to sign up* **ligado** (clientes se cadastram) e desligue *Confirm email*.

**Admin:** crie sua conta pelo app e rode `make_admin.sql` com o seu e-mail. Ninguém vira admin pelo app, só por este comando.
