# Vitrine Zap

Catálogo para vendedores de Instagram/WhatsApp: o cliente monta o carrinho e o pedido sai pronto no WhatsApp; o vendedor acompanha tudo em um painel com login. Projeto A3 (UniSul, 2026/2).

**Stack:** React 18 + Vite, Supabase (Postgres + Auth + RLS), PWA (manifest + service worker). Sem as variáveis do Supabase, o app roda em modo local (LocalStorage).

## 1. Backend (Supabase, grátis)
1. Crie um projeto em supabase.com.
2. **SQL Editor** → cole e rode `supabase/schema.sql` (tabelas, regras de segurança RLS e produtos de exemplo).
3. **Authentication → Sign In / Providers → Email**: desligue "Allow new users to sign up" e desligue "Confirm email".
4. **Authentication → Users → Add user**: crie o e-mail e a senha do vendedor.
5. **Project Settings → API**: copie *Project URL* e a chave *anon public*.

## 2. Rodar local
```bash
cp .env.example .env   # preencha as duas variáveis
npm install
npm run dev
```

## 3. Publicar (GitHub + Vercel)
1. `git init && git add . && git commit -m "Vitrine Zap" ` e envie para um repositório público no GitHub.
2. Em vercel.com → *Add New Project* → importe o repositório.
3. Em *Environment Variables* adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` e clique em *Deploy*.
4. Teste o link em janela anônima: faça um pedido como cliente, entre no Painel e veja o pedido.

## Segurança
- A chave `anon` é pública por projeto; quem protege os dados são as políticas RLS do `schema.sql`.
- Cliente (anônimo): lê produtos e **só cria** pedidos. Vendedor (logado): lê e altera tudo.
- Mantenha o cadastro público desligado, senão qualquer pessoa vira "vendedor".
- Na demo do ExpoArTech use apenas dados fictícios.

## Limitações do MVP
Uma loja por projeto; sem fotos (emoji); sem pagamento; o projeto gratuito do Supabase pausa após ~1 semana sem uso (reative no painel antes da demo e tenha vídeo/prints como plano B).
