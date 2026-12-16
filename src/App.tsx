import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ProveedorDatos } from './datos/contexto';
import { Creditos } from './paginas/Creditos';
import { Ficha, NoEncontrada } from './paginas/Ficha';
import { Landing } from './paginas/Landing';

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <ProveedorDatos>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/lugar/:id" element={<Ficha />} />
          <Route path="/creditos" element={<Creditos />} />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </ProveedorDatos>
    </BrowserRouter>
  );
}
