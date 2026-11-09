/**
 * FRONT-END · serviço: modo local (plano B). Dados de exemplo + LocalStorage quando não há servidor.
 */
export const K='vitrinezap:v1';
export const seed={loja:{nome:'Doces da Ana',zap:'5548999990000'},
 produtos:[
  {id:1,nome:'Brigadeiro gourmet (caixa 6)',preco:24,cat:'Doces',emoji:'🍫',ok:true},
  {id:2,nome:'Bolo de pote',preco:12.5,cat:'Doces',emoji:'🍰',ok:true},
  {id:3,nome:'Colar de crochê',preco:35,cat:'Artesanato',emoji:'📿',ok:true},
  {id:4,nome:'Bolsa de tecido',preco:59.9,cat:'Artesanato',emoji:'👜',ok:true}],
 pedidos:[]};

export function local(){try{const r=localStorage.getItem(K);return r?JSON.parse(r):seed}catch(e){return seed}}
