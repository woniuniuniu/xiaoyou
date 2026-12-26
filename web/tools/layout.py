import os
root=os.environ['w']
format='UDZO'
size='74M'
files=[os.path.join(root,s) for s in ['小柚.app']]
symlinks={'Applications':'/Applications'}
icon=os.path.join(root,'小柚.app/Contents/Resources/neo.icns')
background=os.path.join(root,'cover.tiff')
window_rect=((260,135),(680,326))
icon_size=80
text_size=13
icon_locations={'小柚.app':(181,196),'Applications':(499,196)}
default_view='icon-view'
