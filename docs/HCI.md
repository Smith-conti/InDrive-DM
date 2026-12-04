# Documentación HCI — inDrive Demo

Este documento describe las decisiones de **interacción humano-computadora**, el sistema visual, las modalidades de interacción, el flujo del pasajero y los criterios propuestos para evaluar la usabilidad del prototipo.

> Prototipo académico no oficial. Todos los datos, viajes y pagos son simulados. No existe una certificación formal de accesibilidad.

---

## 1. Principios HCI aplicados

### 1.1 Las diez heurísticas de Nielsen

| # | Heurística | Implementación concreta | Dónde verificarla |
| --- | --- | --- | --- |
| 1 | **Visibilidad del estado del sistema** | Cronómetro y texto de búsqueda, aparición progresiva de ofertas, badge de estado del viaje, progreso por etapas, toasts, alerta de solicitudes nuevas en el panel y métricas que se recalculan al instante. | `/app/buscando`, `/app/ofertas`, `/app/viaje`, `/admin` |
| 2 | **Correspondencia con el mundo real** | Interfaz en español, soles peruanos (S/), ubicaciones de Cusco, nombres de vehículos y placas, métodos de pago conocidos. | Formulario, ofertas, tablas |
| 3 | **Control y libertad del usuario** | Cancelar búsqueda o viaje, rechazar ofertas, ajustar tarifa, esperar más propuestas, cerrar diálogos con `Esc`, volver al inicio. | Flujo del pasajero, modales |
| 4 | **Consistencia y estándares** | Un único sistema de botones, tarjetas, campos, badges y tokens. Los estados `pendiente`, `confirmado`, `finalizado` y `cancelado` usan el mismo lenguaje en ambos módulos. | Todo el producto |
| 5 | **Prevención de errores** | Validación antes de publicar, origen distinto del destino, tarifa mínima, confirmación antes de cancelar o restablecer, bloqueo de disponibilidad con viaje activo. | `/app`, `/admin/viajes`, `/admin/conductores`, `/admin/configuracion` |
| 6 | **Reconocimiento antes que recuerdo** | Lista visible de ubicaciones, destinos frecuentes, ofertas con precio y conductor, filtros activos en la URL, detalle de viaje. | `/app`, `/app/ofertas`, `/admin/viajes` |
| 7 | **Flexibilidad y eficiencia** | Intercambio origen/destino, botón «Usar sugerida», ajuste de ±S/ 0.50, «Esperar nuevas ofertas», filtros, paginación y atajos laterales. | Formulario, negociación, panel |
| 8 | **Diseño estético y minimalista** | Una acción principal por pantalla, jerarquía tipográfica clara, tarjetas con borde suave y datos secundarios en texto atenuado. | Todas las pantallas |
| 9 | **Reconocimiento, diagnóstico y recuperación de errores** | Mensajes específicos por campo, foco en el primer error, explicación de la tarifa mínima, estado vacío con acción sugerida, reintento del mapa. | `/app`, `/app/ofertas`, mapa |
| 10 | **Ayuda y documentación** | Página de ayuda con flujo, heurísticas, atajos y limitaciones; textos de apoyo en formularios; notas de simulación. | `/app/ayuda` |

### 1.2 Principios de diseño de interacción

- **Feedback inmediato:** cada acción produce un cambio visible (toast, badge, transición de estado o actualización de métricas).
- **Affordance:** botones con apariencia de acción, enlaces subrayados en texto, controles de tarifa con iconos `+`/`−` y etiquetas explícitas.
- **Modelo mental:** el flujo sigue la secuencia natural «pedir → negociar → confirmar → viajar → calificar».
- **Consistencia:** el mismo estado se representa con el mismo color, texto e icono en el módulo del pasajero y en el administrativo.
- **Prevención sobre corrección:** las acciones destructivas se confirman; los campos inválidos se explican antes de enviar.
- **Carga cognitiva baja:** se muestran solo los datos necesarios en cada paso; el detalle queda en modales o pantallas secundarias.
- **Control del usuario:** ninguna acción importante es irreversible sin confirmación; el flujo puede cancelarse.

### 1.3 Accesibilidad (criterios inspirados en WCAG 2.2 AA)

