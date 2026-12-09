/**
 * FRONT-END · tela de CONTA (cliente e admin): entrar, criar conta (nome, telefone e endereço) e editar dados.
 * No modo local usa as contas de demonstração; online, o Back4App.
 */
import {useState, useEffect} from 'react';
import {html} from '../lib/html.js';
import Campo from './Campo.jsx';
import {entrar, cadastrar, sair, salvarPerfil} from '../services/auth.js';
import {online} from '../services/parse.js';

const msgErro = err =>
  /confirmar/.test(err.message) ? 'Cadastro criado! Confirme o e-mail para entrar.'
  : /already|registered/i.test(err.message) ? 'Este e-mail já está cadastrado. Use a aba "Entrar".'
  : /invalid (login|username)/i.test(err.message) ? 'E-mail ou senha incorretos.'
  : 'Não foi possível concluir. Tente de novo.';
const checar = p => {
  const x = {};
  if (p.nome !== undefined && p.nome.trim().length < 2) x.nome = 'Informe seu nome.';
  if (p.telefone !== undefined && p.telefone.replace(/\D/g, '').length < 10) x.telefone = 'Informe o telefone com DDD.';
  if (p.endereco !== undefined && p.endereco.trim().length < 8) x.endereco = 'Informe rua, número e bairro.';
  return x;
};

function Perfil({sess, perfil, recarregar, toast}) {
  const [e, setE] = useState({}), [b, setB] = useState(false);
  const salvar = async ev => {
    ev.preventDefault();
    const d = new FormData(ev.target), p = {nome: String(d.get('nome')).trim(), telefone: String(d.get('telefone')).trim(), endereco: String(d.get('endereco')).trim()};
    const x = checar(p); setE(x);
    if (Object.keys(x).length) return;
    setB(true);
    try { await salvarPerfil(sess.user.id, p); await recarregar(); toast('Dados atualizados.'); }
    catch (err) { setE({geral: 'Não foi possível salvar. Tente de novo.'}); }
    setB(false);
  };
  return html`<section aria-labelledby="t-conta"><h1 id="t-conta">Minha conta</h1>
    <p className="mut">${sess.user.email}${perfil?.role === 'admin' ? ' · administrador' : ''}</p>
    ${!perfil ? html`<p className="banner" role="alert">Perfil não encontrado. Saia e crie a conta novamente.</p>`
    : html`<form onSubmit=${salvar} key=${perfil.id}>
      <${Campo} id="p-nome" name="nome" rotulo="Nome" defaultValue=${perfil.nome} erro=${e.nome}/>
      <${Campo} id="p-tel" name="telefone" type="tel" rotulo="Telefone (WhatsApp)" defaultValue=${perfil.telefone} erro=${e.telefone}/>
      <${Campo} id="p-end" name="endereco" rotulo="Endereço de entrega" defaultValue=${perfil.endereco} erro=${e.endereco}/>
      ${e.geral && html`<p className="err" role="alert">${e.geral}</p>`}
      <p><button className="pri block" disabled=${b}>Salvar dados</button></p></form>`}
    <button className="block" onClick=${() => sair()}>Sair</button></section>`;
}

export default function Conta({sess, perfil, recarregar, toast}) {
  const [modo, setModo] = useState('entrar'), [f, setF] = useState({email: '', senha: '', nome: '', telefone: '', endereco: ''});
  const [e, setE] = useState({}), [b, setB] = useState(false);
  // Ao entrar, o formulário volta ao estado inicial (assim, depois de sair, abre em "Entrar")
  useEffect(() => { if (sess) { setModo('entrar'); setE({}); setF({email: '', senha: '', nome: '', telefone: '', endereco: ''}); } }, [sess]);
  if (sess) return html`<${Perfil} sess=${sess} perfil=${perfil} recarregar=${recarregar} toast=${toast}/>`;
  const cad = modo === 'cadastrar', set = k => ev => setF({...f, [k]: ev.target.value});
  const enviar = async ev => {
    ev.preventDefault();
    const x = cad ? checar(f) : {};
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) x.email = 'Informe um e-mail válido.';
    if (f.senha.length < 6) x.senha = 'A senha precisa ter pelo menos 6 caracteres.';
    setE(x);
    if (Object.keys(x).length) return;
    setB(true);
    try {
      if (cad) { const uid = await cadastrar(f); await recarregar(uid); toast('Conta criada! Você já está logado.'); }
      else await entrar(f.email, f.senha);
    } catch (err) { setE({geral: msgErro(err)}); }
    setB(false);
  };
  return html`<section aria-labelledby="t-conta"><h1 id="t-conta">${cad ? 'Criar conta' : 'Entrar'}</h1>
    <p className="mut">Clientes guardam endereço e telefone para pedir mais rápido. Administradores também entram por aqui.</p>
    <div className="chips" role="group" aria-label="Escolha">
      <button aria-pressed=${!cad} onClick=${() => { setModo('entrar'); setE({}); }}>Entrar</button>
      <button aria-pressed=${cad} onClick=${() => { setModo('cadastrar'); setE({}); }}>Criar conta</button></div>
    ${!online && !cad && html`<div className="card"><strong>Modo demonstração</strong>
      <p className="mut">Duas contas prontas para mostrar o app. Toque para preencher e depois em Entrar.</p>
      <div className="row"><button type="button" onClick=${() => setF({...f, email: 'admin@demo.com', senha: 'admin123'})}>Admin</button>
        <button type="button" onClick=${() => setF({...f, email: 'cliente@demo.com', senha: 'cliente123'})}>Cliente</button></div>
      <p className="mut">Admin: admin@demo.com / admin123<br/>Cliente: cliente@demo.com / cliente123</p></div>`}
    <form onSubmit=${enviar} noValidate>
      <${Campo} id="c-email" type="email" autoComplete="username" rotulo="E-mail" value=${f.email} onInput=${set('email')} erro=${e.email}/>
      <${Campo} id="c-senha" type="password" autoComplete=${cad ? 'new-password' : 'current-password'} rotulo="Senha (mín. 6 caracteres)" value=${f.senha} onInput=${set('senha')} erro=${e.senha}/>
      ${cad && html`<${Campo} id="c-nome" autoComplete="name" rotulo="Nome" value=${f.nome} onInput=${set('nome')} erro=${e.nome}/>
        <${Campo} id="c-tel" type="tel" autoComplete="tel" rotulo="Telefone (WhatsApp) com DDD" value=${f.telefone} onInput=${set('telefone')} erro=${e.telefone}/>
        <${Campo} id="c-end" autoComplete="street-address" rotulo="Endereço de entrega (rua, número, bairro)" value=${f.endereco} onInput=${set('endereco')} erro=${e.endereco}/>`}
      ${e.geral && html`<p className="err" role="alert">${e.geral}</p>`}
      <p><button className="pri block" disabled=${b}>${b ? 'Aguarde…' : cad ? 'Criar conta' : 'Entrar'}</button></p>
    </form></section>`;
}
