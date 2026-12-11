# AUDITORÍA TÉCNICA DEL DISEÑO HCI, ATRIBUTOS Y MÉTRICAS DE SOFTWARE — INDRIVE-DM

## 1. Rol

Actúa como un arquitecto de software senior, especialista en interacción humano-computadora (HCI), ingeniería de software, aseguramiento de calidad (QA), accesibilidad digital y análisis de métricas de diseño.

Realiza una auditoría técnica, funcional, estructural y visual del proyecto existente InDrive-DM.

Esta evaluación corresponde al laboratorio de la Semana 15, Unidad 4, de la asignatura Análisis y Diseño de Software de la Universidad Continental.

## 2. Contexto académico

La guía de trabajo de la semana 15 solicita:

- Utilizar el caso de estudio de la Semana 13: InDriver.
- Desarrollar la evaluación del diseño HCI.
- Evaluar los atributos de diseño.
- Aplicar métricas de diseño.
- Realizar el análisis de diseño formal.

Recursos del proyecto:

Repositorio:
https://github.com/Smith-conti/InDrive-DM

Aplicación desplegada:
https://indrive-dm.vercel.app/

El aplicativo es un prototipo académico no oficial que simula la solicitud y negociación de viajes mediante una interfaz orientada al pasajero y un panel administrativo web.

## 3. Restricciones obligatorias

Esta actividad corresponde a una auditoría del estado actual del software.

- No modificar el código fuente de producción.
- No corregir los problemas identificados durante la evaluación.
- No agregar funcionalidades al aplicativo.
- No modificar el diseño visual existente.
- No realizar commits, push ni nuevos despliegues.
- No modificar los datos de producción.
- No inventar resultados, métricas, evidencias ni pruebas.
- No afirmar que una funcionalidad opera correctamente únicamente porque aparece documentada.
- Diferenciar los resultados medidos, los hallazgos de inspección estática, las inferencias y las pruebas pendientes.
- Si una herramienta no está disponible, documentar la limitación.
- Utilizar pruebas locales y entornos controlados con datos simulados.

Puedes crear archivos de auditoría, scripts de evaluación y pruebas adicionales aisladas, siempre que no alteres el comportamiento del aplicativo.

Todos los resultados deben redactarse en español.

## 4. Inspección inicial del proyecto

Inspecciona el repositorio completo e identifica:

- Rama actual.
- Hash del commit evaluado.
- Fecha de evaluación.
- Tecnologías y versiones.
- Arquitectura utilizada.
- Estructura de directorios.
- Dependencias.
- Componentes reutilizables.
- Módulos funcionales.
- Rutas de navegación.
- Gestión de estados.
- Persistencia de datos.
- Servicios externos.
- Pruebas existentes.
- Documentación técnica.

Revisa especialmente:

- package.json
- README.md
- docs/HCI.md
- src/context/AppContext.tsx
- src/types/index.ts
- src/utils/flow.ts
- src/utils/fare.ts
- src/styles/index.css
- src/pages/
- src/components/
- src/services/
- Archivos de pruebas existentes.

No asumas que las rutas anteriores siguen siendo exactamente las mismas. Verifica la estructura real.

Genera un resumen de la arquitectura y un diagrama Mermaid de los módulos principales.

## 5. Evaluación heurística del diseño HCI

Evalúa las diez heurísticas de usabilidad de Jakob Nielsen:

1. Visibilidad del estado del sistema.
2. Correspondencia entre el sistema y el mundo real.
3. Control y libertad del usuario.
4. Consistencia y estándares.
5. Prevención de errores.
6. Reconocimiento antes que recuerdo.
7. Flexibilidad y eficiencia de uso.
8. Diseño estético y minimalista.
9. Reconocimiento, diagnóstico y recuperación de errores.
10. Ayuda y documentación.

Evalúa de manera diferenciada:

- Interfaz del pasajero.
- Plataforma administrativa web.

Para cada heurística registra:

