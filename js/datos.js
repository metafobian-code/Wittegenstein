/* =====================================================================
   FLIEGENGLAS.exe — datos
   ---------------------------------------------------------------------
   Todo el texto de la pieza vive aquí, separado de la lógica.

   Cada mensaje o fragmento lleva una de cuatro etiquetas:
     cita        texto verificado en una fuente; se muestra el original
                 (alemán o inglés) y una traducción propia.
     testimonio  frase atribuida por terceros (no escrita por el autor).
     parafrasis  reformulación propia de un texto localizado (con referencia).
     ficcion     diálogo inventado, inspirado en las posiciones del autor.

   Fuentes de verificación de las citas:
   - Philosophische Untersuchungen, texto alemán de dominio público
     (Ludwig Wittgenstein Project, books.wittgensteinproject.org).
   - Tractatus: proposiciones 1, 4.1212, 7 (original alemán) y 4.0031
     (traducción inglesa de 1922).
   - Cartas de Russell a Ottoline Morrell: BRACERS, Russell Archives,
     McMaster University (registros 17328 y 17341).
   - Russell, My Philosophical Development (1959), cap. 18.
   - Informe de Moore y frase del examen de 1929: Philosophy Now, n.º 87.
   ===================================================================== */
window.FG = {};

/* ---------- Fases de la experiencia ---------- */
FG.FASES = ['Atrapamiento', 'Exploración', 'Interrogación', 'Reorganización', 'Salida'];

/* ---------- Preguntas que la mosca repite contra el vidrio ----------
   No son respuestas: son la forma del problema que la mantiene dentro. */
FG.TRAMPAS = [
  '¿qué hay realmente dentro?',
  '¿y si mi rojo no es tu rojo?',
  '¿qué ES el significado?',
  '¿cómo sé que lo sé?',
  '¿dónde está el dolor?',
  '¿qué nombra la palabra?',
  '¿y si nadie más lo ve?',
  '¿qué es lo simple?',
];

/* ---------- §293: preguntas que aparecen con la interacción ---------- */
FG.PREGUNTAS = {
  q1: { t: '¿Qué significa llamar «escarabajo» a lo que hay dentro?', ref: '§293' },
  q2: { t: '¿Qué diferencia hace el contenido de la caja para el uso de esa palabra?', ref: '§293, §304' },
  q3: { t: 'Si el contenido cambia, ¿cambia necesariamente el significado?', ref: '§293, §258' },
  q4: { t: '¿Qué papel desempeñan los criterios públicos en el uso del lenguaje?', ref: '§258, §580' },
};

/* ---------- §293: los otros visitantes (simulados) ----------
   Lo único que se puede comparar con ellos es lo que dicen y hacen. */
FG.VISITANTES = {
  A:       { desc: 'negro, seis patas, del tamaño de un pulgar', dice: 'A dice: «Sé lo que es un escarabajo: miro el mío.»' },
  Russell: { desc: 'una mancha oscura que conozco directamente', dice: 'Russell dice: «Lo que hay en mi caja lo conozco por familiaridad. Del tuyo solo puedo inferir.»' },
  C:       { desc: 'no lo he visto bien; hace un ruido seco', dice: 'C dice: «A veces mi caja hace ruido. ¿Eso cuenta?»' },
  D:       { desc: '—', dice: 'D dice: «Hoy no sé qué hay en la mía. Igual le digo «escarabajo».»' },
  E:       { desc: 'verde, creo; o gris con luz verde', dice: 'E dice: «No me preguntes qué es. Pregúntame cuándo lo digo.»' },
  F:       { desc: 'hoy es distinto que ayer', dice: 'F dice: «El mío cambia. La palabra no.»' },
  Ludwig:  { desc: '(no contesta)', dice: 'Ludwig no contesta. Su caja también tiene una etiqueta.' },
};

/* ---------- Ventanas de Windows 95 ---------- */
FG.POPS = [
  ['La mosca lleva %t en la botella.', '¿Desea seguir chocando contra el vidrio?', true],
  ['Advertencia: este juego de lenguaje no tiene un reglamento escrito.', 'Las reglas se aprenden jugando.', false],
  ['Error: no se encontró «dolor» en tu caja.', 'Se encontró la palabra «dolor» en la conversación.', false],
  ['Philosophische Untersuchungen.doc está siendo usado por otro proceso.', 'El proceso se llama «gramática».', false],
  ['¿Cuál es tu objetivo en filosofía?', 'Respuesta pendiente desde 1953.', true],
  ['Russell.exe: sin noticias de L. Wittgenstein desde agosto de 1914.', 'Estado: desconocido.', false],
  ['Error: «Piccadilly» significa algo distinto para cada usuario.', 'Se necesita un lenguaje lógicamente perfecto. No disponible.', false],
];
FG.HINTPOP = ['Las moscas vuelan hacia la luz.', 'La salida no está arriba. ¿Mostrar dónde está?', true];

/* ---------- Notificaciones ---------- */
FG.TOASTS = {
  hint1:   ['M', 'Mosca.ai', 'sigo yendo hacia la luz y no salgo'],
  russell: ['B', 'Bertrand Russell', '¿Ludwig? No sé nada de ti desde 1914'],
  fuera:   ['L', 'Ludwig', 'saliste. ¿Qué cambió: la botella o tú?'],
  fase3:   ['?', 'preguntas.txt', 'hay preguntas nuevas junto a las cajas'],
  fase4:   ['✂', 'Ludwig', 'dejé unos papelitos en la barra de abajo: ✂ Zettel'],
  puntos:  ['M', 'Mosca.ai', 'la botella que queda es de puntos. ¿es vidrio?'],
  list: [
    ['T', 'Tractatus 2.0', 'actualización disponible · 7 proposiciones'],
    ['!', 'Nuevo inicio de sesión', 'Cambridge, Reino Unido · 1929'],
    ['K', 'Käfer', 'alguien dijo tu nombre sin mirarte'],
    ['M', 'Mosca.ai', '¿la botella también es un juego de lenguaje?'],
    ['✓', 'Verificado', 'eres humano según tu conducta'],
    ['📁', 'Archivo.exe', '§243–315 disponibles para consulta'],
  ],
};

/* ---------- Chat: nombres por época ---------- */
FG.NAMES = {
  R: 'Bertrand Russell',
  L1: 'Ludwig · época del Tractatus',
  L2: 'Ludwig · época de las Investigaciones',
};