- **Perceptible:** contraste de texto y componentes, estados con texto e iconos, alternativas textuales en gráficos y mapa.
- **Operable:** navegación por teclado, foco visible, objetivos táctiles de 44 × 44 px, sin trampas de foco.
- **Comprensible:** etiquetas visibles, mensajes de error claros, lenguaje consistente y ayuda contextual.
- **Robusto:** HTML semántico, `aria-*` en diálogos, pestañas, switches y gráficos; regiones `role="status"` y `role="alert"`.

> Estas medidas no equivalen a una auditoría formal ni a una certificación WCAG.

---

## 2. Paleta cromática

Los colores se definen como variables CSS en formato RGB y se consumen desde Tailwind con soporte de opacidad.

| Token | Valor | Uso principal |
| --- | --- | --- |
| `brand` | `#A7E92F` | Acción principal, marca, selección, acentos |
| `brand-strong` | `#8FD11D` | Hover/active de acciones principales |
| `ink` | `#202124` | Texto principal, bordes fuertes, foco |
| `surface` | `#FFFFFF` | Tarjetas, cabeceras, fondos elevados |
| `surface2` | `#F1F3F5` | Fondo general, zonas secundarias |
| `muted` | `#5B616E` | Texto secundario y metadatos |
| `danger` | `#DC2626` | Errores, cancelación, acciones destructivas |
| `danger-strong` | `#B91C1C` | Hover de acciones destructivas |
| `warning` | `#B45309` | Advertencias e incidencias abiertas |
| `warning-bg` | `#FEF3C7` | Fondo de advertencia |
| `info` | `#1D4ED8` | Información y enlaces |
| `info-bg` | `#DBEAFE` | Fondo informativo |
| `success` | `#15803D` | Confirmaciones y estados completados |
| `success-bg` | `#DCFCE7` | Fondo de éxito |
| `focus` | `#202124` | Contorno de foco (3 px) |

### Reglas de uso

- El verde de marca se reserva para la **acción principal** y la identidad; no se usa como color de texto sobre blanco.
- Los estados nunca dependen solo del color: siempre incluyen texto e icono.
- Los fondos de estado son claros y el texto asociado usa una variante oscura para mantener contraste.
- El foco es oscuro y de 3 px para ser visible tanto sobre fondos claros como sobre el verde de marca.

---

## 3. Jerarquía tipográfica

Familia principal: **Roboto**, con respaldo en `Segoe UI`, `system-ui`, `-apple-system` y `sans-serif`.

| Nivel | Tamaño / peso | Uso |
| --- | --- | --- |
| Hero | 30 px móvil → 36 px tablet → 44 px escritorio, bold, tracking ajustado | Titular de la pantalla inicial |
| H1 de página | 24 px, bold, tracking ajustado | Título de cada pantalla |
| H2 de sección/tarjeta | 16 px, semibold | Cabeceras de tarjetas y secciones |
| Cuerpo | 16 px, regular | Texto principal |
| Cuerpo secundario | 14 px, regular | Descripciones y ayudas |
| Metadatos | 12 px, regular/medium | Fechas, distancias, notas |
| Eyebrow | 12 px, semibold, mayúsculas, tracking amplio | Categoría sobre el título |
| Cifras destacadas | 20–24 px, bold | Tarifas e indicadores |
| Códigos | 11–12 px monoespaciado | Claves de almacenamiento y códigos |

### Criterios

- Máximo dos pesos por bloque (regular + semibold/bold) para evitar ruido visual.
- El texto secundario usa `muted`; nunca compite con la acción principal.
- Las cifras importantes (tarifa, total, indicadores) se muestran en tamaño grande y peso bold.
- Las etiquetas de formulario son visibles y de 14 px semibold; no se usan placeholders como única etiqueta.

---

## 4. Modalidades de interacción

| Modalidad | Implementación |
| --- | --- |
| **Gráfica** | Tarjetas, iconos, badges, gráficos de barras y torta, mapa con marcadores y ruta. |
| **Táctil** | Botones de al menos 44 px, navegación inferior en móvil, controles de tarifa amplios, switches. |
| **Teclado y ratón** | Orden de tabulación lógico, `Enter` para enviar/confirmar tarifa, `Esc` para cerrar diálogos, foco visible. |
| **Formularios** | Selects de origen/destino, entrada numérica de tarifa, radios de pago, campos de incidencia y resolución. |
| **Menús** | Navegación superior del pasajero, panel lateral administrativo, menú móvil desplegable y menús `<select>`. |
| **Manipulación directa del mapa** | Zoom con la rueda del ratón, botones `+`/`−`, pellizco táctil, arrastre y encuadre automático de la ruta. |
| **Retroalimentación visual** | Cambios de estado, hover, active, spinners, barras de progreso, auto que recorre la ruta, badges y animaciones discretas. |
| **Notificaciones** | Toasts con `role="status"`, mensajes de error con `role="alert"` y avisos contextuales. |
| **Multimodal** | El contenido es compatible con lectores de pantalla y navegación por teclado; los estados se comunican con texto, icono y color. |

