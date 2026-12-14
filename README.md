# FLIEGENGLAS.exe

![FLIEGENGLAS.exe](preview.png)

Pieza de net art filosófico sobre Ludwig Wittgenstein. Un retrato de 1929, tramado a 1 bit, está encerrado en una botella cazamoscas sobre fondo verde croma. Tú eres la mosca.

> «Der Fliege den Ausweg aus dem Fliegenglas zeigen.»
> — L. Wittgenstein, *Philosophische Untersuchungen*, §309 (1953)

La página no explica a Wittgenstein: cambia las condiciones desde las que se piensa el problema.

## Recorrido en cinco fases

La barra de estado indica la fase. Nada se bloquea salvo las cajas: cada fase se alcanza haciendo algo.

1. **Atrapamiento.** La mosca sigue al ratón, al dedo o a las flechas del teclado, y choca contra el vidrio. En cada choque aparece la pregunta contra la que se golpea («¿qué hay realmente dentro?», «¿y si mi rojo no es tu rojo?»…). La luz está arriba y la salida abajo, por el embudo.
2. **Exploración.** Al salir, el vidrio se revela como un dibujo, se rompe y el retrato se aclara. No hay respuesta: «No encontraste una respuesta. Cambió el lugar desde donde mirabas». Las cajas se desbloquean y queda una **botella de puntos**.
3. **Interrogación.** En tu caja puedes mirar otra vez (el escarabajo cambia), describirlo, compararlo con lo que dicen los otros visitantes, pasárselo a alguien sin abrir la caja y vaciarla. Las cuatro preguntas del §293 aparecen en `preguntas.txt` según lo que hagas, sin respuesta.
4. **Reorganización.** En la mesa de *Zettel* tiendes hilos entre fragmentos y conceptos.
5. **Salida.** Con dos hilos tendidos, la botella de puntos deja de ser vidrio: si la cruzas, la página termina con una pregunta abierta.

## Qué hay en la página

- **§293, el escarabajo en la caja.** Ocho cajas con la misma etiqueta. Lo que escribes sobre tu escarabajo se convierte en «escarabajo». La página recuerda tu última descripción en este navegador y, la próxima vez, te pregunta si es el mismo. Los otros visitantes son simulados: solo se puede comparar lo que dicen y hacen.
- **Chat «Cambridge».** Russell y Wittgenstein entre 1911 y 1970: el rinoceronte, las conferencias de 1918, el *Tractatus*, el examen de 1929 y las *Investigaciones*. Se distingue al Wittgenstein del *Tractatus* del de las *Investigaciones*. Responden a tus preguntas por tema y siguen el hilo si preguntas «¿por qué?».
- **📁 Archivo.** 26 fragmentos de las *Investigaciones* (14 del bloque §243–315). Cada uno tiene número, original alemán verificado cuando lo hay, paráfrasis, contexto y una pregunta.
- **✂ Mesa de Zettel.** 14 fragmentos y 9 conceptos sin definición: Lenguaje, Significado, Uso, Regla, Experiencia privada, Criterios públicos, Juegos de lenguaje, Forma de vida, Seguimiento de reglas. Lo que los define son los hilos que tiendas (se parece a, es un caso de, presupone, se opone a, aclara, sin nombre). Se arrastran, se recortan y se reordenan. La mesa se guarda en `localStorage` y se puede restablecer.
- Glitches RGB, cursores falsos, ventanas de Windows 95, capa de detección, notificaciones de celular y sonido sintetizado (sin archivos de audio).

## Citas, paráfrasis y ficción

Cada texto lleva una etiqueta:

| Etiqueta | Qué es |
|---|---|
| ▣ cita verificada | Texto comprobado en una fuente. Se muestra el original (alemán o inglés) y una traducción propia. |
| ◆ testimonio | Frase atribuida por terceros (por ejemplo, la del examen de 1929). |
| ◇ paráfrasis | Reformulación propia de un texto localizado, con su referencia. |
| ○ ficción | Diálogo inventado, inspirado en sus posiciones. |

Las respuestas del chat a tus preguntas nunca son citas. Fuentes de verificación: texto alemán de dominio público de las *Philosophische Untersuchungen* (Ludwig Wittgenstein Project), *Tractatus* 1, 4.0031, 4.1212 y 7, cartas de Russell a Ottoline Morrell (BRACERS, Russell Archives, McMaster University), Russell, *My Philosophical Development* (1959), y el relato del examen de 1929 (*Philosophy Now*, n.º 87). De la traducción española de Russell (J. Muguerza) solo se cita una frase breve.

## Interacción

| Acción | Efecto |
|---|---|
| Ratón, dedo o flechas | Mueven la mosca |
| Bajar por el embudo | Sales de la botella y se abren las cajas |
| Clic en tu caja | Mirar, describir, comparar, vaciar |
| 📁 Archivo | Fragmentos de las *Investigaciones* (↑ ↓ para recorrerlos) |
| ✂ Zettel | Mesa de papelitos; 🧵 Hilo une dos piezas; doble clic, doble toque o `X` recorta |
| 💬 Chat | Abrir o cerrar la conversación |
| `Esc` | Cierra la ventana de arriba |
| `?` | Ayuda |

## Accesibilidad y rendimiento

- Navegación completa por teclado: barra, cajas, archivo, chat y mesa. Los papelitos se mueven con las flechas y se unen con Enter.
- Etiquetas ARIA, regiones vivas para el estado y la fase, y foco visible.
- Respeta `prefers-reduced-motion`: sin glitches, marquesina ni cursores falsos, y las transiciones son instantáneas.
- La animación y los temporizadores se detienen cuando la pestaña no está visible.
- Funciona con ratón, pantalla táctil y teclado; en celular la barra muestra solo íconos.
- Sin dependencias externas ni frameworks.

## Archivos

- `index.html`: estructura
- `css/fliegenglas.css`: estilos
- `js/datos.js`: textos, citas, archivo, guion del chat y piezas de la mesa
- `js/fliegenglas.js`: lógica, organizada y comentada por secciones
- `dither.png`, `gris.jpg`: retrato tramado y en escala de grises
- `pruebas/prueba_humo.py`: prueba automática en navegador

## Ver en local

```bash
python3 -m http.server
# abre http://localhost:8000
```

## Pruebas

La prueba recorre las cinco fases y comprueba las cajas, las preguntas, el archivo, los hilos, el guardado y la recuperación de la mesa, el chat, el teclado, la pausa con la pestaña oculta, el movimiento reducido y el celular. Falla si hay errores en la consola.

```bash
pip install playwright && playwright install chromium
python3 pruebas/prueba_humo.py
```

## Publicación

GitHub Pages: **Settings → Pages → Deploy from a branch → `main` / `(root)`**. La pieza queda en `https://metafobia.net/Wittgenstein/` cuando el repositorio se llama `Wittgenstein`.

Fotografía: Ludwig Wittgenstein, 1929.
