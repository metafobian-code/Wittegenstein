# FLIEGENGLAS.exe

![FLIEGENGLAS.exe](preview.png)

Pieza de net art sobre Ludwig Wittgenstein. Un retrato de 1929, tramado a 1 bit, está encerrado en una botella cazamoscas sobre fondo verde croma. Tú eres la mosca.

> «Der Fliege den Ausweg aus dem Fliegenglas zeigen.»
> — L. Wittgenstein, *Philosophische Untersuchungen*, §309 (1953)

## Qué pasa en la pieza

- **§309, la mosca y la botella:** tu cursor es una mosca que choca contra el vidrio. Como en una trampa real, la luz está arriba y la salida abajo, por un embudo. Al salir, la botella estalla y el retrato se vuelve nítido.
- **§293, el escarabajo en la caja:** ocho cajas, todas con la etiqueta «escarabajo», que se desbloquean cuando la mosca sale. No puedes mirar en la caja de otro. La tuya guarda un escarabajo que cambia, y lo que escribas sobre él se convierte en la palabra «escarabajo».
- **Chat «Cambridge»:** Bertrand Russell y Wittgenstein discuten entre 1911 y 1970: el rinoceronte, las conferencias de *La filosofía del atomismo lógico* (1918), el *Tractatus*, el examen de 1929 y las *Investigaciones*. También responden a tus preguntas.
- **✂ Zettel:** catorce papelitos con pasajes de las *Investigaciones* que puedes arrastrar y reordenar. El orden en que los dejes es tu libro.
- Glitches RGB, cursores falsos, ventanas de Windows 95, una capa de detección facial, notificaciones de celular y sonido sintetizado.

## Interacción

| Acción | Efecto |
|---|---|
| Mover el ratón | La mosca te sigue y choca con el vidrio |
| Bajar por el embudo | Sales de la botella y se desbloquean las cajas |
| Clic en una caja | Solo se abre la tuya |
| Escribir en el chat | Russell y Wittgenstein contestan |
| ✂ Zettel | Aparecen los papelitos; arrástralos y haz doble clic para recortarlos |
| 🔇 Sonido | Activa los golpes contra el vidrio, el estallido y las notificaciones |

### Sobre las respuestas del chat

Publicada en GitHub Pages, la pieza responde con un motor propio que reconoce temas de la pregunta (color, dolor, lenguaje, verdad, Dios, la muerte, matemáticas, juegos, la IA…). Si no reconoce el tema, Russell te pide que definas tu palabra y Wittgenstein te pregunta cómo la usas. Cuando la pieza se abre dentro de Claude, las respuestas las escribe Claude.

Los diálogos son paráfrasis de las ideas y anécdotas de cada uno, no citas textuales.

## Ver en local

```bash
python3 -m http.server
# abre http://localhost:8000
```

## Publicar con GitHub Pages

En el repositorio: **Settings → Pages → Deploy from a branch → `main` / `(root)`**. La pieza quedará en `https://metafobian-code.github.io/wittegenstein/`.

## Archivos

- `index.html`: toda la pieza (HTML, CSS y JS, sin dependencias)
- `dither.png`: retrato tramado a 1 bit
- `gris.jpg`: retrato en escala de grises (se ve al salir de la botella)
- `preview.png`: captura para el README y las vistas previas

## Fuentes

- Ludwig Wittgenstein, *Investigaciones filosóficas* (1953), §§1, 2, 23, 43, 66, 67, 109, 124, 201, 293, 309 y Parte II.
- Bertrand Russell, «La filosofía del atomismo lógico» (1918), en *Lógica y conocimiento*.
- Fotografía: Ludwig Wittgenstein, 1929.
