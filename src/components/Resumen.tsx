import { useState } from 'react';
import { pesos, pesosEnteros } from '../core/dinero';
import type { ReglaDta, Resultado } from '../core/pedimento';

interface Props {
  resultado: Resultado | null;
  /** Cuántos campos faltan o tienen errores. */
  faltan: number;
  /** Arma el enlace con la simulación completa. */
  enlace: () => string;
}

const NOTA_DTA: Record<ReglaDta, string> = {
  'ad-valorem': '8 al millar del valor en aduana.',
  minimo: 'El 8 al millar daba menos que la cuota mínima, así que se paga la cuota.',
  'cuota-fija': 'Todo es originario con trato preferencial: solo se paga la cuota fija.',
};

export function Resumen({ resultado, faltan, enlace }: Props) {
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(enlace());
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Sin permiso para el portapapeles: el enlace ya está en la barra de direcciones.
      window.prompt('Copia este enlace:', enlace());
    }
  };

  return (
    <aside className="resumen tarjeta" aria-live="polite" aria-labelledby="t-resumen">
      <h2 id="t-resumen">Contribuciones a pagar</h2>
      {resultado ? (
        <>
          <p className="total">{pesosEnteros(resultado.total)}</p>
          <p className="muted small">
            Sobre un valor en aduana de <span className="num">{pesos(resultado.valorAduana)}</span>
          </p>
          <table className="liquidacion">
            <caption className="visualmente-oculto">Cuadro de liquidación</caption>
            <thead>
              <tr>
                <th scope="col">Concepto</th>
                <th scope="col" className="derecha">
                  Importe
                </th>
                <th scope="col" className="derecha">
                  A pagar
                </th>
              </tr>
            </thead>
            <tbody>
              {resultado.liquidacion.map((c) => (
                <tr key={c.clave}>
                  <th scope="row">
                    <span className="clave">{c.clave}</span>
                    <span className="concepto">{c.nombre}</span>
                  </th>
                  <td className="derecha num muted">{pesos(c.importe)}</td>
                  <td className="derecha num">{pesosEnteros(c.pago)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Total</th>
                <td />
                <td className="derecha num">{pesosEnteros(resultado.total)}</td>
              </tr>
            </tfoot>
          </table>
          <p className="nota small">
            <strong>DTA:</strong> {NOTA_DTA[resultado.dta.regla]}
          </p>
          <p className="nota small muted">Cada concepto se paga en pesos completos: hasta 50 centavos se baja y desde 51 se sube (CFF art. 20).</p>
          <div className="acciones">
            <button className="btn btn-primario" onClick={copiar}>
              {copiado ? 'Enlace copiado' : 'Copiar enlace'}
            </button>
            <button className="btn" onClick={() => window.print()}>
              Imprimir
            </button>
          </div>
          <p className="muted small sin-margen">El enlace lleva toda la simulación: no se guarda nada en ningún servidor.</p>
        </>
      ) : (
        <p className="muted">
          {faltan === 1 ? 'Falta 1 dato' : `Faltan ${faltan} datos`} para calcular: el tipo de cambio, y el valor y la tasa del IGI de cada partida.
        </p>
      )}
    </aside>
  );
}
