/**
 * FRONT-END · serviço: contas (Supabase Auth + tabela `perfis`).
 * Cliente e administrador usam o mesmo login; o que muda é o campo `role` do perfil,
 * definido só no banco (backend/make_admin.sql). Ninguém vira admin pelo app.
 */
import {sb} from './supabase.js';
export async function entrar(email, senha) {
  const {error} = await sb.auth.signInWithPassword({email: email.trim(), password: senha});
  if (error) throw error;
}
export async function cadastrar({email, senha, nome, telefone, endereco}) {
  const {data, error} = await sb.auth.signUp({email: email.trim(), password: senha});
  if (error) throw error;
  if (!data.session) throw new Error('confirmar'); // projeto exige confirmar e-mail
  const {error: e2} = await sb.from('perfis').insert({id: data.user.id, nome: nome.trim(), telefone: telefone.trim(), endereco: endereco.trim()});
  if (e2) throw e2;
  return data.user.id;
}
export const sair = () => sb.auth.signOut();
export async function buscarPerfil(uid) {
  const {data} = await sb.from('perfis').select().eq('id', uid).maybeSingle();
  return data;
}
export async function salvarPerfil(uid, dados) {
  const {error} = await sb.from('perfis').update(dados).eq('id', uid);
  if (error) throw error;
}
