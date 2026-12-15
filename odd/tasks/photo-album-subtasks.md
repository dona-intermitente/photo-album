# Desglose de tareas — photo-album (14 tareas)

Fuente: `odd/tasks/photo-album.md` (checklist original T1-01 … T1-12) + extensiones T1-13 y T1-14.

## Decisiones técnicas asumidas (confirmar antes de empezar)

| Área              | Suposición actual                                                                         |
| ----------------- | ----------------------------------------------------------------------------------------- |
| Framework         | Next.js App Router, React 19, TypeScript                                                  |
| Estilos           | Tailwind CSS + shadcn/ui (componentes base)                                               |
| Gestión de estado | Zustand + localStorage (sin backend)                                                      |
| Persistencia      | localStorage del navegador (fotos, páginas, orden, estilos)                               |
| Grid Pinterest    | CSS puro (`column-count` / `break-inside`) sin librerías pesadas                          |
| Drag & drop       | HTML5 DnD nativo o `@dnd-kit` (por decidir)                                               |
| Colores           | `<input type="color">` o color-picker de shadcn/comunidad                                 |
| Imágenes          | Vista previa local con `URL.createObjectURL` (sin subida real)                            |
| Gate de viewport  | `PlatformGate` dentro de `app/page.tsx`; nunca envolviendo `children` en `app/layout.tsx` |

> Estrategia de shadcn/ui: se ejecuta `npx shadcn@latest init` una sola vez en T1-01. Los componentes individuales se agregan con `npx shadcn@latest add <componente>` **a medida que cada tarea los requiere**, no todos de antemano. Cada tarea registra qué componentes instala en su sección "Componentes shadcn involucrados".

> Si alguna suposición no encaja con lo que tenés planeado, decímelo antes de implementar y ajusto el desglose.

---

## T1-01 — Scaffold Next.js App Router + Tailwind + TypeScript + shadcn/ui

**Estado:** completada

**Objetivo:** dejar la aplicación lista para empezar a construir, con la estructura de carpetas, las dependencias base y el control de calidad de código mediante commits estandarizados (Husky, Lint-staged, Commitlint).

### Subtareas

1. Inicializar el proyecto Next.js (App Router, TypeScript, Tailwind CSS).
2. Instalar e inicializar shadcn/ui (`npx shadcn@latest init`) y registrarlo en `components.json`.
3. Instalar Zustand y definir la carpeta `src/store`.
4. Crear estructura de carpetas: `src/components/photo-album`, `src/types`.
5. Configurar variables CSS globales (colores de fondo estático, tipografía).
6. Configurar Husky, Commitlint y Lint-staged para asegurar commits estandarizados (Conventional Commits) y validación previa al commit.

### Componentes shadcn involucrados

- Ninguno en esta tarea. `shadcn/ui` se inicializa con `init`; los componentes se agregan individualmente a partir de T1-02 según se necesiten.

### Definition of Done

- `npm run dev` corre sin errores.
- `npm run build` pasa.
- Estructura de carpetas creada y `components.json` configurado para shadcn/ui.
- Variables CSS base definidas para el fondo estático.

---

## T1-02 — Viewport Guard: resolución mínima y pantalla de error

**Estado:** completada

**Objetivo:** bloquear la app en pantallas pequeñas y mostrar una pantalla de error con enlaces a GitHub y Behance.

> **Ubicación del gate (decidido):** el guard es el componente `PlatformGate` y vive en `app/page.tsx`, envolviendo **solo el contenido de la plataforma**. `app/layout.tsx` renderiza `{children}` directo en `<body>`.
>
> Nunca envolver `children` con el gate en `app/layout.tsx`: un componente condicional por encima de los segmentos de ruta hace que Next descarte `page.tsx` del render y reporte `Route "/": Could not validate that a segment in your UI has instant navigation` con `Dropped segment: src/app/page.tsx`. El validador de Instant Navigation de Cache Components solo puede validar segmentos que efectivamente se renderizaron.
>
> Regla: **el gate puede ser dueño de la plataforma, nunca de los segmentos de ruta.**

### Subtareas

1. Definir la resolución mínima permitida (768 px de ancho) y el umbral de detección.
2. Agregar componentes shadcn necesarios: `npx shadcn@latest add card empty`.
3. Crear componente `PlatformGate` en `src/components/photo-album/platform-gate.tsx` como client component, usando `useMediaQuery` (`matchMedia` + `useSyncExternalStore`) para detectar el tamaño de pantalla.
4. Crear la pantalla de error `ViewportError` con mensaje claro y enlaces externos a GitHub/Behance.
5. Renderizar `PlatformGate` dentro de `app/page.tsx` envolviendo el contenido de la plataforma, para que el gate resuelva antes de renderizar la plataforma.
6. Resolver los tres estados del gate: `null` → placeholder neutro (`INITIALIZING`), `false` → `ViewportError` (`VIEWPORT_ERROR`), `true` → `children` (`PLATFORM_ACTIVE`).
7. Probar cambio de tamaño de ventana: si pasa por debajo del mínimo, se muestra la pantalla de error; si vuelve arriba, se permite continuar. La detección usa el listener de `matchMedia`, sin recargar.

