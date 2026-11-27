import { nuevoId, type Formulario, type MonedaForm, type PartidaForm } from './formulario';
import { INCOTERMS, type Incoterm } from './incoterms';
import type { TratoIva } from './pedimento';

/**
 * La simulación completa viaja en el enlace (después del #), así que compartirla no guarda nada
 * en ningún servidor. Se usa un arreglo en vez de un objeto para que el enlace sea más corto.
 */
const VERSION = 1;

type PartidaCompacta = [string, string, string, string, 0 | 1, string, TratoIva];
type Compacto = [number, Incoterm, MonedaForm, string, string, string, string, string, string, PartidaCompacta[]];

function aBase64Url(texto: string): string {
  const bytes = new TextEncoder().encode(texto);
  let binario = '';
  for (const b of bytes) binario += String.fromCharCode(b);
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function deBase64Url(texto: string): string {
  const base64 = texto.replace(/-/g, '+').replace(/_/g, '/');
  const binario = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(binario, (c) => c.charCodeAt(0)));
}

export function codificar(f: Formulario): string {
  const compacto: Compacto = [
    VERSION,
    f.incoterm,
    f.moneda,
    f.otraMoneda,
    f.equivalencia,
    f.tipoCambio,
    f.fletes,
    f.seguros,
    f.otros,
    f.partidas.map((p) => [p.descripcion, p.fraccion, p.valor, p.tasaIgi, p.preferencial ? 1 : 0, p.tasaIeps, p.iva]),
  ];
  return aBase64Url(JSON.stringify(compacto));
}

const esTexto = (x: unknown): x is string => typeof x === 'string' && x.length <= 200;
const MONEDAS: MonedaForm[] = ['USD', 'MXN', 'otra'];
const TRATOS: TratoIva[] = ['general', 'cero', 'exento'];

/** Lee un enlace compartido. Si está dañado o es de otra versión, devuelve null en vez de fallar. */
export function decodificar(codigo: string): Formulario | null {
  try {
    const c = JSON.parse(deBase64Url(codigo)) as unknown;
    if (!Array.isArray(c) || c[0] !== VERSION || c.length !== 10) return null;
    const [, incoterm, moneda, otraMoneda, equivalencia, tipoCambio, fletes, seguros, otros, partidas] = c as Compacto;
    if (!(incoterm in INCOTERMS) || !MONEDAS.includes(moneda)) return null;
    if (![otraMoneda, equivalencia, tipoCambio, fletes, seguros, otros].every(esTexto)) return null;
    if (!Array.isArray(partidas) || partidas.length === 0 || partidas.length > 50) return null;
    const leidas: PartidaForm[] = [];
    for (const p of partidas) {
      if (!Array.isArray(p) || p.length !== 7) return null;
      const [descripcion, fraccion, valor, tasaIgi, preferencial, tasaIeps, iva] = p;
      if (![descripcion, fraccion, valor, tasaIgi, tasaIeps].every(esTexto) || !TRATOS.includes(iva)) return null;
      leidas.push({ id: nuevoId(), descripcion, fraccion, valor, tasaIgi, preferencial: preferencial === 1, tasaIeps, iva });
    }
    return { incoterm, moneda, otraMoneda, equivalencia, tipoCambio, fletes, seguros, otros, partidas: leidas };
  } catch {
    return null;
  }
}
