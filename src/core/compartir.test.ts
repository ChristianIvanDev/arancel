import { describe, expect, it } from 'vitest';
import { codificar, decodificar } from './compartir';
import { EJEMPLOS } from './ejemplos';
import type { Formulario } from './formulario';

const sinIds = (f: Formulario) => ({ ...f, partidas: f.partidas.map(({ id: _id, ...resto }) => resto) });

describe('compartir', () => {
  it('lo que se codifica se lee igual (salvo los ids internos)', () => {
    for (const e of EJEMPLOS) {
      const f = e.formulario();
      expect(sinIds(decodificar(codificar(f))!)).toEqual(sinIds(f));
    }
  });

  it('conserva acentos, eñes y símbolos', () => {
    const f = EJEMPLOS[0].formulario();
    f.partidas[0].descripcion = 'Piñatas de cartón «artesanales» 🎉';
    expect(decodificar(codificar(f))!.partidas[0].descripcion).toBe('Piñatas de cartón «artesanales» 🎉');
  });

  it('el código solo usa caracteres seguros para un enlace', () => {
    expect(codificar(EJEMPLOS[1].formulario())).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it('un enlace dañado o de otra versión no rompe nada', () => {
    expect(decodificar('')).toBeNull();
    expect(decodificar('esto-no-es-un-codigo')).toBeNull();
    expect(decodificar(btoa(JSON.stringify([99]))) ).toBeNull();
    expect(decodificar(btoa(JSON.stringify({ hola: 1 })))).toBeNull();
  });

  it('rechaza valores que no existen', () => {
    const malo = (cambiar: (c: unknown[]) => void) => {
      const c = JSON.parse(atob(codificar(EJEMPLOS[0].formulario()).replace(/-/g, '+').replace(/_/g, '/'))) as unknown[];
      cambiar(c);
      return decodificar(btoa(JSON.stringify(c)).replace(/=+$/, ''));
    };
    expect(malo((c) => (c[1] = 'XYZ'))).toBeNull();
    expect(malo((c) => (c[2] = 'BTC'))).toBeNull();
    expect(malo((c) => (c[9] = []))).toBeNull();
  });
});
