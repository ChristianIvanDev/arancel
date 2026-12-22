import { useEffect, useMemo, useState } from 'react';
import { Aviso, abrirDescargo } from './components/Aviso';
import { Captura } from './components/Captura';
import { Desglose } from './components/Desglose';
import { Ejemplos } from './components/Ejemplos';
import { Explicacion } from './components/Explicacion';
import { Resumen } from './components/Resumen';
import { codificar, decodificar } from './core/compartir';
import { CUOTAS_VIGENTES } from './core/cuotas';
import { explicar } from './core/explicacion';
import { formularioVacio, leerFormulario, type Formulario } from './core/formulario';
import { calcularPedimento } from './core/pedimento';

/**
 * Dentro de una suite con datos de clientes (servida en /m/…), lo capturado no se escribe en la
 * dirección: quedaría sin cifrar en el historial del navegador. El enlace solo se arma al copiarlo.
 */
const EN_SUITE = import.meta.env.BASE_URL.startsWith('/m/');

/** Si se abrió un enlace compartido, se empieza con esa simulación. */
function inicial(): Formulario {
  const codigo = window.location.hash.slice(1);
  return (codigo && decodificar(codigo)) || formularioVacio();
}

export function App() {
  const [form, setForm] = useState<Formulario>(inicial);
  const { operacion, errores } = useMemo(() => leerFormulario(form), [form]);
  const resultado = useMemo(() => (operacion ? calcularPedimento(operacion) : null), [operacion]);
  // Mientras la persona no haya escrito nada, no se le muestran errores en rojo.
  const tocado = form.tipoCambio !== '' || form.partidas.some((p) => p.valor !== '' || p.tasaIgi !== '');

  // La dirección siempre refleja lo capturado (salvo en una suite): recargar no pierde nada y se puede copiar en cualquier momento.
  useEffect(() => {
    const id = setTimeout(() => {
      const hash = tocado && !EN_SUITE ? `#${codificar(form)}` : '';
      if (window.location.hash !== hash) history.replaceState(null, '', hash || window.location.pathname);
    }, 300);
    return () => clearTimeout(id);
  }, [form, tocado]);

  // En una suite, recargar no recupera lo capturado: se avisa antes de salir.
  useEffect(() => {
    if (!EN_SUITE || !tocado) return;
    const alSalir = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', alSalir);
    return () => window.removeEventListener('beforeunload', alSalir);
  }, [tocado]);

  return (
    <div className="shell">
      <header className="topbar">
        <a className="brand" href="./">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="26" height="26" />
          <span>Arancel</span>
        </a>
        <span className="muted small tagline">Simulador de pedimentos de importación</span>
      </header>
      <main className="principal">
        <div className="solo-impresion">
          <h1>Simulación de pedimento de importación</h1>
          <p className="muted">
            {new Date().toLocaleDateString('es-MX', { dateStyle: 'long' })} · Incoterm {form.incoterm} ·{' '}
            {form.moneda === 'MXN' ? 'Factura en pesos' : `Tipo de cambio ${form.tipoCambio}${form.moneda === 'otra' ? ` · ${form.equivalencia} USD por ${form.otraMoneda}` : ''}`} · Estimación, no sustituye al pedimento.
          </p>
        </div>
        <Ejemplos onElegir={setForm} onLimpiar={tocado ? () => setForm(formularioVacio()) : undefined} />
        <div className="simulador">
          <Captura form={form} errores={tocado ? errores : {}} onCambio={setForm} />
          <Resumen resultado={resultado} faltan={Object.keys(errores).length} enlace={() => `${window.location.origin}${window.location.pathname}#${codificar(form)}`} />
        </div>
        {resultado && operacion && (
          <>
            <Desglose resultado={resultado} partidas={operacion.partidas} />
            <Explicacion pasos={explicar(operacion, resultado)} cuotas={resultado.cuotas} />
          </>
        )}
      </main>
      <footer className="pie">
        <p>
          Arancel no envía tus datos: todo se calcula en este navegador. Es una estimación y no sustituye al pedimento:{' '}
          <button type="button" className="enlace-descargo" onClick={abrirDescargo}>descargo de responsabilidad</button>.{' '}
          <a href="https://github.com/ChristianIvanDev/arancel" rel="noopener" target="_blank">Código en GitHub</a>
        </p>
      </footer>
      <Aviso
        clave="arancel:descargo:v1"
        nombre="Arancel"
        fuenteOficial="tu agente aduanal, la TIGIE vigente y las publicaciones del DOF"
        especificos={[
          <><strong>La tasa del IGI la capturas tú.</strong> Las de los ejemplos son ilustrativas: la tarifa cambia por decreto y hay que confirmar la de tu fracción. El DTA y la prevalidación usan montos de {CUOTAS_VIGENTES.anio}.</>,
          <><strong>No calcula todo lo que puede cobrar la aduana.</strong> Faltan las cuotas compensatorias, los regímenes temporales y el IMMEX, y no sustituye al pedimento que elabora el agente aduanal.</>,
        ]}
      />
    </div>
  );
}