### Componentes shadcn involucrados

- `card`, `button`, `empty`.

### Definition of Done

- En pantallas pequeñas se renderiza la pantalla de error con enlaces funcionales.
- En pantallas válidas, la app continúa al siguiente flujo (splash o plataforma).
- El cambio de tamaño de ventana se detecta sin recargar la página.
- El segmento `page.tsx` se renderiza siempre (aunque sea su placeholder), así el validador de Instant Navigation no reporta "dropped segment".

---

## T1-03 — Splash Screen: secuencia de 3 estados

**Estado:** completada

**Objetivo:** mostrar una secuencia de presentación de 3 estados antes de activar la plataforma.

### Subtareas

1. Definir los 3 estados (fiesta → cámara → álbum) con sus identificadores, etiquetas e iconos asociados (`SPLASH_STEPS`).
2. Crear componentes de iconos SVG dedicados (`PartyPopperIcon`, `PhotoCameraIcon`, `BookHeartIcon`) en `src/components/icons/`.
3. Diseñar visualmente cada estado con iconos animados (`animate-bounce`) y tipografía Tailwind (sin dependencias de componentes shadcn).
4. Implementar el componente `SplashScreen` con temporizador secuencial por estado (`stepDuration`) y animación de salida (`animate-out fade-out slide-out-to-top-8`).
5. Conectar `SplashScreen` en `app/page.tsx` mediante callback `onComplete` para alternar la vista y activar la animación de entrada de la plataforma (`animate-in fade-in slide-in-from-bottom-8`), ajustando `layout.tsx` (`overflow-hidden`) para asegurar la transición.

### Componentes shadcn involucrados

- Ninguno en esta tarea.

### Definition of Done

- El splash atraviesa los 3 estados en orden antes de activar la plataforma.
- Cada estado tiene un tiempo mínimo o evento de carga definido.
- Al finalizar, la plataforma queda disponible.

---

## T1-04 — Layout plataforma principal: Desk Canvas, Floating Dock, Cuaderno Anillado y Footer

**Estado:** completada

**Objetivo:** construir la plataforma principal como client component con la metáfora visual del diseño: escritorio decorado (`DeskCanvas`), barra de herramientas flotante (`FloatingDock`), cuaderno anillado (`ScrapbookBinder`) y pie de autor.

### Subtareas

1. Crear `PlatformLayout` / `MainLayout` como client component (`'use client'`) encargado de orquestar el viewport y el escalado del escritorio.
2. Agregar componentes shadcn necesarios: `npx shadcn@latest add carousel` (`button` y `card` ya están instalados).
3. Construir `DeskCanvas` con el fondo estático y los elementos decorativos perimetrales (cámara, sellos postales, lápiz) mediante posicionamiento absoluto responsivo.
4. Construir `FloatingDock` (píldora vertical oscura flotante) con accesos directos a los modales/acciones: Álbum/Portada, Capas/Páginas (T1-07), Paleta/Estilos (T1-08) y Subida (T1-06).
5. Construir `ScrapbookBinder` (el cuaderno anillado):
   - Hoja con textura de cuadrícula de puntos (`dot-grid` en CSS/SVG).
   - Elementos decorativos: pestañas superiores (`page tabs`), esquineros de cinta adhesiva (`washi tape`), Columna de anillas negras (`binder rings`) y hoja con textura de cuadrícula de puntos (`dot-grid` en CSS/SVG) con otros elementos decorativos.
   - Carousel con controles de navegación: botón anterior `[<-]` y botón siguiente/agregar página `[+]`.
   - Marco central del carousel para el contenido/foto con barra de acciones contextuales inferior (botón de reemplazo/edición y botón rojo de eliminar).
6. Construir `DeskFooter`: créditos centrados `Dona_intermitente` con enlaces externos a GitHub y Behance.
7. Ajustar responsividad: garantizar que el cuaderno escale limpiamente y los accesorios del escritorio se oculten o reacomoden en pantallas intermedias sin romper el umbral del Viewport Guard (≥ 768px).

### Componentes shadcn involucrados

- `button`, `card`, `carousel`.

### Definition of Done

- El layout renderiza fielmente la composición del diseño: escritorio con accesorios, barra flotante, cuaderno anillado y footer.
- El `FloatingDock` expone los disparadores para los modales de páginas, estilos y subida.
- El patrón dot-grid, anillas y cintas washi se visualizan con nitidez.
- Escala de forma fluida en desktop y tablet respetando la resolución mínima.

---

## T1-05 — Photo Grid automático: grid tipo Pinterest, máximo 4 fotos por página

**Estado:** completada

**Objetivo:** renderizar las fotos subidas en un grid automático estilo Pinterest, respetando el límite de 4 fotos por página.

### Subtareas

