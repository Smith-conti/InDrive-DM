# inDrive — Demo HCI

Demo funcional de alta fidelidad inspirado en inDrive, desarrollado para el curso de **Análisis y Diseño de Software** de la **Universidad Continental** (Unidad 4, Semana 13).

El proyecto integra dos módulos sobre un mismo sistema de diseño y un mismo conjunto de datos simulados:

- **Aplicación del pasajero:** solicitud de viaje, negociación de tarifa, estados del servicio, resumen y valoración.
- **Panel administrativo:** indicadores, gráficos, gestión de viajes, conductores, incidencias y configuración del demo.

> **Prototipo académico no oficial.** No está afiliado a inDrive. Todos los viajes, conductores, tarifas, pagos e incidencias son ficticios y se almacenan únicamente en el navegador.

---

## 1. Descripción del proyecto

La aplicación reproduce el flujo característico de inDrive —donde el pasajero propone una tarifa y los conductores responden con ofertas— usando ubicaciones reales de Cusco, moneda peruana (PEN) e interfaz en español.

No requiere autenticación, backend, base de datos ni pasarela de pagos. El objetivo es demostrar decisiones de **interacción humano-computadora (HCI)**, accesibilidad y diseño de producto, no implementar un servicio real de transporte.

El demo incluye datos iniciales deterministas: **42 viajes**, **10 conductores** y **6 incidencias**, además de viajes de ejemplo asociados al «Pasajero demo» para que el historial no aparezca vacío en la primera visita.

---

## 2. Objetivos académicos

1. Aplicar las **diez heurísticas de Nielsen** en interfaces concretas y verificables.
2. Diseñar un flujo completo de negociación de tarifa con estados, validaciones y recuperación de errores.
3. Demostrar criterios de **accesibilidad inspirados en WCAG 2.2 AA**: foco visible, etiquetas, contraste, teclado, ARIA y movimiento reducido.
4. Integrar dos módulos (pasajero y administración) compartiendo componentes, tokens y datos.
5. Practicar una arquitectura modular con TypeScript estricto, separación entre lógica y presentación y persistencia local.
6. Verificar el comportamiento en resoluciones de 375, 768, 1024 y 1440 px.
7. Preparar el proyecto para su despliegue estático en Vercel.

---

## 3. Tecnologías utilizadas

| Tecnología | Versión | Uso |
| --- | --- | --- |
| React | 18.3 | Componentes e interfaz |
| TypeScript | 5.6 | Tipado estricto |
| Vite | 5.4 | Desarrollo y compilación |
| React Router | 6.28 | Rutas SPA |
| Tailwind CSS | 3.4 | Sistema de diseño y utilidades |
| Lucide React | 0.468 | Iconografía consistente |
| Leaflet + React Leaflet | 1.9 / 4.2 | Mapa interactivo de Cusco |
| OpenStreetMap | — | Teselas del mapa (sin API key) |
| OSRM | — | Trazado de rutas por calles (servicio público, sin API key) |
| Recharts | 2.15 | Gráficos del panel administrativo |
| LocalStorage / SessionStorage | — | Persistencia simulada |
| Vitest | 2.1 | Pruebas unitarias de lógica crítica |

No se utilizan variables de entorno ni claves de API. Las teselas y el trazado de calles se solicitan a servicios públicos de OpenStreetMap/OSRM; si no cargan o no hay conexión, el mapa muestra un estado alternativo y una línea aproximada.

---

## 4. Arquitectura

```text
src/
  components/
    layout/       Layouts del pasajero y del panel, marca, scroll
    passenger/    Mapa, tarjeta de oferta, progreso, resumen, cancelación
    ui/           Botones, tarjetas, campos, badges, modales, toasts, estrellas
  context/
    AppContext.tsx    Estado global, flujo, persistencia y acciones
    ToastContext.tsx  Notificaciones accesibles
  data/
    locations.ts      Ubicaciones predefinidas de Cusco
    drivers.ts        Conductores ficticios y factores de negociación
    seed.ts           Generación determinista de viajes e incidencias
    reasons.ts        Motivos de cancelación
  pages/
    Home/             Pantalla inicial
    Passenger/        Solicitud, búsqueda, ofertas, viaje, historial, ayuda
    Admin/            Resumen, viajes, conductores, incidencias, configuración
  routes/
    AppRoutes.tsx     Mapa de rutas
  services/
    storage.ts        Acceso centralizado a LocalStorage/SessionStorage
  styles/
    index.css         Tokens, foco, mapa, movimiento reducido
  types/
    index.ts          Modelos de dominio
  utils/
    fare.ts           Tarifas en céntimos y tarifa sugerida
    geo.ts            Distancia aproximada entre ubicaciones
    offers.ts         Generación y reglas de negociación
    trips.ts          Métricas, filtros y datos de gráficos
    flow.ts           Rutas derivadas del estado del flujo
    format.ts         Moneda, fechas y textos
    id.ts             Códigos de viaje/incidencia e identificadores
    cn.ts             Composición de clases
```

