import type { Paso } from '../core/explicacion';
import type { Cuotas } from '../core/cuotas';

interface Props {
  pasos: Paso[];
  cuotas: Cuotas;
}

/** El cálculo contado paso a paso, con las cuentas de esta operación y su fundamento legal. */
export function Explicacion({ pasos, cuotas }: Props) {
  return (
    <section className="tarjeta explicacion" aria-labelledby="t-explicacion">
      <h2 id="t-explicacion">Cómo se calculó</h2>
      <ol className="pasos">
        {pasos.map((p) => (
          <li key={p.titulo} className="paso">
            <h3>{p.titulo}</h3>
            <p>{p.texto}</p>
            {p.cuentas.length > 0 && (
              <div className="cuentas">
                {p.cuentas.map((c) => (
                  <code key={c}>{c}</code>
                ))}
              </div>
            )}
            <p className="fundamento small">{p.fundamento}</p>
          </li>
        ))}
      </ol>
      <details className="fuentes">
        <summary>De dónde salen las cuotas de {cuotas.anio}</summary>
        <ul>
          {cuotas.fuentes.map((f) => (
            <li key={f.concepto}>
              <strong>{f.concepto}:</strong> {f.fuente}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
