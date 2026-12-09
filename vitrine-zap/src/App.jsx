import {useState,useEffect,useRef,createElement} from 'react';
import htm from 'htm';
import './style.css';
import {sb,local,carregar,sincronizar,K} from './api.js';
const html=htm.bind(createElement);
const STATUS=['Novo','Em preparo','Entregue','Cancelado'];
const brl=n=>Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});

function Vitrine({db,cart,chg}){
  const [cat,setCat]=useState('Todos');
  const cats=['Todos',...new Set(db.produtos.map(p=>p.cat))];
  const lista=db.produtos.filter(p=>p.ok&&(cat==='Todos'||p.cat===cat));
  return html`<section aria-labelledby="t-v">
    <h1 id="t-v">${db.loja.nome}</h1>
    <p class="mut">Escolha os itens e envie o pedido pelo WhatsApp.</p>
    <div class="chips" role="group" aria-label="Filtrar por categoria">
      ${cats.map(c=>html`<button key=${c} aria-pressed=${cat===c} onClick=${()=>setCat(c)}>${c}</button>`)}
    </div>
    ${lista.length===0&&html`<p class="card" role="status">Nenhum produto nesta categoria ainda.</p>`}
    ${lista.map(p=>html`<div class="card row" key=${p.id}>
      <span class="emoji" aria-hidden="true">${p.emoji}</span>
      <div class="grow"><strong>${p.nome}</strong><div class="mut">${brl(p.preco)}</div></div>
      <div class="qty">
        ${cart[p.id]?html`<button aria-label=${'Remover um '+p.nome} onClick=${()=>chg(p.id,-1)}>−</button><b aria-live="polite">${cart[p.id]}</b>`:null}
        <button class=${cart[p.id]?'':'pri'} aria-label=${'Adicionar '+p.nome} onClick=${()=>chg(p.id,1)}>${cart[p.id]?'+':'Adicionar'}</button>
      </div>
    </div>`)}
  </section>`;
}

function Carrinho({db,cart,chg,enviar}){
  const [f,setF]=useState({nome:'',zap:'',obs:''});
  const [e,setE]=useState({});
  const itens=db.produtos.filter(p=>cart[p.id]);
  const total=itens.reduce((a,p)=>a+p.preco*cart[p.id],0);
  const set=k=>ev=>setF({...f,[k]:ev.target.value});
  const send=()=>{
    const x={};
    if(f.nome.trim().length<2)x.nome='Informe seu nome (mínimo 2 letras).';
    if(f.zap.replace(/\D/g,'').length<8)x.zap='Informe um contato válido com DDD.';
    setE(x);if(Object.keys(x).length)return;
    enviar(f,itens,total);
  };
  if(!itens.length)return html`<section><h1>Carrinho</h1><p class="card" role="status">Seu carrinho está vazio. Volte à vitrine e adicione itens.</p></section>`;
  return html`<section aria-labelledby="t-c"><h1 id="t-c">Carrinho</h1>
    ${itens.map(p=>html`<div class="card row" key=${p.id}>
      <div class="grow"><strong>${p.nome}</strong><div class="mut">${brl(p.preco*cart[p.id])}</div></div>
      <div class="qty"><button aria-label=${'Remover um '+p.nome} onClick=${()=>chg(p.id,-1)}>−</button><b>${cart[p.id]}</b><button aria-label=${'Adicionar mais um '+p.nome} onClick=${()=>chg(p.id,1)}>+</button></div>
    </div>`)}
    <p class="row"><strong>Total</strong><strong>${brl(total)}</strong></p>
    <label for="nome">Seu nome</label>
    <input id="nome" autocomplete="name" value=${f.nome} onInput=${set('nome')} aria-invalid=${!!e.nome} aria-describedby=${e.nome?'e-nome':undefined}/>
    ${e.nome&&html`<p class="err" id="e-nome" role="alert">${e.nome}</p>`}
    <label for="zap">Seu WhatsApp</label>
    <input id="zap" type="tel" inputmode="tel" autocomplete="tel" placeholder="(48) 99999-0000" value=${f.zap} onInput=${set('zap')} aria-invalid=${!!e.zap} aria-describedby=${e.zap?'e-zap':undefined}/>
    ${e.zap&&html`<p class="err" id="e-zap" role="alert">${e.zap}</p>`}
    <label for="obs">Observação (opcional)</label>
    <input id="obs" value=${f.obs} onInput=${set('obs')} placeholder="Endereço, horário, troco…"/>
    <p><button class="pri" style="width:100%" onClick=${send}>Enviar pedido pelo WhatsApp</button></p>
    <p class="mut">Ao enviar, o WhatsApp abre com a mensagem pronta. Seus dados ficam só neste aparelho.</p>
  </section>`;
}

