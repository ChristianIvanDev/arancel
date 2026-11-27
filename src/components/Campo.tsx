import type { ReactNode } from 'react';

interface Props {
  etiqueta: string;
  error?: string;
  ayuda?: ReactNode;
  children: (id: string, invalido: boolean) => ReactNode;
  id: string;
  ancho?: 'auto' | 'completo';
}

/** Etiqueta, control, ayuda y error de un campo, conectados para lectores de pantalla. */
export function Campo({ etiqueta, error, ayuda, children, id, ancho = 'auto' }: Props) {
  return (
    <div className={`campo ${ancho === 'completo' ? 'campo-completo' : ''}`}>
      <label htmlFor={id}>{etiqueta}</label>
      {children(id, Boolean(error))}
      {error ? (
        <span className="campo-error" id={`${id}-error`}>
          {error}
        </span>
      ) : ayuda ? (
        <span className="campo-ayuda muted small">{ayuda}</span>
      ) : null}
    </div>
  );
}

export const atributosError = (id: string, invalido: boolean) =>
  invalido ? { 'aria-invalid': true as const, 'aria-describedby': `${id}-error` } : {};