- Identificador.
- Descripción del criterio.
- Pantalla o componente evaluado.
- Evidencia observada.
- Archivo y número de línea relacionado.
- Resultado.
- Problema identificado.
- Severidad.
- Recomendación de mejora.

Utiliza los siguientes estados de evaluación:

- Cumple.
- Cumple parcialmente.
- No cumple.
- No evaluado.
- No aplica.

Utiliza la escala de severidad heurística de Nielsen:

- 0: no constituye un problema de usabilidad.
- 1: problema cosmético.
- 2: problema menor.
- 3: problema importante.
- 4: problema crítico.

Justifica la severidad de cada problema identificado.

No asignes automáticamente una puntuación favorable a todos los criterios.

## 6. Evaluación de atributos de usabilidad

Analiza los siguientes atributos:

- Eficacia.
- Eficiencia.
- Facilidad de aprendizaje.
- Memorabilidad.
- Satisfacción.
- Accesibilidad.
- Consistencia visual.
- Tolerancia a errores.
- Adaptabilidad.
- Control del usuario.
- Retroalimentación.
- Comprensibilidad.
- Carga cognitiva.

Para cada atributo indica:

- Definición.
- Aplicación al proyecto.
- Evidencia técnica.
- Método de evaluación.
- Métrica asociada.
- Resultado obtenido.
- Limitaciones de la evaluación.
- Recomendación.

Los atributos que requieran participación humana, como satisfacción, memorabilidad y facilidad de aprendizaje, deben quedar pendientes de validación con usuarios si no se dispone de participantes reales.

No utilices una prueba automatizada como sustituto de una encuesta de satisfacción.

## 7. Evaluación de atributos del diseño de software

Analiza los siguientes atributos estructurales:

- Modularidad.
- Abstracción.
- Encapsulamiento.
- Cohesión.
- Acoplamiento.
- Reutilización.
- Mantenibilidad.
- Testabilidad.
- Flexibilidad.
- Portabilidad.
- Integridad.
- Fiabilidad.
- Separación de responsabilidades.

Revisa especialmente si AppContext concentra demasiadas responsabilidades.

Identifica:

- Componentes excesivamente grandes.
- Funciones con elevada complejidad.
- Dependencias entre módulos.
- Código duplicado.
- Responsabilidades mezcladas.
- Dependencias circulares.
- Utilidades reutilizables.
- Tipos e interfaces compartidos.
- Manejo de errores.
- Validaciones de dominio.
- Restricciones de estados.

Fundamenta cada hallazgo mediante evidencia del código fuente.

Puedes utilizar ISO/IEC 25010:2023 como modelo complementario de calidad del producto software, diferenciándolo de los atributos estructurales y de usabilidad HCI.

No afirmes que el proyecto está certificado bajo ninguna norma.

## 8. Métricas estructurales del diseño

Obtén métricas reales del código fuente mediante herramientas de análisis estático o scripts reproducibles.

Calcula, cuando sea técnicamente posible:

- Cantidad de archivos fuente.
- Líneas totales de código.
- Líneas efectivas de código.
- Líneas de comentarios.
- Cantidad de componentes React.
- Cantidad de funciones.
- Cantidad de interfaces y tipos.
- Cantidad de módulos.
- Cantidad de rutas.
- Cantidad de dependencias.
- Complejidad ciclomática por función.
- Complejidad ciclomática promedio.
- Complejidad ciclomática máxima.
- Duplicación de código.
- Tamaño de los archivos principales.
- Cantidad de pruebas automatizadas.
- Cobertura de líneas.
- Cobertura de funciones.
- Cobertura de ramas.
- Cobertura de sentencias.
- Dependencias circulares, si existen.
- Tamaño del bundle de producción.

Excluye del análisis:

- node_modules.
- dist.
- Archivos generados.
- Dependencias externas.
- Archivos de bloqueo de paquetes cuando no corresponda.
- Archivos binarios.

Separa las métricas del código de producción y las del código de pruebas.

Documenta las herramientas, comandos, versiones y criterios de cálculo utilizados.

No inventes valores de complejidad, cohesión, acoplamiento o cobertura cuando no puedan medirse.

