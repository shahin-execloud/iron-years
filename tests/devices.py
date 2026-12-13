"""Welcome-screen checks on an emulated iPhone and Android phone.

Checks that the iPhone install tip shows on iPhone only, that the welcome screen
does not mix languages, and that no JavaScript errors occur. See tests/README.md.
"""
import os, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
URL = os.environ.get('IRON_YEARS_URL', 'http://127.0.0.1:8765/')
SHOTS = os.path.join(HERE, 'screenshots')
os.makedirs(SHOTS, exist_ok=True)
CHROME = os.environ.get('CHROME_PATH')
LAUNCH = {'executable_path': CHROME} if CHROME else {}

# Reuse the language-mixing checker from the main suite.
PURITY = open(os.path.join(HERE, 'suite.py'), encoding='utf-8').read().split('PURITY="""')[1].split('"""')[0].replace('\\\\', '\\')

failed = []
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)
    for lang, loc in [('fa', 'fa-IR'), ('en', 'en-GB')]:
        ctx = b.new_context(**p.devices['iPhone 13'], locale=loc)
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL); pg.wait_for_timeout(500)
        shown = pg.is_visible('.note')
        mixed = pg.evaluate(PURITY, lang)
        print(f'iPhone {lang}: install tip shown = {shown}, mixed text = {mixed}')
        if not shown: failed.append(f'iPhone {lang}: install tip missing')
        if mixed: failed.append(f'iPhone {lang}: mixed-language text {mixed}')
        pg.screenshot(path=os.path.join(SHOTS, f'iphone-{lang}.png')); ctx.close()
    ctx = b.new_context(**p.devices['Pixel 7'])
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(400)
    android_tip = pg.is_visible('.note')
    print(f'Android: iPhone tip shown = {android_tip} (should be False)')
    if android_tip: failed.append('Android: iPhone install tip shown')
    b.close()

if errs: failed.append(f'JavaScript errors: {errs}')
print('FAILED: ' + '; '.join(failed) if failed else 'All device checks passed')
sys.exit(1 if failed else 0)