/* ---------- Chat: guion ----------
   Formato: { w: quién, t: texto en español, k: etiqueta, ref: fuente, o: original } */
FG.GUION = [
  { w: 'sys', t: 'Cambridge, noviembre de 1911' },
  { w: 'R', k: 'cita', ref: 'carta de Russell a Ottoline Morrell, 2 nov. 1911',
    o: 'I asked him to admit there was not a rhinoceros in the room, but he wouldn\'t.',
    t: 'Le pedí que admitiera que no había un rinoceronte en la habitación, pero no quiso.' },
  { w: 'R', k: 'cita', ref: 'carta de Russell a Ottoline Morrell, 13 nov. 1911',
    o: 'maintained his thesis that there is nothing in the world except asserted propositions',
    t: '…sostuvo, como siempre, su tesis de que en el mundo no hay nada salvo proposiciones afirmadas.' },
  { w: 'L1', k: 'ficcion', t: 'No es terquedad, Russell. Quiero saber qué haría verdadera tu frase sobre el rinoceronte.' },

  { w: 'sys', t: 'Londres, 1918 · Russell da ocho conferencias sobre el atomismo lógico' },
  { w: 'R', k: 'parafrasis', ref: 'La filosofía del atomismo lógico (1918), nota preliminar',
    t: 'Estas conferencias exponen ideas que aprendí de mi amigo y antiguo alumno. No sé nada de él desde agosto de 1914: ni siquiera sé si está vivo.' },
  { w: 'typing' },
  { w: 'sys', t: 'Ludwig dejó de escribir. (Está en el frente austríaco.)' },
  { w: 'R', k: 'parafrasis', ref: 'La filosofía del atomismo lógico, conf. I',
    t: 'El mundo contiene hechos, y las proposiciones son verdaderas o falsas según los hechos. Analizar es descomponer hasta llegar a lo simple.' },
  { w: 'R', k: 'parafrasis', ref: 'conf. II; incluye una cita breve de la trad. de J. Muguerza',
    t: 'Y admito algo incómodo: un lenguaje lógicamente perfecto pertenecería en buena parte al «dominio privado del que habla».' },
  { w: 'R', k: 'parafrasis', ref: 'conf. III',
    t: 'En Harvard defendí que hay hechos negativos y casi provoco un motín.' },

  { w: 'sys', t: '1919 · Monte Cassino, prisionero de guerra' },
  { w: 'L1', k: 'parafrasis', ref: 'Tractatus, prólogo',
    t: 'Terminé el libro. Creo haber resuelto los problemas, en lo esencial, de manera definitiva.' },
  { w: 'L1', k: 'cita', ref: 'Tractatus 4.1212',
    o: 'Was gezeigt werden kann, kann nicht gesagt werden.',
    t: 'Lo que puede mostrarse no puede decirse.' },
  { w: 'R', k: 'ficcion', t: 'Suena a misticismo. Necesito saber qué hechos harían verdadera esa frase.' },
  { w: 'L1', k: 'cita', ref: 'Tractatus 7',
    o: 'Wovon man nicht sprechen kann, darüber muß man schweigen.',
    t: 'De lo que no se puede hablar hay que callar.' },

  { w: 'sys', t: '1922 · se publica el Tractatus con introducción de Russell' },
  { w: 'R', k: 'parafrasis', ref: 'introducción al Tractatus (1922)',
    t: 'En la introducción noté que, para pedir silencio, el libro consigue decir bastante sobre lo que no puede decirse.' },
  { w: 'L1', k: 'parafrasis', ref: 'carta de Wittgenstein a Russell, 1920',
    t: 'Leí tu introducción traducida al alemán y no reconocí el libro en ella.' },
  { w: 'L1', k: 'cita', ref: 'Tractatus 4.0031 (trad. inglesa de 1922)',
    o: 'Russell\'s merit is to have shown that the apparent logical form of the proposition need not be its real form.',
    t: 'El mérito de Russell es haber mostrado que la forma lógica aparente de la proposición no tiene por qué ser su forma real.' },

  { w: 'sys', t: '6 de junio de 1929 · Cambridge, examen de doctorado' },
  { w: 'L1', k: 'testimonio', ref: 'relato del examen; Philosophy Now, n.º 87',
    o: 'Don\'t worry, I know you\'ll never understand it.',
    t: 'No se preocupen: sé que nunca lo van a entender.' },
  { w: 'sys', k: 'testimonio', ref: 'informe de G. E. Moore',
    o: 'I consider that this is a work of genius but, even if it is not, it is well above the standard required for a PhD degree.',
    t: 'Informe de Moore: considero que es una obra de genio; pero, aunque no lo fuera, supera con creces lo exigido para un doctorado.' },

  { w: 'sys', t: 'Años treinta y cuarenta · Ludwig revisa su propio libro' },
  { w: 'L2', k: 'parafrasis', ref: 'Investigaciones §46',
    t: 'Bertie: tus «individuos» y mis «objetos» eran la misma idea. Los dos buscábamos elementos simples.' },
  { w: 'R', k: 'ficcion', t: 'Buscar lo simple no era un capricho. Sin análisis no sabemos qué estamos afirmando.' },
  { w: 'L2', k: 'parafrasis', ref: 'Investigaciones §47',
    t: '¿Simple en qué sentido? Preguntar por las partes simples de una silla, sin un juego que diga qué cuenta como parte, no tiene respuesta.' },
  { w: 'L2', k: 'cita', ref: 'Investigaciones §43 (dice que vale para una gran clase de casos, no para todos)',
    o: 'Die Bedeutung eines Wortes ist sein Gebrauch in der Sprache.',
    t: 'El significado de una palabra es su uso en el lenguaje.' },
  { w: 'R', k: 'ficcion', t: 'Pero el uso cambia de hablante a hablante. Yo quería algo más firme que una costumbre.' },
  { w: 'L2', k: 'cita', ref: 'Investigaciones §241',
    o: 'Dies ist keine Übereinstimmung der Meinungen, sondern der Lebensform.',
    t: 'No es una concordancia de opiniones, sino de forma de vida.' },
  { w: 'R', k: 'parafrasis', ref: 'La filosofía del atomismo lógico, conf. II',
    t: 'Aun así: «rojo» solo se entiende viendo cosas rojas. Ninguna definición sustituye esa familiaridad.' },
  { w: 'L2', k: 'parafrasis', ref: 'Investigaciones §243',
    t: 'Imagina un lenguaje cuyas palabras se refieren a lo que solo el hablante puede saber: sus sensaciones inmediatas. Nadie más podría entenderlo.' },
  { w: 'L2', k: 'cita', ref: 'Investigaciones §258',
    o: 'richtig ist, was immer mir als richtig erscheinen wird. Und das heißt nur, daß hier von ›richtig‹ nicht geredet werden kann.',
    t: '«Correcto es lo que me vaya a parecer correcto.» Y eso solo significa que aquí no se puede hablar de «correcto».' },
  { w: 'R', k: 'ficcion', t: 'No me pidas que niegue que siento lo que siento.' },
  { w: 'L2', k: 'cita', ref: 'Investigaciones §304 (sobre la sensación)',
    o: 'Sie ist kein Etwas, aber auch nicht ein Nichts!',
    t: '¡No es un algo, pero tampoco una nada!' },
  { w: 'L2', k: 'cita', ref: 'Investigaciones §293',
    o: 'Niemand kann je in die Schachtel des Andern schaun',
    t: 'Nadie puede mirar nunca en la caja del otro…' },
  { w: 'L2', k: 'cita', ref: 'Investigaciones §293',
    o: 'Das Ding in der Schachtel gehört überhaupt nicht zum Sprachspiel; auch nicht einmal als ein Etwas: denn die Schachtel könnte auch leer sein.',
    t: 'La cosa en la caja no pertenece en absoluto al juego de lenguaje; ni siquiera como un algo: la caja podría estar vacía.' },
  { w: 'R', k: 'ficcion', t: '¿Y para qué sirve una filosofía que no descubre nada nuevo?' },
  { w: 'L2', k: 'cita', ref: 'Investigaciones §124',
    o: 'Sie läßt alles, wie es ist.',
    t: 'Deja todo como está.' },
  { w: 'L2', k: 'cita', ref: 'Investigaciones §309',
    o: 'Was ist dein Ziel in der Philosophie? – Der Fliege den Ausweg aus dem Fliegenglas zeigen.',
    t: '¿Cuál es tu objetivo en filosofía? Mostrarle a la mosca la salida del cazamoscas.' },

  { w: 'sys', t: '29 de abril de 1951' },
  { w: 'sys', k: 'testimonio', ref: 'palabras referidas por quienes lo cuidaron',
    o: 'Tell them I\'ve had a wonderful life.',
    t: 'Últimas palabras de Ludwig: «Diles que he tenido una vida maravillosa».' },

  { w: 'sys', t: '1959' },
  { w: 'R', k: 'cita', ref: 'Russell, My Philosophical Development (1959), cap. 18',
    o: 'I have not found in Wittgenstein\'s Philosophical Investigations anything that seemed to me interesting',
    t: 'No he encontrado en las Investigaciones filosóficas de Wittgenstein nada que me pareciera interesante.' },
  { w: 'R', k: 'cita', ref: 'Russell, Autobiografía',
    o: 'perhaps the most perfect example I have known of genius as traditionally conceived: passionate, profound, intense and dominating',
    t: 'Y sin embargo: quizá el ejemplo más perfecto que he conocido del genio tal como se lo concibe tradicionalmente: apasionado, profundo, intenso y dominante.' },
  { w: 'sys', k: 'ficcion', t: 'Ludwig vio el mensaje.' },
  { w: 'sys', t: '1970 · Bertrand Russell salió del grupo.' },
  { w: 'sys', t: 'Quedas tú. Puedes preguntarles: contestan desde lo que escribieron, no en su nombre.' },
];

