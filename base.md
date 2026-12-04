# PROYECTO: DEMO FUNCIONAL DE INDRIVE — DISEÑO HCI

## 1. Rol

Actúa como un desarrollador Full Stack Senior, arquitecto de software y especialista en diseño UI/UX e interacción humano-computadora (HCI).

Desarrolla una aplicación web funcional de alta fidelidad inspirada en inDrive, como parte de un proyecto académico de la asignatura Análisis y Diseño de Software de la Universidad Continental, correspondiente a la Unidad 4, Semana 13.

El objetivo principal es demostrar la aplicación práctica de los principios, técnicas y modalidades del diseño de interacción humano-computadora.

No desarrolles únicamente una landing page. Construye un prototipo funcional con interacciones reales y datos simulados.

## 2. Tecnologías

Utiliza las siguientes tecnologías:

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- React Router.
- Lucide React para iconografía.
- Leaflet y OpenStreetMap para mapas.
- Recharts para gráficos administrativos, cuando sean necesarios.
- LocalStorage para persistencia de datos.
- Vercel para despliegue.

Utiliza versiones estables y compatibles de las dependencias.

No utilices servicios de pago, bases de datos externas, APIs con claves privadas ni sistemas de autenticación reales.

## 3. Alcance del proyecto

El sistema debe contar con dos módulos principales:

### Módulo 1: Aplicación del pasajero

Interfaz orientada principalmente a dispositivos móviles, adaptable a computadoras.

### Módulo 2: Panel administrativo

Interfaz web orientada a operadores de soporte y administración del servicio.

Ambos módulos deben compartir el mismo sistema de diseño visual y los datos simulados de los viajes.

## 4. Sistema de diseño visual

Utiliza un diseño moderno, minimalista, profesional y consistente, inspirado en la identidad visual de inDrive, sin presentarlo como una aplicación oficial.

### Paleta cromática

- Verde lima principal: #A7E92F.
- Negro para textos principales: #202124.
- Blanco para fondos: #FFFFFF.
- Gris claro para superficies secundarias: #F1F3F5.
- Rojo para errores y cancelaciones: #DC2626.

Utiliza texto oscuro sobre los botones verdes para garantizar un contraste adecuado.

Los colores deben implementarse mediante variables CSS o tokens de diseño reutilizables.

### Jerarquía tipográfica

Utiliza Roboto o una tipografía sans-serif equivalente.

- Título principal: 24 px, bold.
- Subtítulos: 18 px, semibold.
- Texto general: 16 px, regular.
- Texto auxiliar: 14 px, regular.
- Botones: 16 px, semibold.
- Tarifas y montos destacados: 28 px, bold.

### Principios de composición visual

Aplica:

- Contraste.
- Alineación.
- Proximidad.
- Repetición.
- Equilibrio.
- Espacios en blanco.
- Jerarquía visual.
- Consistencia.
- Agrupación de elementos relacionados.

Evita sombras excesivas, degradados innecesarios, animaciones invasivas y elementos decorativos sin propósito.

## 5. Pantalla inicial

Crea una pantalla inicial profesional que permita seleccionar el módulo que se desea explorar.

Debe incluir:

- Nombre: inDrive — Demo HCI.
- Descripción breve del proyecto académico.
- Tarjeta de acceso al módulo pasajero.
- Tarjeta de acceso al panel administrativo.
- Identificación de la Universidad Continental.
- Aviso visible: «Prototipo académico no oficial. Todos los viajes y pagos son simulados».

No utilices una pantalla de inicio de sesión obligatoria.

## 6. Módulo del pasajero

Diseña la interfaz con enfoque Mobile First.

### Pantalla de solicitud de viaje

Incluye:

- Mapa interactivo centrado en Cusco, Perú.
- Campo de origen.
- Campo de destino.
- Campo de tarifa propuesta en soles peruanos.
- Botones para aumentar o disminuir la tarifa.
- Método de pago: efectivo o pago en línea simulado.
- Distancia aproximada simulada.
- Botón principal «Solicitar viaje».

