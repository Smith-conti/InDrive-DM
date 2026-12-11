# Resumen ejecutivo — Auditoría HCI y de diseño de software S15

| Dato | Valor |
| --- | --- |
| Proyecto | InDrive-DM 1.0.0 |
| Rama / commit | `main` / `d7058806b867a070fdaa886fe6f38141321ac478` |
| Fecha del commit | 2026-12-04 10:30:19 −05:00 |
| Fecha de auditoría | 2026-12-10 |
| Entorno | Windows, Node v24.11.1, npm 11.14.1, Chrome headless |
| Servidor | `vite preview` en `http://127.0.0.1:4173` |
| Alcance | Código, build, pruebas, accesibilidad, responsive, rendimiento y análisis formal |
| Restricciones | Sin cambios en producción, datos, pruebas ni despliegues |

## 1. Qué se evaluó

Se auditaron las dos interfaces del prototipo: el **módulo del pasajero** (solicitud, búsqueda, ofertas, viaje, historial y ayuda) y el **panel administrativo** (resumen, viajes, conductores, incidencias y configuración). Se aplicaron las 10 heurísticas de Nielsen por separado a cada módulo (20 criterios), los 13 atributos de usabilidad, los 13 atributos estructurales de diseño, 75 métricas reproducibles y un análisis formal de estados y reglas.

## 2. Metodología en una línea

Inspección estática del código + ejecución del build de producción con pruebas automatizadas (Playwright), axe-core, Lighthouse, jscpd y scripts propios basados en el AST de TypeScript. Cada cifra conserva su salida original en `evidencias/`.

## 3. Fortalezas principales

1. **Flujo comprensible y bien señalizado:** etapas, temporizadores, badges y toasts permiten saber qué ocurre en cada momento.
2. **Dominio bien representado:** ubicaciones de Cusco, moneda S/, métodos de pago y estados propios del transporte.
3. **Persistencia y recuperación sólidas:** recarga, `localStorage` corrupto, mapa sin conexión y rutas inválidas se resuelven sin errores de página.
4. **Panel administrativo funcional:** filtros combinables, URL persistente, paginación, detalle e incidencias.
5. **Base estructural ordenada:** 11 módulos, 239 imports internos, **0 ciclos** y 53 componentes reutilizables.
6. **Rendimiento adecuado:** Lighthouse móvil 96/100 y escritorio 100/100 en rendimiento, con CLS 0.
7. **Responsive sin desbordamientos:** 25/25 combinaciones ruta-resolución correctas.

## 4. Problemas principales

| Prioridad | Hallazgo | Por qué importa |
| --- | --- | --- |
| P1 | **F-01** Corrección silenciosa de tarifas | El usuario publica un importe distinto al que escribió (-10 → S/ 5,00; 9999 → S/ 200,00; «abc» → valor previo), sin aviso |
| P1 | **F-02** Campo `#offer-fare` sin nombre accesible | Violación crítica de axe-core: un lector de pantalla no identifica el campo |
| P1 | **F-03** Navegación móvil sin nombre accesible | Los enlaces se anuncian vacíos porque las etiquetas se ocultan y los iconos son `aria-hidden` |
| P1 | **F-12** Cobertura de pruebas 6,93 % | Páginas, contexto y componentes al 0 %: las regresiones de UI no se detectan |
| P2 | **F-04** Contraste insuficiente | Placeholder 3,20:1 y estrellas 1,86:1 / 1,68:1 |
| P2 | **F-06** Foco no restablecido en SPA | Desorientación en navegación por teclado |
| P2 | **F-08** Foco dentro de `aria-hidden` | Los gráficos ocultan contenido que sigue siendo enfocable |
| P2 | **F-10** `AppContext` de 825 líneas | 17 callbacks y 11 efectos: bajo cohesión y difícil testabilidad |
| P2 | **F-11** Complejidad alta | `TripPage` 38, `TripsPage` 25, `MapView` 22 |
| P2 | **F-13** Bundle de gráficos en `/app` | `chart-vendor` 413,55 kB y 90.428 B sin usar en la ruta principal |

## 5. Métricas reales obtenidas

| Métrica | Valor |
| --- | --- |
| Archivos de producción / prueba | 59 / 6 |
| Líneas totales / efectivas | 8.362 / 7.644 |
| Componentes / funciones / interfaces | 53 / 508 / 41 |
| Rutas / módulos / dependencias | 13 / 11 / 21 |
| Complejidad promedio / máxima | 2,10 / 38 |
| Funciones con complejidad > 10 / > 15 | 11 / 6 |
| Duplicación (jscpd) | 0,79 % (95/12.042 líneas); 8 clones |
| Ciclos de imports | 0 (59 nodos, 239 aristas) |
| Cobertura de líneas | **6,93 %** (438/6.313) |
| Cobertura de funciones | 35,29 % (30/85) |
| Cobertura de ramas | 61,48 % (91/148) |
| Pruebas existentes | **37/37 aprobadas** en 6 archivos |
| Bundle total | 966,02 kB sin comprimir / 269,63 kB gzip |

