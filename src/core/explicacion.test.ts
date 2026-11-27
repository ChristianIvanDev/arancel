import { describe, expect, it } from 'vitest';
import { explicar } from './explicacion';
import { calcularPedimento, type Operacion, type Partida } from './pedimento';

const partida = (p: Partial<Partida> = {}): Partida => ({
  descripcion: '',
  fraccion: '',
  valorFactura: 10000,
  tasaIgi: 10,
  preferencial: false,
  tasaIeps: 0,
  iva: 'general',
  ...p,
});

const op = (partidas: Partida[], fletes = 500): Operacion => ({
  conversion: { tipoCambio: 18.5, equivalencia: 1, enPesos: false },
  incrementables: { fletes, seguros: 100, otros: 0 },
  partidas,
});

const pasos = (o: Operacion) => explicar(o, calcularPedimento(o));
const paso = (o: Operacion, titulo: string) => pasos(o).find((p) => p.titulo.startsWith(titulo))!;

describe('explicar', () => {
  it('cada paso trae su fundamento legal', () => {
    for (const p of pasos(op([partida()]))) expect(p.fundamento).toMatch(/artículo|regla/i);
  });

  it('muestra las cuentas con los números de la operación', () => {
    const o = op([partida()]);
    expect(paso(o, 'Valor comercial').cuentas).toEqual(['10,000.00 × 18.50 = $185,000.00']);
    expect(paso(o, 'Valor en aduana').cuentas).toEqual(['$185,000.00 + $11,100.00 = $196,100.00']);
    expect(paso(o, 'Impuesto general').cuentas).toEqual(['$196,100.00 × 10 % = $19,610.00']);
    expect(paso(o, 'Derecho de trámite').cuentas).toEqual(['$196,100.00 × 0.008 = $1,568.80']);
    expect(paso(o, 'Impuesto al valor').cuentas).toEqual(['($196,100.00 + $19,610.00 + $1,568.80) × 16 % = $34,764.61']);
  });

  it('con varias partidas numera cada cuenta', () => {
    const cuentas = paso(op([partida(), partida()]), 'Impuesto general').cuentas;
    expect(cuentas).toHaveLength(2);
    expect(cuentas[0]).toMatch(/^Partida 1: /);
  });

  it('explica por qué se paga el DTA mínimo', () => {
    const p = paso(op([partida({ valorFactura: 100 })], 0), 'Derecho de trámite');
    expect(p.texto).toMatch(/menos que la cuota fija/);
    expect(p.cuentas[1]).toMatch(/\$461\.61/);
  });

  it('el paso del IEPS solo aparece si alguna partida lo causa', () => {
    expect(pasos(op([partida()])).some((p) => p.titulo.includes('IEPS'))).toBe(false);
    expect(pasos(op([partida({ tasaIeps: 8 })])).some((p) => p.titulo.includes('IEPS'))).toBe(true);
  });

  it('el ajuste a pesos lista solo los conceptos que cambiaron', () => {
    const cuentas = paso(op([partida()]), 'Pesos completos').cuentas;
    expect(cuentas).toContain('DTA: $1,568.80 → $1,569.00');
    expect(cuentas.some((c) => c.startsWith('IGI'))).toBe(false);
  });
});
