export function Avisos({ error, avisoGuardado }: { error: string | null; avisoGuardado: string | null }) {
  if (!error && !avisoGuardado) return null;
  return (
    <div className="avisos">
      {error && <p className="aviso" role="alert">{error}</p>}
      {avisoGuardado && <p className="aviso" role="status">{avisoGuardado}</p>}
    </div>
  );
}
