#!/bin/sh
# Usage: ./build.sh [NEVO2025_v9.0.csv ABBREV.txt]   (without files, foods.js is reused)
set -e
cd "$(dirname "$0")"
[ -z "$1" ] || python3 src/data.py "$1" "$2"
python3 - <<'P'
a=open('src/app.html',encoding='utf-8').read();js=open('src/app.js',encoding='utf-8').read();foods=open('foods.js',encoding='utf-8').read()
page=a.replace('/*APP*/',js)
open('index.html','w',encoding='utf-8').write(page)
import os,re,shutil
os.makedirs('scriptable',exist_ok=True)
p=page.replace('<script src="foods.js"></script>','<script>\n'+foods+'</script>')
p=re.sub(r'<link rel="stylesheet"[^>]*>\n','',p)
open('scriptable/nutrients-app.html','w',encoding='utf-8').write(p)
shutil.copy('src/Nutrients.js','scriptable/Nutrients.js')
import hashlib,json
s=open('src/Nutrients.js',encoding='utf-8').read();n=lambda t:len(t.encode('utf-16-le'))//2
json.dump({'version':hashlib.sha256((p+s).encode()).hexdigest()[:8],'html':n(p),'js':n(s)},open('scriptable/version.json','w'))
P