/* ---------- Chat: respuestas sin conexión ----------
   Cada tema tiene respuestas de Russell (R), del Wittgenstein del Tractatus
   (L1, solo si la pregunta lo pide) y del de las Investigaciones (L2),
   más una segunda vuelta (mas) para las preguntas de seguimiento. */
FG.KB = [
  { id: 'saludo', k: ['hola', 'quien eres', 'quienes son', 'buenas', 'presentate', 'presentense'],
    R: [{ t: 'Bertrand Russell: lógico, pacifista y aficionado a las discusiones largas. Pregúntame algo que se pueda analizar.', k: 'ficcion' }],
    L2: [{ t: 'Ludwig. Escribí dos libros; el segundo discute con el primero.', k: 'ficcion' }] },

  { id: 'color', k: ['rojo', 'color', 'verde', 'azul', 'amarillo', 'negro', 'blanco', 'ver '],
    R: [{ t: 'Para mí, «rojo» se entiende por familiaridad: viendo cosas rojas. Una definición no te da eso.', k: 'parafrasis', ref: 'atomismo lógico, conf. II' }],
    L2: [{ t: 'Aprendiste «rojo» con muestras, señalando cosas junto con otros. La muestra pertenece al lenguaje; no está escondida en tu cabeza.', k: 'parafrasis', ref: 'Investigaciones §1, §50' }],
    mas: { R: { t: 'Si tu rojo y el mío fueran distintos por dentro, yo diría que no puedo saberlo, pero que tampoco puedo descartarlo.', k: 'ficcion' },
           L2: { t: '¿Y qué juego cambiaría si fueran distintos? Ese es el punto a mirar.', k: 'ficcion' } } },

  { id: 'caja', k: ['caja', 'escarabajo', 'privad', 'interior', 'dentro', 'conciencia', 'mente'],
    R: [{ t: 'Lo que hay en mi caja lo conozco directamente; lo de la tuya solo lo infiero por tu conducta. No veo por qué eso es un problema.', k: 'ficcion' }],
    L2: [{ t: 'Si la palabra «escarabajo» tiene un uso, no es el de nombrar la cosa de la caja. La caja podría estar vacía.', k: 'parafrasis', ref: 'Investigaciones §293' }],
    mas: { R: { t: 'Sigo pensando que la certeza empieza en lo que tengo delante, no en lo que dicen los demás.', k: 'ficcion' },
           L2: { t: 'No digo que no haya nada. Digo que una nada serviría igual que un algo del que no se puede decir nada.', k: 'parafrasis', ref: 'Investigaciones §304' } } },

  { id: 'dolor', k: ['dolor', 'duele', 'sufr', 'sentir', 'siento', 'sensacion', 'emocion', 'triste', 'sentimiento'],
    R: [{ t: 'Tu dolor es un dato que solo tú tienes. Yo veo tu conducta y de ahí infiero.', k: 'ficcion' }],
    L2: [{ t: 'Un niño se lastima y grita; los adultos le enseñan exclamaciones y luego frases. Decir «me duele» ocupa el lugar del grito; no lo describe.', k: 'parafrasis', ref: 'Investigaciones §244' }],
    mas: { R: { t: '¿Vas a negar que el dolor está ahí, además de la conducta?', k: 'ficcion' },
           L2: { t: 'No lo niego. ¿Qué diferencia más grande que la que hay entre quejarse con dolor y sin él? La sensación no es un algo, pero tampoco una nada.', k: 'parafrasis', ref: 'Investigaciones §304' } } },

  { id: 'lenguaje', k: ['lenguaje', 'palabra', 'significa', 'significado', 'nombre', 'idioma', 'decir', 'frase', 'hablar'],
    R: [{ t: 'Una proposición se entiende entendiendo sus palabras, y la hacen verdadera o falsa los hechos.', k: 'parafrasis', ref: 'atomismo lógico, conf. I' }],
    L2: [{ t: 'Para una gran clase de casos, el significado de una palabra es su uso en el lenguaje. No para todos.', k: 'parafrasis', ref: 'Investigaciones §43' }],
    L1: [{ t: 'Una proposición es una figura de la realidad: comparte con el hecho su forma lógica.', k: 'parafrasis', ref: 'Tractatus 4.01, 2.18' }],
    mas: { R: { t: 'Las palabras del lenguaje corriente son vagas. El análisis las vuelve precisas.', k: 'ficcion' },
           L2: { t: 'Las palabras son como herramientas en una caja: martillo, tenazas, sierra, cola. Su parecido está en la superficie.', k: 'parafrasis', ref: 'Investigaciones §11' } } },

  { id: 'regla', k: ['regla', 'seguir', 'norma', 'correcto', 'error', 'equivoc', 'practica'],
    R: [{ t: 'Una regla bien formulada determina sus casos. Si no los determina, está mal formulada.', k: 'ficcion' }],
    L2: [{ t: 'Ninguna regla, por sí sola, fija un curso de acción: cualquier cosa puede interpretarse como de acuerdo con ella. Por eso seguir una regla es una práctica.', k: 'parafrasis', ref: 'Investigaciones §201–202' }],
    mas: { R: { t: 'Entonces, ¿el que se equivoca solo es el que hace algo distinto de los demás?', k: 'ficcion' },
           L2: { t: 'Hay una manera de entender una regla que no es una interpretación, sino algo que se muestra en lo que llamamos seguirla o ir contra ella.', k: 'parafrasis', ref: 'Investigaciones §201' } } },

  { id: 'criterio', k: ['criterio', 'publico', 'comprob', 'verific', 'prueba', 'saber si', 'como sabes', 'demostr'],
    R: [{ t: 'Lo que verifico en primer lugar son mis propios datos sensoriales. Lo público viene después.', k: 'ficcion' }],
    L2: [{ t: 'Si anoto «S» cada vez que tengo cierta sensación, no tengo ningún criterio de corrección: lo que me parezca correcto será correcto, y eso significa que aquí no se puede hablar de «correcto».', k: 'parafrasis', ref: 'Investigaciones §258' }],
    mas: { R: { t: 'Tengo la memoria para comprobarlo.', k: 'ficcion' },
           L2: { t: 'Comprobar un recuerdo con el mismo recuerdo es como comprar varios ejemplares del periódico para asegurarte de que dice la verdad.', k: 'parafrasis', ref: 'Investigaciones §265' } } },

  { id: 'vida', k: ['forma de vida', 'cultura', 'acuerdo', 'comunidad', 'sociedad', 'costumbre'],
    R: [{ t: 'El acuerdo entre hablantes no hace verdadera una proposición; la hacen verdadera los hechos.', k: 'ficcion' }],
    L2: [{ t: 'Lo verdadero y lo falso es lo que la gente dice; y en el lenguaje la gente concuerda. Pero no en opiniones: en forma de vida.', k: 'parafrasis', ref: 'Investigaciones §241' }] },

  { id: 'juego', k: ['juego', 'jugar', 'ajedrez', 'definicion', 'definir', 'esencia', 'comun'],
    R: [{ t: 'Un concepto necesita una definición: condiciones necesarias y suficientes. Si no, no sabemos de qué hablamos.', k: 'ficcion' }],
    L2: [{ t: '¿Qué tienen en común todos los juegos? No pienses: mira. Vas a ver parecidos que se cruzan y se superponen, como en una familia.', k: 'parafrasis', ref: 'Investigaciones §66–67' }],
    mas: { R: { t: 'Un concepto de bordes borrosos me parece un concepto mal hecho.', k: 'ficcion' },
           L2: { t: '¿Es siempre una ventaja cambiar una foto borrosa por una nítida? A veces lo borroso es justo lo que necesitamos.', k: 'parafrasis', ref: 'Investigaciones §71' } } },

  { id: 'mosca', k: ['mosca', 'botella', 'salir', 'salida', 'atrapad', 'cazamoscas'],
    R: [{ t: 'Yo le enseñaría a la mosca la estructura lógica de la botella.', k: 'ficcion' }],
    L2: [{ t: 'Mostrarle a la mosca la salida no es darle una respuesta: es que deje de chocar contra la misma pregunta.', k: 'ficcion', ref: 'inspirado en Investigaciones §309' }] },

  { id: 'verdad', k: ['verdad', 'verdader', 'falso', 'hecho', 'realidad', 'mundo', 'existe', 'existir'],
    R: [{ t: 'El mundo contiene hechos, y las creencias son verdaderas o falsas por su relación con los hechos.', k: 'parafrasis', ref: 'atomismo lógico, conf. I' }],
    L1: [{ t: 'El mundo es todo lo que es el caso: la totalidad de los hechos, no de las cosas.', k: 'parafrasis', ref: 'Tractatus 1, 1.1' }],
    L2: [{ t: 'Antes quise fijar de una vez la forma general de la proposición. Ahora miro cómo usamos «verdadero» en cada caso.', k: 'ficcion' }] },

  { id: 'simple', k: ['simple', 'atomo', 'analisis', 'analizar', 'descomponer', 'partes'],
    R: [{ t: 'Analizar es llegar a los átomos lógicos: particulares simples y sus cualidades y relaciones.', k: 'parafrasis', ref: 'atomismo lógico, conf. II' }],
    L2: [{ t: '¿Simple respecto de qué? «Compuesto» y «simple» no tienen sentido fuera de un juego determinado.', k: 'parafrasis', ref: 'Investigaciones §47' }] },

  { id: 'tractatus', k: ['tractatus', 'mostrar', 'callar', 'silencio', 'mistic', 'inefable', 'escalera'],
    R: [{ t: 'Siempre me intrigó que un libro dedicado a lo que no puede decirse dijera tanto.', k: 'parafrasis', ref: 'introducción al Tractatus' }],
    L1: [{ t: 'Mis proposiciones esclarecen así: quien me entiende las reconoce al final como sinsentido; tiene que tirar la escalera después de subir por ella.', k: 'parafrasis', ref: 'Tractatus 6.54' }],
    L2: [{ t: 'En el Tractatus hay errores graves. Los veo mejor ahora, junto a mi manera nueva de pensar.', k: 'parafrasis', ref: 'Investigaciones, prólogo' }] },

  { id: 'filosofia', k: ['filosof', 'para que sirve', 'pensar', 'piensa'],
    R: [{ t: 'La filosofía parte de algo tan simple que no parece digno de decirse y termina en algo tan paradójico que nadie lo cree.', k: 'parafrasis', ref: 'atomismo lógico, conf. II' }],
    L2: [{ t: 'Es una lucha contra el embrujo de nuestro entendimiento por medio del lenguaje. Y no explica nada: deja todo como está.', k: 'parafrasis', ref: 'Investigaciones §109, §124' }] },

  { id: 'maquina', k: ['inteligencia artificial', ' ia ', 'maquina', 'computadora', 'robot', 'chatgpt', 'claude', 'algoritmo', 'programa'],
    R: [{ t: 'Principia ya es casi una máquina: sintaxis sin vocabulario. Lo que faltaría es saber qué conoce directamente.', k: 'ficcion' }],
    L2: [{ t: 'Solo de un ser humano vivo, y de lo que se le parece y se comporta como él, decimos que siente, que ve, que está consciente.', k: 'parafrasis', ref: 'Investigaciones §281' }] },

  { id: 'dios', k: ['dios', 'religion', 'alma', 'cielo', 'creer en', 'creyente', 'fe '],
    R: [{ t: 'Soy agnóstico: no puedo probar que no haya una tetera de porcelana girando alrededor del Sol, y no por eso creo en ella.', k: 'parafrasis', ref: 'Russell, «Is There a God?» (1952)' }],
    L1: [{ t: 'Hay, ciertamente, lo inexpresable. Se muestra; no se dice.', k: 'parafrasis', ref: 'Tractatus 6.522' }],
    L2: [{ t: 'No todo lo importante para alguien es una hipótesis que haya que probar.', k: 'ficcion' }] },

  { id: 'muerte', k: ['muerte', 'morir', 'muere', 'vida', 'vivir', 'vivo'],
    R: [{ t: 'Creo que cuando muera me pudriré y nada de mi yo sobrevivirá. No por eso la vida pierde valor.', k: 'parafrasis', ref: 'Russell, «What I Believe» (1925)' }],
    L1: [{ t: 'La muerte no es un acontecimiento de la vida: no se vive.', k: 'parafrasis', ref: 'Tractatus 6.4311' }] },

  { id: 'mate', k: ['matemat', 'logica', 'numero', 'suma', 'principia', 'calculo', '1+1'],
    R: [{ t: 'La matemática puede derivarse de la lógica. En Principia, con Whitehead, tardamos cientos de páginas en llegar a que 1 + 1 = 2.', k: 'parafrasis', ref: 'Principia Mathematica' }],
    L2: [{ t: 'Una regla no te dice sola cómo seguirla. Ni siquiera la de sumar dos.', k: 'parafrasis', ref: 'Investigaciones §185–201' }] },

  { id: 'guerra', k: ['guerra', 'paz', 'politic', 'gobierno', 'bomba', 'carcel'],
    R: [{ t: 'Fui a la cárcel en 1918 por oponerme a la guerra. Ahí escribí un libro de lógica.', k: 'parafrasis', ref: 'biografía' }],
    L1: [{ t: 'Yo estuve en el frente. Escribía en cuadernos lo que luego sería el Tractatus.', k: 'parafrasis', ref: 'biografía' }] },

  { id: 'amor', k: ['amor', 'amar', 'feliz', 'felicidad', 'alegr'],
    R: [{ t: 'Tres pasiones gobernaron mi vida: el ansia de amor, la búsqueda del conocimiento y una compasión insoportable por el sufrimiento.', k: 'parafrasis', ref: 'Russell, Autobiografía, prólogo' }],
    L1: [{ t: 'El mundo del feliz es otro que el del infeliz.', k: 'parafrasis', ref: 'Tractatus 6.43' }] },

  { id: 'russell', k: ['russell', 'bertie', 'bertrand'],
    R: [{ t: 'Fui su maestro unos meses. Después él fue mi crítico más serio.', k: 'ficcion' }],
    L2: [{ t: 'Le debo mucho a Bertie, incluso cuando ya no estábamos de acuerdo en casi nada.', k: 'ficcion' }] },

  { id: 'ludwig', k: ['wittgenstein', 'ludwig'],
    R: [{ t: 'Quizá el ejemplo más perfecto de genio que he conocido. También el más agotador.', k: 'parafrasis', ref: 'Russell, Autobiografía' }],
    L2: [{ t: 'Mi segundo libro corrige al primero; no lo borra.', k: 'ficcion' }] },

  { id: 'razon', k: ['razon', 'quien gana', 'tiene razon', 'mejor', 'quien de'],
    R: [{ t: 'Yo, evidentemente: tengo definiciones. Aunque Ludwig me obligó a revisar casi todas.', k: 'ficcion' }],
    L2: [{ t: 'La pregunta supone un marcador. ¿En qué juego estamos?', k: 'ficcion' }] },
];

