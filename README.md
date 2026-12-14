# El Bosque Encantado de Gabriella — Invitación Web Interactiva

Invitación web interactiva y mobile-first en formato vertical (`9:16`) para celebrar el **Primer Añito de Gabriella**. Reproduce automáticamente una secuencia continua de 6 escenas en video hasta revelar la página final de la invitación, acompañada de música de fondo y efectos mágicos.

## Características principales

- **Reproducción continua sin pausas (`1 → 6`)**: precarga (`preload="auto"`), precalentamiento del siguiente clip (`schedulePrewarm`) y encadenamiento fluido entre escenas (`seamlessTransitionTo`) hasta detenerse en la invitación final.
- **Música de fondo + sonido de escenas**: reproduce `cree-y-atrevete-letra.mp3` en bucle al **20%** de volumen (`BG_MUSIC_VOLUME = 0.2`) junto con el audio de los videos al **45%** (`VIDEO_SFX_VOLUME = 0.45`), con control global de silencio.
- **Interfaz temática con iconos SVG**: diseño inspirado en libro de cuento de bosque encantado, partículas doradas en canvas (`SparkleEngine`), indicador superior de escenas (`1–6`), botón de silencio y modo de **vista limpia** en la escena final.
- **Detalles y RSVP interactivos**: al finalizar la escena 6 se muestran los botones **Detalles y RSVP** (modal con fecha, hora, lugar, dress code, llamada directa `tel:5551234`, copia de invitación al portapapeles y descarga de evento `.ics`) y **Repetir cuento**.
- **Sin dependencias ni compilación**: HTML, CSS y JavaScript puro (IIFE), compatible tanto mediante servidor HTTP como abriendo `index.html` directamente con `file://`.

## Estructura del proyecto

```text
InvitacionBosqueHadaGabriella/
├── index.html                                                # Estructura principal, videos, audio y modal RSVP
├── styles.css                                                # Estilos responsive 9:16, transiciones y tema bosque encantado
├── app.js                                                    # Lógica de transición sin pausas, audio, partículas y acciones
├── README.md                                                 # Documentación del proyecto
├── cree-y-atrevete-letra.mp3                                 # Música de fondo en bucle (20% de volumen)
├── 1-Subtle_top-down_camera_push-in_toward_f68a7fec.mp4      # Escena 1: Portada del libro encantado
├── 2-Dynamic_magical_burst_as_the_4d39ce3f.mp4               # Escena 2: Chispa mágica y apertura del libro
├── 3-Fast-paced_close-up_of_the_open_95655053.mp4            # Escena 3: Páginas del bosque iluminado
├── 4-Camera_glides_smoothly_forward_through_448ed133.mp4     # Escena 4: Gabriella en el bosque
├── 5-Smooth,_joyful_transition_in_a_4e599361.mp4             # Escena 5: La varita mágica
└── 6-Gentle,_steady_top-down_view_of_5de0ea31.mp4            # Escena 6: Invitación final
```

## Cómo ejecutarlo

### Opción 1: Abrir directamente
Haz doble clic en `index.html` para abrirlo en tu navegador web.

### Opción 2: Servidor local (recomendado para probar en red o móvil)
```powershell
python -m http.server 8080
```
Luego abre `http://localhost:8080` en tu navegador.

## Controles y atajos

- **Pantalla táctil**: desliza hacia la izquierda o derecha para saltar entre escenas.
- **Barra superior**: pulsa los números `1`–`6` para ir a una escena específica, el icono de sonido para silenciar/activar audio, o el icono de ojo en la escena 6 para ocultar los controles.
- **Teclado**:
  - `→`, `Espacio` o `Enter`: iniciar historia o avanzar a la siguiente escena.
  - `←`: volver a la escena anterior.
  - `R`: repetir la escena actual.
  - `M`: silenciar o activar sonido.
  - `Esc`: cerrar el modal de detalles o salir de la vista limpia.

## Personalización rápida

- **Volumen de música y video**: ajusta `BG_MUSIC_VOLUME` (por defecto `0.2`) y `VIDEO_SFX_VOLUME` (por defecto `0.45`) al inicio de `app.js`.
- **Datos de la invitación / calendario**: edita `INVITATION_TEXT` y `downloadICS()` en `app.js`, junto con la lista de detalles dentro de `#rsvp-modal` en `index.html`.
