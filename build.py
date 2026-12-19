"""Rebuild index.html from the files next to this script. Run: python3 build.py"""
import os
here=os.path.dirname(os.path.abspath(__file__)); s=lambda f:open(os.path.join(here,f),encoding='utf8').read()
data=s('data.json').replace('</','<\\/')
js='\n'.join(s(f'app{i}.js') for i in range(1,5))
html=('<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
 '<title>French 5000: study app</title><style>'+s('style.css')+'</style></head><body><div id="app"></div>\n<script>const D='+data+';</script>\n<script>'+js+'\n</script></body></html>')
open(os.path.join(here,'index.html'),'w',encoding='utf8').write(html); print('index.html',len(html),'bytes')
