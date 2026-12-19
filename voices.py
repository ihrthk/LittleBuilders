"""Offline US English. Run in the project root with Python 3.12, FFmpeg and
pip install kokoro-onnx==0.6.1 numpy onnxruntime. Set KOKORO_DIR to the
model-files-v1.0 directory from github.com/thewh1teagle/kokoro-onnx/releases.
"""
import base64,json,os,re,subprocess,hashlib,sys
slow="--gentle" in sys.argv
from pathlib import Path
import numpy as np
import onnxruntime as rt
rt.disable_telemetry_events()
from kokoro_onnx import Kokoro
root=Path(os.environ.get('KOKORO_DIR','models'))
tmp=Path(os.environ.get('VOICE_CACHE','.voice-cache'))
tmp.mkdir(exist_ok=True)
opt=rt.SessionOptions()
opt.intra_op_num_threads=3
opt.inter_op_num_threads=1
sess=rt.InferenceSession(str(root/'kokoro-v1.0.onnx'),sess_options=opt,providers=['CPUExecutionProvider'])
k=Kokoro.from_session(sess,str(root/'voices-v1.0.bin'))
rate=24000
voice='af_heart'
def quiet(seconds):
 return np.zeros(round(rate*seconds),dtype='float32')
def speak(phrase):
 phrase=phrase.replace('Shanshan','Shahn Shahn')
 phon=k.tokenizer.phonemize(phrase,'en-us').replace('wˈaɪnd','wˈɪnd')
 pace=.76 if len(phrase.split())<3 else .73
 path=tmp/(hashlib.sha256(f'{phon}{pace}{voice}'.encode()).hexdigest()+'.npy')
 if path.exists():return np.load(path)
 raw,sr=k.create(phon,voice=voice,speed=pace,is_phonemes=True,trim=False)
 assert sr==rate
 sound=np.flatnonzero(np.abs(raw)>.003)
 assert len(sound)>200,phrase
 a=raw[max(0,sound[0]-1200):sound[-1]+2700]
 # Keep quiet consonants, avoid clipping at the start or end.
 ramp=np.linspace(0,1,120)
 a[:120]*=ramp;a[-120:]*=ramp[::-1]
 np.save(path,a)
 return a
out={};length={};already={}
if '--append' in sys.argv:
 out=json.loads(Path('src/gentle.json' if slow else 'src/clips.json').read_text())
 length=json.loads(Path('content/gentle-durations.json' if slow else 'content/durations.json').read_text())
for i,(key,line) in enumerate(json.loads(Path('content/prompts.json').read_text()).items()):
 if key in out:continue
 if line not in already:
  pieces=[quiet(.12)]
  for index,part in enumerate(re.split(r'(?<=[.!?])\s+',line)):
   if index:pieces.append(quiet(.47))
   pieces.append(speak(part))
  pieces.append(quiet(.23))
  sound=np.concatenate(pieces)
  # Offline two-pass loudness normalization at a native 24 kHz.
  def run(args):
   return subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar','24000','-ac','1','-i','-',*args],input=sound.astype('<f4').tobytes(),capture_output=True,check=True)
  if slow:
   # Slightly longer syllables without lowering pitch.
   tempo='0.84' if len(line.split())>=3 else '0.89'
   raw=run(['-af','atempo='+tempo,'-ar','24000','-f','f32le','-']).stdout
   sound=np.frombuffer(raw,dtype='<f4')
  target='loudnorm=I=-18:TP=-2.5:LRA=7'
  stats=run(['-af',target+':print_format=json','-f','null','-']).stderr.decode()
  data=json.loads(stats[stats.rindex('{'):stats.rindex('}')+1])
  filt=target+':measured_I={input_i}:measured_LRA={input_lra}:measured_TP={input_tp}:measured_thresh={input_thresh}:offset={target_offset}:linear=true'.format(**data)
  mp3=run(['-af',filt,'-ar','24000','-b:a','96k','-f','mp3','-']).stdout
  assert len(mp3)>4500,key
  already[line]=(base64.b64encode(mp3).decode(),round(len(sound)/rate,3))
 out[key],length[key]=already[line]
 print(i+1,key,length[key],flush=True)
Path('src/gentle.json' if slow else 'src/clips.json').write_text(json.dumps(out,separators=(',',':')))
Path('content/gentle-durations.json' if slow else 'content/durations.json').write_text(json.dumps(length,indent=2))
