"""Generate QR bit matrices for public guide pages only. No personal data or redirect service."""
from reportlab.graphics.barcode.qr import QrCodeWidget
from build import W, S, ROOT, WEB
from base64 import b64encode
import json
codes={}
for k in [w['id'] for w in W]+[s['id'] for s in S]+['care']:
    t=QrCodeWidget(WEB+'#'+k,barLevel='M').qr
    t.make()
    bits=''.join('1' if b else '0' for row in t.modules for b in row)
    size=t.getModuleCount()
    bits+='0'*(-len(bits)%8)
    codes[k]=[size,b64encode(int(bits,2).to_bytes(len(bits)//8,'big')).decode('ascii')]
(ROOT/'assets/qr.json').write_text(json.dumps({'base':WEB,'codes':codes},indent=2)+'\n',encoding='utf-8')
print(len(codes),'public QR links')
