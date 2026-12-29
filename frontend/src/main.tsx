import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { useThemeStore } from './store/themeStore';
import { useLangStore } from './store/langStore';

// Apply persisted theme/lang before first paint.
useThemeStore.getState().set(useThemeStore.getState().theme);
document.documentElement.lang = useLangStore.getState().lang;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
