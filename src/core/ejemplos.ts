import type { Formulario, PartidaForm } from './formulario';

/**
 * Operaciones de ejemplo para ver el simulador funcionando. Las tasas de IGI son ilustrativas:
 * la TIGIE cambia por decreto y la tasa real de cada fracción debe consultarse antes de importar.
 */
export interface Ejemplo {
  id: string;
  nombre: string;
  resumen: string;
  formulario: () => Formulario;
}

let n = 0;
const partida = (p: Omit<PartidaForm, 'id' | 'tasaIeps' | 'iva' | 'preferencial'> & Partial<PartidaForm>): PartidaForm => ({
  id: `ej${++n}`,
  tasaIeps: '0',
  iva: 'general',
  preferencial: false,
  ...p,
});

export const EJEMPLOS: Ejemplo[] = [
  {
    id: 'computo',
    nombre: 'Equipo de cómputo de Estados Unidos',
    resumen: 'Originario con T-MEC: IGI preferencial y DTA de cuota fija.',
    formulario: () => ({
      incoterm: 'FCA',
      moneda: 'USD',
      otraMoneda: 'EUR',
      equivalencia: '',
      tipoCambio: '18.25',
      fletes: '420',
      seguros: '85',
      otros: '0',
      partidas: [
        partida({ descripcion: 'Computadoras portátiles', fraccion: '8471.30.01.00', valor: '12,400', tasaIgi: '0', preferencial: true }),
        partida({ descripcion: 'Monitores', fraccion: '8528.52.01.00', valor: '3,150', tasaIgi: '0', preferencial: true }),
      ],
    }),
  },
  {
    id: 'calzado',
    nombre: 'Calzado y mochilas de Asia',
    resumen: 'Sin tratado: IGI de la tarifa general y DTA del 8 al millar.',
    formulario: () => ({
      incoterm: 'FOB',
      moneda: 'USD',
      otraMoneda: 'EUR',
      equivalencia: '',
      tipoCambio: '18.25',
      fletes: '1,850',
      seguros: '160',
      otros: '240',
      partidas: [
        partida({ descripcion: 'Tenis deportivos', fraccion: '6404.11.99.00', valor: '18,500', tasaIgi: '35' }),
        partida({ descripcion: 'Mochilas escolares', fraccion: '4202.92.02.00', valor: '6,200', tasaIgi: '30' }),
      ],
    }),
  },
  {
    id: 'vino',
    nombre: 'Vino de España en euros',
    resumen: 'Factura en euros e IEPS de bebidas alcohólicas.',
    formulario: () => ({
      incoterm: 'CIF',
      moneda: 'otra',
      otraMoneda: 'EUR',
      equivalencia: '1.0850',
      tipoCambio: '18.25',
      fletes: '0',
      seguros: '0',
      otros: '0',
      partidas: [partida({ descripcion: 'Vino tinto de mesa, 13.5 % Alc. Vol.', fraccion: '2204.21.04.00', valor: '9,600', tasaIgi: '20', tasaIeps: '26.5' })],
    }),
  },
  {
    id: 'refacciones',
    nombre: 'Una compra pequeña de refacciones',
    resumen: 'El 8 al millar da menos que la cuota mínima del DTA.',
    formulario: () => ({
      incoterm: 'EXW',
      moneda: 'USD',
      otraMoneda: 'EUR',
      equivalencia: '',
      tipoCambio: '18.25',
      fletes: '95',
      seguros: '0',
      otros: '15',
      partidas: [partida({ descripcion: 'Rodamientos de bolas', fraccion: '8482.10.99.00', valor: '780', tasaIgi: '5' })],
    }),
  },
];
