import { describe, expect, it } from 'vitest';
import { EJEMPLOS } from './ejemplos';
import { leerFormulario } from './formulario';
import { calcularPedimento } from './pedimento';

const calcular = (id: string) => {
  const { operacion, errores } = leerFormulario(EJEMPLOS.find((e) => e.id === id)!.formulario());
  expect(errores).toEqual({});
  return calcularPedimento(operacion!);
};

describe('ejemplos', () => {
  it('todos se pueden calcular sin errores', () => {
    for (const e of EJEMPLOS) expect(leerFormulario(e.formulario()).errores).toEqual({});
  });

  it('cada uno muestra lo que promete', () => {
    expect(calcular('computo').dta.regla).toBe('cuota-fija');
    expect(calcular('calzado').dta.regla).toBe('ad-valorem');
    expect(calcular('refacciones').dta.regla).toBe('minimo');
    expect(calcular('vino').liquidacion.some((c) => c.clave === 'IEPS' && c.pago > 0)).toBe(true);
  });

  it('los ids de las partidas no se repiten entre ejemplos', () => {
    const ids = EJEMPLOS.flatMap((e) => e.formulario().partidas.map((p) => p.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
