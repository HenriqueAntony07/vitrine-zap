/**
 * FRONT-END · serviço: contas.
 * MODO LOCAL (padrão, sem .env): contas no LocalStorage, com duas contas de demonstração (admin e cliente).
 * Serve só para mostrar o app: as senhas ficam sem proteção neste modo.
 * MODO ONLINE (com .env do Back4App): Parse.User + classe `Perfil`. O admin é um usuário com isAdmin = true,
 * marcado só no painel do Back4App (o Cloud Code bloqueia qualquer tentativa de se promover pelo app).
 */
import {Parse, online} from './parse.js';

const ouvintes = new Set();
const emitir = () => ouvintes.forEach(f => f(sessaoAtual()));
const deParse = u => u ? {user: {id: u.id, email: u.get('email') || u.get('username')}} : null;
export const onSessao = f => { ouvintes.add(f); return () => ouvintes.delete(f); };

// ---- modo local ----
const KC = 'vitrinezap:contas', KS = 'vitrinezap:sessao';
const DEMO = [
  {id: 'admin', email: 'admin@demo.com', senha: 'admin123', nome: 'Ana (administradora)', telefone: '(48) 99999-0001', endereco: 'Rua da Loja 10, Centro', role: 'admin'},
  {id: 'cliente', email: 'cliente@demo.com', senha: 'cliente123', nome: 'Carlos Cliente', telefone: '(48) 99999-0002', endereco: 'Rua das Flores 123, Centro', role: 'cliente'}
];
const ler = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const gravar = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* sem armazenamento */ } };
const contas = () => { try { return JSON.parse(ler(KC)) || DEMO; } catch (e) { return DEMO; } };
const salvarContas = l => gravar(KC, JSON.stringify(l));
const sessaoLocal = () => { const c = contas().find(x => x.id === ler(KS)); return c ? {user: {id: c.id, email: c.email}} : null; };

export const sessaoAtual = () => online ? deParse(Parse.User.current()) : sessaoLocal();

export async function entrar(email, senha) {
  if (!online) {
    const c = contas().find(x => x.email === email.trim().toLowerCase() && x.senha === senha);
    if (!c) throw new Error('invalid login');
    gravar(KS, c.id); return emitir();
  }
  await Parse.User.logIn(email.trim().toLowerCase(), senha);
  emitir();
}
export async function cadastrar({email, senha, nome, telefone, endereco}) {
  const mail = email.trim().toLowerCase();
  if (!online) {
    if (contas().some(x => x.email === mail)) throw new Error('already registered');
    const c = {id: 'u' + Date.now(), email: mail, senha, nome: nome.trim(), telefone: telefone.trim(), endereco: endereco.trim(), role: 'cliente'};
    salvarContas([...contas(), c]); gravar(KS, c.id); emitir();
    return c.id;
  }
  const u = new Parse.User();
  u.set('username', mail); u.set('email', mail); u.set('password', senha);
  await u.signUp();
  await new Parse.Object('Perfil').save({nome: nome.trim(), telefone: telefone.trim(), endereco: endereco.trim()});
  emitir();
  return u.id;
}
export async function sair() {
  if (!online) { gravar(KS, null); return emitir(); }
  await Parse.User.logOut();
  emitir();
}
export async function buscarPerfil(uid) {
  if (!online) {
    const c = contas().find(x => x.id === (uid || ler(KS)));
    return c ? {id: c.id, nome: c.nome, telefone: c.telefone, endereco: c.endereco, role: c.role} : null;
  }
  const u = Parse.User.current();
  if (!u) return null;
  try { await u.fetch(); } // atualiza o campo isAdmin
  catch (e) { if (e.code === 209) { await sair(); return null; } }
  const p = await new Parse.Query('Perfil').first();
  return {id: u.id, nome: p?.get('nome') || '', telefone: p?.get('telefone') || '', endereco: p?.get('endereco') || '', role: u.get('isAdmin') === true ? 'admin' : 'cliente'};
}
export async function salvarPerfil(uid, dados) {
  if (!online) { salvarContas(contas().map(c => c.id === uid ? {...c, ...dados} : c)); return; }
  const p = (await new Parse.Query('Perfil').first()) || new Parse.Object('Perfil');
  await p.save(dados);
}