---

## 5. Flujo del pasajero

### 5.1 Estados

```text
idle
  └─ publicar solicitud → searching
        ├─ se generan ofertas → offers
        │     ├─ aceptar → confirmed (arriving)
        │     ├─ rechazar → offers
        │     ├─ esperar más → offers
        │     ├─ ajustar tarifa → searching → offers
        │     └─ cancelar → idle (viaje cancelado)
        └─ sin ofertas → offers (estado vacío con acción para subir tarifa)

confirmed (arriving) — avance automático ≈8 s
  ├─ auto/«Avanzar ahora» → arrived — ≈4 s
  ├─ auto/«Avanzar ahora» → in_trip — ≈14 s
  ├─ auto/«Avanzar ahora» → finalizado + completed
  ├─ pausar «Auto» → congela auto y barra; reanudar continúa en el mismo punto
  └─ cancelar → idle (viaje cancelado + incidencia)

completed
  ├─ calificar → viaje con rating
  └─ finalizar flujo → idle
```

### 5.2 Reglas de negocio simuladas

- **Tarifa sugerida:** `S/ 3.00 + S/ 2.20 × km`, redondeada a S/ 0.10.
- **Tarifa mínima:** S/ 5.00; **máxima:** S/ 200.00.
- **Ofertas:** cada conductor tiene un `offerFactor`. El precio ofrecido es la tarifa propuesta ajustada por ese factor, redondeada a S/ 0.10.
- **Umbral:** si la tarifa propuesta es muy baja respecto de la sugerida, los conductores con expectativas altas no responden.
- **Progresión:** las ofertas se revelan de forma escalonada (≈1.5 s y luego ≈1.3 s) para simular la búsqueda.
- **Recorrido automático:** al confirmar la oferta, el auto se mueve sobre la geometría de la ruta y las etapas avanzan solas con duraciones fijas (≈8 s, 4 s y 14 s). El interruptor «Auto» pausa la simulación usando el instante de pausa como reloj —el auto y la barra quedan detenidos— y al reanudar conserva el porcentaje recorrido. «Avanzar ahora» permite adelantar la etapa sin esperar.
- **Disponibilidad:** al aceptar una oferta el conductor pasa a no disponible; al finalizar o cancelar vuelve a disponible.
- **Incidencias:** una cancelación de un viaje confirmado —por pasajero u operador— crea una incidencia de seguimiento.

### 5.3 Momentos clave de la experiencia

1. **Solicitud:** el usuario elige ubicaciones y ve una tarifa sugerida comprensible.
2. **Espera:** el cronómetro y el mensaje reducen la incertidumbre.
3. **Negociación:** las tarjetas comparan conductor, vehículo, calificación, tiempo y precio.
4. **Confirmación:** el usuario ve claramente qué conductor aceptó y a qué precio.
5. **Viaje:** el auto recorre la ruta automáticamente, el progreso por etapas y el contador muestran qué ocurre, y el interruptor Auto o «Avanzar ahora» mantienen el control en manos del usuario.
6. **Cierre:** el resumen y la calificación cierran el ciclo y alimentan el historial.

---

## 6. Diferencias entre móvil y web

| Aspecto | Móvil (≈375 px) | Tableta / escritorio (≥768 px) |
| --- | --- | --- |
| Navegación del pasajero | Barra inferior fija de 4 accesos (Solicitar, Historial, Ayuda, Admin) | Navegación superior con etiquetas visibles |
| Mapa | Versión compacta sobre el formulario (altura 224 px) | Mapa grande en columna lateral sticky |
| Formulario | Una columna, acciones a ancho completo | Dos columnas: formulario + mapa/resumen |
| Ofertas | Tarjetas apiladas a ancho completo | Tarjetas en cuadrícula cuando el espacio lo permite |
| Panel administrativo | Cabecera con botón de menú y panel lateral deslizante | Barra lateral fija de 264 px |
| Tablas | Desplazamiento horizontal controlado dentro del contenedor | Tabla completa con todas las columnas |
| Footer | Oculto en móvil para priorizar acciones | Visible con contexto académico |
| Objetivos táctiles | ≥44 px, botones principales de 48–56 px | Ratón y teclado, con foco visible |