Para la complejidad ciclomática identifica al menos las diez funciones más complejas, indicando sus archivos y líneas.

## 9. Métricas de usabilidad

Define una matriz con los siguientes indicadores:

### Eficacia

Tasa de éxito = tareas completadas correctamente / tareas ejecutadas × 100.

Meta académica propuesta: mínimo 95 %.

### Eficiencia

Tiempo promedio = suma de tiempos de ejecución / tareas completadas.

Meta propuesta: ingresar origen, destino y tarifa en 20 segundos o menos.

### Tasa de errores

Tasa de errores = intentos con errores / intentos evaluados × 100.

Meta propuesta: máximo 5 %.

### Satisfacción

Satisfacción promedio = suma de puntuaciones / participantes.

Meta propuesta: mínimo 4 de 5.

### Facilidad de aprendizaje

Usuarios nuevos que completan la tarea sin ayuda / total de usuarios nuevos × 100.

Meta propuesta: mínimo 90 %.

### Consistencia visual

Componentes conformes con el sistema visual / componentes evaluados × 100.

Meta propuesta: mínimo 95 %.

### Adaptabilidad

Resoluciones que cumplen los criterios definidos / resoluciones evaluadas × 100.

Meta propuesta: 100 %.

### Accesibilidad

Elementos que cumplen los criterios evaluados / elementos evaluados × 100.

Complementar con los resultados individuales de contraste, teclado, etiquetas y foco.

Para cada métrica registra:

- Código.
- Atributo asociado.
- Fórmula.
- Unidad de medida.
- Tamaño de la muestra.
- Herramienta.
- Meta propuesta.
- Resultado real.
- Cumplimiento.
- Interpretación.
- Limitación.

Diferencia los tiempos de procesamiento automatizado de los tiempos reales que requiere un usuario para completar una tarea.

Las tasas de éxito de pruebas automatizadas no deben presentarse como tasas de éxito de usuarios reales.

## 10. Evaluación del sistema de diseño visual

Inspecciona las interfaces y los archivos CSS.

Evalúa:

- Paleta cromática.
- Jerarquía tipográfica.
- Contraste.
- Alineación.
- Proximidad.
- Repetición.
- Equilibrio.
- Espaciado.
- Iconografía.
- Consistencia de botones.
- Formularios.
- Tarjetas.
- Tablas.
- Estados vacíos.
- Mensajes de error.
- Indicadores visuales.
- Retroalimentación.
- Diseño responsivo.

Comprueba si la implementación coincide con el sistema visual definido durante la semana 13.

Paleta de referencia:

- Verde principal: #A7E92F.
- Texto principal: #202124.
- Fondo: #FFFFFF.
- Superficie secundaria: #F1F3F5.
- Error: #DC2626.

Jerarquía tipográfica de referencia:

- Título principal: 24 px.
- Subtítulo: 18 px.
- Texto general: 16 px.
- Texto auxiliar: 14 px.

Extrae los valores realmente implementados y determina sus diferencias respecto de la propuesta inicial.

No interpretes automáticamente todas las diferencias tipográficas como defectos. Analiza su justificación y contexto.

## 11. Evaluación de contraste cromático

Calcula la relación de contraste utilizando la fórmula de luminancia relativa establecida por WCAG.

Contraste = (Luminancia mayor + 0.05) / (Luminancia menor + 0.05).

Analiza las combinaciones reales de colores utilizadas por:

- Texto principal.
- Texto secundario.
- Botones principales.
- Botones secundarios.
- Alertas.
- Mensajes de error.
- Estados del viaje.
- Enlaces.
- Etiquetas.
- Indicadores de foco.
- Componentes deshabilitados, considerando las excepciones aplicables.

Utiliza WCAG 2.2 nivel AA como referencia:

- Texto normal: mínimo 4.5:1.
- Texto grande: mínimo 3:1.
- Componentes gráficos e interactivos: mínimo 3:1 cuando corresponda.

Genera una tabla con:

- Componente.
- Color del texto.
- Color del fondo.
- Contraste calculado.
- Umbral aplicable.
- Resultado.
- Evidencia.

Distingue las combinaciones realmente utilizadas en la interfaz de las combinaciones evaluadas únicamente como comparación teórica.

Genera un gráfico de barras con los resultados reales del contraste.

## 12. Evaluación de accesibilidad

Utiliza herramientas como axe-core, Lighthouse o equivalentes, si están disponibles.

Evalúa:

- Navegación mediante teclado.
- Orden del foco.
- Foco visible.
- Etiquetas accesibles.
- Atributos ARIA.
- Semántica HTML.
- Contraste.
- Mensajes de error.
- Tamaño de objetivos táctiles.
- Alternativas textuales.
- Ampliación de texto.
- Movimiento reducido.
- Diálogos.
- Navegación responsiva.
- Compatibilidad estructural con lectores de pantalla.

Realiza pruebas en el módulo pasajero y en el administrativo.

Clasifica los hallazgos según:

- Crítico.
- Grave.
- Moderado.
- Menor.

Registra los elementos afectados y los criterios WCAG relacionados.

Una puntuación favorable de Lighthouse o axe-core no constituye una certificación completa de accesibilidad.

## 13. Evaluación responsiva

Ejecuta pruebas de navegador, preferentemente con Playwright, en las siguientes resoluciones:

- 375 × 812 px.
- 390 × 844 px.
- 768 × 1024 px.
- 1024 × 768 px.
- 1440 × 900 px.

Comprueba:

- Desbordamiento horizontal.
- Legibilidad.
- Navegación.
- Accesibilidad de botones.
- Distribución de contenidos.
- Adaptabilidad del mapa.
- Tarjetas de ofertas.
- Formularios.
- Tablas administrativas.
- Diálogos.
- Menús.

Define criterios verificables de aprobación.

Genera una matriz de resultados por resolución y pantalla.

Obtén capturas de pantalla reales cuando el entorno permita utilizar un navegador.

## 14. Análisis de diseño formal

Identifica el modelo de estados real implementado en el proyecto.

Inspecciona:

- FlowState.
- FlowStatus.
- TripStatus.
- TripStage.
- AppContext.
- Funciones de transición.
- Validaciones.
- Persistencia.
- Cancelación.
- Recuperación de estados.

Identifica los estados, eventos y transiciones.

Como referencia inicial, revisa:

- idle.
- searching.
- offers.
- confirmed.
- completed.

Y los posibles subestados:

- arriving.
- arrived.
- in_trip.

Verifica si estos estados siguen correspondiendo al código actual.

Genera:

1. Diagrama UML de estados en Mermaid.
2. Tabla de transiciones.
3. Tabla de precondiciones.
4. Tabla de postcondiciones.
5. Invariantes del sistema.
6. Restricciones lógicas.
7. Matriz de transiciones permitidas y prohibidas.
8. Análisis de estados inalcanzables o inconsistentes.
9. Posibles problemas de integridad.
10. Recomendaciones de mejora.

Diferencia los estados del flujo de interfaz de los estados persistidos del viaje.

No combines ambos modelos como si fueran equivalentes.

## 15. Reglas formales del sistema

Verifica las siguientes reglas iniciales y amplíalas según la implementación real:

RF-01: El origen y destino deben existir.

RF-02: El origen debe ser diferente del destino.

RF-03: La tarifa debe encontrarse dentro del rango permitido por el sistema.

RF-04: Una solicitud debe tener un método de pago válido.

RF-05: Solo se debe aceptar una oferta pendiente durante un estado válido de negociación.

RF-06: No se debe iniciar un viaje sin conductor confirmado.

RF-07: Un viaje cancelado no debe continuar.

RF-08: No se debe confirmar más de un conductor para la misma solicitud.

RF-09: El flujo debe respetar el orden de los estados.

RF-10: Los datos persistidos deben mantener coherencia con el estado de interacción.

Para cada regla registra:

- Identificador.
- Expresión lógica o formal.
- Precondición.
- Postcondición.
- Archivo y función que la implementan.
- Caso de prueba.
- Resultado.
- Riesgo encontrado.