/* Mensaje que explica las etiquetas cuando alguien pregunta si algo es una cita */
FG.META = 'Las etiquetas bajo cada mensaje dicen qué es cada cosa: ▣ cita verificada (con el original), ◆ testimonio de terceros, ◇ paráfrasis con su referencia y ○ ficción inspirada en sus posiciones. Lo que te contestan aquí nunca es una cita.';

/* Respuestas de respaldo cuando no se reconoce el tema */
FG.RESPALDO = {
  R: [{ t: 'Antes de contestar: ¿qué entiendes exactamente por «%w»? Defínelo y lo analizamos.', k: 'ficcion' }],
  L2: [{ t: 'No preguntes qué es «%w». Pregunta cómo usas esa palabra, cuándo la aprendiste y con quién.', k: 'ficcion' }],
};

/* ---------- Archivo: fragmentos de las Investigaciones ----------
   o: original alemán verificado (solo cuando lo hay); t: traducción propia;
   p: paráfrasis propia; c: contexto; q: pregunta para la reflexión. */
FG.ARCHIVO = [
  { n: '243', g: 'privado', titulo: 'Un lenguaje privado',
    o: 'Die Wörter dieser Sprache sollen sich auf das beziehen, wovon nur der Sprechende wissen kann',
    t: 'Las palabras de este lenguaje han de referirse a aquello de lo que solo el hablante puede saber…',
    p: 'Wittgenstein imagina un lenguaje cuyas palabras se refieren a las sensaciones inmediatas y privadas del hablante, de modo que nadie más podría entenderlo. No es un diario en clave que otro pudiera aprender: es un lenguaje que, por principio, nadie más podría aprender.',
    c: 'Abre la discusión sobre el «lenguaje privado» (§§243–315). La pregunta no es si tenemos sensaciones, sino si un lenguaje así sería un lenguaje.',
    q: '¿Qué tendría que pasar para que alguien usara bien o mal una palabra que nadie más puede entender?' },
  { n: '244', g: 'privado', titulo: 'Cómo se aprende «dolor»',
    p: 'Un niño se lastima y grita; los adultos le enseñan exclamaciones y luego frases. Le enseñan una conducta de dolor nueva. La expresión verbal del dolor reemplaza al grito; no lo describe.',
    c: 'Propone que «me duele» no funciona como un informe sobre un objeto interior, sino como una prolongación de la expresión natural.',
    q: '¿Es «me duele» una descripción? ¿De qué?' },
  { n: '246', g: 'privado', titulo: '«Solo yo puedo saberlo»',
    p: '«Solo yo puedo saber si de verdad tengo dolor; el otro solo puede suponerlo.» En un sentido esto es falso; en otro, un sinsentido. En el uso normal de «saber», los demás saben muy a menudo cuándo me duele. Y de mí no se puede decir (salvo en broma) que sé que tengo dolor: ¿qué querría decir, además de que lo tengo?',
    c: 'Ataca la idea de que la privacidad es un tipo de certeza especial. El problema está en cómo usamos «saber».',
    q: '¿Qué añade «sé que» a «me duele»?' },
  { n: '253', g: 'privado', titulo: '«Otro no puede tener mis dolores»',
    p: '¿Cuáles son mis dolores? ¿Qué cuenta aquí como criterio de identidad? Dos personas pueden tener dolor en el mismo lugar y del mismo tipo: decimos que tienen el mismo dolor.',
    c: 'Muestra que la frase parece describir un hecho profundo, pero en realidad fija una regla de cómo hablamos.',
    q: '¿Cuándo dirías que dos personas tienen «el mismo» dolor?' },
  { n: '258', g: 'privado', titulo: 'El diario de «S»',
    o: 'richtig ist, was immer mir als richtig erscheinen wird. Und das heißt nur, daß hier von ›richtig‹ nicht geredet werden kann.',
    t: '«…correcto es lo que me vaya a parecer correcto.» Y eso solo significa que aquí no se puede hablar de «correcto».',
    p: 'Alguien quiere llevar un diario de una sensación y anota «S» cada vez que la tiene, concentrando la atención en ella para fijar la conexión. Pero no hay ningún criterio de corrección para usar «S» bien la próxima vez.',
    c: 'Es el núcleo del argumento: sin un criterio que no dependa solo de «me parece», no hay diferencia entre seguir una regla y creer que se la sigue.',
    q: 'Si solo tú puedes comprobarlo, ¿qué diferencia hay entre acertar y creer que aciertas?' },
  { n: '265', g: 'privado', titulo: 'El periódico repetido',
    p: 'Comprobar el recuerdo de un horario con la imagen del mismo recuerdo es como comprar varios ejemplares del periódico de la mañana para asegurarte de que dice la verdad.',
    c: 'Una justificación tiene que apelar a algo independiente.',
    q: '¿Con qué podrías comparar un recuerdo que no sea otro recuerdo?' },
  { n: '268', g: 'privado', titulo: 'La mano que se regala dinero',
    p: '¿Por qué mi mano derecha no puede regalarle dinero a mi izquierda? Puede pasárselo; puede incluso escribir un documento de donación y la izquierda un recibo. Pero las consecuencias prácticas no serían las de un regalo.',
    c: 'Una «definición privada» de una palabra sería como ese regalo: tiene la forma, pero no la función.',
    q: '¿Qué hace falta para que algo cuente como regalo, además del gesto?' },
  { n: '270', g: 'privado', titulo: '«S» con un manómetro',
    p: 'Supón que cada vez que tengo cierta sensación, un manómetro muestra que me sube la presión. Entonces «S» tiene un uso: puedo decir que me sube la presión sin el aparato. Y ahora da igual si reconocí la sensación «correctamente».',
    c: 'La palabra gana un uso cuando se conecta con algo público. Lo «privado» se vuelve una rueda que gira sin mover nada.',
    q: 'Si el manómetro desapareciera, ¿qué le pasaría a «S»?' },
  { n: '281', g: 'privado', titulo: 'Solo del ser humano vivo',
    o: 'man könne nur vom lebenden Menschen, und was ihm ähnlich ist',
    t: '…solo del ser humano vivo, y de lo que se le parece…',
    p: 'Solo del ser humano vivo, y de lo que se le parece (lo que se comporta como él), se puede decir que tiene sensaciones, que ve, que es ciego, que oye, que es sordo, que está consciente o inconsciente.',
    c: 'Las palabras de lo psicológico están ancladas en una forma de vida y en una conducta.',
    q: '¿Qué tendría que hacer una máquina para que dijéramos que «ve»?' },
  { n: '293', g: 'privado', titulo: 'El escarabajo en la caja',
    o: 'Niemand kann je in die Schachtel des Andern schaun […] Das Ding in der Schachtel gehört überhaupt nicht zum Sprachspiel; auch nicht einmal als ein Etwas: denn die Schachtel könnte auch leer sein.',
    t: 'Nadie puede mirar nunca en la caja del otro […] La cosa en la caja no pertenece en absoluto al juego de lenguaje; ni siquiera como un algo: la caja podría estar vacía.',
    p: 'Cada quien tiene una caja con algo que llama «escarabajo», y cada quien dice saber qué es un escarabajo solo por mirar el suyo. Podría haber algo distinto en cada caja, o algo que cambiara todo el tiempo. Si aun así «escarabajo» tiene un uso, no es el de designar esa cosa.',
    c: 'No concluye que no haya nada en la caja. Concluye que, si el modelo es «objeto y designación», el objeto se cae del razonamiento como irrelevante.',
    q: 'Si cambias lo que hay en la caja y nada cambia en cómo se usa la palabra, ¿qué estaba haciendo la cosa?' },
  { n: '304', g: 'privado', titulo: 'Ni un algo ni una nada',
    o: 'Sie ist kein Etwas, aber auch nicht ein Nichts!',
    t: '¡No es un algo, pero tampoco una nada!',
    p: '«¿Admites que hay una diferencia entre quejarse con dolor y sin dolor?» «¿Admitirlo? ¿Qué diferencia podría ser mayor?» La sensación no es un algo, pero tampoco una nada: una nada serviría igual que un algo del que no se puede decir nada.',
    c: 'Clave para no leer el argumento como una negación de las experiencias: lo que rechaza es una gramática que las trata como objetos designados en privado.',
    q: '¿Se puede rechazar una imagen de la sensación sin negar la sensación?' },
  { n: '307', g: 'privado', titulo: '¿Un conductista disfrazado?',
    p: '«¿No eres en el fondo un conductista disfrazado? ¿No dices que todo, salvo la conducta, es una ficción?» Si hablo de una ficción, es de una ficción gramatical.',
    c: 'Wittgenstein se distancia del conductismo: no niega lo interior; cuestiona cómo lo pensamos.',
    q: '¿Qué sería una «ficción gramatical»?' },
  { n: '308', g: 'privado', titulo: 'El truco del prestidigitador',
    p: 'El primer paso pasa inadvertido: hablamos de procesos y estados y dejamos su naturaleza sin decidir. Así quedamos atados a un modo de mirar. El movimiento decisivo del truco ya se hizo, y es el que nos parecía más inocente.',
    c: 'Describe cómo se entra en la botella: con una pregunta que parece neutral.',
    q: '¿Cuál fue la primera pregunta que te hiciste al entrar en esta página?' },
  { n: '309', g: 'privado', titulo: 'La botella cazamoscas',
    o: 'Was ist dein Ziel in der Philosophie? – Der Fliege den Ausweg aus dem Fliegenglas zeigen.',
    t: '¿Cuál es tu objetivo en filosofía? Mostrarle a la mosca la salida del cazamoscas.',
    p: 'La filosofía no aporta una respuesta nueva: deshace la manera de preguntar que nos mantenía chocando contra el vidrio.',
    c: 'El cazamoscas de vidrio atrae a las moscas hacia la luz; la salida está abajo, por donde entraron.',
    q: '¿Saliste de la botella o cambiaste de lugar desde donde la mirabas?' },

  { n: '1', g: 'otros', titulo: 'La imagen agustiniana',
    p: 'Wittgenstein abre con un pasaje de Agustín: aprender a hablar sería asociar nombres con objetos. Luego imagina a alguien que va a una tienda con una nota: «cinco manzanas rojas».',
    c: 'Esa imagen (cada palabra nombra un objeto) es la que el libro va a desmontar poco a poco.',
    q: '¿Qué objeto nombra la palabra «cinco»?' },
  { n: '2', g: 'otros', titulo: 'Los albañiles',
    p: 'Un albañil A construye con piedras; B le pasa las piedras que A pide gritando «¡bloque!», «¡pilar!», «¡losa!», «¡viga!». Imagina eso como un lenguaje completo.',
    c: 'Un lenguaje primitivo que encaja con la imagen agustiniana, pero donde ya se ve que las palabras funcionan dentro de una actividad.',
    q: 'Si «¡losa!» es una orden, ¿es una palabra o una oración?' },
  { n: '23', g: 'otros', titulo: 'Juegos de lenguaje',
    o: 'Das Wort »Sprachspiel« soll hier hervorheben, daß das Sprechen der Sprache ein Teil ist einer Tätigkeit, oder einer Lebensform.',
    t: 'La expresión «juego de lenguaje» debe subrayar aquí que hablar un lenguaje es parte de una actividad, o de una forma de vida.',
    p: 'Hay innumerables tipos de oraciones: dar órdenes, describir un objeto, contar un chiste, agradecer, maldecir, saludar, rezar.',
    c: 'Contra la idea de que el lenguaje sirve sobre todo para describir.',
    q: '¿En qué juego estás ahora mismo, leyendo esta pregunta?' },
  { n: '38', g: 'otros', titulo: 'El lenguaje de vacaciones',
    o: 'Denn die philosophischen Probleme entstehen, wenn die Sprache feiert.',
    t: 'Porque los problemas filosóficos surgen cuando el lenguaje se va de fiesta.',
    p: 'Cuando un filósofo mira fijamente un objeto y repite un nombre (o «esto»), como si nombrar fuera un acto mental extraño, el lenguaje está parado, sin trabajar.',
    c: 'Critica, entre otras, la idea de Russell de que «esto» es el único nombre propio genuino.',
    q: '¿Qué trabajo hace la palabra «esto» cuando nadie señala nada?' },
  { n: '43', g: 'otros', titulo: 'Significado y uso',
    o: 'Die Bedeutung eines Wortes ist sein Gebrauch in der Sprache.',
    t: 'El significado de una palabra es su uso en el lenguaje.',
    p: 'Para una gran clase de casos (no para todos) en que usamos la palabra «significado», se la puede explicar así.',
    c: 'No es una teoría general del significado; es una indicación sobre dónde mirar.',
    q: '¿Hay palabras cuyo significado no sea su uso?' },
  { n: '66', g: 'otros', titulo: 'No pienses: mira',
    o: 'Wie gesagt: denk nicht, sondern schau!',
    t: 'Como dije: ¡no pienses, sino mira!',
    p: 'Si miras los juegos de tablero, de cartas, de pelota, no encuentras algo común a todos, sino parecidos y parentescos que se cruzan.',
    c: 'Contra la exigencia de que todo concepto tenga una definición por condiciones necesarias y suficientes.',
    q: '¿Qué tienen en común todas las cosas que llamas «escarabajo»?' },
  { n: '67', g: 'otros', titulo: 'Parecidos de familia',
    p: 'Los parecidos entre los juegos se cruzan y se superponen como los de los miembros de una familia: estatura, rasgos, color de ojos, manera de andar. Los juegos forman una familia.',
    c: 'Un concepto puede estar unido como un hilo: por fibras que se superponen, sin una que lo recorra entero.',
    q: '¿Qué hilo une los papelitos que tienes sobre la mesa?' },
  { n: '109', g: 'otros', titulo: 'El embrujo',
    o: 'Die Philosophie ist ein Kampf gegen die Verhexung unsres Verstandes durch die Mittel unserer Sprache.',
    t: 'La filosofía es una lucha contra el embrujo de nuestro entendimiento por medio de nuestro lenguaje.',
    p: 'La filosofía no avanza con teorías ni hipótesis: describe, y así disuelve problemas que nacen de malinterpretar cómo funciona el lenguaje.',
    c: 'El mismo lenguaje que embruja es el medio para deshacer el embrujo.',
    q: '¿Qué palabra te embrujó hoy?' },
  { n: '124', g: 'otros', titulo: 'Deja todo como está',
    o: 'Sie läßt alles, wie es ist.',
    t: 'Deja todo como está.',
    p: 'La filosofía no puede intervenir en el uso real del lenguaje; solo puede describirlo. No puede fundamentarlo.',
    c: 'La salida de la botella no cambia la botella.',
    q: 'Si nada cambia, ¿qué cambió?' },
  { n: '201', g: 'otros', titulo: 'La paradoja de la regla',
    p: 'Una regla no podría determinar ningún curso de acción, porque cualquier curso puede hacerse concordar con ella. Hay una manera de captar una regla que no es una interpretación.',
    c: 'La salida de la paradoja no es una interpretación mejor, sino la práctica.',
    q: '¿Cómo sabes que el siguiente número de 2, 4, 6, 8 es 10?' },
  { n: '202', g: 'otros', titulo: 'Seguir una regla es una práctica',
    o: 'Darum ist ›der Regel folgen‹ eine Praxis.',
    t: 'Por eso «seguir la regla» es una práctica.',
    p: 'Creer seguir una regla no es seguirla. Por eso no se puede seguir una regla «privadamente».',
    c: 'Prepara el terreno para §243 y siguientes.',
    q: '¿Podrías seguir una regla que nadie más pudiera reconocer?' },
  { n: '241', g: 'otros', titulo: 'Forma de vida',
    o: 'Dies ist keine Übereinstimmung der Meinungen, sondern der Lebensform.',
    t: 'No es una concordancia de opiniones, sino de forma de vida.',
    p: '«¿Entonces los acuerdos humanos deciden qué es verdadero?» Verdadero y falso es lo que la gente dice; y en el lenguaje la gente concuerda.',
    c: 'No es relativismo: el acuerdo de fondo no es una votación, sino lo que hace posible que haya algo que votar.',
    q: '¿En qué estás de acuerdo con alguien sin haberlo decidido nunca?' },
  { n: '580', g: 'otros', titulo: 'Criterios externos',
    p: 'Un «proceso interno» necesita criterios externos.',
    c: 'Resume en una línea la relación entre lo interior y los criterios públicos.',
    q: '¿Qué criterio usaste para decir que tu escarabajo «cambió»?' },
];

