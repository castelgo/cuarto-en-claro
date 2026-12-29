import { useEffect, useRef, useState } from "react";
import imagen from "../assets/portada.jpg";
import video from "../assets/portada.mp4";
import "./video-portada.styles.css";

const conMovimiento = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Fondo de la portada. Se detiene mientras se lee un plano y no arranca solo si el equipo pide menos movimiento. */
export function VideoPortada({ leyendo }: { leyendo: boolean }) {
  const elemento = useRef<HTMLVideoElement>(null);
  const [querido, setQuerido] = useState(conMovimiento);
  const [enMarcha, setEnMarcha] = useState(false);

  useEffect(() => {
    // El navegador puede impedir que arranque solo; queda la imagen fija y el botón para reproducirlo.
    if (querido && !leyendo) elemento.current?.play().catch(() => {});
    else elemento.current?.pause();
  }, [querido, leyendo]);

  function handleClick() {
    setQuerido(!enMarcha);
    if (!enMarcha) elemento.current?.play().catch(() => {});
  }

  return (
    <>
      <div className={`video-portada${leyendo ? " leyendo" : ""}`} aria-hidden="true">
        <video
          ref={elemento} src={video} poster={imagen} muted loop playsInline disablePictureInPicture tabIndex={-1} preload={querido ? "auto" : "none"}
          onPlay={() => setEnMarcha(true)} onPause={() => setEnMarcha(false)}
        />
      </div>
      {!leyendo && <button type="button" className="enlace control-video" onClick={handleClick}>{enMarcha ? "Pausar vídeo" : "Reproducir vídeo"}</button>}
    </>
  );
}
