/**
 * FRONT-END · tela do CLIENTE: carrinho + finalização.
 * Escolha entre Entrega (pede endereço) e Retirada na loja. Valida os campos e envia o pedido ao WhatsApp.
 * Com Supabase, o cliente precisa estar logado (nome, telefone e endereço vêm do cadastro).
 */
import {useState, useEffect} from 'react';
import {html} from '../lib/html.js';
import {brl} from '../lib/format.js';
import Campo from './Campo.jsx';

export default function Carrinho({db, cart, chg, enviar, precisaLogin, perfil, irConta}) {
  const [f, setF] = useState({nome: '', zap: '', tipo: 'Entrega', endereco: '', obs: ''}), [e, setE] = useState({});
  // Preenche com os dados do cadastro assim que o perfil carregar
  useEffect(() => {
    if (perfil) setF(v => ({...v, nome: v.nome || perfil.nome, zap: v.zap || perfil.telefone, endereco: v.endereco || perfil.endereco}));
  }, [perfil]);
  const itens = db.produtos.filter(p => cart[p.id]);
  const total = itens.reduce((a, p) => a + p.preco * cart[p.id], 0);
  const set = k => ev => setF({...f, [k]: ev.target.value});
  const ent = f.tipo === 'Entrega';
  // Validação: previne pedido sem nome, sem contato ou entrega sem endereço (erros prevenidos)
  const send = () => {
    const x = {};
    if (f.nome.trim().length < 2) x.nome = 'Informe seu nome (mínimo 2 letras).';
    if (f.zap.replace(/\D/g, '').length < 10) x.zap = 'Informe um contato válido com DDD.';
    if (ent && f.endereco.trim().length < 8) x.endereco = 'Informe rua, número e bairro para a entrega.';
    setE(x);
    if (!Object.keys(x).length) enviar(f, itens, total);
  };
  if (!itens.length) return html`<section><h1>Carrinho</h1><p className="card" role="status">Seu carrinho está vazio. Volte à vitrine e adicione itens.</p></section>`;
  return html`<section aria-labelledby="t-c"><h1 id="t-c">Carrinho</h1>
    ${itens.map(p => html`<div className="card row" key=${p.id}>
      <div className="grow"><strong>${p.nome}</strong><div className="price">${brl(p.preco * cart[p.id])}</div></div>
      <div className="qty"><button aria-label=${'Remover um ' + p.nome} onClick=${() => chg(p.id, -1)}>−</button><b>${cart[p.id]}</b><button aria-label=${'Adicionar mais um ' + p.nome} onClick=${() => chg(p.id, 1)}>+</button></div>
    </div>`)}
    <p className="row total"><strong>Total</strong><strong>${brl(total)}</strong></p>
    ${precisaLogin ? html`<div className="card"><strong>Entre para finalizar</strong>
      <p className="mut">Crie sua conta (leva 1 minuto) para guardarmos seu endereço e telefone. Seu carrinho continua aqui.</p>
      <button className="pri block" onClick=${irConta}>Entrar ou criar conta</button></div>`
    : html`<fieldset className="opts"><legend>Como você quer receber?</legend>
        ${['Entrega', 'Retirada'].map(t => html`<label className=${'opt' + (f.tipo === t ? ' on' : '')} key=${t}>
          <input type="radio" name="tipo" value=${t} checked=${f.tipo === t} onChange=${() => setF({...f, tipo: t})}/>${t === 'Entrega' ? 'Entrega' : 'Retirada na loja'}</label>`)}
      </fieldset>
      <${Campo} id="nome" autoComplete="name" rotulo="Seu nome" value=${f.nome} onInput=${set('nome')} erro=${e.nome}/>
      <${Campo} id="zap" type="tel" inputMode="tel" autoComplete="tel" rotulo="Seu WhatsApp" placeholder="(48) 99999-0000" value=${f.zap} onInput=${set('zap')} erro=${e.zap}/>
      ${ent ? html`<${Campo} id="endereco" autoComplete="street-address" rotulo="Endereço de entrega" placeholder="Rua, número, bairro" value=${f.endereco} onInput=${set('endereco')} erro=${e.endereco}/>`
        : html`<p className="mut">Retire na loja. Combine o horário pelo WhatsApp.</p>`}
      <${Campo} id="obs" rotulo="Observação (opcional)" placeholder="Troco, horário, referência…" value=${f.obs} onInput=${set('obs')}/>
      <p><button className="pri block" onClick=${send}>Enviar pedido pelo WhatsApp</button></p>
      <p className="mut">Ao enviar, o WhatsApp abre com a mensagem pronta e o pedido fica registrado na loja.</p>`}
  </section>`;
}
