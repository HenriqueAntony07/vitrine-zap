import {createRoot} from 'react-dom/client';
import {createElement} from 'react';
import App from './App.jsx';
createRoot(document.getElementById('root')).render(createElement(App));
if ('serviceWorker' in navigator && import.meta.env.PROD) addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
