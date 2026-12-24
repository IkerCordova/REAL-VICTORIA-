/** Se emite cuando el escudo se abre: el patio empieza a encender sus luces. */
export const ABRIR = "rv:abrir";

let terminada = false;

export const hayEntrada = () => document.documentElement.classList.contains("con-entrada");

export function terminarEntrada() {
  if (terminada) return;
  terminada = true;
  document.documentElement.classList.remove("con-entrada");
  window.dispatchEvent(new Event(ABRIR));
}