function Painel({db,upd,toast}){
  const [ed,setEd]=useState(null);
  const [conf,setConf]=useState(null);
  const [pe,setPe]=useState('');
  const ativos=db.pedidos.filter(o=>o.status!=='Cancelado');
  const total=ativos.reduce((a,o)=>a+o.total,0);
  const rank={};ativos.forEach(o=>o.itens.forEach(i=>{rank[i.nome]=(rank[i.nome]||0)+i.qtd}));
  const top=Object.entries(rank).sort((a,b)=>b[1]-a[1]).slice(0,3);
  const salvar=ev=>{
    ev.preventDefault();
    const d=new FormData(ev.target);
    const nome=String(d.get('nome')).trim(),preco=parseFloat(String(d.get('preco')).replace(',','.'));
    if(nome.length<2)return setPe('Informe o nome do produto.');
    if(!(preco>0))return setPe('O preço precisa ser maior que zero.');
    const base={nome,preco,cat:String(d.get('cat')).trim()||'Geral',emoji:String(d.get('emoji')).trim()||'🛍️',ok:true};
    upd(s=>ed.id?{...s,produtos:s.produtos.map(p=>p.id===ed.id?{...p,...base}:p)}:{...s,produtos:[...s.produtos,{...base,id:Date.now()}]});
    setPe('');setEd(null);toast('Produto salvo.');
  };
  const excluir=p=>{
    const idx=db.produtos.findIndex(x=>x.id===p.id);
    upd(s=>({...s,produtos:s.produtos.filter(x=>x.id!==p.id)}));setConf(null);
    toast('Produto excluído.',()=>upd(s=>{const a=[...s.produtos];a.splice(idx,0,p);return{...s,produtos:a}}));
  };
  return html`<section aria-labelledby="t-p"><h1 id="t-p">Painel do vendedor</h1>
    <h2>Resumo</h2>
    <div class="stats">
      <div class="card"><b>${ativos.length}</b><span class="mut">pedidos</span></div>
      <div class="card"><b>${brl(total)}</b><span class="mut">vendido</span></div>
      <div class="card"><b>${ativos.length?brl(total/ativos.length):'—'}</b><span class="mut">ticket médio</span></div>
    </div>
    <p class="mut">${top.length?'Mais pedidos: '+top.map(t=>t[0]+' ('+t[1]+')').join(', ')+'. ':''}${ativos.length<5?'Poucos pedidos: leia os números com cautela.':''}</p>

    <h2>Pedidos</h2>
    ${db.pedidos.length===0&&html`<p class="card" role="status">Nenhum pedido ainda. Faça um pedido na vitrine para testar.</p>`}
    ${db.pedidos.map(o=>html`<div class="card" key=${o.id}>
      <div class="row"><strong>${o.nome}</strong><span>${brl(o.total)}</span></div>
      <div class="mut">${new Date(o.data).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})} · ${o.zap}</div>
      <div>${o.itens.map(i=>i.qtd+'× '+i.nome).join(', ')}</div>
      ${o.obs&&html`<div class="mut">Obs: ${o.obs}</div>`}
      <label for=${'s'+o.id}>Status</label>
      <select id=${'s'+o.id} value=${o.status} onChange=${ev=>upd(s=>({...s,pedidos:s.pedidos.map(x=>x.id===o.id?{...x,status:ev.target.value}:x)}))}>${STATUS.map(s=>html`<option key=${s}>${s}</option>`)}</select>
    </div>`)}

    <h2>Produtos</h2>
    ${db.produtos.map(p=>html`<div class="card row" key=${p.id}>
      <span class="emoji" aria-hidden="true">${p.emoji}</span>
      <div class="grow"><strong>${p.nome}</strong><div class="mut">${brl(p.preco)} · ${p.cat}</div></div>
      ${conf===p.id?html`<button class="danger" onClick=${()=>excluir(p)}>Confirmar</button><button onClick=${()=>setConf(null)}>Cancelar</button>`
      :html`<button aria-label=${'Editar '+p.nome} onClick=${()=>{setPe('');setEd(p)}}>Editar</button><button class="danger" aria-label=${'Excluir '+p.nome} onClick=${()=>setConf(p.id)}>Excluir</button>`}
    </div>`)}
    ${!ed&&html`<button class="pri" onClick=${()=>{setPe('');setEd({})}}>+ Novo produto</button>`}
    ${ed&&html`<form class="card" onSubmit=${salvar} key=${ed.id||'novo'}>
      <strong>${ed.id?'Editar produto':'Novo produto'}</strong>
      <label for="pn">Nome</label><input id="pn" name="nome" defaultValue=${ed.nome||''}/>
      <label for="pp">Preço (R$)</label><input id="pp" name="preco" inputmode="decimal" defaultValue=${ed.preco||''}/>
      <label for="pc">Categoria</label><input id="pc" name="cat" defaultValue=${ed.cat||''}/>
      <label for="pe">Emoji</label><input id="pe" name="emoji" defaultValue=${ed.emoji||''} maxlength="4"/>
      ${pe&&html`<p class="err" role="alert">${pe}</p>`}
      <p class="row"><button type="button" onClick=${()=>setEd(null)}>Cancelar</button><button class="pri" type="submit">Salvar</button></p>
    </form>`}

    <h2>Loja</h2>
    <div class="card">
      <label for="ln">Nome da loja</label><input id="ln" value=${db.loja.nome} onInput=${ev=>upd(s=>({...s,loja:{...s.loja,nome:ev.target.value}}))}/>
      <label for="lz">WhatsApp da loja (com 55 e DDD)</label><input id="lz" inputmode="numeric" value=${db.loja.zap} onInput=${ev=>upd(s=>({...s,loja:{...s.loja,zap:ev.target.value.replace(/\D/g,'')}}))}/>
    </div>
  </section>`;
}

