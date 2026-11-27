import { describe, expect, it } from 'vitest';
import { formularioVacio, leerFormulario, normalizarFraccion, partidaVacia, type Formulario } from './formulario';

const lleno = (): Formulario => ({
  ...formularioVacio(),
  tipoCambio: '18.50',
  fletes: '500',
  seguros: '100',
  partidas: [{ ...partidaVacia(), descripcion: 'Laptops', fraccion: '84713001', valor: '10,000', tasaIgi: '10%' }],
});

describe('normalizarFraccion', () => {
  it('acepta la fracción con o sin puntos y con o sin NICO', () => {
    expect(normalizarFraccion('84713001')).toBe('8471.30.01');
    expect(normalizarFraccion('8471.30.01.00')).toBe('8471.30.01.00');
    expect(normalizarFraccion('8471 30 01 00')).toBe('8471.30.01.00');
  });

  it('rechaza longitudes que no existen', () => {
    expect(normalizarFraccion('8471')).toBeNull();
    expect(normalizarFraccion('847130011')).toBeNull();
    expect(normalizarFraccion('8471.30.0A')).toBeNull();
  });
});

describe('leerFormulario', () => {
  it('convierte el texto en una operación', () => {
    const { operacion, errores } = leerFormulario(lleno());
    expect(errores).toEqual({});
    expect(operacion!.conversion).toEqual({ tipoCambio: 18.5, equivalencia: 1, enPesos: false });
    expect(operacion!.incrementables).toEqual({ fletes: 500, seguros: 100, otros: 0 });
    expect(operacion!.partidas[0]).toMatchObject({ fraccion: '8471.30.01', valorFactura: 10000, tasaIgi: 10 });
  });

  it('en pesos no pide tipo de cambio', () => {
    const { errores } = leerFormulario({ ...lleno(), moneda: 'MXN', tipoCambio: '' });
    expect(errores).toEqual({});
  });

  it('con otra moneda pide su equivalencia en dólares', () => {
    const { errores } = leerFormulario({ ...lleno(), moneda: 'otra', equivalencia: '' });
    expect(Object.keys(errores)).toEqual(['equivalencia']);
  });

  it('señala cada campo con problema por su clave', () => {
    const f = lleno();
    const id = f.partidas[0].id;
    f.tipoCambio = '0';
    f.partidas[0].valor = 'diez';
    f.partidas[0].tasaIgi = '150';
    f.partidas[0].fraccion = '123';
    const { operacion, errores } = leerFormulario(f);
    expect(operacion).toBeNull();
    expect(Object.keys(errores).sort()).toEqual([`${id}.fraccion`, `${id}.tasaIgi`, `${id}.valor`, 'tipoCambio'].sort());
  });

  it('la fracción es opcional: no impide calcular', () => {
    const f = lleno();
    f.partidas[0].fraccion = '';
    expect(leerFormulario(f).errores).toEqual({});
  });
});
