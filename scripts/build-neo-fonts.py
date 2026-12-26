"""Regenerate the offline fonts with fonttools[woff] and Glow Sans SC 0.93."""
import sys
from pathlib import Path

from fontTools import subset
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
neo = root / 'src/neo'
dest = neo / 'fonts'
dest.mkdir(exist_ok=True)
source = Path(sys.argv[1]).expanduser() if len(sys.argv) > 1 else Path.home() / 'Library/Fonts'
files = [root / 'neo.html', root / 'scripts/build-neo-demo.mjs', *neo.glob('*.ts'), *neo.glob('*.css')]
chars = set(''.join(f.read_text(encoding='utf8') for f in files))
chars.update(chr(i) for i in range(32, 127))
chars.update('一二三四五六七八九十周日月年星期今天早晚午…·，。？！：—％')

for style in ('Regular', 'Book', 'Medium', 'Bold'):
    path = source / f'GlowSansSC-Normal-{style}.otf'
    font = TTFont(path, recalcTimestamp=False)
    weight = font['OS/2'].usWeightClass
    # Keep the small menu and offline demo independent of the editable CJK fonts.
    opts = subset.Options()
    opts.name_IDs = ['*']
    opts.name_languages = ['*']
    opts.layout_features = ['ccmp', 'liga']
    cutter = subset.Subsetter(options=opts)
    cutter.populate(text=''.join(sorted(chars)))
    cutter.subset(font)
    # Source digits are proportional. Add a tabular advance only when requested
    # by the UI. User-entered text keeps the source's original positioning.
    numbers = [font.getBestCmap()[i] for i in range(48, 58)]
    width = max(font['hmtx'][g][0] for g in numbers)
    rules = []
    for g in numbers:
        extra = width - font['hmtx'][g][0]
        rules.append(f'pos {g} <{extra // 2} 0 {extra} 0>;')
    addOpenTypeFeaturesFromString(font, 'feature tnum { ' + ' '.join(rules) + ' } tnum;', tables=['GPOS'])
    for r in font['name'].names:
        name = {1: 'Yuzu UI ' + style, 2: 'Regular', 3: 'Yuzu UI 0.93 ' + style,
                4: 'Yuzu UI ' + style, 6: 'YuzuUI-' + style, 16: 'Yuzu UI', 17: style}.get(r.nameID)
        if name:
            r.string = name.encode(r.getEncoding())
    cff = font['CFF '].cff
    cff.fontNames = ['YuzuUI-' + style]
    cff.topDictIndex[0].FamilyName = 'Yuzu UI'
    cff.topDictIndex[0].FullName = 'Yuzu UI ' + style
    font.flavor = 'woff2'
    font.save(dest / f'ui-{weight}.woff2')
    if weight in (400, 500):
        original = TTFont(path, recalcTimestamp=False)
        original.flavor = 'woff2'
        original.save(dest / f'text-{weight}.woff2')
    print(style, weight, flush=True)
