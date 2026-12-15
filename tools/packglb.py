import json,struct,io,sys
from PIL import Image
ico=-1
src='/tmp/sk2/';g=json.load(open(src+'scene.gltf'));binb=open(src+'scene.bin','rb').read()
# drop Icosphere
for i,n in enumerate(g['nodes']):
    if 'Icosphere' in n.get('name',''): ico=i;print('ico',i,n)
for n in g['nodes']:
    if 'children' in n and ico in n['children']: n['children'].remove(ico)
blob=bytearray(binb)
while len(blob)%4: blob.append(0)
for im in g['images']:
    p=Image.open(src+im.pop('uri')).convert('RGB').resize((2048,2048),Image.LANCZOS)
    b=io.BytesIO();p.save(b,'JPEG',quality=85);d=b.getvalue()
    off=len(blob);blob+=d
    while len(blob)%4: blob.append(0)
    g['bufferViews'].append({'buffer':0,'byteOffset':off,'byteLength':len(d)})
    im['bufferView']=len(g['bufferViews'])-1;im['mimeType']='image/jpeg'
g['buffers']=[{'byteLength':len(blob)}]
j=json.dumps(g,separators=(',',':')).encode()
while len(j)%4: j+=b' '
out=struct.pack('<III',0x46546C67,2,12+8+len(j)+8+len(blob))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(blob),0x004E4942)+bytes(blob)
open('/tmp/prorsus2.glb','wb').write(out);print(len(out))
