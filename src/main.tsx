import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

// Global error handler to catch third-party extension errors (such as MetaMask or Web3 provider rejections)
const isExtensionError = (err: any, source?: string) => {
  if (!err) return false;
  let msg = '';
  if (typeof err === 'string') {
    msg = err;
  } else if (err?.message && typeof err.message === 'string') {
    msg = err.message;
  } else {
    try {
      msg = JSON.stringify(err);
    } catch {
      msg = String(err);
    }
  }
  const lowerMsg = msg.toLowerCase();
  const lowerSrc = (source || '').toLowerCase();

  return (
    lowerMsg.includes('metamask') ||
    lowerMsg.includes('ethereum') ||
    lowerMsg.includes('failed to connect') ||
    lowerMsg.includes('wallet') ||
    lowerMsg.includes('rpc') ||
    lowerMsg.includes('web3') ||
    lowerSrc.includes('chrome-extension://') ||
    lowerSrc.includes('moz-extension://') ||
    lowerSrc.includes('metamask')
  );
};

// Suppress console.error output from injected extension scripts
const originalConsoleError = console.error;
console.error = (...args: any[]) => {
  const fullText = args
    .map((arg) => {
      if (typeof arg === 'string') return arg;
      if (arg?.message) return arg.message;
      try {
        return JSON.stringify(arg);
      } catch {
        return String(arg);
      }
    })
    .join(' ');

  if (isExtensionError(fullText)) {
    console.warn('Suppressed external extension console.error call.');
    return;
  }
  originalConsoleError.apply(console, args);
};

window.addEventListener(
  'unhandledrejection',
  (event) => {
    if (isExtensionError(event.reason)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      console.warn('Suppressed external extension promise rejection');
    }
  },
  true
);

window.addEventListener(
  'error',
  (event) => {
    if (isExtensionError(event.message || event.error, event.filename)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      console.warn('Suppressed external extension error event');
    }
  },
  true
);

const originalOnError = window.onerror;
window.onerror = (message, source, lineno, colno, error) => {
  if (isExtensionError(message || error, source)) {
    return true; // Prevents default error handling
  }
  if (originalOnError) {
    return originalOnError(message, source, lineno, colno, error);
  }
  return false;
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
