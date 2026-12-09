import '@fontsource-variable/nunito';
import './styles/tokens.css';
import './styles/global.css';
import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';
import { LicaoTeste } from './screens/LicaoTeste';
import { Provisoria } from './screens/Provisoria';

// import() dinâmico + checagem de DEV: o Vite remove a galeria do build de produção.
const Galeria = import.meta.env.DEV
  ? lazy(() => import('./screens/dev/Galeria').then((m) => ({ default: m.Galeria })))
  : null;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Provisoria />} />
        <Route path="/licao/teste" element={<LicaoTeste />} />
        {Galeria && (
          <Route
            path="/dev/componentes"
            element={
              <Suspense fallback={null}>
                <Galeria />
              </Suspense>
            }
          />
        )}
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
