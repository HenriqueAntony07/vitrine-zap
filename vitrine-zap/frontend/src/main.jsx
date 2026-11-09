/** FRONT-END · ponto de entrada: carrega os estilos, monta o React e registra o service worker (PWA). */
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import {createRoot} from 'react-dom/client';
import {createElement} from 'react';
import App from './App.jsx';
createRoot(document.getElementById('root')).render(createElement(App));
if ('serviceWorker' in navigator && import.meta.env.PROD)
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
