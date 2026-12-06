import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { ForgeProvider } from './context/ForgeContext.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ForgeProvider>
      <App />
    </ForgeProvider>
  </StrictMode>
);
