# Oyunun savaş motorundan sunucunun kullandığı modülü üretir. sim.js değişirse yeniden çalıştır
import re,os;D=os.path.dirname(os.path.abspath(__file__));Y=D+'/../yemin/' if os.path.exists(D+'/../yemin') else D+'/../kaynak/'
rng=re.search(r'function rng[^\n]*',open(Y+'art.js').read()).group(0)
open(D+'/savas.js','w').write('// sim.js dosyasından üretildi (savas.py), elle değiştirme\n// Çizim bilgisi sunucuda gerekmez\nconst LOOK=new Proxy({},{get:()=>({})});\n'+rng+'\n'+open(Y+'sim.js').read()+'\nexport{ADIM,SURUM,villageCode,readVillage,orduAl,pvpKur,hamle,oynat,genVillage,cap,used};\n')
