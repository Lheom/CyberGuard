import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Suppress benign Vite WebSocket connection errors that occur due to the environment's proxy setup.
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    const reasonStr = event.reason ? (event.reason.stack || event.reason.message || String(event.reason)) : '';
    if (reasonStr.includes('WebSocket closed without opened') || 
        reasonStr.includes('failed to connect to websocket')) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  });

  const originalConsoleError = console.error;
  console.error = (...args) => {
    const msgStr = args.map(a => (a ? (a.stack || a.message || String(a)) : '')).join(' ');
    if (msgStr.includes('[vite] failed to connect to websocket') ||
        msgStr.includes('WebSocket closed without opened') ||
        msgStr.includes('unhandledRejection')) {
      return;
    }
    originalConsoleError.apply(console, args);
  };
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
