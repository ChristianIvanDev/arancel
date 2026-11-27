import { useMemo, useState } from 'react';
import { Captura } from './components/Captura';
import { Desglose } from './components/Desglose';
import { Ejemplos } from './components/Ejemplos';
import { Explicacion } from './components/Explicacion';
import { explicar } from './core/explicacion';
import { Resumen } from './components/Resumen';
import { formularioVacio, leerFormulario, type Formulario } from './core/formulario';
import { calcularPedimento } from './core/pedimento';

export function App() {
  const [form, setForm] = useState<Formulario>(formularioVacio);
  const { operacion, errores } = useMemo(() => leerFormulario(form), [form]);
  const resultado = useMemo(() => (operacion ? calcularPedimento(operacion) : null), [operacion]);
  // Mientras la persona no haya escrito nada, no se le muestran errores en rojo.
  const tocado = form.tipoCambio !== '' || form.partidas.some((p) => p.valor !== '' || p.tasaIgi !== '');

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
        <Ejemplos onElegir={setForm} />
        <div className="simulador">
          <Captura form={form} errores={tocado ? errores : {}} onCambio={setForm} />
          <Resumen resultado={resultado} faltan={Object.keys(errores).length} />
        </div>
        {resultado && operacion && (
          <>
            <Desglose resultado={resultado} partidas={operacion.partidas} />
            <Explicacion pasos={explicar(operacion, resultado)} cuotas={resultado.cuotas} />
          </>
        )}
      </main>
    </div>
  );
}
