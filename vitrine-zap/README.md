# Vitrine Zap

Catálogo para vendedores de Instagram/WhatsApp: o cliente cria conta (nome, telefone e endereço), monta o carrinho, escolhe **entrega ou retirada** e o pedido sai pronto no WhatsApp. O administrador gerencia produtos (com **foto**) e pedidos em um painel. Projeto A3 · UniSul 2026/2.

## Dois acessos
| | Cliente | Administrador |
|---|---|---|
| Cadastro | Aba Conta → Criar conta | Mesma conta, promovida com `backend/make_admin.sql` |
| Vê | Vitrine, Carrinho, Conta | Tudo isso + aba **Painel** |
| Pode | Pedir, editar o próprio perfil | Produtos (CRUD, foto), status dos pedidos, dados da loja |

## Estrutura do projeto
```
vitrine-zap/
├── frontend/                  ← FRONT-END (roda no navegador) · React + Vite · PWA
│   ├── index.html · public/   página base, manifest, ícone e service worker
│   └── src/
│       ├── main.jsx · App.jsx ponto de entrada e componente raiz (abas, estado, sincronização)
│       ├── components/        Vitrine, Carrinho, Conta, Painel, FotoField, Campo, Thumb, Icon
│       ├── services/          supabase.js · api.js · auth.js · storage.js · localStore.js
│       ├── lib/               html.js · format.js · constants.js
│       └── styles/            tokens.css (design) · base.css · components.css
└── backend/                   ← BACK-END (banco, segurança e fotos) · Supabase
    └── schema.sql · policies.sql · seed.sql · make_admin.sql · README.md
```

## Como rodar
1. **Back-end:** siga `backend/README.md` e copie a *Project URL* e a chave *anon public* (Project Settings → API).
2. **Front-end local:**
```bash
cd frontend
cp .env.example .env     # cole as duas chaves
npm install
npm run dev
```
Sem o `.env`, o app funciona em modo local (LocalStorage, sem login) só para testes.

## Publicar
1. Suba este repositório no GitHub (público).
2. Na Vercel: *Add New Project* → importe o repo → **Root Directory = `frontend`**.
3. Em *Environment Variables* adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` → *Deploy*.
4. Teste em janela anônima: crie uma conta de cliente, faça um pedido e confira no Painel com a conta admin.

## Segurança e limitações
- A chave `anon` é pública; a proteção real está nas políticas RLS (`backend/policies.sql`).
- Fotos são reduzidas no navegador (800px) antes do envio. Uma loja por projeto e sem pagamento online.
- O plano grátis do Supabase pausa após ~1 semana sem uso: reative antes da demo e tenha prints/vídeo como plano B.
