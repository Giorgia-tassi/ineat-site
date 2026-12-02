// Pagina dedicata all'animazione 3D del vassoio: http://localhost:5174/vassoio-3d.html
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import TrayAnimation3D from './TrayAnimation3D.jsx';

document.body.style.background = '#EEF2F7';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <div style={{ height: '100vh' }}>
      <TrayAnimation3D />
    </div>
  </StrictMode>,
);
