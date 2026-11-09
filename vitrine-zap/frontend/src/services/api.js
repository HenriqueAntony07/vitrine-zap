/**
 * FRONT-END · serviço: camada de dados. `carregar` lê loja/produtos/pedidos no Supabase;
 * `sincronizar` compara o estado anterior com o novo e grava só o que mudou.
 * As permissões reais ficam no BACK-END (backend/policies.sql).
 */
import {sb} from './supabase.js';
import {seed,local} from './localStore.js';

export async function carregar(logado){
  if(!sb)return local();
  const [l,p]=await Promise.all([sb.from('loja').select().eq('id',1).maybeSingle(),sb.from('produtos').select().order('id')]);
  if(l.error||p.error)throw(l.error||p.error);
  let pedidos=[];
  if(logado){const r=await sb.from('pedidos').select().order('id',{ascending:false});if(r.error)throw r.error;pedidos=r.data.map(x=>({...x,data:Number(x.data),total:Number(x.total)}))}
  return {loja:l.data?{nome:l.data.nome,zap:l.data.zap}:seed.loja,produtos:p.data.map(x=>({...x,preco:Number(x.preco)})),pedidos};
}
export async function sincronizar(a,b){
  const q=[],J=JSON.stringify;
  if(J(a.loja)!==J(b.loja))q.push(sb.from('loja').upsert({id:1,...b.loja}));
  const ids=new Set(b.produtos.map(p=>p.id)),old=new Map(a.produtos.map(p=>[p.id,J(p)]));
  const mud=b.produtos.filter(p=>old.get(p.id)!==J(p));
  if(mud.length)q.push(sb.from('produtos').upsert(mud));
  const del=a.produtos.filter(p=>!ids.has(p.id)).map(p=>p.id);
  if(del.length)q.push(sb.from('produtos').delete().in('id',del));
  const po=new Map(a.pedidos.map(o=>[o.id,o])),novos=b.pedidos.filter(o=>!po.has(o.id));
  if(novos.length)q.push(sb.from('pedidos').insert(novos));
  b.pedidos.forEach(o=>{const x=po.get(o.id);if(x&&x.status!==o.status)q.push(sb.from('pedidos').update({status:o.status}).eq('id',o.id))});
  const r=await Promise.all(q),e=r.find(x=>x.error);if(e)throw e.error;
}