1. Definir el modelo de datos de una foto (id, url).
2. Crear `PhotoGrid` con layout tipo Pinterest: columnas dinámicas según cantidad de fotos. (`column-count` con `break-inside: avoid` en Tailwind) y máximo 4 tarjetas por página.
3. Vacío de estado: cuando no hay fotos, mostrar `card` vacía con mensaje y botón de subida.
4. Integrar con el store de Zustand para leer las fotos de la página activa.

### Componentes shadcn involucrados

- `card`, `button`.

### Definition of Done

- Las fotos se organizan en grid tipo Pinterest sin superposiciones.
- Máximo 4 fotos por página; el séptimo se bloquea o mueve a la siguiente página.
- Paginación funcional entre páginas.
- Estado vacío con llamada a la acción de subida.

---

## T1-06 — Subida de fotos: input file, preview local, Zustand + IndexedDB

**Estado:** completada

**Objetivo:** permitir subir fotos, previsualizarlas localmente y guardarlas en el estado y almacenamiento del navegador (IndexedDB).

### Subtareas

1. Crear componente `PhotoUploader` con `<input type="file" accept="image/*">` y botón shadcn `button`.
2. Agregar componentes shadcn necesarios: `npx shadcn@latest add sonner alert-dialog` (`button`, `card` ya están instalados).
3. Validar tipo de archivo (imágenes).
4. Generar vista previa local con base64 (`readAsDataURL`) o blob URLs.
5. Crear el store de Zustand con acciones (`addPhotosToCurrentPage`, `deleteSelectedPhotos`, etc.) y persistencia en `IndexedDB` (usando `idb-keyval`).
6. Aplicar el límite de 4 fotos por página: bloquear la subida si se alcanza el tope (mostrar `toast` de shadcn).
7. Guardar metadatos (id, nombre) junto con la URL local en base64.
8. Integrar el uploader en el área de trabajo y en el `PhotoGrid`.

### Componentes shadcn involucrados

- `button`, `sonner`, `card`, `alert-dialog`.

### Definition of Done

- Se pueden seleccionar y previsualizar imágenes antes de guardar.
- Las fotos se persisten en IndexedDB y sobreviven recargas.
- Se respeta el límite de 4 fotos por página con aviso claro.
- Errores de tipo se manejan con `sonner`.

---

## T1-07 — Modal Gestión de Páginas: listado, reordenar, eliminar, seleccionar

**Estado:** completada

**Objetivo:** gestionar las páginas del álbum desde un modal (reordenar con drag & drop, eliminar, seleccionar página activa).

### Subtareas

1. Definir el modelo de datos de una página (id, orden, fotos[]).
2. Agregar componentes shadcn necesarios: `npx shadcn@latest add popover` (`alert-dialog`, `card`, `button` ya están instalados).
3. Crear modal `PageManager` usando `popover` de shadcn.
4. Listar páginas con lista de `card` de shadcn, mostrando id y cantidad de fotos.
5. Implementar reordenar por drag & drop (`@dnd-kit`) y actualizar el campo `orden`.
6. Acción eliminar página (confirmar con `alert-dialog` de shadcn) y reasignar sus fotos o borrarlas.
7. Acción seleccionar página activa (actualizar store y reflejar en el grid).
8. Persistir cambios de páginas en localStorage.

### Componentes shadcn involucrados

- `alert-dialog`, `card`, `button`, `popover`.

### Definition of Done

- Se pueden listar, reordenar, eliminar y seleccionar páginas desde el modal.
- El drag & drop actualiza el orden y se refleja en la sidebar y el grid.
- Los cambios persisten en localStorage.

---

## T1-08 — Modal Estilos Globales: fondo estático, selector de color, variables CSS

**Estado:** completada

**Objetivo:** personalizar el fondo estático , persistiendo las preferencias.

### Subtareas

1. Crear modal `GlobalStyles` usando `popover` de shadcn. Agregar componentes shadcn necesarios: `npx shadcn@latest add switch label` (`popover`, `button`ya están instalados.)
2. Selector de fondo estático: color sólido (`<input type="color">` o color-picker) aplicado como variable CSS en `:root` o contenedor raíz.
3. Guardar preferencias en el store de Zustand y en `localStorage`.
4. Rehidratar estilos al iniciar la app (aplicar variables guardadas antes de renderizar la plataforma).
5. Botón "Restablecer por defecto" para volver a los valores originales.

### Componentes shadcn involucrados

- `popover`, `button`, `switch`, `label`.

### Definition of Done

- El fondo estático y el color se personaliza.
- Las preferencias persisten al recargar la página.
- Existe una acción de restablecer valores por defecto.

---

## T1-09 — Portada del álbum: primera página editable (título, subtítulo, foto, tipografía)

**Estado:** completada

**Objetivo:** convertir la primera página del cuaderno (`index 0`) en la portada fija y personalizable del álbum, permitiendo editar título, subtítulo, foto de portada, color y estilo de tipografía, y reutilizando la misma lógica de color de fondo que el resto de las páginas.

### Subtareas

