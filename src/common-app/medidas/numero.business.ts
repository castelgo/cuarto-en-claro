export const entre = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
/** Con dos decimales. */
export const redondear = (n: number) => Math.round(n * 100) / 100;