En ambos casos se evita el desplazamiento horizontal de la página; las tablas anchas usan su propio contenedor con scroll.

---

## 7. Criterios propuestos de evaluación de usabilidad

### 7.1 Evaluación heurística

Para cada una de las diez heurísticas se propone:

1. Recorrer el flujo completo en escritorio y móvil.
2. Registrar hallazgos con severidad (0 = sin problema, 4 = catástrofe).
3. Verificar que cada problema tenga una recomendación concreta.
4. Repetir la evaluación tras corregir.

### 7.2 Pruebas con usuarios (propuesta)

| Tarea | Métrica | Criterio de éxito propuesto |
| --- | --- | --- |
| Solicitar un viaje con origen, destino y tarifa | Finalización sin ayuda | ≥ 90 % |
| Interpretar la diferencia entre tarifa sugerida y ofrecida | Respuesta correcta | ≥ 85 % |
| Aceptar una oferta y avanzar hasta finalizar | Finalización | ≥ 90 % |
| Cancelar un viaje y encontrar la incidencia en el panel | Finalización | ≥ 80 % |
| Filtrar viajes por estado y abrir el detalle | Finalización | ≥ 90 % |
| Crear y resolver una incidencia | Finalización | ≥ 85 % |
| Restablecer los datos del demo | Finalización con confirmación | 100 % |

Métricas complementarias:

- **Tiempo en la tarea** (mediana) por tarea.
- **Errores por tarea** y tipo de error.
- **Número de clics** hasta completar la acción principal.
- **Preguntas de ayuda** durante la ejecución.
- **SUS (System Usability Scale)** al finalizar; objetivo interno ≥ 75.
- **Satisfacción percibida** con escala Likert de 1 a 5.

### 7.3 Revisión de accesibilidad

- Recorrido completo solo con teclado, sin ratón.
- Verificación de foco visible en cada control.
- Comprobación de nombres accesibles en botones, switches, pestañas y gráficos.
- Prueba con un lector de pantalla (NVDA o VoiceOver) en las tareas principales.
- Contraste de textos y componentes con herramienta de medición.
- Revisión de zoom al 200 % y de movimiento reducido.
- Verificación de mensajes de error asociados a sus campos.

### 7.4 Revisión responsiva

- Anchos objetivo: **375, 768, 1024 y 1440 px**.
- Sin scroll horizontal de página.
- Navegación y acciones principales siempre alcanzables.
- Tablas y gráficos legibles sin romper el layout.
- Estados vacíos y mensajes de error visibles en todos los anchos.

### 7.5 Criterios de aceptación funcional

- El flujo del pasajero se completa de principio a fin.
- Las ofertas se generan y pueden aceptarse o rechazarse.
- La tarifa puede modificarse y genera nuevas propuestas.
- El viaje puede cancelarse con confirmación y motivo.
- El historial persiste tras recargar.
- El panel refleja los viajes creados desde el pasajero.
- Los filtros, la búsqueda y la paginación funcionan.
- Las incidencias se crean, actualizan y resuelven.
- El mapa tiene un estado alternativo si falla la red.
- No hay errores de TypeScript ni de compilación.
- No hay botones visibles sin funcionalidad.

---

## 8. Decisiones de diseño y compromisos

- **Datos locales antes que backend:** permite demostrar el flujo sin infraestructura y hace el demo reproducible.
- **Seed determinista:** mantiene estables las métricas y evita que el panel cambie en cada recarga.
- **Mapa real con fallback:** OpenStreetMap aporta las teselas y OSRM el trazado por calles; si el servicio falla o no hay red, se dibuja una línea aproximada y la simulación continúa.
- **Negociación explicable:** las ofertas no son aleatorias; dependen de la tarifa y de un factor por conductor, lo que permite explicar el comportamiento en la evaluación.
- **Sin autenticación:** el foco académico es la interacción, no la seguridad; el panel declara explícitamente que la sesión es simulada.
- **Chunks de vendor:** las dependencias pesadas (React, Leaflet, Recharts, iconos) se separan para mejorar el caché; una futura versión podría añadir carga diferida por ruta.

---

**Universidad Continental** · Análisis y Diseño de Software · Unidad 4, Semana 13.