function Login({sb}){
  const [f,setF]=useState({email:'',senha:''}),[e,setE]=useState(''),[b,setB]=useState(false);
  const go=async ev=>{ev.preventDefault();setB(true);const {error}=await sb.auth.signInWithPassword({email:f.email.trim(),password:f.senha});setB(false);setE(error?'E-mail ou senha incorretos.':'')};
  return html`<section aria-labelledby="t-l"><h1 id="t-l">Entrar no painel</h1><p class="mut">Área exclusiva do vendedor.</p>
    <form onSubmit=${go}>
      <label for="le">E-mail</label><input id="le" type="email" autocomplete="username" required value=${f.email} onInput=${ev=>setF({...f,email:ev.target.value})}/>
      <label for="ls">Senha</label><input id="ls" type="password" autocomplete="current-password" required value=${f.senha} onInput=${ev=>setF({...f,senha:ev.target.value})}/>
      ${e&&html`<p class="err" role="alert">${e}</p>`}
      <p><button class="pri" style="width:100%" disabled=${b}>${b?'Entrando…':'Entrar'}</button></p>
    </form></section>`;
}

function App(){
  const [db,setDb]=useState(null),[tab,setTab]=useState('vitrine'),[cart,setCart]=useState({}),[msg,setMsg]=useState(null),[erro,setErro]=useState(''),[sess,setSess]=useState(null);
  const ref=useRef(null);
  useEffect(()=>{if(!sb)return;sb.auth.getSession().then(({data})=>setSess(data.session));const {data}=sb.auth.onAuthStateChange((_e,s)=>setSess(s));return()=>data.subscription.unsubscribe()},[]);
  useEffect(()=>{let vivo=true;carregar(!!sess).then(d=>{if(vivo){ref.current=d;setDb(d);setErro('')}}).catch(()=>{if(vivo){const d=local();ref.current=d;setDb(d);setErro('Sem conexão com o servidor. Mostrando dados salvos neste aparelho.')}});return()=>{vivo=false}},[sess,tab==='painel']);
  useEffect(()=>{if(db&&!sb)try{localStorage.setItem(K,JSON.stringify(db))}catch(e){setErro('Não foi possível salvar neste navegador.')}},[db]);
  useEffect(()=>{if(!msg)return;const t=setTimeout(()=>setMsg(null),5000);return()=>clearTimeout(t)},[msg]);
  if(!db)return html`<main class="wrap"><p role="status">Carregando vitrine…</p></main>`;
  const upd=fn=>{const a=ref.current,b=fn(a);ref.current=b;setDb(b);if(sb)sincronizar(a,b).catch(()=>setErro('Não foi possível salvar no servidor. Verifique a conexão e tente de novo.'))};
  const toast=(t,undo)=>setMsg({t,undo});
  const chg=(id,d)=>setCart(c=>{const q=(c[id]||0)+d,x={...c};if(q<=0)delete x[id];else x[id]=Math.min(q,99);return x});
  const n=Object.values(cart).reduce((a,b)=>a+b,0);
  const enviar=(f,itens,total)=>{
    const linhas=itens.map(p=>'• '+cart[p.id]+'x '+p.nome+' ('+brl(p.preco*cart[p.id])+')').join('\n');
    const texto='Olá, '+db.loja.nome+'! Quero fazer um pedido:\n'+linhas+'\nTotal: '+brl(total)+'\nNome: '+f.nome.trim()+'\nContato: '+f.zap+(f.obs?'\nObs: '+f.obs:'');
    upd(s=>({...s,pedidos:[{id:Date.now(),data:Date.now(),nome:f.nome.trim(),zap:f.zap,obs:f.obs,total,status:'Novo',itens:itens.map(p=>({nome:p.nome,qtd:cart[p.id]}))},...s.pedidos]}));
    window.open('https://wa.me/'+db.loja.zap+'?text='+encodeURIComponent(texto),'_blank','noopener');
    setCart({});setTab('vitrine');toast('Pedido registrado e enviado ao WhatsApp.');
  };
  const tabs=[['vitrine','🛍️ Vitrine'],['carrinho','🧺 Carrinho'+(n?' ('+n+')':'')],['painel','📋 Painel']];
  return html`<main class="wrap">
    ${erro&&html`<p class="banner" role="alert">${erro}</p>`}
    ${tab==='vitrine'&&html`<${Vitrine} db=${db} cart=${cart} chg=${chg}/>`}
    ${tab==='carrinho'&&html`<${Carrinho} db=${db} cart=${cart} chg=${chg} enviar=${enviar}/>`}
    ${tab==='painel'&&(sb&&!sess?html`<${Login} sb=${sb}/>`:html`<${Painel} db=${db} upd=${upd} toast=${toast}/>${sb&&html`<p><button onClick=${()=>sb.auth.signOut()}>Sair</button></p>`}`)}
    <div aria-live="polite">${msg&&html`<div class="toast"><span>${msg.t}</span>${msg.undo&&html`<button onClick=${()=>{msg.undo();setMsg(null)}}>Desfazer</button>`}</div>`}</div>
    <nav aria-label="Navegação principal">${tabs.map(([k,l])=>html`<button key=${k} aria-current=${tab===k?'page':undefined} onClick=${()=>setTab(k)}>${l}</button>`)}</nav>
  </main>`;
}
export default App;
