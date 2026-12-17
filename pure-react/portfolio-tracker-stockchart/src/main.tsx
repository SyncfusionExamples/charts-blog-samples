import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerLicense } from '@syncfusion/react-base';
import '@syncfusion/react-material-theme/styles/material.css';
import '@syncfusion/react-material-theme/styles/stock-chart/index.css';
import App from './App';
 
// Register the license before the first render. VITE_ values are visible in the client bundle.
const licenseKey: string | undefined = import.meta.env.VITE_SYNCFUSION_LICENSE;
if (licenseKey) {
  registerLicense(licenseKey);
}
 
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
