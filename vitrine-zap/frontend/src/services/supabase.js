/**
 * FRONT-END · serviço: cliente do Supabase (BACK-END hospedado). Lê as chaves públicas do .env.
 * Sem chaves, `sb` é null e o app usa o modo local.
 */
import {createClient} from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_ANON_KEY;
export const sb=url&&key?createClient(url,key):null;
