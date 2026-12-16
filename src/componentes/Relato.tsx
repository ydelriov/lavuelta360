import type { Foto } from '../datos/tipos';
import { medir, urlMedio } from '../datos/util';

/** Video vertical del autor (de él sale su voz). Sin video, se ve el espacio reservado. */
export function VideoAutor({ foto }: { foto: Foto }) {
  if (!foto.video) {
    return (
      <div className="video-autor pendiente" role="img" aria-label="Espacio para el video vertical del autor (pendiente)">
        <span className="play" aria-hidden="true">▶</span><span>Video del autor</span><small>Pendiente · vertical, hasta 60 s</small>
      </div>
    );
  }
  return (
    <video
      key={foto.id} className="video-autor" controls playsInline preload="none"
      poster={foto.video_poster ? urlMedio(foto.video_poster) : undefined}
      aria-label={`Video de ${foto.autor} sobre ${foto.titulo}`}
      onPlay={() => medir('reproducir_video', { foto_id: foto.id })}
      onEnded={() => medir('video_completo', { foto_id: foto.id })}
    >
      <source src={urlMedio(foto.video)} type="video/mp4" />
      {foto.subtitulos && <track kind="captions" src={urlMedio(foto.subtitulos)} srcLang="es" label="Español" default />}
    </video>
  );
}

export function Relato({ foto, conTitulo = true }: { foto: Foto; conTitulo?: boolean }) {
  return (
    <div className="relato">
      <VideoAutor foto={foto} />
      <div className="relato-texto">
        {conTitulo && <p className="relato-titulo">El autor cuenta su lugar</p>}
        <p className="meta">Video de {foto.autor}</p>
      </div>
    </div>
  );
}
