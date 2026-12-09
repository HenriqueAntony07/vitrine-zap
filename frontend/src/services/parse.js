/**
 * FRONT-END · serviço: cliente do Back4App (Parse). Lê o Application ID e a JavaScript Key do .env.
 * Essas chaves são públicas; a proteção real está no Cloud Code (backend/cloud/main.js).
 * Sem chaves, `online` é false e o app usa o modo local (LocalStorage, sem login).
 */
import Parse from 'parse/dist/parse.min.js';
const appId = import.meta.env.VITE_BACK4APP_APP_ID, jsKey = import.meta.env.VITE_BACK4APP_JS_KEY;
export const online = !!(appId && jsKey);
if (online) {
  Parse.initialize(appId, jsKey);
  Parse.serverURL = 'https://parseapi.back4app.com';
}
export {Parse};
