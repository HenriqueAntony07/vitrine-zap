/** FRONT-END · componente: miniatura do produto (foto enviada pelo admin ou emoji como reserva). */
import {html} from '../lib/html.js';
export default function Thumb({p}) {
  return p.foto
    ? html`<img className="thumb" src=${p.foto} alt="" loading="lazy"/>`
    : html`<span className="emoji" aria-hidden="true">${p.emoji}</span>`;
}
