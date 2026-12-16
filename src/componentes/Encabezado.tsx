import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BASE, LOGOS } from '../datos/util';
// Logos en public/logos/. Arriba, el logo de la campaña; en el pie, Gobernación e IDECUT.
const logo = `${LOGOS}gobernacion.png`;
const logoIdecut = `${LOGOS}idecut.png`;
const logoCampana = `${LOGOS}vuelta360.webp`;

/** Logo de la campaña y menú. En la landing los enlaces son anclas; en las demás páginas vuelven a la landing. */
export function Encabezado({ enLanding = false }: { enLanding?: boolean }) {
  const [abierto, setAbierto] = useState(false);
  // Al bajar, el logo deja de sobresalir y cabe en la barra.
  const [compacta, setCompacta] = useState(false);
  useEffect(() => {
    const alBajar = () => setCompacta(window.scrollY > 40);
    alBajar();
    window.addEventListener('scroll', alBajar, { passive: true });
    return () => window.removeEventListener('scroll', alBajar);
  }, []);
  const ancla = (id: string) => (enLanding ? `#${id}` : `${BASE}#${id}`);
  return (
    <>
      <header className={`cabecera logo-sobresale${compacta || abierto ? ' compacta' : ''}${enLanding ? ' sobre-foto' : ''}`}>
        <div className="contenedor">
          <Link className="marca" to="/">
            <img src={logoCampana} alt="La vuelta a Cundinamarca 360°" width={98} height={64} />
          </Link>
          <nav aria-label="Principal">
            <button className="boton-menu" type="button" aria-expanded={abierto} aria-controls="menu" onClick={() => setAbierto(!abierto)}>Menú</button>
            <ul className={`menu${abierto ? ' abierto' : ''}`} id="menu" onClick={() => setAbierto(false)}>
              <li><a href={ancla('mapa')}>Mapa</a></li>
              <li><a href={ancla('galeria')}>Galería</a></li>
              <li><a href={ancla('concurso')}>El concurso</a></li>
            </ul>
          </nav>
        </div>
      </header>
    </>
  );
}

export function Pie() {
  return (
    <>
      <div className="franja" aria-hidden="true" />
      <footer className="pie">
        <div className="ofi">
          {/* Entidades de la convocatoria, sobre fondo blanco. Las dos secretarías se arman en texto mientras llegan sus logos oficiales a color. */}
          <div className="contenedor"><ul className="entidades" aria-label="Entidades de la convocatoria">
            <li><img src={logo} alt="Gobernación de Cundinamarca" width={193} height={56} /></li>
            <li className="secretaria"><b>Bienestar Verde</b><span>Gobernación de Cundinamarca <i aria-hidden="true" /></span></li>
            <li className="secretaria"><b>Ciencia, tecnología e innovación</b><span>Gobernación de Cundinamarca <i aria-hidden="true" /></span></li>
            <li><img src={logoIdecut} alt="IDECUT, Instituto Departamental de Cultura y Turismo" width={64} height={64} /></li>
          </ul></div>
        </div>
        <div className="foot">
          <div className="contenedor">
            <div>
              <p><b>La vuelta a Cundinamarca 360°</b></p>
              <p>Correo oficial: <a href="mailto:lavuelta360@cundinamarca.gov.co">lavuelta360@cundinamarca.gov.co</a></p>
            </div>
            <ul>
              <li><a href="#">Resolución 021 de 2026</a></li>
              <li><a href="#">Política de tratamiento de datos</a></li>
            </ul>
            <ul>
              <li><a href="#">Términos de uso de las fotografías</a></li>
              <li><Link to="/creditos">Créditos de las imágenes</Link></li>
            </ul>
            <p className="legal">Gobernación de Cundinamarca · Secretaría de Ciencia, Tecnología e Innovación. Micrositio desarrollado por Maloka en el marco del convenio de cooperación.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
