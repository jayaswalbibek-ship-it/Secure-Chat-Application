// ─────────────────────────────────────────────────────────────
//  main.jsx — application entry point
// ─────────────────────────────────────────────────────────────
import React        from 'react';
import ReactDOM     from 'react-dom/client';
import App          from './App';
import ErrorBoundary from './components/common/ErrorBoundary';

// Global styles — Tailwind base + custom component layer
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
