# Puts the game together into one file, index.html. Run:  python build.py
# Nothing to install. Your settings are in settings.js, the words for chats are in card.html
import base64, os
HERE = os.path.dirname(os.path.abspath(__file__))

def read(*p):
    with open(os.path.join(HERE, *p), encoding='utf-8') as f:
        return f.read()

def page(head, card):
    with open(os.path.join(HERE, 'src', 'f.woff2'), 'rb') as f:
        font = base64.b64encode(f.read()).decode()
    planck = read('src', 'planck.min.js').split('//# sourceMappingURL')[0].replace('</script', '<\\/script')
    s = read('src', 'page.html')
    for mark, text in (('__CARD__', card), ('__SETTINGS__', head), ('__FONT__', font), ('__PLANCK__', planck), ('__CORE__', read('src', 'core.js')), ('__AIR__', read('src', 'air.js')), ('__UI__', read('src', 'ui.js'))):
        s = s.replace(mark, text, 1)
    return s

def write(path, s):
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(s)

if __name__ == '__main__':
    write(os.path.join(HERE, 'index.html'), page('<script>\n' + read('settings.js') + '</script>\n', read('card.html')))
    print('done: index.html')
