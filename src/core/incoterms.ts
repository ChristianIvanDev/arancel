/**
 * Incoterms 2020: quién paga qué en el trayecto. Para el valor en aduana importa qué gastos hasta
 * la entrada a México ya vienen en el precio y cuáles hay que sumar como incrementables
 * (Ley Aduanera art. 65). Lo que se paga después de cruzar la frontera, como el flete de la
 * aduana a la bodega, no se suma si viene por separado en la factura (art. 66).
 */
export type Incoterm = 'EXW' | 'FCA' | 'FAS' | 'FOB' | 'CFR' | 'CIF' | 'CPT' | 'CIP' | 'DAP' | 'DPU' | 'DDP';

export interface GuiaIncoterm {
  nombre: string;
  /** Qué gastos hasta la frontera mexicana hay que sumar al precio. */
  sumar: string;
}

export const INCOTERMS: Record<Incoterm, GuiaIncoterm> = {
  EXW: { nombre: 'En fábrica', sumar: 'Todo el traslado: carga en origen, flete y seguro hasta la frontera.' },
  FCA: { nombre: 'Franco transportista', sumar: 'El flete y el seguro desde el punto de entrega hasta la frontera.' },
  FAS: { nombre: 'Franco al costado del buque', sumar: 'La carga al buque, el flete marítimo y el seguro.' },
  FOB: { nombre: 'Franco a bordo', sumar: 'El flete marítimo y el seguro hasta el puerto mexicano.' },
  CFR: { nombre: 'Costo y flete', sumar: 'Solo el seguro: el flete ya está en el precio.' },
  CIF: { nombre: 'Costo, seguro y flete', sumar: 'Nada más: flete y seguro hasta el puerto ya están en el precio.' },
  CPT: { nombre: 'Transporte pagado hasta', sumar: 'Solo el seguro: el transporte ya está en el precio.' },
  CIP: { nombre: 'Transporte y seguro pagados hasta', sumar: 'Nada más: transporte y seguro ya están en el precio.' },
  DAP: {
    nombre: 'Entregada en lugar',
    sumar: 'Nada más. Si el precio incluye el flete dentro de México y la factura lo separa, ese tramo no forma parte del valor.',
  },
  DPU: {
    nombre: 'Entregada en lugar descargada',
    sumar: 'Nada más. El flete y la descarga dentro de México no forman parte del valor si la factura los separa.',
  },
  DDP: {
    nombre: 'Entregada con derechos pagados',
    sumar: 'Nada más, pero el vendedor paga los impuestos de importación: el precio puede incluirlos y hay que descontarlos del valor.',
  },
};

export const LISTA_INCOTERMS = Object.keys(INCOTERMS) as Incoterm[];