1. Extender el modelo de datos en `src/types/photo-album.ts` para distinguir la portada (p. ej. `isCover?: boolean`) y modelar sus propiedades editables (`title`, `subtitle`, `coverPhoto`, `typographyStyle`, `typographyColor`), manteniendo `backgroundColor` compartido con el resto de las páginas.
2. Agregar componentes shadcn necesarios: `npx shadcn@latest add input select` (`popover`, `button`, `label`, `card` y `sonner` ya están instalados).
3. Actualizar el store `useAlbumPhotoStore` (`src/store/use-album-photo-store.ts`):
   - Inicializar `pages[0]` como portada fija del álbum (y normalizar estado previo si hace falta).
   - Agregar acciones para actualizar título, subtítulo, foto de portada, estilo tipográfico y color de tipografía.
   - Proteger la portada en `deletePage` y `reorderPages` para que nunca pueda eliminarse ni moverse fuera del índice `0`.
4. Construir la vista `AlbumCover` (renderizada en `ScrapbookBinder` cuando la página activa es la portada) con diseño de tapa de scrapbook: título, subtítulo, marco/slot de foto de portada (subida local, vista previa y eliminación/reemplazo), aplicando `backgroundColor`, `typographyColor` y el estilo tipográfico seleccionado.
5. Implementar los controles de edición de portada (`CoverEditor` vía `popover` desde el botón `BookHeartIcon` "Álbum y portada" en `FloatingDock` y/o controles directos en la portada, llevando además a la página `0` al pulsar el botón del dock):
   - Inputs para título y subtítulo.
   - Carga/reemplazo/eliminación de 1 foto de portada con validación de `ACCEPTED_FILE_TYPES` y avisos con `sonner`.
   - Selector de estilo de tipografía (presets de fuente/estilo) y selector de color de tipografía (`<input type="color">` + opción restablecer).
6. Integrar la portada con `ScrapbookBinder`, `GlobalStyles` y `PageManager`:
   - En `ScrapbookBinder`: permitir navegar a la página siguiente o agregar páginas nuevas desde la portada sin exigir fotos de grid en la portada, y adaptar las acciones del `CardFooter` cuando la página activa es la portada.
   - En `GlobalStyles`: compartir exactamente la misma lógica de `backgroundColor` por página y "Aplicar a todas las páginas" incluyendo la portada.
   - En `PageManager`: mostrar la portada identificada como "Portada" en la primera posición, bloqueada contra drag & drop y eliminación (y evitando soltar otras páginas por encima del índice `0`).

### Componentes shadcn involucrados

- `input`, `select` (nuevos).
- `popover`, `button`, `label`, `card`, `sonner` (ya instalados).

### Definition of Done

- La primera página (`index 0`) funciona como portada editable del álbum y no puede eliminarse ni reordenarse fuera de la posición inicial.
- Se pueden editar título, subtítulo, foto de portada, estilo tipográfico y color de tipografía con actualización inmediata.
- El color de fondo de la portada usa la misma lógica de `GlobalStyles` que el resto de páginas (individual y aplicar a todas).
- El botón `Álbum y portada` del `FloatingDock` navega a la portada y permite editarla.
- Los cambios de la portada persisten en IndexedDB junto con el resto del álbum.

---

## T1-10 — Modal Nuevo Álbum: reiniciar almacenamiento desde FloatingDock

**Estado:** completada

**Objetivo:** permitir al usuario iniciar un álbum nuevo desde cero eliminando todo el almacenamiento persistido actual (IndexedDB y cualquier residuo en `localStorage`), mediante un modal de confirmación disparado desde el botón de álbum en `FloatingDock` (`src/components/photo-album/floating-dock.tsx` L15-L17).

### Subtareas

1. Agregar en el store `useAlbumPhotoStore` (`src/store/use-album-photo-store.ts`) una acción de reinicio (por ejemplo `resetAlbum` / `clearAlbumStorage`) que:
   - Elimine la clave persistida `"album-photo-storage"` en IndexedDB mediante `useAlbumPhotoStore.persist.clearStorage()` (que invoca `del` de `idb-keyval`) y limpie cualquier clave residual asociada en `localStorage` si existiera.
   - Restablezca el estado en memoria a los valores iniciales por defecto: `pages: [createDefaultCoverPage()]`, `currentPageIndex: 0` y `selectedPhotos: []`.
2. Crear el componente de modal de confirmación (por ejemplo `src/components/photo-album/new-album-dialog.tsx`) reutilizando `AlertDialog` de shadcn (`src/components/ui/alert-dialog.tsx`, ya instalado):
   - Mostrar título y descripción claros advirtiendo que la acción es irreversible y eliminará todas las fotos, páginas, estilos y la portada personalizada actual.
   - Incluir botón de cancelación ("Cancelar") y botón de confirmación destructivo ("Iniciar álbum nuevo") con estado de carga/deshabilitado mientras se ejecuta la limpieza asíncrona.
3. Conectar el disparo del modal en `FloatingDock` (`src/components/photo-album/floating-dock.tsx`, botón de líneas 15-17 con `BookHeartIcon`):
   - Envolver o vincular el `<Button variant="ghost" size="icon">` como `trigger` del modal de nuevo álbum (y ajustar su `aria-label` para reflejar la acción, por ejemplo `"Iniciar nuevo álbum"`).