### Separación de responsabilidades

- **Dominio y cálculos:** `utils/` y `types/` no dependen de React.
- **Estado y efectos:** `AppContext` concentra el flujo del pasajero, las acciones administrativas, la persistencia y la sincronización entre pestañas.
- **Persistencia:** `services/storage.ts` encapsula claves, lectura segura y escritura tolerante a errores.
- **Presentación:** páginas y componentes consumen el contexto; los componentes de UI son reutilizables y no conocen reglas de negocio.
- **Datos simulados:** `data/` genera un conjunto determinista para que las métricas sean estables entre recargas.

### Persistencia

| Clave | Almacenamiento | Contenido |
| --- | --- | --- |
| `indrive-dm:v1:trips` | LocalStorage | Viajes creados y de ejemplo |
| `indrive-dm:v1:drivers` | LocalStorage | Conductores y disponibilidad |
| `indrive-dm:v1:incidents` | LocalStorage | Incidencias y resoluciones |
| `indrive-dm:v1:flow` | SessionStorage | Negociación o viaje activo |
| `indrive-dm:v1:settings` | LocalStorage | Preferencia de movimiento reducido |

Los cambios se sincronizan entre pestañas mediante el evento `storage`. La escritura solo ocurre cuando el estado cambia, evitando que una pestaña recién abierta sobrescriba datos más recientes con su estado inicial.

---

## 5. Instalación

Requisitos: **Node.js 18 o superior** y npm.

```bash
npm install
```

No se necesita crear archivos `.env` ni configurar claves.

---

## 6. Ejecución local