Utiliza ubicaciones predefinidas de Cusco para realizar demostraciones sin depender de servicios externos de geocodificación.

Ejemplos:

- Plaza de Armas.
- Universidad Continental.
- Aeropuerto Alejandro Velasco Astete.
- Terminal terrestre.
- Mercado de San Pedro.

Implementa validaciones para impedir solicitudes con campos vacíos, origen y destino iguales o tarifas menores o iguales a cero.

### Pantalla de búsqueda de conductores

Después de solicitar el viaje:

- Mostrar un indicador de carga.
- Mostrar el mensaje «Buscando conductores cercanos».
- Permitir cancelar la solicitud.
- Simular la recepción progresiva de tres ofertas de conductores ficticios.

### Pantalla de negociación

Cada oferta debe mostrar:

- Nombre ficticio del conductor.
- Avatar genérico.
- Calificación simulada.
- Modelo de vehículo.
- Tiempo estimado de llegada.
- Precio ofrecido.
- Botón «Aceptar».
- Botón «Rechazar».

Incluye opciones para modificar la tarifa, esperar nuevas ofertas o cancelar la solicitud.

Las ofertas deben responder dinámicamente a la tarifa propuesta por el pasajero.

### Pantalla de confirmación

Mostrar:

- Conductor seleccionado.
- Origen.
- Destino.
- Tarifa acordada.
- Método de pago.
- Estado del viaje.
- Tiempo estimado de llegada simulado.
- Opción de cancelar, previa confirmación.
- Botón para simular el inicio del viaje.

### Pantalla de viaje

Permite simular los siguientes estados:

- Conductor en camino.
- Conductor en el punto de recogida.
- Viaje en curso.
- Viaje finalizado.

Al finalizar, muestra el resumen del viaje, pago simulado y una opción de valoración de una a cinco estrellas.

### Historial de viajes

Permite consultar:

- Viajes realizados.
- Viajes cancelados.
- Fechas.
- Tarifas.
- Conductores.
- Estados.
- Detalles del viaje.

Guarda los registros mediante LocalStorage.

## 7. Flujo de interacción obligatorio

Implementa el siguiente flujo funcional, correspondiente al diagrama 3.2 del informe académico:

Inicio → Ingresar origen y destino → Establecer tarifa y método de pago → Publicar solicitud → Recibir ofertas → Evaluar si la oferta es aceptable.

Si la oferta es aceptable:

Confirmar conductor → Realizar viaje → Pago simulado → Fin.

Si la oferta no es aceptable:

Ajustar tarifa o esperar nuevas ofertas → Volver a recibir ofertas.

El usuario debe poder cancelar o retroceder en las etapas pertinentes.

Implementa el flujo mediante una máquina de estados sencilla o un modelo explícito de estados, evitando transiciones inconsistentes.

## 8. Módulo administrativo web

Desarrolla un dashboard profesional orientado a escritorio, pero también responsivo.

### Navegación lateral

Incluye:

- Resumen.
- Gestión de viajes.
- Conductores.
- Incidencias.
- Configuración.
- Volver al inicio.

### Dashboard

Mostrar indicadores calculados a partir de los datos simulados:

- Total de viajes.
- Viajes pendientes.
- Viajes confirmados.
- Viajes finalizados.
- Viajes cancelados.
- Conductores disponibles.
- Importe total de viajes finalizados.

Incluye gráficos sencillos:

- Distribución de viajes por estado.
- Cantidad de viajes por día.
- Distribución de métodos de pago.

Identifica claramente que los indicadores corresponden a datos simulados.

### Gestión de viajes

Crea una tabla funcional con:

- Código del viaje.
- Pasajero.
- Conductor.
- Origen.
- Destino.
- Tarifa.
- Método de pago.
- Estado.
- Fecha.
- Acciones.

Implementa búsqueda, filtros por estado, paginación y visualización de detalles.

Los viajes generados desde el módulo pasajero deben aparecer automáticamente en este módulo al navegar entre ambos.

### Gestión de conductores

Mostrar conductores ficticios con:

