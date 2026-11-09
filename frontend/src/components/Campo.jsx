/** FRONT-END · componente: campo de formulário acessível (rótulo + erro ligado ao input por aria). */
import {html} from '../lib/html.js';
export default function Campo({id, rotulo, erro, ...p}) {
  return html`<div><label htmlFor=${id}>${rotulo}</label>
    <input id=${id} aria-invalid=${!!erro} aria-describedby=${erro ? 'e-' + id : undefined} ...${p}/>
    ${erro && html`<p className="err" id=${'e-' + id} role="alert">${erro}</p>`}</div>`;
}
