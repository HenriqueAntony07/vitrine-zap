-- BACK-END · 3/3 · DADOS DE EXEMPLO (opcional). Rode por último.
insert into loja values (1,'Doces da Ana','5548999990000') on conflict do nothing;
insert into produtos(id,nome,preco,cat,emoji) values
(1,'Brigadeiro gourmet (caixa 6)',24,'Doces','🍫'),(2,'Bolo de pote',12.5,'Doces','🍰'),
(3,'Colar de crochê',35,'Artesanato','📿'),(4,'Bolsa de tecido',59.9,'Artesanato','👜') on conflict do nothing;
