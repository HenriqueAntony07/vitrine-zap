# Back-end (Back4App · Parse Server)

> **Opcional por enquanto.** O app roda 100% local (contas de demonstração, dados no navegador). Este passo a passo só é necessário quando for colocar o projeto online.

O back-end é o **Back4App**: banco de dados, login, upload de arquivos e **Cloud Code** (`cloud/main.js`), onde ficam as regras de segurança e validação.

## Passo a passo
1. Crie uma conta em back4app.com e um app novo (**Backend as a Service / Parse**).
2. **App Settings → Security & Keys:** copie o *Application ID* e a *JavaScript Key* (vão no `.env` e na Vercel).
3. **Cloud Code → Functions:** envie o arquivo `cloud/main.js` para a pasta `cloud` do app e clique em **Deploy**.
4. **Login:** o cadastro por e-mail e senha já vem ativo. Deixe desligada a exigência de e-mail verificado para entrar (opções de verificação de e-mail nas configurações do servidor). Os nomes dos menus mudam, confira na documentação do Back4App.
5. As classes (`Perfil`, `Loja`, `Produto`, `Pedido`) são criadas sozinhas no primeiro uso.

## Admin (dono da loja)
1. Abra o app e crie sua conta normalmente (aba Conta → Criar conta).
2. No painel do Back4App, **Database Browser → classe `_User`**, ache o seu usuário e mude o campo **`isAdmin` para `true`**.
3. Saia e entre de novo no app: a aba **Painel** aparece. Cadastre a loja e os produtos por lá.

## O que o Cloud Code garante
| Quem | Pode |
|---|---|
| Visitante | Ver loja e produtos |
| Cliente logado | Criar pedidos (nome, contato e endereço validados), ver e editar o próprio perfil |
| Admin (`isAdmin`) | Alterar loja e produtos, enviar fotos, ver todos os pedidos e mudar o status |

Ninguém vira admin pelo app: o Cloud Code recusa qualquer alteração de `isAdmin` vinda do cliente. Opcional (reforço): em cada classe, em *Security → Class Level Permissions*, desligue a busca pública de `Perfil` e `Pedido`. Mesmo sem isso os dados já são protegidos por ACL.
