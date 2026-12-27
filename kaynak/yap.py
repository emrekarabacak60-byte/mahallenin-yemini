# Oyunun bütün parçalarını tek dosyada toplar. Kullanım: yap.py adres anahtar çıktı
import re,sys
import os;D=os.path.dirname(os.path.abspath(__file__))+'/';u,k,o=sys.argv[1:]
h=open(D+'index.html').read()
f=lambda m:'<script>'+open(D+m.group(1)).read().replace('</script','<\\/script')+'</script>'
h=re.sub(r'<script src="([a-z]+\.js)"></script>',f,h)
i=h.index('<script>',h.index('<div id="toast"'))
h=h[:i]+"<script>window.SUNUCU={url:'%s',key:'%s'};</script>\n"%(u,k)+h[i:]
assert 'src="' not in re.sub(r'<script>.*?</script>','',h,flags=re.S).replace('src="${','')
open(o,'w').write(h);print(o,len(h))