- Nombre.
- Vehículo.
- Calificación.
- Estado de disponibilidad.
- Cantidad de viajes.
- Detalles.

### Gestión de incidencias

Permite registrar, consultar y modificar incidencias simuladas relacionadas con:

- Cancelación de viajes.
- Problemas de pago.
- Tarifas.
- Atención al usuario.

Implementa los estados:

- Pendiente.
- En revisión.
- Resuelto.

## 9. Aplicación de las diez heurísticas de Nielsen

El sistema debe demostrar explícitamente:

1. Visibilidad del estado del sistema: indicadores de carga, estados y notificaciones.
2. Correspondencia con el mundo real: vocabulario familiar, moneda peruana e iconografía comprensible.
3. Control y libertad del usuario: cancelar, regresar y modificar solicitudes.
4. Consistencia y estándares: componentes, colores y comportamientos uniformes.
5. Prevención de errores: validaciones y confirmaciones antes de acciones importantes.
6. Reconocimiento antes que recuerdo: ubicaciones sugeridas, historial y opciones visibles.
7. Flexibilidad y eficiencia: destinos frecuentes, filtros y accesos rápidos.
8. Diseño estético y minimalista: priorizar la información necesaria.
9. Reconocimiento, diagnóstico y recuperación de errores: mensajes claros y opciones de recuperación.
10. Ayuda y documentación: sección de ayuda y explicaciones contextuales.

## 10. Accesibilidad

Aplica criterios de accesibilidad inspirados en WCAG 2.2 nivel AA:

- Contraste mínimo de 4.5:1 para textos normales.
- Contraste mínimo de 3:1 para textos grandes y componentes cuando corresponda.
- Etiquetas visibles en formularios.
- Compatibilidad con navegación por teclado.
- Indicadores de foco visibles.
- Atributos ARIA cuando sean necesarios.
- Mensajes de error asociados a sus respectivos campos.
- Botones táctiles de aproximadamente 44 × 44 px o superiores.
- Notificaciones comprensibles sin depender exclusivamente del color.
- Compatibilidad con lectores de pantalla.
- Respeto por la preferencia de movimiento reducido.

No afirmes que existe una certificación de accesibilidad sin haber realizado una auditoría completa.

## 11. Modalidades de interacción

Demuestra las siguientes modalidades:

- Interacción gráfica.
- Interacción táctil.
- Interacción mediante teclado y ratón.
- Interacción mediante formularios.
- Interacción mediante menús.
- Manipulación directa del mapa.
- Retroalimentación visual.
- Notificaciones.
- Interacción multimodal cuando sea compatible con el dispositivo.

## 12. Arquitectura y organización del código

Organiza el proyecto utilizando una arquitectura modular, mantenible y escalable.

Estructura sugerida:

src/
  components/
    ui/
    layout/
    passenger/
    admin/
  pages/
    Home/
    Passenger/
    Admin/
  hooks/
  context/
  services/
  types/
  data/
  utils/
  styles/
  routes/

Implementa:

- Componentes reutilizables.
- Tipado estricto con TypeScript.
- Separación de la lógica de negocio y presentación.
- Context API para compartir los datos entre módulos.
- Servicio centralizado de persistencia LocalStorage.
- Manejo de errores.
- Datos iniciales simulados.
- Rutas claramente definidas.
- Botón para restablecer los datos del demo.

Evita duplicar código y crear componentes innecesariamente grandes.

## 13. Diseño responsivo

Prueba el diseño para las siguientes resoluciones:

- 375 px: móvil.
- 768 px: tableta.
- 1024 px: portátil.
- 1440 px: escritorio.

En dispositivos móviles:

- Prioriza las acciones principales.
- Utiliza navegación inferior cuando corresponda.
- Adapta las tarjetas de ofertas.
- Evita desplazamientos horizontales.

En computadoras:

- Aprovecha el espacio disponible.
- Utiliza paneles laterales y distribuciones multicolumna.
- Mantén la información organizada visualmente.

## 14. Experiencia visual esperada

La aplicación debe transmitir la apariencia de un producto digital profesional.

