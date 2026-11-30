"""Gabungkan index.html + assets + data menjadi satu file HTML offline."""
import re,sys,os
root=sys.argv[1]; out=sys.argv[2]
h=open(os.path.join(root,'index.html'),encoding='utf-8').read()
def css(m):
    p=os.path.join(root,m.group(1))
    return '<style>/* '+m.group(1)+' */\n'+open(p,encoding='utf-8').read()+'\n</style>' if os.path.exists(p) else m.group(0)
h=re.sub(r'<link rel="stylesheet" href="(assets/[^"]+)">',css,h)
def rep(m):
    p=os.path.join(root,m.group(1))
    if not os.path.exists(p): return ''
    js=open(p,encoding='utf-8').read().replace('</script','<\\/script')
    return f'<script>/* {m.group(1)} */\n{js}\n</script>'
h=re.sub(r'<script src="([^"]+)"[^>]*></script>',rep,h)
# Ganti pemuat dinamis dengan isi semua file data/tmXX.js yang ada
import glob
parts=[]
for f in sorted(glob.glob(os.path.join(root,'data','tm[0-9][0-9].js'))):
    rel=os.path.relpath(f,root).replace(os.sep,'/')
    js=open(f,encoding='utf-8').read().replace('</script','<\\/script')
    parts.append(f'<script>/* {rel} */\n{js}\n</script>')
h=re.sub(r'<script id="tm-loader">.*?</script>',lambda m:'\n'.join(parts),h,flags=re.S)
open(out,'w',encoding='utf-8').write(h); print(out,len(h))
