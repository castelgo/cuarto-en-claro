import "./logo.styles.css";

/** Una habitación en planta con forma de C y su puerta abierta: un cuarto de círculo de luz. */
export function Logo() {
  return (
    <svg className="logo" viewBox="0 0 64 64" aria-hidden="true">
      <path d="M58 50V22A28 28 0 0 0 30 50Z" fill="var(--luz)" />
      <path d="M58 10H10V54H58" fill="none" stroke="currentColor" strokeWidth="8" />
    </svg>
  );
}
