"""Build small Glow Sans subsets for this static site. Requires fonttools and brotli."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
text = ''.join(Path('site/'+name).read_text() for name in ('index.html','desk-2.js'))
for weight in ['Bold','Regular']:
    font = TTFont(Path.home()/f'Library/Fonts/GlowSansSC-Normal-{weight}.otf')
    opts = subset.Options()
    opts.desubroutinize = True
    sub = subset.Subsetter(options=opts)
    sub.populate(text=text+''.join(chr(i) for i in range(32,127)))
    sub.subset(font)
    # This CID font carries unused outer subroutines even after inlining.
    top = font['CFF '].cff.topDictIndex[0]
    if hasattr(top,'FDArray'):
        top.rawDict.pop('Private',None)
        vars(top).pop('Private',None)
        for fd in top.FDArray:
            private = getattr(fd,'Private',None)
            if private:
                private.rawDict.pop('Subrs',None)
                vars(private).pop('Subrs',None)
    font.flavor='woff2'
    font.save('site/assets/glow-'+weight.lower()+'.woff2')
