import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { GoogleAuthProviderComponent } from './context/GoogleAuthContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GoogleAuthProviderComponent>
      <App />
    </GoogleAuthProviderComponent>
  </StrictMode>,
);