4. Manejar feedback y errores al confirmar:
   - Al completar el reinicio, cerrar el modal, asegurar la vista en la portada (`currentPageIndex: 0`) y mostrar confirmación con `sonner` (`toast.success`).
   - Si falla la limpieza en IndexedDB/`localStorage`, capturar el error, notificar con `toast.error` y mantener un estado consistente.
5. Verificar flujo completo:
   - Cancelar el modal conserva intactos portada, páginas, fotos y colores.
   - Confirmar limpia `"album-photo-storage"` en IndexedDB, reinicia el álbum a la portada por defecto y al recargar la página el álbum permanece vacío sin restaurar datos previos.

### Componentes shadcn involucrados

- `alert-dialog`, `button`, `sonner` (todos ya instalados en `src/components/ui/`).

### Definition of Done

- Al hacer clic en el botón de `BookHeartIcon` en `FloatingDock` (`src/components/photo-album/floating-dock.tsx` L15-L17) se abre el modal de confirmación para iniciar un álbum nuevo.
- Cancelar cierra el modal sin modificar el estado ni el almacenamiento.
- Confirmar elimina la persistencia en IndexedDB (`album-photo-storage` vía `idb-keyval`) y cualquier residuo en `localStorage`, restablece el store al estado inicial con portada por defecto y notifica al usuario con `sonner`.
- Al recargar la página tras confirmar, el álbum inicia limpio desde cero.

---

## T1-11 — Máquina de estados global de la aplicación

**Estado:** completada

**Objetivo:** orquestar los flujos: INITIALIZING → VIEWPORT_ERROR / SPLASH → PLATFORM_ACTIVE, con ramas de modales.

### Subtareas

1. Definir estados globales: `INITIALIZING`, `VIEWPORT_ERROR`, `SPLASH`, `PLATFORM_ACTIVE`, `MODAL_OPEN` (rama de modales).
2. Crear el store de Zustand con el estado actual y transiciones permitidas.
3. Flujo de inicio: `INITIALIZING` → chequeo de viewport → si falla, `VIEWPORT_ERROR`; si pasa, `SPLASH` → al terminar splash, `PLATFORM_ACTIVE`.
4. Rama de modales: desde `PLATFORM_ACTIVE`, abrir `PageManager`, `GlobalStyles` o `CoverEditor` sin salir del estado activo.
5. Integrar `PlatformGate` (T1-02) y `SplashScreen` (T1-03) con el estado global: el `if` de `PlatformGate` pasa a ser un `switch` sobre la fase del store, sin cambiar la ubicación del componente dentro de `app/page.tsx`.
6. Manejar transiciones inválidas (evitar saltarse estados).
7. Exponer el estado actual para que componentes decidan qué renderizar.

### Componentes shadcn involucrados

- Ninguno nuevo (usa `toast` para avisos de transición opcional, ya instalado).

### Definition of Done

- La app sigue el camino correcto: inicialización → viewport → splash → plataforma.
- Los modales se abren y cierran sin romper el estado de plataforma activa.
- No se pueden saltar estados (ej. ir directo a plataforma sin pasar viewport).
- El gate sigue dentro de `app/page.tsx`; `app/layout.tsx` no envuelve `children`.

---

## T1-12 — Persistencia completa: portada, fotos, páginas, orden y estilos

**Estado:** implementada (la verificación manual de recarga queda cubierta por T1-14)

**Objetivo:** garantizar que todo el estado sobreviva al recargar la página con rehidratación al iniciar.

### Subtareas

1. Unificar la persistencia: portada, fotos, páginas, orden de páginas, página activa y estilos globales en el mismo store de Zustand.
2. Middleware de rehidratación: al iniciar la app, leer almacenamiento (`IndexedDB` / `localStorage`) y poblar el store antes de renderizar.
3. Manejar errores de almacenamiento: cuota excedida, JSON corrupto, almacenamiento deshabilitado (mostrar `toast` y continuar con valores por defecto).
4. Sincronizar cada cambio relevante con el almacenamiento (debounce opcional para escritura frecuente).
5. Probar recarga de página: portada, fotos, páginas, orden, selección activa y estilos se restauran exactamente.
6. Probar limpieza de almacenamiento: la app inicia con valores por defecto sin romper.

### Componentes shadcn involucrados

- `toast` (avisos de error de persistencia, ya instalado).

### Definition of Done

- Todo el estado (incluida la portada) persiste y se rehidrata al iniciar.
- Recargar la página no pierde portada, fotos, páginas, orden ni estilos.
- Errores de almacenamiento se manejan sin romper la app.

### Implementación aplicada

