/**
 * FRONT-END · tela do VENDEDOR: resumo de vendas, pedidos (status), produtos (CRUD) e dados da loja.
 */
import {useState} from 'react';
import {html} from '../lib/html.js';
import {brl} from '../lib/format.js';
import {STATUS} from '../lib/constants.js';
import Thumb from './Thumb.jsx';
import FotoField from './FotoField.jsx';

export default function Painel({db,upd,toast}){
  const [ed,setEd]=useState(null);
  const [conf,setConf]=useState(null);
  const [pe,setPe]=useState('');
  const ativos=db.pedidos.filter(o=>o.status!=='Cancelado');
  const total=ativos.reduce((a,o)=>a+o.total,0);
  const rank={};ativos.forEach(o=>o.itens.forEach(i=>{rank[i.nome]=(rank[i.nome]||0)+i.qtd}));
  const top=Object.entries(rank).sort((a,b)=>b[1]-a[1]).slice(0,3);
  // Validação do formulário de produto: nome e preço maiores que zero
  const salvar=ev=>{
    ev.preventDefault();
    const d=new FormData(ev.target);
    const nome=String(d.get('nome')).trim(),preco=parseFloat(String(d.get('preco')).replace(',','.'));
    if(nome.length<2)return setPe('Informe o nome do produto.');
    if(!(preco>0))return setPe('O preço precisa ser maior que zero.');
    const base={nome,preco,cat:String(d.get('cat')).trim()||'Geral',emoji:String(d.get('emoji')).trim()||'🛍️',ok:true,foto:String(d.get('foto')||'')};
    upd(s=>ed.id?{...s,produtos:s.produtos.map(p=>p.id===ed.id?{...p,...base}:p)}:{...s,produtos:[...s.produtos,{...base,id:Date.now()}]});
    setPe('');setEd(null);toast('Produto salvo.');
  };
  // Exclusão em 2 passos (confirmar) + botão Desfazer: recuperação de erro
  const excluir=p=>{
    const idx=db.produtos.findIndex(x=>x.id===p.id);
    upd(s=>({...s,produtos:s.produtos.filter(x=>x.id!==p.id)}));setConf(null);
    toast('Produto excluído.',()=>upd(s=>{const a=[...s.produtos];a.splice(idx,0,p);return{...s,produtos:a}}));
  };
  return html`<section aria-labelledby="t-p"><h1 id="t-p">Painel do vendedor</h1>
    <h2>Resumo</h2>
    <div className="stats">
      <div className="card"><b>${ativos.length}</b><span className="mut">pedidos</span></div>
      <div className="card"><b>${brl(total)}</b><span className="mut">vendido</span></div>
      <div className="card"><b>${ativos.length?brl(total/ativos.length):'—'}</b><span className="mut">ticket médio</span></div>
    </div>
    <p className="mut">${top.length?'Mais pedidos: '+top.map(t=>t[0]+' ('+t[1]+')').join(', ')+'. ':''}${ativos.length<5?'Poucos pedidos: leia os números com cautela.':''}</p>

    <h2>Pedidos</h2>
    ${db.pedidos.length===0&&html`<p className="card" role="status">Nenhum pedido ainda. Faça um pedido na vitrine para testar.</p>`}
    ${db.pedidos.map(o=>html`<div className=${"card order st-"+o.status.replace(/\s/g,"").toLowerCase()} key=${o.id}>
      <div className="row"><strong>${o.nome}</strong><span>${brl(o.total)}</span></div>
      <div className="mut">${new Date(o.data).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})} · ${o.zap}</div>
      <div>${o.itens.map(i=>i.qtd+'× '+i.nome).join(', ')}</div>
      <div className="mut">${o.tipo==='Retirada'?'Retirada na loja':'Entrega: '+(o.endereco||'sem endereço')}</div>
      ${o.obs&&html`<div className="mut">Obs: ${o.obs}</div>`}
      <label htmlFor=${'s'+o.id}>Status</label>
      <select id=${'s'+o.id} value=${o.status} onChange=${ev=>upd(s=>({...s,pedidos:s.pedidos.map(x=>x.id===o.id?{...x,status:ev.target.value}:x)}))}>${STATUS.map(s=>html`<option key=${s}>${s}</option>`)}</select>
    </div>`)}

    <h2>Produtos</h2>
    ${db.produtos.map(p=>html`<div className="card row" key=${p.id}>
      <${Thumb} p=${p}/>
      <div className="grow"><strong>${p.nome}</strong><div className="mut">${brl(p.preco)} · ${p.cat}</div></div>
      ${conf===p.id?html`<button className="danger" onClick=${()=>excluir(p)}>Confirmar</button><button onClick=${()=>setConf(null)}>Cancelar</button>`
      :html`<button aria-label=${'Editar '+p.nome} onClick=${()=>{setPe('');setEd(p)}}>Editar</button><button className="danger" aria-label=${'Excluir '+p.nome} onClick=${()=>setConf(p.id)}>Excluir</button>`}
    </div>`)}
    ${!ed&&html`<button className="pri" onClick=${()=>{setPe('');setEd({})}}>+ Novo produto</button>`}
    ${ed&&html`<form className="card" onSubmit=${salvar} key=${ed.id||'novo'}>
      <strong>${ed.id?'Editar produto':'Novo produto'}</strong>
      <label htmlFor="pn">Nome</label><input id="pn" name="nome" defaultValue=${ed.nome||''}/>
      <label htmlFor="pp">Preço (R$)</label><input id="pp" name="preco" inputMode="decimal" defaultValue=${ed.preco||''}/>
      <label htmlFor="pc">Categoria</label><input id="pc" name="cat" defaultValue=${ed.cat||''}/>
      <${FotoField} initial=${ed.foto||""}/>
      <label htmlFor="pe">Emoji (usado se não houver foto)</label><input id="pe" name="emoji" defaultValue=${ed.emoji||''} maxLength="4"/>
      ${pe&&html`<p className="err" role="alert">${pe}</p>`}
      <p className="row"><button type="button" onClick=${()=>setEd(null)}>Cancelar</button><button className="pri" type="submit">Salvar</button></p>
    </form>`}

    <h2>Loja</h2>
    <div className="card">
      <label htmlFor="ln">Nome da loja</label><input id="ln" value=${db.loja.nome} onInput=${ev=>upd(s=>({...s,loja:{...s.loja,nome:ev.target.value}}))}/>
      <label htmlFor="lz">WhatsApp da loja (com 55 e DDD)</label><input id="lz" inputMode="numeric" value=${db.loja.zap} onInput=${ev=>upd(s=>({...s,loja:{...s.loja,zap:ev.target.value.replace(/\D/g,'')}}))}/>
    </div>
  </section>`;
}
