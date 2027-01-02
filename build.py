#!/usr/bin/env python3
"""Builds dist/civilized-dev.html (dev panel on) and dist/civilized.html (dev panel stripped)."""
import json,re,glob,sys
J=lambda p:json.dumps(json.load(open(p,encoding='utf8')),ensure_ascii=False,separators=(',',':'))
av=json.load(open('assets/av.json')); av.pop('hair',None)
parts=[open(f,encoding='utf8').read() for f in sorted(glob.glob('src/*.js'))]
import base64
ATL=json.load(open('assets/atlas.json'))
js='\n'.join(parts)
data=f"const ATL={json.dumps(ATL)};\nconst AV={json.dumps(av,separators=(',',':'))};\nconst HAIR={J('assets/hair.json')};\nconst BEARD={J('assets/beard.json')};\nconst WORLD={J('assets/world.json')};\nconst SHAPES={J('assets/shapes.json')};\nconst NAMES={J('data/names.json')};\nconst LANGS={J('data/langs.json')};\nconst DIAL={J('data/dialects.json')};\n"
data+='const NOSTRA="data:image/webp;base64,%s";\n'%base64.b64encode(open('assets/nostradamus.webp','rb').read()).decode()
data+='const LOGO="data:image/webp;base64,%s";\n'%base64.b64encode(open('assets/logo.webp','rb').read()).decode()
ICON='data:image/png;base64,'+base64.b64encode(open('assets/icon.png','rb').read()).decode()
data+='const HANDS=%s;\n'%json.dumps({n:'data:image/webp;base64,'+base64.b64encode(open('assets/hand_%s.webp'%n,'rb').read()).decode() for n in ('open','shut')})
data+='const SF=%s;\n'%json.dumps({'js':open('assets/stockfish/stockfish-19-lite-single.js',encoding='utf8').read(),'wasm':base64.b64encode(open('assets/stockfish/stockfish-19-lite-single.wasm','rb').read()).decode()}).replace('</','<\\/')
data+='const SFXDATA=%s;\n'%json.dumps({f[11:-4]:base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob('assets/sfx/*.mp3'))})
css=open('src/style.css',encoding='utf8').read()+'\n'.join('.atl-%s{background-image:url(data:image/webp;base64,%s)}'%(k,base64.b64encode(open('assets/atlas_%s.webp'%k,'rb').read()).decode()) for k in ATL)
shell=open('src/shell.html',encoding='utf8').read()
def make(dev):
    j=js
    if not dev: j=re.sub(r'/\*DEV\*/.*?/\*ENDDEV\*/','',j,flags=re.S)
    c=css
    if not dev: c=re.sub(r'/\*DEV\*/.*?/\*ENDDEV\*/','',c,flags=re.S)
    out=shell.replace('@@ICON@@',ICON).replace('/*@@CSS@@*/',c).replace('/*@@DATA@@*/',data).replace('/*@@JS@@*/',j).replace('@@DEV@@','true' if dev else 'false')
    return out
for dev,fn in ((True,'dist/civilized-dev.html'),(False,'dist/civilized.html')):
    open(fn,'w',encoding='utf8').write(make(dev))
    print(fn,len(open(fn,encoding='utf8').read())//1024,'KB')
    if not dev: open('index.html','w',encoding='utf8').write(make(dev))  # the hosted page is always the latest public build
