/**
 * FRONT-END · serviço: camada de dados (Parse). `carregar` lê loja, produtos e (se admin) pedidos;
 * `sincronizar` compara o estado anterior com o novo e grava só o que mudou.
 * As permissões reais ficam no BACK-END (backend/cloud/main.js).
 */
import {Parse, online} from './parse.js';
import {seed, local} from './localStore.js';

const vazio = e => e.code === 101 ? [] : Promise.reject(e); // classe ainda não existe = lista vazia
const produto = o => ({id: o.get('pid'), nome: o.get('nome'), preco: o.get('preco'), cat: o.get('cat') || 'Geral', emoji: o.get('emoji') || '🛍️', ok: o.get('ok') !== false, foto: o.get('foto') || ''});

export async function carregar(admin) {
  if (!online) return local();
  const [l, p] = await Promise.all([
    new Parse.Query('Loja').first().catch(e => e.code === 101 ? undefined : Promise.reject(e)),
    new Parse.Query('Produto').ascending('pid').limit(1000).find().catch(vazio)
  ]);
  const pedidos = admin ? await Parse.Cloud.run('listarPedidos') : [];
  return {loja: l ? {nome: l.get('nome'), zap: l.get('zap')} : seed.loja, produtos: p.map(produto), pedidos};
}

export async function sincronizar(a, b) {
  const q = [], J = JSON.stringify;
  if (J(a.loja) !== J(b.loja)) q.push((async () => {
    const o = (await new Parse.Query('Loja').first()) || new Parse.Object('Loja');
    await o.save(b.loja);
  })());
  const ids = new Set(b.produtos.map(p => p.id)), old = new Map(a.produtos.map(p => [p.id, J(p)]));
  b.produtos.filter(p => old.get(p.id) !== J(p)).forEach(p => q.push((async () => {
    const o = (await new Parse.Query('Produto').equalTo('pid', p.id).first()) || new Parse.Object('Produto');
    await o.save({pid: p.id, nome: p.nome, preco: p.preco, cat: p.cat, emoji: p.emoji, ok: p.ok, foto: p.foto || ''});
  })()));
  a.produtos.filter(p => !ids.has(p.id)).forEach(p => q.push((async () => {
    const o = await new Parse.Query('Produto').equalTo('pid', p.id).first();
    if (o) await o.destroy();
  })()));
  const po = new Map(a.pedidos.map(o => [o.id, o]));
  b.pedidos.filter(o => !po.has(o.id)).forEach(o => q.push(
    new Parse.Object('Pedido').save({pid: o.id, data: o.data, nome: o.nome, zap: o.zap, obs: o.obs || '', total: o.total, status: 'Novo', itens: o.itens, tipo: o.tipo, endereco: o.endereco || ''})));
  b.pedidos.forEach(o => { const x = po.get(o.id); if (x && x.status !== o.status) q.push(Parse.Cloud.run('atualizarStatus', {pid: o.id, status: o.status})); });
  await Promise.all(q);
}