1. Persistencia unificada en `src/store/use-album-photo-store.ts`: `persist` sobre IndexedDB (`idb-keyval` + `createJSONStorage`) con `merge` que normaliza páginas (`normalizePages`), garantiza la portada en el índice 0 y clampa `currentPageIndex`.
2. Escrituras con **debounce de 300 ms** y cola serializada (`enqueueStorageOp`): un cambio de título deja de reescribir todo el álbum por cada tecla. Flush pendiente en `pagehide` y `visibilitychange → hidden` para no perder el último cambio al cerrar o cambiar de pestaña.
3. **Errores de storage reportados al usuario**: `reportPersistenceIssue` + `subscribeToPersistenceIssues`; el componente `src/components/photo-album/persistence-error-toast.tsx` (montado en `src/app/page.tsx`) muestra toasts de `sonner` diferenciando cuota excedida, fallo de escritura y fallo de rehidratación. Un error ocurrido antes del montaje se entrega en el primer subscribe.
4. `onRehydrateStorage` reporta fallos de rehidratación (JSON corrupto, storage deshabilitado); la app continúa con valores por defecto sin romperse.
5. `resetAlbum` ya no duplica `clearStorage()`: cancela la escritura pendiente y deja el almacenamiento vacío.

### Deuda técnica registrada

- Las fotos se guardan como data URLs base64 **dentro** del blob de estado, así que cada escritura serializa el álbum completo (incluidas todas las fotos). Si aparecen álbumes grandes (≈40+ fotos pesadas), mover los blobs a claves propias de IndexedDB y dejar en el store solo IDs + metadatos.
- No hay gate de `hasHydrated` antes del primer render: la rehidratación es asíncrona y el splash la enmascara. Riesgo aceptado; evaluar solo si se detecta un flash visible con álbumes grandes.
- Sin tests automatizados (el proyecto no tiene runner); verificación actual por `tsc --noEmit`, `eslint` y `prettier --check`.

---

## T1-13 — Exportar el álbum completo a PDF

**Objetivo:** agregar una acción que descargue el álbum completo como un único archivo PDF, con **una página de PDF por cada página del álbum** (portada incluida, en su orden actual), conservando fondo, tipografía, foto de portada y grid de fotos.

### Decisión técnica recomendada (confirmar antes de implementar)

**Stack propuesto:** `html2canvas-pro` + `jspdf`, 100 % client-side.

- **Por qué `html2canvas-pro` y no `html2canvas`:** Tailwind v4 define los colores en `oklch` (`src/app/globals.css`), y el `html2canvas` clásico no sabe parsear `oklch`; renderiza fondos transparentes o negros. `html2canvas-pro` sí lo soporta.
- **Tradeoff:** el PDF resultante es raster (fotos + texto como imagen), así que el texto no es seleccionable y el archivo pesa más. A cambio conserva **exactamente** el look scrapbook sin reimplementar el diseño.
- **Alternativa A — `@media print` + `window.print()`:** sin dependencias y texto vectorial, pero no descarga directa (el usuario elige "Guardar como PDF" en el diálogo del navegador) y hay que ocultar el escritorio/hardcover.
- **Alternativa B — `@react-pdf/renderer`:** PDF vectorial y liviano, pero obliga a duplicar la portada y el grid con primitivas propias y a registrar las 5 fuentes (`Special Elite`, `Caveat`, `Playfair Display`, `DM Sans`, `Iosevka Charon`), con riesgo de deriva visual respecto de la pantalla.

> Si preferís la Alternativa A o B, decímelo antes de empezar y ajusto las subtareas.

### Subtareas

1. Instalar dependencias del stack elegido (`npm install html2canvas-pro jspdf` para la opción recomendada) y registrar el bundle solo del lado client.
2. Crear la vista de impresión `src/components/photo-album/album-pdf-page.tsx`: un componente **read-only y de tamaño fijo** (contenedor de 1280×720 px, equivalente a `aspect-video` 16:9) que renderiza una página sin controles de edición (sin dropzone, sin botones, sin hover). Recibe `Page` y reutiliza `getPageBackgroundStyle` (`src/lib/page-background.ts`).
3. Renderizar la portada en modo impresión: título, subtítulo, `cover.photo` y `typographyColor`, aplicando el `className` de `COVER_TYPOGRAPHY_OPTIONS[cover.typographyStyle]` (`src/lib/constants.ts`). Evitar el overlay "Cambiar foto" y los estados drag.
4. Renderizar las páginas de contenido en modo impresión: mismo reparto de columnas del grid que `PhotoGrid` (`src/components/photo-album/photo-grid.tsx`) con el límite `MAX_FILES = 4` y el `backgroundColor` de cada página.
5. Usar `<img>` nativo (no `next/image`) dentro de la vista de impresión: los `url` son data URLs base64 y la captura necesita dimensiones resueltas; `next/image` con `fill` complica la medición. Esperar `image.decode()`/`onload` antes de capturar.
6. Crear el servicio `src/lib/export-album-pdf.ts` con una función pura y testeable `exportAlbumToPdf(pages): Promise<Blob>`:
   - Esperar `document.fonts.ready` antes de capturar para que las tipografías estén aplicadas.
   - Montar la página de impresión off-screen (`position: fixed`, `left: -10000px`, sin `display: none` para que el navegador la pinte) y esperar un frame (`requestAnimationFrame`).
   - Capturar con `html2canvas-pro` a escala 2 (≈2560×1440 por hoja) y `backgroundColor` coherente.
   - Crear `jsPDF` con formato custom horizontal `[width, height]` y agregar una imagen por página, sin márgenes.
   - Nombre de archivo derivado del título de portada (sanitizado) o `album.pdf` como fallback; descargar con `pdf.save(...)`.
