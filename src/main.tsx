import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Suppress benign Vite WebSocket connection errors that occur due to the environment's proxy setup.
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    const reasonStr = typeof event.reason === 'string' ? event.reason : event.reason?.message || '';
    if (reasonStr.includes('WebSocket closed without opened') || 
        reasonStr.includes('failed to connect to websocket')) {
      event.preventDefault();
      // Optional: stop propagation if needed
      event.stopImmediatePropagation();
    }
  });

  const originalConsoleError = console.error;
  console.error = (...args) => {
    const msg = typeof args[0] === 'string' ? args[0] : (args[0]?.message || '');
    if (msg.includes('[vite] failed to connect to websocket') ||
        msg.includes('WebSocket closed without opened') ||
        msg.includes('unhandledRejection')) {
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
