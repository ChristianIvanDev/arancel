import { leerMonto } from './dinero';
import type { Incoterm } from './incoterms';
import type { Operacion, Partida, TratoIva } from './pedimento';

/**
 * Lo que la persona escribe, tal cual (texto). Se guarda así para no pelear con el cursor
 * mientras escribe «1,2» rumbo a «1,250»; se convierte a números solo para calcular.
 */
export interface PartidaForm {
  id: string;
  descripcion: string;
  fraccion: string;
  valor: string;
  tasaIgi: string;
  preferencial: boolean;
  tasaIeps: string;
  iva: TratoIva;
}

export type MonedaForm = 'USD' | 'MXN' | 'otra';

export interface Formulario {
  /** Solo orienta sobre qué gastos sumar; no cambia el cálculo. */
  incoterm: Incoterm;
  moneda: MonedaForm;
  /** Nombre de la otra moneda, por ejemplo «EUR». */
  otraMoneda: string;
  equivalencia: string;
  tipoCambio: string;
  fletes: string;
  seguros: string;
  otros: string;
  partidas: PartidaForm[];
}

export type Errores = Record<string, string>;

let siguiente = 1;
export const nuevoId = () => `p${Date.now().toString(36)}${(siguiente++).toString(36)}`;

export function partidaVacia(): PartidaForm {
  return { id: nuevoId(), descripcion: '', fraccion: '', valor: '', tasaIgi: '', preferencial: false, tasaIeps: '0', iva: 'general' };
}

export function formularioVacio(): Formulario {
  return {
    incoterm: 'FOB',
    moneda: 'USD',
    otraMoneda: 'EUR',
    equivalencia: '',
    tipoCambio: '',
    fletes: '0',
    seguros: '0',
    otros: '0',
    partidas: [partidaVacia()],
  };
}

/**
 * Fracción arancelaria de la TIGIE: 8 dígitos (capítulo, partida, subpartida y fracción) más los
 * 2 del número de identificación comercial (NICO). Acepta «84713001», «8471.30.01» o «8471.30.01.00».
 */
export function normalizarFraccion(texto: string): string | null {
  const digitos = texto.replace(/[\s.-]/g, '');
  if (!/^\d{8}(\d{2})?$/.test(digitos)) return null;
  const base = `${digitos.slice(0, 4)}.${digitos.slice(4, 6)}.${digitos.slice(6, 8)}`;
  return digitos.length === 10 ? `${base}.${digitos.slice(8)}` : base;
}

function porcentaje(texto: string): number | null {
  const n = leerMonto(texto.replace('%', ''));
  return n !== null && n <= 100 ? n : null;
}

/** Convierte el formulario en una operación lista para calcular, o dice qué falta. */
export function leerFormulario(f: Formulario): { operacion: Operacion | null; errores: Errores } {
  const errores: Errores = {};
  const monto = (clave: string, texto: string, opciones: { positivo?: boolean } = {}) => {
    const n = leerMonto(texto);
    if (n === null) errores[clave] = 'Escribe una cantidad, por ejemplo 1,250.50';
    else if (opciones.positivo && n <= 0) errores[clave] = 'Debe ser mayor que cero';
    return n ?? 0;
  };

  const enPesos = f.moneda === 'MXN';
  const tipoCambio = enPesos ? 1 : monto('tipoCambio', f.tipoCambio, { positivo: true });
  const equivalencia = f.moneda === 'otra' ? monto('equivalencia', f.equivalencia, { positivo: true }) : 1;
  const incrementables = { fletes: monto('fletes', f.fletes), seguros: monto('seguros', f.seguros), otros: monto('otros', f.otros) };

  if (f.partidas.length === 0) errores.partidas = 'Agrega al menos una partida';
  const partidas: Partida[] = f.partidas.map((p) => {
    const clave = (campo: string) => `${p.id}.${campo}`;
    if (p.fraccion.trim() && !normalizarFraccion(p.fraccion)) {
      errores[clave('fraccion')] = 'Son 8 dígitos y, opcionalmente, 2 del NICO: 8471.30.01.00';
    }
    const tasaIgi = porcentaje(p.tasaIgi);
    if (tasaIgi === null) errores[clave('tasaIgi')] = 'Un porcentaje de 0 a 100';
    const tasaIeps = porcentaje(p.tasaIeps || '0');
    if (tasaIeps === null) errores[clave('tasaIeps')] = 'Un porcentaje de 0 a 100';
    return {
      descripcion: p.descripcion.trim(),
      fraccion: normalizarFraccion(p.fraccion) ?? p.fraccion.trim(),
      valorFactura: monto(clave('valor'), p.valor, { positivo: true }),
      tasaIgi: tasaIgi ?? 0,
      preferencial: p.preferencial,
      tasaIeps: tasaIeps ?? 0,
      iva: p.iva,
    };
  });

  if (Object.keys(errores).length > 0) return { operacion: null, errores };
  return {
    operacion: { conversion: { tipoCambio, equivalencia, enPesos }, incrementables, partidas },
    errores,
  };
}
