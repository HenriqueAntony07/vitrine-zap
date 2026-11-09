/**
 * FRONT-END · tela do CLIENTE: lista de produtos com filtro por categoria e botões de quantidade.
 */
import {useState} from 'react';
import {html} from '../lib/html.js';
import {brl} from '../lib/format.js';
import Thumb from './Thumb.jsx';

export default function Vitrine({db,cart,chg}){
  const [cat,setCat]=useState('Todos');
  const cats=['Todos',...new Set(db.produtos.map(p=>p.cat))];
  const lista=db.produtos.filter(p=>p.ok&&(cat==='Todos'||p.cat===cat));
  return html`<section aria-labelledby="t-v">
    <header className="hero"><p className="eyebrow">Catálogo</p><h1 id="t-v">${db.loja.nome}</h1><p>Escolha os itens e envie o pedido pelo WhatsApp.</p></header>
    <div className="chips" role="group" aria-label="Filtrar por categoria">
      ${cats.map(c=>html`<button key=${c} aria-pressed=${cat===c} onClick=${()=>setCat(c)}>${c}</button>`)}
    </div>
    ${lista.length===0&&html`<p className="card" role="status">Nenhum produto nesta categoria ainda.</p>`}
    ${lista.map(p=>html`<div className="card row" key=${p.id}>
      <${Thumb} p=${p}/>
      <div className="grow"><strong>${p.nome}</strong><div className="price">${brl(p.preco)}</div></div>
      <div className="qty">
        ${cart[p.id]?html`<button aria-label=${'Remover um '+p.nome} onClick=${()=>chg(p.id,-1)}>−</button><b aria-live="polite">${cart[p.id]}</b>`:null}
        <button className=${cart[p.id]?'':'pri'} aria-label=${'Adicionar '+p.nome} onClick=${()=>chg(p.id,1)}>${cart[p.id]?'+':'Adicionar'}</button>
      </div>
    </div>`)}
  </section>`;
}
