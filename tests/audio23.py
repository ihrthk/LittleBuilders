from pathlib import Path
import array,json,base64,subprocess
for name in ['clips','gentle']:
 bank=json.load(open('src/'+name+'.json'));samples={}
 for key in list(bank)[-21:]:
  a=subprocess.check_output(['ffmpeg','-v','error','-i','-','-f','s16le','-ar','24000','-ac','1','-'],input=base64.b64decode(bank[key]))
  peak=max(map(abs,array.array('h',a)))
  assert 1000<peak<32767,key
  samples[key]=a
 print(name,len(bank),len(samples))
data=bytes(53000).join(samples[k] for k in ['townHi','townDay','townDusk','townNight','townGlow','townAskBook','townDrive','townBook','townAskBall','townBall'])
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','24000','-ac','1','-i','-','-b:a','96k','docs/Town.mp3'],input=data,check=True)
