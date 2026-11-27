import { pesos, pesosEnteros } from '../core/dinero';
import type { Resultado } from '../core/pedimento';

interface Props {
  resultado: Resultado | null;
  /** Cuántos campos faltan o tienen errores. */
  faltan: number;
}

export function Resumen({ resultado, faltan }: Props) {
  return (
    <aside className="resumen tarjeta" aria-live="polite" aria-labelledby="t-resumen">
      <h2 id="t-resumen">Contribuciones a pagar</h2>
      {resultado ? (
        <>
          <p className="total num">{pesosEnteros(resultado.total)}</p>
          <p className="muted small">
            Sobre un valor en aduana de <span className="num">{pesos(resultado.valorAduana)}</span>
          </p>
        </>
      ) : (
        <p className="muted">
          {faltan === 1 ? 'Falta 1 dato' : `Faltan ${faltan} datos`} para calcular: el tipo de cambio, y el valor y la tasa del IGI de cada partida.
        </p>
      )}
    </aside>
  );
}