No debe parecer una plantilla genérica de dashboard ni una página creada únicamente para cumplir una actividad académica.

Utiliza:

- Mapas interactivos.
- Tarjetas de conductores.
- Indicadores de estado.
- Tablas limpias.
- Iconografía consistente.
- Estados vacíos.
- Notificaciones tipo toast.
- Diálogos de confirmación.
- Microinteracciones discretas.
- Animaciones de carga.
- Mensajes de error contextualizados.

Todos los botones y opciones visibles deben tener una funcionalidad real dentro de la simulación.

## 15. Despliegue en Vercel

Prepara el proyecto para su despliegue directo en Vercel.

Incluye:

- package.json.
- vite.config.ts.
- Configuración de TypeScript.
- Configuración de Tailwind CSS compatible con la versión instalada.
- .gitignore.
- vercel.json para el manejo de rutas SPA.
- README.md.
- Metadatos HTML.
- Favicon propio del demo.

El proyecto debe funcionar con:

npm install
npm run dev
npm run build
npm run preview

Configura Vercel para utilizar:

- Framework: Vite.
- Build command: npm run build.
- Output directory: dist.

No requieras variables de entorno para ejecutar el demo.

## 16. Documentación

Crea un README.md en español que incluya:

- Descripción del proyecto.
- Objetivos académicos.
- Tecnologías utilizadas.
- Arquitectura.
- Instalación.
- Ejecución local.
- Despliegue en Vercel.
- Funcionalidades implementadas.
- Correspondencia entre las heurísticas HCI y las interfaces.
- Limitaciones del prototipo.
- Aclaración de que es un proyecto académico no oficial.

Crea adicionalmente un archivo docs/HCI.md que documente:

- Principios HCI aplicados.
- Paleta cromática.
- Jerarquía tipográfica.
- Modalidades de interacción.
- Flujo del pasajero.
- Diferencias entre móvil y web.
- Criterios propuestos de evaluación de usabilidad.

## 17. Pruebas y criterios de aceptación

Antes de finalizar, comprueba que:

- El pasajero puede solicitar un viaje.
- Las validaciones funcionan correctamente.
- Se generan ofertas simuladas.
- El pasajero puede aceptar o rechazar ofertas.
- La modificación de tarifa genera nuevas propuestas.
- Se puede completar y cancelar un viaje.
- El historial se conserva al recargar.
- El administrador puede consultar los viajes generados.
- Los filtros y búsquedas funcionan.
- Las incidencias se pueden gestionar.
- El diseño es responsivo.
- El mapa tiene un estado alternativo si falla la conexión.
- No existen errores de TypeScript.
- No existen errores de compilación.
- No existen botones sin funcionalidad.
- La aplicación está preparada para Vercel.

Ejecuta pruebas automatizadas de la lógica crítica y, si el entorno lo permite, pruebas de navegador del flujo principal.

No inventes resultados de pruebas que no hayas ejecutado.

## 18. Instrucciones de ejecución para el agente

Trabaja directamente sobre el directorio actual.

1. Inspecciona los archivos existentes.
2. Elabora un plan de implementación.
3. Inicializa el proyecto si el directorio está vacío.
4. Instala las dependencias necesarias.
5. Implementa el sistema de diseño visual.
6. Desarrolla el módulo del pasajero.
7. Desarrolla el módulo administrativo.
8. Integra ambos módulos.
9. Implementa la persistencia local.
10. Realiza pruebas funcionales.
11. Ejecuta la compilación de producción.
12. Corrige los errores encontrados.
13. Completa la documentación.
14. Entrega un resumen técnico del resultado.

No te limites a explicar cómo se debe desarrollar la aplicación. Crea los archivos, escribe el código, ejecuta los comandos y completa la implementación.

Prioriza un producto mínimo viable completamente funcional antes de añadir funcionalidades secundarias.

No realices un despliegue externo ni publiques un repositorio sin autorización explícita.

El resultado debe ser una aplicación funcional, visualmente profesional y lista para desplegarse en Vercel.