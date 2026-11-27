import { centavos, pesos } from './dinero';
import type { Operacion, Resultado } from './pedimento';

export interface Paso {
  titulo: string;
  /** Qué se hace, en palabras. */
  texto: string;
  /** La cuenta con los números de esta operación. */
  cuentas: string[];
  fundamento: string;
}

const num = (n: number, decimales = 2) => n.toLocaleString('es-MX', { minimumFractionDigits: decimales, maximumFractionDigits: 4 });
const tasa = (n: number) => `${num(n, 0)} %`;

/** Una cuenta por partida si hay varias; si solo hay una, sin el «Partida 1:». */
function porPartida<T>(lista: T[], f: (x: T, i: number) => string): string[] {
  return lista.map((x, i) => (lista.length > 1 ? `Partida ${i + 1}: ${f(x, i)}` : f(x, i)));
}

/** Arma la explicación del cálculo con los números de esta operación. */
export function explicar(op: Operacion, r: Resultado): Paso[] {
  const { conversion: c, incrementables: inc } = op;
  const factor = c.enPesos ? 1 : c.equivalencia * c.tipoCambio;
  const conversion = c.enPesos ? '' : c.equivalencia === 1 ? ` × ${num(c.tipoCambio)}` : ` × ${num(c.equivalencia)} × ${num(c.tipoCambio)}`;
  const pasos: Paso[] = [];

  pasos.push({
    titulo: 'Valor comercial en pesos',
    texto: c.enPesos
      ? 'La factura ya está en pesos, así que el valor comercial es el de la factura.'
      : c.equivalencia === 1
        ? 'El valor de la factura se convierte a pesos con el tipo de cambio que publica el Banco de México en el DOF el día hábil anterior al pago.'
        : 'Primero se pasa a dólares con la equivalencia que publica el Banco de México y luego a pesos con el tipo de cambio del DOF.',
    cuentas: porPartida(op.partidas, (p, i) => `${num(p.valorFactura)}${conversion} = ${pesos(r.partidas[i].comercial)}`),
    fundamento: 'Ley Aduanera, artículos 20, fracción VII, y 56',
  });

  const totalInc = inc.fletes + inc.seguros + inc.otros;
  const incPesos = centavos(totalInc * factor);
  pasos.push({
    titulo: 'Incrementables',
    texto:
      totalInc > 0
        ? 'Los fletes, seguros y demás gastos hasta la entrada al país forman parte del valor. Se suman y se reparten entre las partidas en proporción a su valor comercial.'
        : 'No hay fletes, seguros ni otros gastos que sumar: se consideran incluidos en el precio de la factura.',
    cuentas:
      totalInc > 0
        ? [
            `(${num(inc.fletes)} + ${num(inc.seguros)} + ${num(inc.otros)})${conversion} = ${pesos(incPesos)}`,
            ...(op.partidas.length > 1 ? porPartida(r.partidas, (p) => pesos(p.incrementables)) : []),
          ]
        : [],
    fundamento: 'Ley Aduanera, artículo 65',
  });

  pasos.push({
    titulo: 'Valor en aduana',
    texto: 'Es la base de las contribuciones: el valor comercial más los incrementables.',
    cuentas: porPartida(r.partidas, (p) => `${pesos(p.comercial)} + ${pesos(p.incrementables)} = ${pesos(p.aduana)}`),
    fundamento: 'Ley Aduanera, artículo 64',
  });

  pasos.push({
    titulo: 'Impuesto general de importación (IGI)',
    texto: 'Se aplica al valor en aduana la tasa de la fracción arancelaria en la TIGIE, o la preferencial del tratado si la mercancía es originaria y se tiene su certificado.',
    cuentas: porPartida(r.partidas, (p, i) => `${pesos(p.aduana)} × ${tasa(op.partidas[i].tasaIgi)} = ${pesos(p.igi)}`),
    fundamento: 'Ley Aduanera, artículos 51 y 80; Ley de los Impuestos Generales de Importación y de Exportación, artículo 1',
  });

  const { dta, cuotas } = r;
  pasos.push({
    titulo: 'Derecho de trámite aduanero (DTA)',
    texto:
      dta.regla === 'cuota-fija'
        ? 'Toda la mercancía es originaria con trato preferencial de un tratado que no permite cobrar sobre el valor, así que se paga la cuota fija.'
        : dta.regla === 'minimo'
          ? 'Se calcula el 8 al millar del valor en aduana, pero como da menos que la cuota fija, se paga la cuota fija.'
          : r.partidas.some((_, i) => op.partidas[i].preferencial)
            ? 'Es el 8 al millar del valor en aduana de las partidas sin trato preferencial. Se reparte entre ellas porque forma parte de la base del IVA.'
            : 'Es el 8 al millar del valor en aduana. Se reparte entre las partidas porque forma parte de la base del IVA.',
    cuentas:
      dta.regla === 'cuota-fija'
        ? [`Cuota fija ${cuotas.anio} = ${pesos(cuotas.dtaCuotaFija)}`]
        : dta.regla === 'minimo'
          ? [`${pesos(dta.base)} × 0.008 = ${pesos(dta.base * cuotas.dtaTasa)}`, `Menor que la cuota de ${pesos(cuotas.dtaCuotaFija)}, que es la que se paga`]
          : [`${pesos(dta.base)} × 0.008 = ${pesos(dta.importe)}`],
    fundamento: 'Ley Federal de Derechos, artículo 49, fracciones I, III y IV; cuotas del Anexo 4 de la Resolución Miscelánea Fiscal para 2026',
  });

  if (r.partidas.some((p) => p.ieps > 0)) {
    pasos.push({
      titulo: 'Impuesto especial sobre producción y servicios (IEPS)',
      texto: 'Se aplica sobre el valor en aduana más el IGI y el DTA (todo lo que se paga por importar, menos el IVA).',
      cuentas: porPartida(
        r.partidas.map((p, i) => ({ p, t: op.partidas[i].tasaIeps })).filter(({ t }) => t > 0),
        ({ p, t }) => `(${pesos(p.aduana)} + ${pesos(p.igi)} + ${pesos(p.dta)}) × ${tasa(t)} = ${pesos(p.ieps)}`,
      ),
      fundamento: 'Ley del IEPS, artículo 14',
    });
  }

  pasos.push({
    titulo: 'Impuesto al valor agregado (IVA)',
    texto: 'La base es el valor en aduana más el IGI y los demás gravámenes de la importación. Se aplica el 16 %, salvo mercancías a tasa 0 % o exentas.',
    cuentas: porPartida(r.partidas, (p, i) => {
      const trato = op.partidas[i].iva;
      if (trato !== 'general') return `${trato === 'cero' ? 'Tasa 0 %' : 'Exenta'}: ${pesos(0)}`;
      const ieps = p.ieps > 0 ? ` + ${pesos(p.ieps)}` : '';
      return `(${pesos(p.aduana)} + ${pesos(p.igi)} + ${pesos(p.dta)}${ieps}) × 16 % = ${pesos(p.iva)}`;
    }),
    fundamento: 'Ley del IVA, artículos 1, fracción IV, 24, 25 y 27',
  });

  pasos.push({
    titulo: 'Prevalidación',
    texto: 'Cada pedimento se revisa electrónicamente antes del despacho. Se paga un aprovechamiento fijo más su IVA.',
    cuentas: [`${pesos(cuotas.prevalidacion)} + IVA de ${pesos(cuotas.prevalidacion * cuotas.ivaTasa)}`],
    fundamento: 'Ley Aduanera, artículo 16-A; Reglas Generales de Comercio Exterior para 2026, regla 1.8.3',
  });

  pasos.push({
    titulo: 'Pesos completos',
    texto: 'Cada contribución se calcula con centavos y se ajusta para pagarla: de 1 a 50 centavos baja al peso anterior y de 51 a 99 sube al siguiente.',
    cuentas: r.liquidacion.filter((x) => x.importe !== x.pago).map((x) => `${x.clave}: ${pesos(x.importe)} → ${pesos(x.pago)}`),
    fundamento: 'Código Fiscal de la Federación, artículo 20',
  });

  return pasos;
}