Utiliza expresiones matemáticas, lógica proposicional o pseudocódigo verificable.

No afirmes haber realizado una verificación matemática exhaustiva o model checking si únicamente se efectuó una inspección manual.

## 16. Validación de hallazgos preliminares

Investiga específicamente los siguientes problemas potenciales detectados durante una revisión inicial:

### H-01. Corrección silenciosa de tarifas

Revisar:

- FareStepper.tsx.
- fare.ts.
- RequestPage.tsx.

Determinar si una tarifa inválida se ajusta automáticamente sin informar al usuario.

Comprobar:

- Tarifas negativas.
- Valores inferiores al mínimo.
- Valores superiores al máximo.
- Campos vacíos.
- Caracteres no numéricos.
- Valores decimales.

### H-02. Transiciones de estado

Revisar:

- acceptOffer().
- rejectOffer().
- updateFare().
- advanceStage().
- cancelTrip().
- publishRequest().

Comprobar si las funciones validan sus precondiciones y si existen transiciones inconsistentes posibles.

### H-03. Complejidad de AppContext

Analizar:

- Cantidad de responsabilidades.
- Número de funciones.
- Dependencias.
- Complejidad.
- Tamaño.
- Acoplamiento.

### H-04. Consistencia visual

Comprobar el uso de tokens, componentes reutilizables y estilos comunes.

Estos hallazgos son hipótesis de auditoría y no deben darse por confirmados sin evidencia.

Clasifica cada hipótesis como confirmada, descartada, parcialmente confirmada o no verificable.

## 17. Pruebas automatizadas existentes

Inspecciona los scripts disponibles en package.json.

Ejecuta, según corresponda:

npm ci

npm run typecheck

npm run test

npm run build

Si no existe un archivo de bloqueo compatible, utiliza el procedimiento de instalación apropiado y registra la decisión.

Ejecuta las pruebas con cobertura cuando el entorno y las dependencias disponibles lo permitan.

Registra:

- Comando ejecutado.
- Código de salida.
- Fecha.
- Duración.
- Cantidad de archivos de prueba.
- Cantidad de pruebas aprobadas.
- Cantidad de pruebas fallidas.
- Pruebas omitidas.
- Errores.
- Advertencias.
- Cobertura.
- Resultado de compilación.

Conserva las salidas originales de terminal en archivos de evidencia.

No modifiques los archivos de producción ni las pruebas originales para conseguir resultados favorables.

## 18. Pruebas funcionales adicionales

Si el entorno dispone de navegador, ejecuta pruebas funcionales automatizadas mediante Playwright o una herramienta equivalente.

Evalúa como mínimo:

CP-01: Solicitar viaje con datos válidos.

CP-02: Enviar formulario sin origen.

CP-03: Enviar formulario sin destino.

CP-04: Seleccionar origen y destino iguales.

CP-05: Ingresar tarifa negativa.

CP-06: Ingresar tarifa superior al máximo.

CP-07: Ingresar tarifa no numérica.

CP-08: Cambiar método de pago.

CP-09: Recibir ofertas.

CP-10: Rechazar una oferta.

CP-11: Modificar la tarifa.

CP-12: Aceptar una oferta.

CP-13: Cancelar una solicitud.

CP-14: Completar un viaje.

CP-15: Consultar historial.

CP-16: Recargar y verificar persistencia.

CP-17: Consultar viajes en el panel administrativo.

CP-18: Aplicar filtros administrativos.

CP-19: Registrar una incidencia simulada.

CP-20: Cambiar el estado de una incidencia.

CP-21: Navegar mediante teclado.

CP-22: Evaluar el comportamiento del mapa sin conexión.

CP-23: Comprobar la recuperación ante errores.

CP-24: Verificar el comportamiento responsivo.

CP-25: Comprobar una transición inválida de estado.

Adapta los casos al alcance real de la aplicación. Si una funcionalidad no existe, indícalo expresamente.

Para cada prueba genera:

