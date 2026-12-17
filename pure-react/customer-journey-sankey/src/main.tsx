import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@syncfusion/react-base/styles/material.css';
import './index.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
