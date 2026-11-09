/**
 * FRONT-END · serviço: upload de foto do produto.
 * A imagem é reduzida no navegador (máx. 800px, JPEG) antes de enviar: economiza dados no celular.
 * Com Supabase vai para o Storage (bucket `produtos`, só o admin envia); no modo local vira data URL.
 */
import {sb} from './supabase.js';
function comprimir(file) {
  return new Promise((ok, no) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = img.width * k; c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(b => b ? ok(b) : no({aviso: 'Não foi possível ler a imagem.'}), 'image/jpeg', 0.8);
    };
    img.onerror = () => no({aviso: 'Arquivo de imagem inválido.'});
    img.src = url;
  });
}
const dataUrl = b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
export async function enviarFoto(file) {
  if (!file.type.startsWith('image/')) throw {aviso: 'Escolha um arquivo de imagem.'};
  if (file.size > 10 * 1024 * 1024) throw {aviso: 'A imagem passa de 10 MB.'};
  const blob = await comprimir(file);
  if (!sb) return dataUrl(blob);
  const nome = Date.now() + '.jpg';
  const {error} = await sb.storage.from('produtos').upload(nome, blob, {contentType: 'image/jpeg'});
  if (error) throw error;
  return sb.storage.from('produtos').getPublicUrl(nome).data.publicUrl;
}