- Código.
- Nombre.
- Módulo.
- Precondiciones.
- Datos de entrada.
- Pasos ejecutados.
- Resultado esperado.
- Resultado obtenido.
- Estado: aprobado, fallido, bloqueado, no ejecutado o no aplica.
- Tiempo de ejecución.
- Evidencia.
- Atributo evaluado.

Genera un resumen estadístico real de las pruebas ejecutadas.

## 19. Evaluación de rendimiento

Cuando sea posible, ejecuta Lighthouse en modo móvil y escritorio.

Registra:

- Performance.
- Accessibility.
- Best Practices.
- SEO.
- First Contentful Paint.
- Largest Contentful Paint.
- Total Blocking Time.
- Cumulative Layout Shift.
- Speed Index.

Ejecuta varias mediciones cuando el entorno lo permita y presenta los valores individuales y la mediana.

Diferencia las mediciones locales del aplicativo desplegado en Vercel.

Documenta:

- Entorno de ejecución.
- Resolución.
- Condiciones de red.
- Ruta evaluada.
- Herramienta y versión.
- Cantidad de mediciones.

No confundas métricas de rendimiento del navegador con métricas de eficiencia del usuario.

## 20. Gráficos y diagramas

Genera recursos visuales basados exclusivamente en resultados obtenidos.

Incluye, cuando existan datos suficientes:

- Gráfico de cumplimiento heurístico.
- Gráfico de severidad de problemas.
- Gráfico de pruebas aprobadas y fallidas.
- Gráfico de contraste cromático.
- Gráfico de complejidad ciclomática.
- Gráfico de distribución de líneas de código.
- Gráfico de cobertura de pruebas.
- Gráfico de resultados de Lighthouse.
- Matriz de evaluación de atributos.
- Diagrama de estados UML.
- Diagrama de arquitectura.
- Diagrama de metodología de evaluación HCI.

Utiliza gráficos PNG o SVG y conserva los datos originales en CSV.

No generes gráficos de radar con puntuaciones arbitrarias. Si utilizas una escala de valoración cualitativa, explica su rúbrica y procedimiento.

## 21. Matriz de trazabilidad

Crea una matriz que relacione:

- Heurística.
- Atributo de diseño.
- Métrica.
- Regla formal.
- Caso de prueba.
- Evidencia.
- Resultado.
- Hallazgo.
- Recomendación.

La matriz debe permitir comprobar que los resultados obtenidos responden directamente al propósito de la guía de la semana 15.

## 22. Clasificación de hallazgos y recomendaciones

Genera una tabla de hallazgos con:

- Identificador.
- Título.
- Descripción.
- Categoría.
- Atributo afectado.
- Evidencia.
- Archivo.
- Línea.
- Severidad.
- Impacto.
- Probabilidad, si puede justificarse.
- Prioridad de corrección.
- Recomendación técnica.
- Criterio de aceptación posterior a la mejora.

Clasifica los problemas de acuerdo con su impacto.

Distingue las deficiencias confirmadas de las oportunidades preventivas de mejora.

No implementes las recomendaciones durante esta auditoría.

## 23. Entregables obligatorios

Crea una carpeta independiente en la raíz del proyecto llamada:

auditoria-semana15/

Genera la siguiente estructura:

auditoria-semana15/
  INFORME_AUDITORIA_S15.md
  RESUMEN_EJECUTIVO.md
  RESULTADOS_METRICAS.csv
  EVALUACION_HEURISTICA.csv
  ATRIBUTOS_DISENO.csv
  CASOS_DE_PRUEBA.csv
  HALLAZGOS.csv
  MATRIZ_TRAZABILIDAD.csv
  RESULTADOS.json
  LIMITACIONES.md
  COMANDOS_EJECUTADOS.md
  diagramas/
    arquitectura.mmd
    estados.mmd
    metodologia_hci.mmd
  graficos/
  evidencias/
    capturas/
    logs/
    lighthouse/
    accesibilidad/
    cobertura/
  scripts/