```bash
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

Otros comandos:

```bash
npm run typecheck   # Verificación de TypeScript
npm test            # Pruebas unitarias (Vitest)
npm run build       # TypeScript + compilación de producción
npm run preview     # Vista previa del build
```

---

## 7. Despliegue en Vercel

El proyecto está preparado para un despliegue estático:

1. Importa el repositorio en Vercel.
2. Configura el proyecto como **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. No agregues variables de entorno.

`vercel.json` incluye la reescritura necesaria para que las rutas SPA (`/app/ofertas`, `/admin/viajes`, etc.) funcionen al recargar:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

---

## 8. Funcionalidades implementadas

### Módulo del pasajero

- Pantalla inicial con acceso a ambos módulos y contexto académico.
- Selección de origen y destino entre **10 ubicaciones de Cusco**.
- Intercambio rápido de origen y destino.
- Tarifa sugerida calculada con **S/ 3.00 de base + S/ 2.20 por km**.
- Ajuste de tarifa con botones de S/ 0.50 o entrada directa; límites mínimo y máximo.
- Selección de método de pago: efectivo o pago en línea simulado.
- Destinos frecuentes a partir del historial del pasajero.
- Validaciones con mensajes asociados a cada campo y foco en el primer error.
- Búsqueda simulada con revelado progresivo de ofertas.
- Negociación: aceptar, rechazar, esperar más ofertas o ajustar la tarifa.
- Regla de negociación por conductor: si la tarifa es muy baja, algunos no responden; al subirla aparecen nuevas propuestas.
- Confirmación con conductor, vehículo, placa, calificación y tiempo de llegada.
- Estados del viaje: conductor en camino → en el punto de recogida → viaje en curso → finalizado.
- **Recorrido automático:** al confirmar, el auto avanza solo sobre la geometría de la ruta (calles de OSRM o trazado aproximado) y cambia de etapa sin clics (≈8 s en camino, ≈4 s en recogida y ≈14 s en viaje).
- Control del avance: interruptor **Auto** para pausar/reanudar en el mismo punto y botón **Avanzar ahora** para adelantar la etapa.
- Cancelación con motivo y confirmación, tanto en búsqueda como con viaje confirmado.
- Resumen final con tarifa, distancia, duración simulada y método de pago.
- Valoración de 1 a 5 estrellas con comentario opcional.
- Historial persistente con filtros (todos, finalizados, cancelados) y detalle del viaje.
- Página de ayuda con flujo, heurísticas, atajos, accesibilidad y limitaciones.

### Panel administrativo

- Resumen con ocho indicadores calculados en vivo.
- Gráfico de viajes por día (últimos 7 días, zona horaria de Lima).
- Distribución por estado y por método de pago.
- Aviso de incidencias abiertas con acceso directo.
- Alerta de solicitudes nuevas o pendientes: banner en todas las páginas, contador en la navegación y notificación emergente cuando llega una solicitud desde el módulo del pasajero (también entre pestañas).
- Tabla de viajes recientes.
- Gestión de viajes con búsqueda, filtro por estado, filtro por pago, paginación y detalle.
- Cancelación administrativa con motivo obligatorio y creación automática de incidencia.
- Filtros y página sincronizados con la URL (`?estado=`, `?q=`, `?pagina=`).
- Gestión de conductores con búsqueda, filtro por disponibilidad y detalle.
- Cambio de disponibilidad; se bloquea si el conductor tiene un viaje activo.
- Gestión de incidencias: creación, filtro por estado y tipo, cambio de estado y resolución.
- Indicadores de incidencias pendientes, en revisión y resueltas.
- Configuración: resumen del almacenamiento, versión, tamaño aproximado, movimiento reducido y restablecimiento del demo con confirmación.

### Transversal

- Diseño responsivo verificado en 375, 768, 1024 y 1440 px, sin desplazamiento horizontal.
- Navegación inferior en móvil y panel lateral en escritorio para el módulo administrativo.
- Mapa Leaflet con marcadores, **trazado que sigue las calles** mediante OSRM, **auto animado que recorre la ruta automáticamente**, encuadre automático, caché de rutas y **estado alternativo** con línea aproximada y reintento.
- Toasts accesibles (`role="status"`), diálogos modales con foco y cierre con `Esc`.
- Movimiento reducido por preferencia del sistema y por interruptor manual.
- Persistencia tras recargar y sincronización entre pestañas.
- Restablecimiento completo de los datos simulados.

---

## 9. Correspondencia entre heurísticas HCI e interfaces

| Heurística de Nielsen | Dónde se aplica |
| --- | --- |
| 1. Visibilidad del estado del sistema | Cronómetro y mensajes de búsqueda, ofertas progresivas, badges de estado, progreso del viaje, toasts y métricas en vivo. |
| 2. Correspondencia con el mundo real | Soles peruanos, ubicaciones de Cusco, vocabulario de viaje, vehículos, placas y métodos de pago. |
| 3. Control y libertad del usuario | Cancelar búsqueda o viaje, rechazar ofertas, ajustar tarifa, volver atrás, cerrar diálogos con `Esc`. |
| 4. Consistencia y estándares | Tokens de color, tipografía, botones, tarjetas, badges y estados compartidos entre ambos módulos. |
| 5. Prevención de errores | Validación de origen, destino y tarifa; confirmación antes de cancelar o restablecer; bloqueo de acciones inválidas. |
| 6. Reconocimiento antes que recuerdo | Ubicaciones sugeridas, destinos frecuentes, ofertas visibles, filtros persistentes en la URL y detalle de viaje. |
| 7. Flexibilidad y eficiencia | Intercambio origen/destino, «Usar sugerida», esperar más ofertas, filtros, paginación y accesos rápidos. |
| 8. Diseño estético y minimalista | Una acción principal por pantalla, jerarquía clara, tarjetas limpias y datos secundarios en segundo plano. |
| 9. Recuperación de errores | Mensajes contextualizados, foco en el primer campo inválido, tarifa mínima explicada, reintento del mapa y estados vacíos. |
| 10. Ayuda y documentación | Página de ayuda, textos de apoyo en formularios, notas del prototipo y explicación de la simulación. |

El detalle ampliado se encuentra en [`docs/HCI.md`](docs/HCI.md).

---

## 10. Accesibilidad

Se aplican criterios **inspirados** en WCAG 2.2 AA, sin afirmar una certificación formal:

- Enlace «Saltar al contenido principal».
- Etiquetas visibles y asociadas a cada campo.
- Errores vinculados mediante `aria-describedby` y anunciados con `role="alert"`.
- Foco visible de alto contraste (`outline` de 3 px).
- Navegación completa por teclado y cierre de diálogos con `Esc`.
- Diálogos con `role="dialog"`, `aria-modal` y manejo de foco.
- Objetivos táctiles principales de al menos 44 × 44 px.
- Estados comunicados con texto e iconos, no solo con color.
- Gráficos con resumen textual y etiquetas ARIA.
- Respeto de `prefers-reduced-motion` e interruptor manual.
- Contraste definido con tokens de texto oscuro sobre fondos claros; se recomienda una medición formal con herramienta.

Este prototipo **no cuenta con una auditoría formal de accesibilidad**; la afirmación anterior describe las medidas implementadas, no una certificación.

---

## 11. Rutas

| Ruta | Módulo | Descripción |
| --- | --- | --- |
| `/` | General | Pantalla inicial |
| `/app` | Pasajero | Solicitud de viaje |
| `/app/buscando` | Pasajero | Búsqueda de conductores |
| `/app/ofertas` | Pasajero | Negociación de tarifa |
| `/app/viaje` | Pasajero | Viaje confirmado, en curso o finalizado |
| `/app/historial` | Pasajero | Historial y detalle |
| `/app/ayuda` | Pasajero | Ayuda y documentación |
| `/admin` | Administración | Resumen de operaciones |
| `/admin/viajes` | Administración | Gestión de viajes |
| `/admin/conductores` | Administración | Gestión de conductores |
| `/admin/incidencias` | Administración | Gestión de incidencias |
| `/admin/configuracion` | Administración | Ajustes y restablecimiento |
| `*` | General | Página 404 |

Las rutas del flujo redirigen al estado correcto: si existe una negociación o un viaje activo, `/app` lleva a la pantalla correspondiente.

---

## 12. Pruebas y verificación

Resultados ejecutados en este entorno:

- `npm run typecheck`: **sin errores**.
- `npm test`: **37 pruebas aprobadas** en 6 archivos (tarifas, geometría, ofertas, métricas/filtros, alertas, flujo automático y códigos).
- `npm run build`: **compilación correcta**, sin advertencias de tamaño. El build separa dependencias en chunks (`react-vendor`, `map-vendor`, `chart-vendor`, `icons-vendor`) para mejorar el caché del navegador.
- Verificación funcional en navegador del flujo completo del pasajero, la persistencia tras recargar, la gestión administrativa, la creación/resolución de incidencias y el restablecimiento de datos.
- Verificación de la simulación automática: el marcador del conductor se mueve solo sobre la ruta, el viaje finaliza sin clics, la pausa congela auto y barra de avance, y «Avanzar ahora» cambia de etapa.
- Verificación de layout en 375, 768, 1024 y 1440 px para `/app` y `/admin`, sin desbordamiento horizontal.

No se incluyen resultados de pruebas que no hayan sido ejecutadas.

---

## 13. Limitaciones del prototipo

- No existe autenticación real, roles ni sesiones; el panel es abierto para la demo.
- No hay backend, base de datos ni API: todo vive en el navegador.
- Los pagos son simulados; no se conecta ninguna pasarela.
- Los conductores, viajes, tarifas e incidencias son ficticios.
- El mapa requiere conexión para cargar teselas y trazar rutas por calles; existe un estado alternativo con línea aproximada, pero no un mapa offline completo.
- El trazado depende del servicio público de OSRM; si falla o limita las peticiones, se usa la línea aproximada.
- Las notificaciones push, el GPS real y la geocodificación quedan fuera del alcance.
- El avance automático usa duraciones fijas y una posición calculada sobre la ruta; no representa tráfico, velocidad ni ubicación GPS real.
- La accesibilidad se implementó con criterios WCAG 2.2 AA, pero no se realizó una auditoría formal.
- Las dependencias se separan en chunks de vendor, pero no hay carga diferida por ruta; una versión futura podría dividir además las páginas del panel y el mapa.

---

## 14. Aclaración académica

Este repositorio es un **trabajo académico no oficial**. inDrive es una marca de sus respectivos propietarios. El proyecto no está afiliado, patrocinado ni respaldado por inDrive.

No solicita credenciales, no procesa pagos reales ni envía datos personales. Las teselas y el trazado de calles se solicitan a OpenStreetMap/OSRM. No debe utilizarse como producto de transporte: su finalidad es demostrar principios de diseño de interacción, accesibilidad y arquitectura frontend.

---

**Universidad Continental** · Ingeniería · Análisis y Diseño de Software · Unidad 4, Semana 13.
