/**
 * BACK-END · Cloud Code do Back4App (Parse Server). É AQUI que ficam as regras de segurança e validação.
 * A chave JavaScript do app é pública, então toda regra importante precisa ser verificada no servidor:
 *   - só o ADMIN (usuário com isAdmin = true) altera loja e produtos, lê todos os pedidos e envia fotos;
 *   - cliente logado só cria pedidos (e vê os próprios); o perfil (telefone/endereço) é privado do dono;
 *   - ninguém se promove a admin pelo app: o campo isAdmin só muda pelo painel do Back4App.
 */
const STATUS = ['Novo', 'Em preparo', 'Entregue', 'Cancelado'];
const invalido = m => new Parse.Error(Parse.Error.VALIDATION_ERROR, m);
const proibido = m => new Parse.Error(Parse.Error.OPERATION_FORBIDDEN, m);
const ehAdmin = u => !!u && u.get('isAdmin') === true;
const exigirAdmin = r => { if (!r.master && !ehAdmin(r.user)) throw proibido('Apenas o administrador pode fazer isso.'); };
const texto = (v, min, max) => typeof v === 'string' && v.trim().length >= min && v.length <= max;
const digitos = v => String(v || '').replace(/\D/g, '').length;
const soDono = u => { const acl = new Parse.ACL(u); acl.setPublicReadAccess(false); acl.setPublicWriteAccess(false); return acl; };

// ---- Usuários: todo cadastro novo nasce cliente; isAdmin não muda pelo app ----
Parse.Cloud.beforeSave(Parse.User, r => {
  if (r.master) return;
  if (r.object.isNew()) r.object.set('isAdmin', false);
  else if (r.object.dirty('isAdmin')) throw proibido('Sem permissão para alterar o papel do usuário.');
});

// ---- Perfil (nome, telefone, endereço): privado, um por usuário ----
Parse.Cloud.beforeSave('Perfil', async r => {
  if (r.master) return;
  if (!r.user) throw proibido('Entre na sua conta.');
  const o = r.object;
  if (!texto(o.get('nome'), 2, 80)) throw invalido('Informe um nome válido.');
  if (digitos(o.get('telefone')) < 10 || String(o.get('telefone')).length > 30) throw invalido('Informe um telefone válido com DDD.');
  if (!texto(o.get('endereco'), 8, 200)) throw invalido('Informe rua, número e bairro.');
  if (o.isNew()) {
    const ja = await new Parse.Query('Perfil').equalTo('user', r.user).first({useMasterKey: true});
    if (ja) throw invalido('Você já tem um perfil.');
    o.set('user', r.user);
    o.setACL(soDono(r.user));
  } else if (o.dirty('user')) throw proibido('Operação não permitida.');
});

// ---- Loja e produtos: leitura pública, escrita só do admin ----
Parse.Cloud.beforeSave('Loja', r => {
  if (r.master) return;
  exigirAdmin(r);
  if (String(r.object.get('nome') || '').length > 80 || String(r.object.get('zap') || '').length > 20) throw invalido('Dados da loja inválidos.');
});
Parse.Cloud.beforeSave('Produto', r => {
  if (r.master) return;
  exigirAdmin(r);
  const o = r.object;
  if (!texto(o.get('nome'), 2, 120)) throw invalido('Informe o nome do produto.');
  if (!(o.get('preco') > 0)) throw invalido('O preço precisa ser maior que zero.');
  if (typeof o.get('pid') !== 'number') throw invalido('Produto sem identificador.');
});
Parse.Cloud.beforeDelete('Produto', r => { if (!r.master) exigirAdmin(r); });

// ---- Pedidos: cliente logado cria; só o admin lê todos e muda o status (via funções abaixo) ----
Parse.Cloud.beforeSave('Pedido', r => {
  if (r.master) return;
  if (!r.user) throw proibido('Entre na sua conta para fazer o pedido.');
  const o = r.object;
  if (!o.isNew()) throw proibido('Pedidos não podem ser alterados.');
  const itens = o.get('itens');
  if (!Array.isArray(itens) || itens.length < 1 || itens.length > 50) throw invalido('Pedido sem itens.');
  if (!texto(o.get('nome'), 2, 80)) throw invalido('Informe o nome.');
  if (digitos(o.get('zap')) < 10 || String(o.get('zap')).length > 30) throw invalido('Informe um contato válido com DDD.');
  if (!(o.get('total') >= 0) || typeof o.get('pid') !== 'number') throw invalido('Pedido inválido.');
  if (!['Entrega', 'Retirada'].includes(o.get('tipo'))) throw invalido('Escolha entrega ou retirada.');
  if (o.get('tipo') === 'Entrega' && !texto(o.get('endereco'), 8, 200)) throw invalido('Informe o endereço de entrega.');
  if (String(o.get('obs') || '').length > 300) throw invalido('Observação muito longa.');
  o.set('status', 'Novo');
  o.set('user', r.user);
  const acl = soDono(r.user); acl.setWriteAccess(r.user, false); // dono lê, mas não altera
  o.setACL(acl);
});
Parse.Cloud.define('listarPedidos', async r => {
  exigirAdmin(r);
  const l = await new Parse.Query('Pedido').descending('pid').limit(500).find({useMasterKey: true});
  return l.map(o => ({id: o.get('pid'), data: o.get('data'), nome: o.get('nome'), zap: o.get('zap'), obs: o.get('obs') || '', total: o.get('total'), status: o.get('status'), itens: o.get('itens'), tipo: o.get('tipo'), endereco: o.get('endereco') || ''}));
});
Parse.Cloud.define('atualizarStatus', async r => {
  exigirAdmin(r);
  const {pid, status} = r.params;
  if (!STATUS.includes(status)) throw invalido('Status inválido.');
  const o = await new Parse.Query('Pedido').equalTo('pid', pid).first({useMasterKey: true});
  if (!o) throw invalido('Pedido não encontrado.');
  o.set('status', status);
  await o.save(null, {useMasterKey: true});
  return true;
});

// ---- Fotos: só o admin envia, apenas imagens ----
Parse.Cloud.beforeSaveFile(r => {
  if (r.master) return;
  if (!ehAdmin(r.user)) throw proibido('Apenas o administrador envia fotos.');
  if (!/\.(jpe?g|png|webp)$/i.test(r.file.name())) throw invalido('Envie uma imagem JPG, PNG ou WebP.');
});
