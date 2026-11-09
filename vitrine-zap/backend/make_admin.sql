-- BACK-END · 4 · Torna um usuário o ADMINISTRADOR da loja.
-- Passo a passo: 1) abra o app e crie a conta normalmente (aba Conta > Criar conta) com o e-mail do dono;
-- 2) troque o e-mail abaixo e rode este comando no SQL Editor. Depois, saia e entre de novo no app.
update perfis set role = 'admin' where id = (select id from auth.users where email = 'SEU-EMAIL@exemplo.com');
