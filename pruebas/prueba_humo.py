"""Prueba de humo de FLIEGENGLAS.exe.

Recorre la experiencia completa en un navegador real (Chromium, vía Playwright)
y falla si algo no responde o si aparece un error en la consola.

Uso (desde la raíz del repositorio):
    pip install playwright && playwright install chromium
    python3 pruebas/prueba_humo.py            # sirve la carpeta y la prueba
    CHROME=/ruta/a/chrome python3 pruebas/prueba_humo.py

Las capturas quedan en pruebas/capturas/ (no se suben al repositorio).
"""
import http.server, json, os, socketserver, sys, threading, time
from functools import partial
from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAPS = os.path.join(RAIZ, 'pruebas', 'capturas')
os.makedirs(CAPS, exist_ok=True)
PUERTO = 8799
fallos, errores = [], []


def ok(cond, msg):
    print(('  ✓ ' if cond else '  ✗ ') + msg)
    if not cond:
        fallos.append(msg)


def servir():
    h = partial(http.server.SimpleHTTPRequestHandler, directory=RAIZ)
    h.log_message = lambda *a: None
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', PUERTO), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def vigilar(pg, nombre):
    pg.on('pageerror', lambda e: errores.append(f'{nombre}: {e}'))
    pg.on('console', lambda m: m.type == 'error' and 'favicon' not in m.text and 'net::' not in m.text and errores.append(f'{nombre}: {m.text}'))


def dbg(pg, expr):
    return pg.evaluate(f'() => FG_DEBUG.{expr}')


def salir(pg):
    """Guía la mosca hacia abajo por el centro de la botella hasta salir por el embudo."""
    b = dbg(pg, 'B')
    x = b['cx']
    y = b['top'] + b['h'] * .4
    while y < b['bottom'] + 90:
        pg.mouse.move(x, y)
        pg.wait_for_timeout(90)
        y += 16
    pg.wait_for_timeout(1600)


