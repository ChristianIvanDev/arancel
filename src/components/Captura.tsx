import type { Errores, Formulario, MonedaForm, PartidaForm } from '../core/formulario';
import { partidaVacia } from '../core/formulario';
import { INCOTERMS, LISTA_INCOTERMS, type Incoterm } from '../core/incoterms';
import type { TratoIva } from '../core/pedimento';
import { atributosError, Campo } from './Campo';

interface Props {
  form: Formulario;
  errores: Errores;
  onCambio: (f: Formulario) => void;
}

const MONEDAS: { valor: MonedaForm; texto: string }[] = [
  { valor: 'USD', texto: 'Dólares (USD)' },
  { valor: 'MXN', texto: 'Pesos (MXN)' },
  { valor: 'otra', texto: 'Otra moneda' },
];

const IVA: { valor: TratoIva; texto: string }[] = [
  { valor: 'general', texto: '16 %' },
  { valor: 'cero', texto: '0 %' },
  { valor: 'exento', texto: 'Exento' },
];

const GASTOS = [
  ['fletes', 'Fletes'],
  ['seguros', 'Seguros'],
  ['otros', 'Otros (carga, descarga, comisiones)'],
] as const;

export function Captura({ form, errores, onCambio }: Props) {
  const set = <K extends keyof Formulario>(k: K, v: Formulario[K]) => onCambio({ ...form, [k]: v });
  const setPartida = (id: string, cambios: Partial<PartidaForm>) =>
    set(
      'partidas',
      form.partidas.map((p) => (p.id === id ? { ...p, ...cambios } : p)),
    );
  const moneda = form.moneda === 'MXN' ? 'pesos' : form.moneda === 'USD' ? 'dólares' : form.otraMoneda || 'moneda';

  return (
    <div className="captura">
      <section className="tarjeta" aria-labelledby="t-operacion">
        <h2 id="t-operacion">Operación</h2>
        <div className="rejilla">
          <Campo id="moneda" etiqueta="Moneda de la factura">
            {(id) => (
              <select id={id} value={form.moneda} onChange={(e) => set('moneda', e.target.value as MonedaForm)}>
                {MONEDAS.map((m) => (
                  <option key={m.valor} value={m.valor}>
                    {m.texto}
                  </option>
                ))}
              </select>
            )}
          </Campo>
          {form.moneda === 'otra' && (
            <>
              <Campo id="otraMoneda" etiqueta="Código de la moneda">
                {(id) => <input id={id} value={form.otraMoneda} maxLength={3} onChange={(e) => set('otraMoneda', e.target.value.toUpperCase())} />}
              </Campo>
              <Campo
                id="equivalencia"
                etiqueta={`Dólares por cada ${form.otraMoneda || 'unidad'}`}
                error={errores.equivalencia}
                ayuda="La equivalencia que publica el Banco de México"
              >
                {(id, inv) => (
                  <input id={id} inputMode="decimal" value={form.equivalencia} onChange={(e) => set('equivalencia', e.target.value)} {...atributosError(id, inv)} />
                )}
              </Campo>
            </>
          )}
          {form.moneda !== 'MXN' && (
            <Campo id="tipoCambio" etiqueta="Tipo de cambio (pesos por dólar)" error={errores.tipoCambio} ayuda="El del DOF del día hábil anterior al pago">
              {(id, inv) => (
                <input id={id} inputMode="decimal" placeholder="18.50" value={form.tipoCambio} onChange={(e) => set('tipoCambio', e.target.value)} {...atributosError(id, inv)} />
              )}
            </Campo>
          )}
        </div>
        <h3>Gastos hasta la frontera</h3>
        <p className="muted small sin-margen">Solo los que no estén ya incluidos en el precio de la factura, en {moneda}.</p>
        <div className="incoterm">
          <Campo id="incoterm" etiqueta="Incoterm de la compra">
            {(id) => (
              <select id={id} value={form.incoterm} onChange={(e) => set('incoterm', e.target.value as Incoterm)} aria-describedby="incoterm-guia">
                {LISTA_INCOTERMS.map((i) => (
                  <option key={i} value={i}>
                    {i} · {INCOTERMS[i].nombre}
                  </option>
                ))}
              </select>
            )}
          </Campo>
          <p className="incoterm-guia" id="incoterm-guia">
            <strong>Qué sumar:</strong> {INCOTERMS[form.incoterm].sumar}
          </p>
        </div>
        <div className="rejilla">
          {GASTOS.map(([k, etiqueta]) => (
            <Campo key={k} id={k} etiqueta={etiqueta} error={errores[k]}>
              {(id, inv) => <input id={id} inputMode="decimal" value={form[k]} onChange={(e) => set(k, e.target.value)} {...atributosError(id, inv)} />}
            </Campo>
          ))}
        </div>
      </section>

      <section className="tarjeta" aria-labelledby="t-partidas">
        <div className="tarjeta-cabeza">
          <h2 id="t-partidas">Mercancías</h2>
          <span className="muted small">
            {form.partidas.length} {form.partidas.length === 1 ? 'partida' : 'partidas'}
          </span>
        </div>
        {errores.partidas && <p className="campo-error">{errores.partidas}</p>}
        <ol className="partidas">
          {form.partidas.map((p, i) => {
            const e = (campo: string) => errores[`${p.id}.${campo}`];
            const pid = (campo: string) => `${p.id}-${campo}`;
            return (
              <li key={p.id} className="partida">
                <div className="partida-cabeza">
                  <span className="partida-num">Partida {i + 1}</span>
                  {form.partidas.length > 1 && (
                    <button className="btn btn-ghost btn-sm" onClick={() => set('partidas', form.partidas.filter((x) => x.id !== p.id))}>
                      Quitar
                    </button>
                  )}
                </div>
                <div className="rejilla">
                  <Campo id={pid('descripcion')} etiqueta="Descripción" ancho="completo">
                    {(id) => (
                      <input id={id} placeholder="Computadoras portátiles" value={p.descripcion} onChange={(ev) => setPartida(p.id, { descripcion: ev.target.value })} />
                    )}
                  </Campo>
                  <Campo id={pid('fraccion')} etiqueta="Fracción arancelaria" error={e('fraccion')} ayuda="Opcional. 8 dígitos + NICO">
                    {(id, inv) => (
                      <input
                        id={id}
                        className="num"
                        placeholder="8471.30.01.00"
                        value={p.fraccion}
                        onChange={(ev) => setPartida(p.id, { fraccion: ev.target.value })}
                        {...atributosError(id, inv)}
                      />
                    )}
                  </Campo>
                  <Campo id={pid('valor')} etiqueta={`Valor en factura (${moneda})`} error={e('valor')}>
                    {(id, inv) => (
                      <input id={id} inputMode="decimal" value={p.valor} onChange={(ev) => setPartida(p.id, { valor: ev.target.value })} {...atributosError(id, inv)} />
                    )}
                  </Campo>
                  <Campo id={pid('tasaIgi')} etiqueta="IGI (%)" error={e('tasaIgi')} ayuda="La tasa de la TIGIE para esta fracción">
                    {(id, inv) => (
                      <input id={id} inputMode="decimal" value={p.tasaIgi} onChange={(ev) => setPartida(p.id, { tasaIgi: ev.target.value })} {...atributosError(id, inv)} />
                    )}
                  </Campo>
                  <Campo id={pid('tasaIeps')} etiqueta="IEPS (%)" error={e('tasaIeps')} ayuda="0 si no lo causa">
                    {(id, inv) => (
                      <input id={id} inputMode="decimal" value={p.tasaIeps} onChange={(ev) => setPartida(p.id, { tasaIeps: ev.target.value })} {...atributosError(id, inv)} />
                    )}
                  </Campo>
                  <Campo id={pid('iva')} etiqueta="IVA">
                    {(id) => (
                      <select id={id} value={p.iva} onChange={(ev) => setPartida(p.id, { iva: ev.target.value as TratoIva })}>
                        {IVA.map((o) => (
                          <option key={o.valor} value={o.valor}>
                            {o.texto}
                          </option>
                        ))}
                      </select>
                    )}
                  </Campo>
                </div>
                <label className="casilla">
                  <input type="checkbox" checked={p.preferencial} onChange={(ev) => setPartida(p.id, { preferencial: ev.target.checked })} />
                  <span>
                    Originaria con trato preferencial de un tratado <span className="muted">(por ejemplo, el T-MEC con certificado de origen)</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ol>
        <button className="btn" onClick={() => set('partidas', [...form.partidas, partidaVacia()])}>
          Agregar partida
        </button>
      </section>
    </div>
  );
}
