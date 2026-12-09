/**
 * FRONT-END · componente raiz: estado global, abas, carregamento de dados, sincronização e envio do pedido.
 * Acessos: visitante/cliente veem Vitrine, Carrinho e Conta; o Painel só aparece para o ADMIN (perfil.role = 'admin').
 * Modo local (padrão): contas de demonstração (admin e cliente) no LocalStorage. Com Back4App configurado, o login é real.
 */
import {useState, useEffect, useRef} from 'react';
import {html} from './lib/html.js';
import {brl} from './lib/format.js';
import Icon from './components/Icon.jsx';
import Vitrine from './components/Vitrine.jsx';
import Carrinho from './components/Carrinho.jsx';
import Painel from './components/Painel.jsx';
import Conta from './components/Conta.jsx';
import {online} from './services/parse.js';
import {local, K} from './services/localStore.js';
import {carregar, sincronizar} from './services/api.js';
import {buscarPerfil, sessaoAtual, onSessao} from './services/auth.js';

function App() {
  const [db, setDb] = useState(null), [tab, setTab] = useState('vitrine'), [cart, setCart] = useState({});
  const [msg, setMsg] = useState(null), [erro, setErro] = useState(''), [sess, setSess] = useState(null), [perfil, setPerfil] = useState(null);
  const ref = useRef(null), base = useRef(null), timer = useRef(null);
  const adm = perfil?.role === 'admin';
  const recarregar = uid => buscarPerfil(uid || sess.user.id).then(setPerfil).catch(() => setPerfil(null));

  // Sessão de login (Back4App Auth)
  useEffect(() => {
    setSess(sessaoAtual());
    return onSessao(setSess);
  }, []);
  // Perfil (nome, telefone, endereço e papel cliente/admin)
  useEffect(() => { if (sess) recarregar(sess.user.id); else setPerfil(null); }, [sess]);
  // Carrega dados do servidor; se falhar, usa o modo local (plano B)
  useEffect(() => {
    let vivo = true;
    carregar(!!sess && adm).then(d => { if (vivo) { ref.current = d; base.current = d; setDb(d); setErro(''); } })
      .catch(() => { if (vivo) { const d = local(); ref.current = d; base.current = d; setDb(d); setErro('Sem conexão com o servidor. Mostrando dados salvos neste aparelho.'); } });
    return () => { vivo = false; };
  }, [sess, adm, tab === 'painel']);
  useEffect(() => { if (db && !online) try { localStorage.setItem(K, JSON.stringify(db)); } catch (e) { setErro('Não foi possível salvar neste navegador.'); } }, [db]);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(null), 5000); return () => clearTimeout(t); }, [msg]);
  if (!db) return html`<main className="wrap"><p role="status">Carregando vitrine…</p></main>`;

  // Atualiza a tela na hora (otimista) e grava no servidor em seguida (agrupa digitações; pedido grava na hora)
  const upd = (fn, agora) => {
    const b = fn(ref.current);
    ref.current = b; setDb(b);
    if (!online) return;
    clearTimeout(timer.current);
    if (agora) salvarNoServidor(); else timer.current = setTimeout(salvarNoServidor, 500);
  };
  const salvarNoServidor = () => {
    const a = base.current, b = ref.current;
    base.current = b;
    sincronizar(a, b).catch(() => { base.current = a; setErro('Não foi possível salvar no servidor. Verifique a conexão e tente de novo.'); });
  };
  const toast = (t, undo) => setMsg({t, undo});
  const chg = (id, d) => setCart(c => { const q = (c[id] || 0) + d, x = {...c}; if (q <= 0) delete x[id]; else x[id] = Math.min(q, 99); return x; });
  const n = Object.values(cart).reduce((a, b) => a + b, 0);
  const enviar = (f, itens, total) => {
    const ent = f.tipo === 'Entrega';
    const linhas = itens.map(p => '• ' + cart[p.id] + 'x ' + p.nome + ' (' + brl(p.preco * cart[p.id]) + ')').join('\n');
    const texto = 'Olá, ' + db.loja.nome + '! Quero fazer um pedido:\n' + linhas + '\nTotal: ' + brl(total) + '\n'
      + (ent ? 'Entrega em: ' + f.endereco.trim() : 'Retirada na loja') + '\nNome: ' + f.nome.trim() + '\nContato: ' + f.zap + (f.obs ? '\nObs: ' + f.obs : '');
    upd(s => ({...s, pedidos: [{id: Date.now(), data: Date.now(), nome: f.nome.trim(), zap: f.zap, obs: f.obs, tipo: f.tipo, endereco: ent ? f.endereco.trim() : '', total, status: 'Novo', itens: itens.map(p => ({nome: p.nome, qtd: cart[p.id]}))}, ...s.pedidos]}), true);
    window.open('https://wa.me/' + db.loja.zap + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    setCart({}); setTab('vitrine'); toast('Pedido registrado e enviado ao WhatsApp.');
  };
  const tabs = [['vitrine', 'Vitrine', 'store'], ['carrinho', 'Carrinho', 'cart'], ['conta', 'Conta', 'user'], ...(adm ? [['painel', 'Painel', 'list']] : [])];
  const aba = tabs.some(t => t[0] === tab) ? tab : 'vitrine';
  return html`<main className="wrap">
    ${erro && html`<p className="banner" role="alert">${erro}</p>`}
    ${aba === 'vitrine' && html`<${Vitrine} db=${db} cart=${cart} chg=${chg}/>`}
    ${aba === 'carrinho' && html`<${Carrinho} db=${db} cart=${cart} chg=${chg} enviar=${enviar} precisaLogin=${!sess} perfil=${perfil} irConta=${() => setTab('conta')}/>`}
    ${aba === 'conta' && html`<${Conta} sess=${sess} perfil=${perfil} recarregar=${recarregar} toast=${toast}/>`}
    ${aba === 'painel' && html`<${Painel} db=${db} upd=${upd} toast=${toast}/>`}
    <div aria-live="polite">${msg && html`<div className="toast"><span>${msg.t}</span>${msg.undo && html`<button onClick=${() => { msg.undo(); setMsg(null); }}>Desfazer</button>`}</div>`}</div>
    <nav aria-label="Navegação principal">${tabs.map(([k, l, i]) => html`<button key=${k} aria-current=${aba === k ? 'page' : undefined} onClick=${() => setTab(k)}><${Icon} name=${i}/><span>${l}</span>${k === 'carrinho' && n > 0 && html`<b className="badge" aria-label=${n + ' itens'}>${n}</b>`}</button>`)}</nav>
  </main>`;
}
export default App;