7. Crear el hook `src/components/photo-album/use-export-album-pdf.ts` que exponga `isExporting` y `exportAlbum()`, controlando estado de carga y errores.
8. Conectar la acción en `FloatingDock` (`src/components/photo-album/floating-dock.tsx`): botón con ícono `FileDown`/`Download` de `lucide-react`, `aria-label="Exportar álbum a PDF"`, habilitado solo con la plataforma activa y deshabilitado mientras `isExporting`. Feedback con `sonner`: `toast.success` al descargar y `toast.error` si falla la captura o no hay imágenes disponibles.
9. Manejar casos borde: álbum con solo portada (debe exportar 1 página), imagen que no carga (registrar y decidir si se omite la página o se aborta con `toast.error`), muchas páginas (liberar el contenedor off-screen y revocar recursos al terminar) y fallo de `document.fonts.ready`.
10. Verificación manual: exportar, abrir el PDF y confirmar **cantidad de páginas = `pages.length`**, orden correcto (portada primero), fondos por página, estilos tipográficos, límite de 4 fotos por página y nombre de archivo. Confirmar que no aparecen anillas, cintas washi ni el dock (son decoración del escritorio, no del álbum).

### Componentes shadcn involucrados

- `button`, `sonner` (ya instalados). No se requieren componentes nuevos; si se quiere barra de progreso durante la exportación, evaluar `npx shadcn@latest add progress`.

### Definition of Done

- Existe una acción visible en `FloatingDock` que exporta el álbum completo a un archivo PDF descargable.
- El PDF tiene una página por cada página del álbum, en el mismo orden, con la portada primero.
- Fondo, color/estilo tipográfico, foto de portada y grid de fotos (máx. 4) se reflejan fielmente.
- La exportación corre 100 % en el cliente (sin backend) y no altera el estado ni la persistencia del álbum.
- Estados de carga, éxito y error se comunican con `sonner`; el botón no permite exportaciones concurrentes.
- `npm run build` pasa sin errores de tipos.

---

## T1-14 — Verificación funcional end-to-end de todos los flujos

**Estado:** completada (verificación automatizada con Playwright)

**Objetivo:** validar que los flujos definidos en `general-user-flow.md` y la portada del álbum funcionan de principio a fin.

### Subtareas

1. Ejecutar prueba manual de cada flujo desde `general-user-flow.md`.
2. Verificar portada del álbum: edición de título, subtítulo, foto de portada, estilo/color tipográfico, fondo compartido con `GlobalStyles` y posición fija en `PageManager`.
3. Verificar persistencia: recargar página y confirmar que el estado se restaura (portada, fotos, páginas, orden, estilos).
4. Prueba de viewport: cambiar tamaño de ventana y confirmar pantalla de error en pantallas pequeñas.
5. Prueba del límite de 4 fotos por página: intentar subir más y confirmar bloqueo / aviso de interfaz.
6. Probar reordenar, eliminar y seleccionar páginas desde el modal.
7. Probar personalización de fondo estático y color, y confirmar persistencia al recargar.
8. Probar el splash: atraviesa los 3 estados antes de activar la plataforma.
9. Documentar resultados: aprobado, fallido o pendiente por flujo.

### Componentes shadcn involucrados

- Ninguno nuevo (todos los ya instalados en tareas anteriores).

### Definition of Done

- Cada flujo de `general-user-flow.md` tiene un resultado registrado (aprobado / fallido / pendiente).
- Criterios de aceptación del archivo original cumplidos:
  - Viewport guard bloquea en pantallas pequeñas.
  - Splash atraviesa los 3 estados.
  - Portada editable en la primera página con título, subtítulo, foto, tipografía y fondo compartido.
  - Hasta 4 fotos por página en grid tipo Pinterest.
  - Páginas reordenables, eliminables y seleccionables (manteniendo la portada fija).
  - Fondo y color personalizados y persistentes.
  - Estado sobrevive al recargar.

### Enfoque de aplicación (decidido)

Automatizar la verificación con **Playwright** en lugar de una pasada manual descartable:

- `@playwright/test` como devDependency, ejecutando **Chrome instalado** (`channel: "chrome"`) para no descargar navegadores.
- `pdf-lib` para abrir el PDF descargado y comprobar **cantidad de páginas** y relación de aspecto (la DoD lo exige y un screenshot no lo prueba).
- El dev server lo levanta Playwright (`webServer`), sin backend.
- Los tests no tocan `src/`: solo `e2e/`, `playwright.config.ts` y scripts de `package.json`.

### Tareas de ejecución

