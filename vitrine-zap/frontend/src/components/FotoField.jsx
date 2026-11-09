/** FRONT-END · tela do ADMIN: campo de upload da foto do produto (guarda a URL num input oculto `foto`). */
import {useState} from 'react';
import {html} from '../lib/html.js';
import {enviarFoto} from '../services/storage.js';
export default function FotoField({initial}) {
  const [url, setUrl] = useState(initial), [busy, setBusy] = useState(false), [erro, setErro] = useState('');
  const escolher = async ev => {
    const f = ev.target.files[0];
    if (!f) return;
    setBusy(true); setErro('');
    try { setUrl(await enviarFoto(f)); }
    catch (e) { setErro(e.aviso || 'Não foi possível enviar a foto. Tente outra imagem.'); }
    setBusy(false);
  };
  return html`<div><label htmlFor="pf">Foto do produto</label>
    ${url && html`<img className="preview" src=${url} alt="Pré-visualização da foto do produto"/>`}
    <input id="pf" type="file" accept="image/*" onChange=${escolher} disabled=${busy}/>
    <input type="hidden" name="foto" value=${url}/>
    ${busy && html`<p className="mut" role="status">Enviando foto…</p>`}
    ${erro && html`<p className="err" role="alert">${erro}</p>`}
    ${url && html`<p><button type="button" onClick=${() => setUrl('')}>Remover foto</button></p>`}</div>`;
}
