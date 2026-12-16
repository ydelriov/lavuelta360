import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './estilos/tokens.css';
import './estilos/base.css';
import './estilos/landing.css';
import './estilos/alta.css';
import './estilos/paginas.css';

createRoot(document.getElementById('raiz')!).render(<StrictMode><App /></StrictMode>);