Incluye solamente archivos con contenido útil y real. Si alguna evidencia no puede obtenerse, registra el motivo en LIMITACIONES.md.

## 24. Informe principal de auditoría

El archivo INFORME_AUDITORIA_S15.md debe contener:

1. Introducción.
2. Contexto del caso de estudio.
3. Objetivo general.
4. Objetivos específicos.
5. Alcance de la evaluación.
6. Metodología.
7. Arquitectura del sistema.
8. Evaluación heurística HCI.
9. Atributos de usabilidad.
10. Atributos estructurales de diseño.
11. Métricas de diseño.
12. Evaluación del sistema visual.
13. Evaluación de contraste.
14. Evaluación de accesibilidad.
15. Evaluación responsiva.
16. Análisis de diseño formal.
17. Reglas y transiciones.
18. Pruebas automatizadas.
19. Pruebas funcionales.
20. Resultados cuantitativos.
21. Análisis de resultados.
22. Hallazgos técnicos.
23. Propuestas de mejora.
24. Limitaciones.
25. Conclusiones.
26. Referencias bibliográficas.

Cada resultado cuantitativo debe indicar su procedencia y vincularse con el archivo de evidencia correspondiente.

Incluye fórmulas, tablas y diagramas.

No es necesario producir todavía un Word o PDF académico, porque los resultados serán enviados posteriormente a ChatGPT para elaborar el informe definitivo.

## 25. Resumen ejecutivo

Genera un resumen que pueda ser utilizado directamente para redactar el laboratorio universitario.

Incluye:

- Versión evaluada.
- Alcance.
- Metodología.
- Principales fortalezas.
- Principales problemas.
- Métricas reales obtenidas.
- Resultados de pruebas.
- Resultados de accesibilidad.
- Resultados de contraste.
- Resultados del análisis formal.
- Mejoras recomendadas.
- Actividades pendientes de validación con usuarios.

Debe distinguir claramente qué se comprobó y qué no se pudo comprobar.

## 26. Empaquetado final

Al finalizar, genera un archivo:

InDrive-DM-Auditoria-S15.zip

Debe contener la carpeta auditoria-semana15 completa.

Excluye:

- node_modules.
- dist.
- Archivos .git.
- Credenciales.
- Tokens.
- Secretos.
- Variables de entorno privadas.
- Archivos innecesarios.

Comprueba que el ZIP pueda abrirse correctamente y que contenga el informe, las métricas y las evidencias generadas.

## 27. Orden de ejecución

Trabaja de forma autónoma siguiendo este orden:

1. Inspeccionar el repositorio.
2. Identificar la versión evaluada.
3. Revisar la documentación HCI.
4. Analizar la arquitectura.
5. Ejecutar pruebas existentes.
6. Obtener métricas estructurales.
7. Evaluar las heurísticas.
8. Evaluar los atributos de diseño.
9. Analizar el sistema visual.
10. Calcular el contraste.
11. Ejecutar pruebas de accesibilidad.
12. Ejecutar pruebas funcionales y responsivas.
13. Evaluar el rendimiento.
14. Realizar el análisis formal.
15. Consolidar los hallazgos.
16. Generar tablas y gráficos.
17. Elaborar el informe.
18. Generar el ZIP.

No te limites a explicar cómo realizar la auditoría. Ejecuta las herramientas disponibles y genera los archivos solicitados.

Si alguna actividad no puede completarse, continúa con las demás y documenta la limitación.

## 28. Condición final de aceptación

La auditoría debe ser reproducible, verificable, objetiva y fundamentada en evidencias.

El objetivo no es demostrar artificialmente que el aplicativo es perfecto, sino identificar su estado real de calidad y demostrar la aplicación académica de la evaluación HCI, los atributos, las métricas y el análisis de diseño formal.

Al terminar, presenta un resumen de:

- Archivos generados.
- Métricas obtenidas.
- Pruebas ejecutadas.
- Problemas confirmados.
- Actividades pendientes.
- Ubicación exacta del ZIP.

No modifiques el software auditado ni publiques cambios en GitHub o Vercel.