def main():
    srv = servir()
    url = f'http://127.0.0.1:{PUERTO}/index.html'
    with sync_playwright() as p:
        kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
        nav = p.chromium.launch(**kw)

        print('1. Carga y fase 1')
        ctx = nav.new_context(viewport={'width': 1440, 'height': 900})
        pg = ctx.new_page(); vigilar(pg, 'escritorio')
        pg.goto(url); pg.wait_for_timeout(1500)
        ok('Fase 1/5' in pg.inner_text('#fase'), 'empieza en la fase 1')
        ok(dbg(pg, 'running'), 'el bucle de animación corre')
        ok(pg.get_attribute('.box.me', 'aria-disabled') == 'true', 'las cajas empiezan bloqueadas')

        print('2. Salida de la botella (fase 2)')
        salir(pg)
        ok(dbg(pg, 'P.escaped'), 'la mosca salió de la botella')
        ok(dbg(pg, 'P.phase') >= 2, 'pasa a la fase 2')
        ok(pg.get_attribute('.box.me', 'aria-disabled') == 'false', 'las cajas se desbloquean')
        pg.wait_for_timeout(1800); pg.screenshot(path=f'{CAPS}/01_salida.png')

        print('3. Tu caja y preguntas (fase 3)')
        pg.click('.box.me'); pg.wait_for_timeout(300)
        ok(pg.is_visible('#mine'), 'tu caja se abre')
        pg.fill('#din', 'negro con seis patas'); pg.press('#din', 'Enter'); pg.wait_for_timeout(1700)
        ok(pg.locator('#preg-l li').count() >= 1, 'aparece la primera pregunta')
        ok(dbg(pg, 'P.phase') >= 3, 'pasa a la fase 3')
        pg.click('#b-vaciar'); pg.wait_for_timeout(700)
        pg.click('#juego button:has-text("No sé")'); pg.wait_for_timeout(200)
        pg.click('#b-vaciar'); pg.wait_for_timeout(200)
        pg.click('#b-comp'); pg.wait_for_timeout(200)
        pg.click('#juego button:has-text("No puedo saberlo")'); pg.wait_for_timeout(200)
        pg.click('#juego button:has-text("Pasarle la caja")'); pg.wait_for_timeout(200)
        for _ in range(14):
            if pg.locator('#preg-l li').count() >= 4:
                break
            pg.click('#b-mirar'); pg.wait_for_timeout(120)
        ok(pg.locator('#preg-l li').count() == 4, 'aparecen las cuatro preguntas')
        pg.screenshot(path=f'{CAPS}/02_caja.png')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        ok(pg.is_hidden('#mine'), 'Esc cierra tu caja')
        pg.click('.box[data-o="A"]'); pg.wait_for_timeout(300)
        ok(pg.locator('.win.pop').count() >= 1, 'la caja de otro muestra solo lo que dice')
        pg.keyboard.press('Escape')

        print('4. Archivo')
        pg.click('#b-arch'); pg.wait_for_timeout(300)
        ok(pg.is_visible('#arch'), 'el archivo se abre')
        n_priv = pg.locator('#arch-l button').count()
        ok(n_priv >= 10, f'§243–315: {n_priv} fragmentos')
        ok('cita verificada' in pg.inner_text('#arch-f').lower(), 'la ficha distingue la cita verificada')
        pg.focus('#arch-l button[aria-current="true"]'); pg.keyboard.press('ArrowDown'); pg.wait_for_timeout(100)
        ok('244' in pg.inner_text('#arch-f h3'), 'flecha abajo navega entre fragmentos')
        pg.click('#tab-o'); pg.wait_for_timeout(100)
        ok(pg.locator('#arch-l button').count() >= 8, 'pestaña de otros parágrafos')
        pg.screenshot(path=f'{CAPS}/03_archivo.png')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        ok(pg.is_hidden('#arch'), 'Esc cierra el archivo')

        print('5. Mesa de Zettel, hilos y fase 4')
        pg.click('#ztb'); pg.wait_for_timeout(1600)
        ok(pg.locator('.zettel:not(.gone)').count() == 23, '23 piezas sobre la mesa')
        z = pg.locator('.zettel[data-id="z-43"]'); bb = z.bounding_box()
        pg.mouse.move(bb['x'] + 20, bb['y'] + 30); pg.mouse.down(); pg.mouse.move(bb['x'] + 160, bb['y'] + 90, steps=8); pg.mouse.up(); pg.wait_for_timeout(400)
        nb = z.bounding_box(); ok(abs(nb['x'] - bb['x']) > 80, 'se puede arrastrar un papelito')
        pg.click('#m-hilo')
        for a, b in (('z-43', 'c-uso'), ('z-293', 'c-pri')):
            pg.focus(f'.zettel[data-id="{a}"]'); pg.keyboard.press('Enter'); pg.wait_for_timeout(150)
            pg.focus(f'.zettel[data-id="{b}"]'); pg.keyboard.press('Enter'); pg.wait_for_timeout(250)
            ok(pg.is_visible('#relmenu'), 'con el teclado se eligen dos piezas y aparece el menú de relaciones')
            pg.locator('#rel-l button').first.click(); pg.wait_for_timeout(200)
        ok(dbg(pg, 'mesa.links.length') == 2, 'se tendieron dos hilos')
        ok(pg.locator('#hilos line').count() == 2, 'los hilos se dibujan')
        ok('hilos: 1' in pg.inner_text('.zettel[data-id="c-uso"]'), 'el concepto cuenta sus hilos')
        ok(dbg(pg, 'P.phase') >= 4, 'pasa a la fase 4')
        pg.wait_for_timeout(500)
        guardado = pg.evaluate("() => JSON.parse(localStorage.getItem('fliegenglas:mesa:v1'))")
        ok(guardado and len(guardado['links']) == 2, 'la mesa se guarda en localStorage')
        pg.focus('.zettel[data-id="c-len"]'); pg.keyboard.press('ArrowRight'); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(350)
        pg.screenshot(path=f'{CAPS}/04_mesa.png')
        pg.click('#m-hilo')

        print('6. Final (fase 5): cruzar la botella de puntos')
        pg.click('#ztb'); pg.wait_for_timeout(300)
        b = dbg(pg, 'B')
        for k in range(40):
            pg.mouse.move(b['cx'] - b['w'] * .9 + k * b['w'] * .05, b['top'] + b['h'] * .5); pg.wait_for_timeout(70)
            if dbg(pg, 'P.final'):
                break
        pg.wait_for_timeout(5200)
        ok(dbg(pg, 'P.final') and dbg(pg, 'P.phase') == 5, 'llega a la fase 5')
        ok(pg.is_visible('#final') and '?' in pg.inner_text('#fin2'), 'termina con una pregunta abierta')
        pg.screenshot(path=f'{CAPS}/05_final.png')
        pg.click('#fin-seguir')

        print('7. Chat y etiquetas')
        if pg.is_hidden('#chat'):
            pg.click('#b-chat')
        pg.wait_for_timeout(2500)
        ok(pg.locator('#msgs .tag').count() >= 1, 'los mensajes llevan etiqueta de procedencia')
        pg.fill('#chin', '¿Qué es una regla?'); pg.press('#chin', 'Enter'); pg.wait_for_timeout(7000)
        txt = pg.inner_text('#msgs')
        ok('201' in txt or 'práctica' in txt or 'regla' in txt.lower(), 'responde con contexto (reglas)')
        pg.fill('#chin', '¿por qué?'); pg.press('#chin', 'Enter'); pg.wait_for_timeout(7000)
        pg.fill('#chin', '¿Eso es una cita textual?'); pg.press('#chin', 'Enter'); pg.wait_for_timeout(2500)
        ok('nunca es una cita' in pg.inner_text('#msgs'), 'explica las etiquetas cuando se pregunta por las citas')
        pg.screenshot(path=f'{CAPS}/06_chat.png')

        print('8. Pestaña oculta y teclado')
        pg.evaluate("() => { Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); document.dispatchEvent(new Event('visibilitychange')); }")
        ok(not dbg(pg, 'running'), 'la animación se detiene con la pestaña oculta')
        pg.evaluate("() => { Object.defineProperty(document,'hidden',{configurable:true,get:()=>false}); document.dispatchEvent(new Event('visibilitychange')); }")
        pg.wait_for_timeout(100)
        ok(dbg(pg, 'running'), 'y se reanuda al volver')
        pg.keyboard.press('Escape'); pg.evaluate('() => document.activeElement.blur()')
        f0 = dbg(pg, 'fly')
        for _ in range(12):
            pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(40)
        pg.wait_for_timeout(600)
        ok(dbg(pg, 'fly')['x'] > f0['x'] + 40, 'las flechas mueven la mosca')
        ctx.close()

        print('9. Recuperar y restablecer la mesa')
        ctx2 = nav.new_context(viewport={'width': 1440, 'height': 900})
        pg = ctx2.new_page(); vigilar(pg, 'recarga')
        pg.goto(url); pg.wait_for_timeout(300)
        pg.evaluate("(d) => localStorage.setItem('fliegenglas:mesa:v1', d)", json.dumps(guardado))
        pg.reload(); pg.wait_for_timeout(1500)
        ok(pg.locator('#hilos line').count() == 2, 'al volver, la mesa y sus hilos se recuperan')
        pg.click('#m-reset'); pg.wait_for_timeout(200)
        pg.click('.win.pop button:has-text("Restablecer")'); pg.wait_for_timeout(500)
        ok(dbg(pg, 'mesa.links.length') == 0 and pg.locator('#hilos line').count() == 0, 'restablecer quita los hilos')
        ctx2.close()

        print('10. Movimiento reducido')
        ctx3 = nav.new_context(viewport={'width': 1280, 'height': 800}, reduced_motion='reduce')
        pg = ctx3.new_page(); vigilar(pg, 'reducido')
        pg.goto(url); pg.wait_for_timeout(1000)
        ok(pg.locator('.cur').count() == 0, 'sin cursores falsos')
        salir(pg)
        ok(dbg(pg, 'P.escaped'), 'la salida funciona sin animaciones')
        pg.screenshot(path=f'{CAPS}/07_reducido.png')
        ctx3.close()

        print('11. Celular')
        ctx4 = nav.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        pg = ctx4.new_page(); vigilar(pg, 'celular')
        pg.goto(url); pg.wait_for_timeout(1500)
        ok(pg.evaluate('() => document.documentElement.scrollWidth <= innerWidth + 1'), 'no hay desbordamiento horizontal')
        pg.screenshot(path=f'{CAPS}/08_celular.png')
        pg.tap('#b-arch'); pg.wait_for_timeout(300)
        ok(pg.is_visible('#arch'), 'el archivo se abre con el dedo')
        pg.screenshot(path=f'{CAPS}/09_celular_archivo.png')
        pg.tap('#archx'); pg.tap('#ztb'); pg.wait_for_timeout(1500)
        t = pg.locator('.zettel[data-id="z-309"] b'); bb = t.bounding_box()
        pg.touchscreen.tap(bb['x'] + 5, bb['y'] + 5); pg.wait_for_timeout(120); pg.touchscreen.tap(bb['x'] + 5, bb['y'] + 5); pg.wait_for_timeout(300)
        ok('cut' in (pg.get_attribute('.zettel[data-id="z-309"]', 'class') or ''), 'doble toque recorta un papelito')
        pg.screenshot(path=f'{CAPS}/10_celular_mesa.png')
        ctx4.close()
        nav.close()
    srv.shutdown()

    print()
    ok(not errores, 'sin errores en la consola' + ('' if not errores else ': ' + ' | '.join(errores[:5])))
    print(f'\n{"TODO BIEN" if not fallos else str(len(fallos)) + " FALLO(S)"}')
    sys.exit(1 if fallos else 0)


if __name__ == '__main__':
    main()
