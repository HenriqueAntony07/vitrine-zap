# Vitrine Zap

Catálogo para vendedores de Instagram/WhatsApp: o cliente cria conta (nome, telefone e endereço), monta o carrinho, escolhe **entrega ou retirada** e o pedido sai pronto no WhatsApp. O administrador gerencia produtos (com **foto**) e pedidos em um painel. Projeto A3 · UniSul 2026/2.

## Rodar localmente (sem servidor, sem cadastro em nenhum serviço)
```bash
cd frontend
npm install
npm run dev
```
Abra o endereço que aparecer no terminal (normalmente http://localhost:5173). Os dados ficam no navegador (LocalStorage).

## Contas de demonstração
| Acesso | E-mail | Senha | O que vê |
|---|---|---|---|
| **Administrador** | admin@demo.com | admin123 | Vitrine, Carrinho, Conta e **Painel** (produtos com foto, pedidos, loja) |
| **Cliente** | cliente@demo.com | cliente123 | Vitrine, Carrinho e Conta (pode editar o perfil e fazer pedidos) |

Também dá para criar novos clientes em Conta → Criar conta. Na aba Conta há botões que preenchem as contas de demonstração.
Para zerar tudo: DevTools → Application → Local Storage → limpar o site.

## Estrutura do projeto
```
vitrine-zap/
├── frontend/                  ← FRONT-END (roda no navegador) · React + Vite · PWA
│   ├── index.html · public/   página base, manifest, ícone e service worker
│   └── src/
│       ├── main.jsx · App.jsx ponto de entrada e componente raiz (abas, estado, sincronização)
│       ├── components/        Vitrine, Carrinho, Conta, Painel, FotoField, Campo, Thumb, Icon
│       ├── services/          auth.js · api.js · storage.js · localStore.js · parse.js
│       ├── lib/               html.js · format.js · constants.js
│       └── styles/            tokens.css (design) · base.css · components.css
└── backend/                   ← BACK-END para a versão online (Back4App), opcional por enquanto
    ├── cloud/main.js          regras de segurança e validação (Cloud Code)
    └── README.md              passo a passo
```

## Colocar online depois
1. Siga `backend/README.md` (cria o app no Back4App e envia o `cloud/main.js`).
2. Em `frontend`, copie `.env.example` para `.env` e preencha as duas chaves: o app passa sozinho do modo local para o online, com login real.
3. Suba o repositório no GitHub e importe na Vercel com **Root Directory = `frontend`**, repetindo as duas variáveis.

## Limitações
- Modo local: dados só no navegador e senhas das contas de demonstração sem proteção (serve para apresentar, não para uso real).
- Uma loja por instalação e sem pagamento online.
