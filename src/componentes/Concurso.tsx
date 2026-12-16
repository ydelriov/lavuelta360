import { CATEGORIAS, ORDEN_CATEGORIAS } from '../datos/categorias';
import { useDatos } from '../datos/contexto';
import { EtiquetaCategoria } from './Piezas';

export function Concurso() {
  const { fotos } = useDatos();
  const finalistas = fotos.filter(f => f.estado !== 'seleccionada').length;
  return (
    <section className="seccion alt" id="concurso" aria-labelledby="titulo-concurso">
      <div className="contenedor">
        <h2 id="titulo-concurso">Sobre el concurso</h2>
        <div className="resumen">
          <div>
            <p className="entradilla">Una convocatoria de la Gobernación de Cundinamarca (Secretaría de Ciencia, Tecnología e Innovación, Secretaría de Bienestar Verde e IDECUT), con Maloka, para mostrar los atractivos del departamento en fotografía 360°.</p>
            <ul className="lista-cat">
              {ORDEN_CATEGORIAS.map(k => <li key={k}><EtiquetaCategoria cat={k} /><small>{CATEGORIAS[k].desc}</small></li>)}
            </ul>
          </div>
          <ol className="fechas">
            <li><b>4 nov. 2026</b><span>Cierre de la convocatoria</span></li>
            <li><b>11 nov. 2026</b><span>Plazo para aclaraciones</span></li>
            <li><b>25 nov. 2026</b><span>Publicación de los {finalistas} finalistas</span></li>
            <li><b>14 dic. 2026</b><span>Premiación en Maloka</span></li>
          </ol>
        </div>
      </div>
    </section>
  );
}
