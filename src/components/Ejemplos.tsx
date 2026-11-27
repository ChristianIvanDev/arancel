import { EJEMPLOS } from '../core/ejemplos';
import type { Formulario } from '../core/formulario';

interface Props {
  onElegir: (f: Formulario) => void;
  /** Si hay algo capturado, se ofrece empezar de cero. */
  onLimpiar?: () => void;
}

export function Ejemplos({ onElegir, onLimpiar }: Props) {
  return (
    <section className="ejemplos" aria-labelledby="t-ejemplos">
      <div className="ejemplos-cabeza">
        <h2 id="t-ejemplos" className="ejemplos-titulo">
          Probar con un ejemplo
        </h2>
        {onLimpiar && (
          <button className="btn btn-ghost btn-sm" onClick={onLimpiar}>
            Empezar de cero
          </button>
        )}
      </div>
      <ul>
        {EJEMPLOS.map((e) => (
          <li key={e.id}>
            <button className="ejemplo" onClick={() => onElegir(e.formulario())}>
              <span className="ejemplo-nombre">{e.nombre}</span>
              <span className="ejemplo-resumen">{e.resumen}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="muted small sin-margen">Las tasas de IGI de los ejemplos son ilustrativas. Antes de importar, consulta la de tu fracción en la TIGIE vigente.</p>
    </section>
  );
}