- [x] E1 — Configurar Playwright: `playwright.config.ts` (Chrome, baseURL, webServer), scripts `test:e2e` / `test:e2e:headed`, ignorar artefactos en `.gitignore`.
- [x] E2 — Helpers E2E: espera de plataforma (splash ≈6.8 s), generación de imágenes PNG en memoria, lectura del estado persistido en IndexedDB.
- [x] E3 — Flujo viewport + splash: error bajo 768 px, recuperación por resize sin recargar, y los 3 estados del splash en orden.
- [x] E4 — Flujo portada: título, subtítulo, tipografía (estilo + color) y foto de portada; persistencia tras recargar.
- [x] E5 — Flujo páginas: agregar página, límite de 4 fotos con aviso, eliminar fotos seleccionadas, seleccionar/reordenar/eliminar páginas y portada fija.
- [x] E6 — Flujo estilos: color de fondo (página actual y todas) y persistencia tras recargar.
- [x] E7 — Flujo exportación: descarga del PDF, nombre derivado del título, cantidad de páginas = `pages.length` y caso borde de solo portada.
- [x] E8 — Registrar resultados por flujo (aprobado/fallido/pendiente) y correr `npm run build` + `npm run lint`.

### Archivos agregados

- `playwright.config.ts` — Chrome instalado (`channel: "chrome"`), 1 worker, 90 s por test, `webServer: npm run dev`.
- `e2e/helpers.ts` — espera de plataforma, PNG en memoria (zlib + CRC32, sin dependencias), lectura de IndexedDB, reordenamiento por teclado y parseo del PDF con `pdf-lib`.
- `e2e/viewport-and-splash.spec.ts`, `e2e/cover.spec.ts`, `e2e/pages.spec.ts`, `e2e/styles.spec.ts`, `e2e/export.spec.ts` — 11 tests.
- `package.json` — scripts `test:e2e` y `test:e2e:headed`; devDependencies `@playwright/test` y `pdf-lib`.
- `.gitignore` — `/test-results/`, `/playwright-report/`, `/blob-report/`.

Nada dentro de `src/` fue modificado.

### Resultados por flujo

| Flujo (general-user-flow.md) | Resultado | Evidencia |
| --- | --- | --- |
| Viewport guard < 768 px y recuperación por resize sin recargar | aprobado | `viewport-and-splash.spec.ts` → «blocks below 768px…» |
| Splash con los 3 estados en orden y desmontaje | aprobado | `viewport-and-splash.spec.ts` → «splash plays the three labels…» |
| Portada editable (título, subtítulo, tipografía, color, foto) | aprobado | `cover.spec.ts` → «edits title, subtitle…» |
| Persistencia de portada tras recargar (IndexedDB) | aprobado | `cover.spec.ts` → «persists the edited cover across a reload» |
| Hasta 4 fotos por página en grid | aprobado | `pages.spec.ts` → «adds a page and accepts exactly four photos» |
| Límite de 4 fotos: aviso y rechazo del quinto archivo | aprobado | `pages.spec.ts` → «warns and rejects a fifth photo» |
| Eliminar fotos seleccionadas con confirmación | aprobado | `pages.spec.ts` → «deletes a selected photo» |
| Páginas: seleccionar, reordenar y eliminar; portada fija sin borrado | aprobado | `pages.spec.ts` → «reorders pages with the keyboard handle…» |
| Fondo/color (página actual y todas) y persistencia | aprobado | `styles.spec.ts` → «colors the current page, then every page…» |
| Export PDF de álbum con solo portada (1 página 16:9) | aprobado | `export.spec.ts` → «a cover-only album exports a single 16:9 page» |
| Export PDF multipágina: nombre y páginas = `pages.length` | aprobado | `export.spec.ts` → «a multi-page album exports its sanitized title…» |

### Comandos ejecutados

- `npx playwright test` → **11 passed** (2.1 m). Spot check posterior: `npx playwright test e2e/styles.spec.ts` → 1 passed.
- `npx playwright test e2e/pages.spec.ts e2e/viewport-and-splash.spec.ts --repeat-each=2` → **12 passed** (estabilidad de los tests sensibles a tiempos).
- `npx tsc --noEmit` → sin errores.
- `npm run build` → compilado correctamente (único warning: «Failed to find font override values for font `Iosevka Charon Mono`», preexistente).
- `npm run lint` → 0 errores, 1 warning preexistente en `commitlint.config.mjs` (`import/no-anonymous-default-export`).

### Observaciones de producto (no corregidas)

1. Al confirmar la eliminación de una página, Radix cierra el popover del gestor porque el foco queda fuera al desaparecer la fila; hay que reabrirlo. El test lo reabre explícitamente. Requiere decisión de producto sobre mantener el gestor montado.
2. Los inputs ocultos de `react-dropzone` se anuncian como `button "file upload"` en el árbol de accesibilidad, con texto genérico en inglés en lugar de un nombre en español y contextual.
3. No se verificó visualmente el PDF (raster con `html2canvas-pro`): se comprueban cantidad de páginas, relación 16:9 y peso, no igualdad pixel a pixel.
