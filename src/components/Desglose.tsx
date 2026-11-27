import { pesos } from '../core/dinero';
import type { Partida, Resultado } from '../core/pedimento';

interface Props {
  resultado: Resultado;
  partidas: Partida[];
}

const COLUMNAS = [
  ['comercial', 'Valor comercial'],
  ['incrementables', 'Incrementables'],
  ['aduana', 'Valor en aduana'],
  ['igi', 'IGI'],
  ['dta', 'DTA'],
  ['ieps', 'IEPS'],
  ['baseIva', 'Base del IVA'],
  ['iva', 'IVA'],
] as const;

/** Cada partida con todos sus importes, como en el bloque de partidas de un pedimento. */
export function Desglose({ resultado, partidas }: Props) {
  const conIeps = resultado.partidas.some((p) => p.ieps > 0);
  const columnas = COLUMNAS.filter(([k]) => k !== 'ieps' || conIeps);
  const total = (k: (typeof COLUMNAS)[number][0]) => resultado.partidas.reduce((a, p) => a + p[k], 0);

  return (
    <section className="tarjeta desglose" aria-labelledby="t-desglose">
      <h2 id="t-desglose">Desglose por partida</h2>
      <div className="tabla-desplazable" tabIndex={0} role="region" aria-labelledby="t-desglose">
        <table className="tabla">
          <thead>
            <tr>
              <th scope="col">Partida</th>
              <th scope="col" className="derecha">
                IGI %
              </th>
              {columnas.map(([k, t]) => (
                <th key={k} scope="col" className="derecha">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {resultado.partidas.map((r, i) => {
              const p = partidas[i];
              return (
                <tr key={i}>
                  <th scope="row">
                    <span className="partida-nombre">
                      {i + 1}. {p.descripcion || 'Sin descripción'}
                    </span>
                    {p.fraccion && <span className="num muted small">{p.fraccion}</span>}
                    {p.preferencial && <span className="etiqueta">Preferencial</span>}
                  </th>
                  <td className="derecha num">{p.tasaIgi}</td>
                  {columnas.map(([k]) => (
                    <td key={k} className="derecha num">
                      {pesos(r[k])}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
          {resultado.partidas.length > 1 && (
            <tfoot>
              <tr>
                <th scope="row">Total</th>
                <td />
                {columnas.map(([k]) => (
                  <td key={k} className="derecha num">
                    {pesos(total(k))}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </section>
  );
}
