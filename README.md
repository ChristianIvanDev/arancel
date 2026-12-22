<img src="public/favicon.svg" width="72" height="72" alt="">

# Arancel

**Simulador de pedimentos de importación para México.** Capturas el valor de tu mercancía, los fletes y seguros, y Arancel calcula el IGI, el DTA, el IEPS, el IVA y la prevalidación, con cada paso explicado y su fundamento legal.

🔗 **Probar:** https://christianivandev.github.io/arancel/

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/simulador-oscuro.png">
  <img alt="Simulación de una importación de calzado y mochilas: el formulario a la izquierda y, a la derecha, el cuadro de liquidación con DTA, IGI, IVA y prevalidación" src="docs/simulador-claro.png">
</picture>

## Qué calcula

Una importación definitiva, partida por partida:

| Concepto | Cómo se calcula | Fundamento |
| --- | --- | --- |
| **Valor en aduana** | Factura convertida a pesos + fletes, seguros y otros gastos hasta la frontera, repartidos por valor | Ley Aduanera, arts. 56, 64 y 65 |
| **IGI** | Valor en aduana × tasa de la fracción (o la preferencial del tratado) | Ley Aduanera, arts. 51 y 80 |
| **DTA** | 8 al millar del valor en aduana, con una cuota mínima; mercancía originaria con trato preferencial paga solo la cuota fija | Ley Federal de Derechos, art. 49 |
| **IEPS** | (Valor en aduana + IGI + DTA) × tasa | Ley del IEPS, art. 14 |
| **IVA** | (Valor en aduana + IGI + DTA + IEPS) × 16 %, o 0 % / exento | Ley del IVA, arts. 24, 25 y 27 |
| **Prevalidación** | Cuota fija por pedimento más su IVA | Ley Aduanera, art. 16-A; RGCE regla 1.8.3 |

Cada contribución se calcula con centavos y se ajusta a pesos completos para pagarla, como pide el artículo 20 del Código Fiscal: hasta 50 centavos baja y desde 51 sube.

## Cómo se usa

- Elige un ejemplo o captura tu operación: moneda y tipo de cambio, Incoterm, gastos hasta la frontera y las mercancías con su fracción arancelaria y tasas.
- El total y el cuadro de liquidación se actualizan mientras escribes.
- Al elegir el Incoterm se explica qué gastos hay que sumar al precio y cuáles no forman parte del valor.
- **Cómo se calculó** cuenta cada paso con los números de tu operación y el artículo que lo fundamenta.
- **Copiar enlace** comparte la simulación completa: viaja en el propio enlace, sin guardarse en ningún servidor. También se puede imprimir.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/explicacion-oscuro.png">
  <img alt="Desglose por partida de una importación de vino con IEPS y, debajo, la explicación paso a paso con sus cuentas y fundamento" src="docs/explicacion-claro.png">
</picture>

<img alt="Arancel en el teléfono: el total y el cuadro de liquidación de una compra pequeña que paga el DTA mínimo" src="docs/movil.png" width="300">

## Montos de 2026

Los montos que cambian cada año están en un solo archivo (`src/core/cuotas.ts`), cada uno con la publicación de donde sale:

- **DTA:** 8 al millar; cuota fija y mínima de $461.61 (LFD art. 49, fracciones III y IV, actualizada en el Anexo 4 de la Resolución Miscelánea Fiscal para 2026, DOF 28/12/2025).
- **Prevalidación:** $330 más IVA (RGCE para 2026, regla 1.8.3, DOF 27/12/2025).

**Lo que Arancel no hace:** no trae las tasas del IGI. La TIGIE cambia por decreto varias veces al año, así que la tasa de cada fracción se captura a mano desde la fuente oficial; las de los ejemplos son ilustrativas. Tampoco calcula cuotas compensatorias, regímenes temporales ni IMMEX. Es una estimación para planear una compra, no sustituye al pedimento que elabora el agente aduanal.

## Descargo de responsabilidad

Al abrir Arancel por primera vez hay que aceptar un descargo: los resultados son una estimación y pueden no coincidir con lo que cobre la aduana. Confirma siempre con tu agente aduanal, la TIGIE vigente y el DOF. La aceptación solo se guarda en tu navegador, y el texto se puede volver a abrir desde el pie de la página.

## Cómo está hecho

- **Cálculo separado de la interfaz.** `src/core/` no sabe nada de React: valor en aduana, contribuciones, explicación, lectura del formulario y enlace compartido, cada uno con sus pruebas.
- **Centavos exactos.** Los montos se redondean al centavo sin los errores del punto flotante, y los incrementables y el DTA se reparten entre las partidas con el método del mayor residuo, para que la suma de las partidas cuadre siempre con el total.
- **Casos resueltos a mano.** Las pruebas reproducen operaciones calculadas paso a paso: un caso con IGI del 10 %, el DTA mínimo, el pedimento mixto con y sin trato preferencial, el IEPS dentro de la base del IVA y el ajuste a pesos.
- **Enlace sin servidor.** La captura se guarda en el enlace en base64 URL; uno dañado o de otra versión se ignora sin romper la página.

**Pruebas (Vitest):** 52 pruebas del dinero, el valor en aduana, el cálculo del pedimento, la explicación, el formulario, los ejemplos y el enlace compartido.

## Desarrollo

```bash
npm install
npm run dev
npm test
npm run build
npm run screenshots   # con el servidor de desarrollo encendido
```

React 18, TypeScript estricto y Vite. Se publica en GitHub Pages con GitHub Actions.

---

Hecho por [Christian Ivan Espinoza Gaytan](https://github.com/ChristianIvanDev). Licencia MIT.