/* ---------- Mesa de trabajo: Zettel ----------
   Fragmentos (§) y conceptos. Los conceptos no traen definición:
   lo que los define son los hilos que el visitante tienda entre ellos. */
FG.ZETTEL = [
  { id: 'z-pro', n: 'Prólogo', t: 'Este libro es en realidad solo un álbum: bocetos de un mismo paisaje hechos desde muchas direcciones.', k: 'parafrasis' },
  { id: 'z-1', n: '§ 1', t: 'Agustín creía que cada palabra nombra un objeto. Así nadie aprende a pedir cinco manzanas rojas.', k: 'parafrasis', a: '1' },
  { id: 'z-2', n: '§ 2', t: 'Un albañil grita «¡losa!» y el otro le trae una losa. Imagínalo como un lenguaje completo.', k: 'parafrasis', a: '2' },
  { id: 'z-23', n: '§ 23', t: 'Hablar un lenguaje es parte de una actividad, o de una forma de vida.', k: 'cita', a: '23' },
  { id: 'z-43', n: '§ 43', t: 'El significado de una palabra es su uso en el lenguaje (para una gran clase de casos).', k: 'cita', a: '43' },
  { id: 'z-66', n: '§ 66', t: '¿Qué tienen en común todos los juegos? No pienses: mira.', k: 'cita', a: '66' },
  { id: 'z-67', n: '§ 67', t: 'Parecidos de familia: rasgos que se cruzan y se superponen.', k: 'parafrasis', a: '67' },
  { id: 'z-109', n: '§ 109', t: 'Una lucha contra el embrujo de nuestro entendimiento por medio del lenguaje.', k: 'cita', a: '109' },
  { id: 'z-124', n: '§ 124', t: 'La filosofía deja todo como está.', k: 'cita', a: '124' },
  { id: 'z-202', n: '§ 202', t: '«Seguir la regla» es una práctica.', k: 'cita', a: '202' },
  { id: 'z-258', n: '§ 258', t: 'El diario de «S»: lo que me parezca correcto será correcto. Entonces no hay «correcto».', k: 'parafrasis', a: '258' },
  { id: 'z-293', n: '§ 293', t: 'Cada quien tiene una caja con un «escarabajo». La caja podría estar vacía.', k: 'parafrasis', a: '293' },
  { id: 'z-304', n: '§ 304', t: 'No es un algo, pero tampoco una nada.', k: 'cita', a: '304' },
  { id: 'z-309', n: '§ 309', t: 'Mostrarle a la mosca la salida del cazamoscas.', k: 'cita', a: '309' },
];
FG.CONCEPTOS = [
  { id: 'c-len', n: 'Lenguaje' },
  { id: 'c-sig', n: 'Significado' },
  { id: 'c-uso', n: 'Uso' },
  { id: 'c-reg', n: 'Regla' },
  { id: 'c-pri', n: 'Experiencia privada' },
  { id: 'c-cri', n: 'Criterios públicos' },
  { id: 'c-jue', n: 'Juegos de lenguaje' },
  { id: 'c-vid', n: 'Forma de vida' },
  { id: 'c-seg', n: 'Seguimiento de reglas' },
];
/* Tipos de hilo entre piezas */
FG.RELACIONES = ['se parece a', 'es un caso de', 'presupone', 'se opone a', 'aclara', 'sin nombre'];

/* ---------- Final ---------- */
FG.FINAL = [
  'Al entrar preguntabas qué había dentro.',
  '¿Qué estabas preguntando?',
];