## 6. Resultados de pruebas

- **Typecheck:** correcto (3,1 s, TypeScript 5.6.3).
- **Build:** correcto (6,3 s, Vite 5.4.21, 2.278 módulos).
- **Suite existente:** 37/37 pruebas aprobadas, 2,50 s, 0 fallos.
- **Suite funcional adicional:** **22/25 aprobadas (88,0 %)**, 3 fallidas (CP-05, CP-06, CP-07), 0 bloqueadas, 0 errores de página; 27.515 ms acumulados de automatización.
- **Dependencias:** `npm ci` instaló 285 paquetes y reportó 8 vulnerabilidades (4 moderadas, 2 altas, 2 críticas), no corregidas para no alterar el estado auditado.

> Los 3 fallos no son errores del script: evidencian el mismo defecto de validación de tarifa (F-01).

## 7. Resultados de accesibilidad

| Dimensión | Resultado |
| --- | --- |
| axe-core 4.10.2 | **4 violaciones en 13 estados**; 10 estados limpios (76,9 %) |
| Detalle | `label` crítica en `/app/ofertas`; `aria-hidden-focus` serious en `/admin`; `target-size` serious en `/app/viaje`; `heading-order` moderate en `/app/ofertas` |
| Contraste WCAG 2.2 AA | **26/29 pares reales conformes (89,7 %)**; fallan C-18 (3,20:1), C-21 (1,86:1) y C-22 (1,68:1) |
| Objetivos táctiles | 37/41 ≥ 24 px (90,2 %); 19/41 ≥ 44 px |
| Teclado | Skip link, Escape y devolución de foco del diálogo correctos; **el foco no se restablece tras navegación SPA** |
| Movimiento reducido | Implementado por preferencia del sistema y por ajuste interno |

## 8. Resultados del análisis formal

Estados reales: `FlowStatus` (5: idle, searching, offers, confirmed, completed), `TripStatus` (4: pendiente, confirmado, finalizado, cancelado) y `TripStage` (3: arriving, arrived, in_trip). Se documentaron 14 transiciones, precondiciones, postcondiciones, 5 invariantes y 4 restricciones.

- Las transiciones de avance y cancelación validan `status`.
- **Brecha:** `acceptOffer`, `rejectOffer`, `updateFare`, `requestMoreOffers` y `cancelSearch` no comprueban `flow.status`; la protección depende de la UI (F-14).
- **Brecha:** `publishRequest` no valida origen ≠ destino ni método de pago en el dominio (F-15).
- No se realizó model checking; el análisis es por inspección y ejecución de casos.

## 9. Evaluación heurística y de atributos

- **Heurísticas:** 9 criterios cumplen, 10 cumplen parcialmente, 1 no cumple. El único «no cumple» es HN-05 (prevención de errores) en el pasajero, por la tarifa.
- **Atributos de usabilidad:** 2 cumplen (adaptabilidad y retroalimentación), 2 parciales (control y comprensibilidad), 4 no cumplen (eficacia 88 %, tolerancia a errores 40 %, consistencia visual 90 % y accesibilidad) y 5 pendientes de usuarios (eficiencia, memorabilidad, satisfacción, aprendizaje y carga cognitiva).
- **Atributos estructurales:** 2 cumplen (abstracción y reutilización), 9 cumplen parcialmente y 2 son bajos (cohesión de `AppContext` y testabilidad).

## 10. Mejoras recomendadas (no implementadas)

1. **P1:** validar tarifa con mensaje inline y `aria-live`; etiquetar `#offer-fare`; dar nombre accesible a la navegación móvil; elevar la cobertura con pruebas de contexto y flujo.
2. **P2:** corregir contraste y foco SPA; resolver `aria-hidden-focus`; dividir `AppContext`; reducir complejidad de páginas; diferir Recharts; añadir guardas de estado y validación de dominio.
3. **P3:** ampliar objetivos táctiles del mapa, corregir jerarquía de encabezados y nombre de marca, añadir `ErrorBoundary` y `robots.txt`.

## 11. Actividades pendientes de validación con usuarios

- Prueba moderada de usabilidad (5–8 participantes) para eficiencia, errores y comprensión.
- SUS o UMUX-Lite para satisfacción.
- Prueba de primer uso para facilidad de aprendizaje.
- Prueba de retención diferida para memorabilidad.
- Revisión manual con lectores de pantalla (NVDA/VoiceOver) y zoom 200 %.
- Pruebas en Safari, Firefox y dispositivos móviles reales.
- Comparación con el despliegue de Vercel en condiciones reales de red.

## 12. Conclusión

InDrive-DM es un prototipo académico bien concebido, con un flujo claro, buena retroalimentación y una arquitectura sin ciclos. No está listo para usuarios reales: la validación silenciosa de tarifa, las brechas de accesibilidad y la baja cobertura de pruebas son obstáculos concretos. Corregir los cuatro P1 y luego los P2 elevaría de forma sustancial la calidad del producto sin rehacer su diseño.

**Todos los detalles, fórmulas, tablas y evidencias están en `INFORME_AUDITORIA_S15.md`.**
