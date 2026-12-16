import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Encabezado, Pie } from '../componentes/Encabezado';

export function Creditos() {
  useEffect(() => { document.title = 'Créditos de las imágenes · La vuelta a Cundinamarca 360°'; window.scrollTo(0, 0); }, []);
  return (
    <>
      <Encabezado />
      <main className="seccion">
        <div className="contenedor creditos">
          <h1>Créditos de las imágenes</h1>
          <p>Los nombres de los autores, los municipios, los lugares y los puestos corresponden a los finalistas y ganadores reales de la convocatoria.</p>
          <p>Todas las fotografías son las que entregaron los participantes, con el crédito de su autor. Antes de publicarlas se eliminaron sus metadatos, incluida la ubicación GPS. Los videos de los autores se van incorporando a medida que llegan; mientras tanto, la ficha muestra su espacio reservado.</p>
          <p><Link className="enlace" to="/">Volver al sitio</Link></p>
        </div>
      </main>
      <Pie />
    </>
  );
}
