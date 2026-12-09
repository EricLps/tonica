import '@fontsource-variable/nunito';
import './styles/tokens.css';
import './styles/global.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provisoria } from './screens/Provisoria';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provisoria />
  </StrictMode>,
);
