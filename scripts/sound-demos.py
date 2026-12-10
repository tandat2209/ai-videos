"""Use a CC0 recorded hand clap with illustrative room responses, not material measurements.
Run after episode:timeline. Requires the existing local TTS numpy/soundfile environment.
"""
import hashlib
import json
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT=Path(__file__).resolve().parent.parent
EP=ROOT/'episodes/006-sound-echo'
OUT=ROOT/'public/episodes/006-sound-echo/demos'
OUT.mkdir(parents=True,exist_ok=True)
SR=48000
rng=np.random.default_rng(731)
source=ROOT/'public/episodes/006-sound-echo/source-audio/single-clap-860150.wav'
clap,source_rate=sf.read(source)
assert source_rate==SR and clap.ndim==1
# Keep the recorded transient intact; trim only leading/trailing near-silence.
active=np.flatnonzero(abs(clap)>max(abs(clap))*.003)
start=max(0,int(active[0])-int(.008*SR));end=min(len(clap),int(active[-1])+int(.035*SR))
clap=clap[start:end]
clap=clap/max(abs(clap))*.48
base=np.zeros(int(2.45*SR));base[int(.12*SR):int(.12*SR)+len(clap)]=clap
# Paired A/B retains sample-identical direct sound and identical delays.
delays=np.sort(np.r_[np.linspace(.025,.15,10),rng.uniform(.15,2.12,190)])
signs=rng.choice([-1.,1.],len(delays))
def room(tau,level):
 y=base.copy()
 for d,sign in zip(delays,signs):
  n=round(float(d)*SR);gain=sign*level*np.exp(-d/tau)
  y[n:]+=base[:len(y)-n]*gain
 return y
empty=room(.58,.18)
treated=room(.13,.06)
echo=base.copy()
for d,g in [(.44,.56),(.88,.25)]:
 n=round(d*SR);echo[n:]+=base[:-n]*g
variants={'dry':base,'empty':empty,'treated':treated,'echo':echo}
# One common gain for all conditions; never independently normalize A/B.
gain=min(1.,.75/max(float(np.max(abs(x))) for x in variants.values()))
assets=json.loads((EP/'assets.json').read_text())
assets['assets']=[a for a in assets['assets'] if not a['id'].startswith('demo-')]
envelopes={}
for name,x in variants.items():
 x=x*gain
 f=OUT/f'recorded-{name}.wav';sf.write(f,x,SR,subtype='PCM_24')
 envelopes[name]=[float(np.max(abs(chunk))) for chunk in np.array_split(x,180)]
 assets['assets'].append(dict(id=f'demo-{name}',path=f'episodes/006-sound-echo/demos/recorded-{name}.wav',type='audio/wav',sha256=hashlib.sha256(f.read_bytes()).hexdigest(),durationSeconds=len(x)/SR,provenance='Single Clap by G.M_Isaac, Freesound 860150, CC0; HQ preview resampled to 48 kHz mono; common gain and illustrative multi-tap response, seed 731. See source-audio.json.',license='CC0 1.0 source recording; original illustrative processing'))
assets['assets']=[a for a in assets['assets'] if a['id'] not in ['source-clap-mp3','source-clap-wav']]
for ext,kind in [('mp3','audio/mpeg'),('wav','audio/wav')]:
 f=ROOT/f'public/episodes/006-sound-echo/source-audio/single-clap-860150.{ext}'
 assets['assets'].append(dict(id=f'source-clap-{ext}',path=f'episodes/006-sound-echo/source-audio/single-clap-860150.{ext}',type=kind,sha256=hashlib.sha256(f.read_bytes()).hexdigest(),provenance='Single Clap by G.M_Isaac; Freesound 860150, public HQ preview. See source-audio.json.',license='CC0 1.0'))
(EP/'assets.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2)+'\n')
timeline=json.loads((EP/'timeline.json').read_text())
segments={x['id']:x for x in timeline['segments']}
pairs=[('n03','empty'),('n04','treated'),('n18','echo'),('n21','empty'),('n30','empty'),('n31','treated')]
# Check actual IDs against source, rather than assuming phrase numbering.
script=json.loads((EP/'script.json').read_text())['segments']
# Reverberation demo belongs after the phrase "khiến tiếng vỗ tay nghe kéo dài."
pairs[3]=(next(x['id'] for x in script if x['narrationText']=='khiến tiếng vỗ tay nghe kéo dài.'),'empty')
pairs[-2]=(next(x['id'] for x in script if x['narrationText']=='Nghe lại nhé. Phòng trống.'),'empty')
pairs[-1]=(next(x['id'] for x in script if x['narrationText']=='Và phòng có thêm vật liệu hấp thụ.'),'treated')
events=[dict(afterSegment=s,variant=v,startFrame=round((segments[s]['endSeconds']+.08)*30),durationFrames=74) for s,v in pairs]
for event in events:
 seg=segments[event['afterSegment']];i=timeline['segments'].index(seg)
 next_start=timeline['segments'][i+1]['startSeconds'] if i+1<len(timeline['segments']) else timeline['durationSeconds']
 if event['startFrame']/30+len(base)/SR>next_start+.001:raise ValueError(f'Demo overlaps narration: {event}')
(EP/'sound-demos.json').write_text(json.dumps(dict(schemaVersion=1,sampleRate=SR,seed=731,commonGain=gain,note='Recorded CC0 clap; room responses are simulated, not measurements of a real room or material.',events=events,envelopes=envelopes),ensure_ascii=False,indent=2)+'\n')
# Keep response settings and dry source reproducible without weights or generated media in Git.
(EP/'sound-demo-settings.json').write_text(json.dumps(dict(sampleRate=SR,seed=731,commonGain=gain,sourceSha256=hashlib.sha256(source.read_bytes()).hexdigest(),trimStartSample=start,trimEndSample=end,clapPeak=.48,directOffsetSeconds=.12,emptyTauSeconds=.58,treatedTauSeconds=.13,echoDelaysSeconds=[.44,.88],reflectionDelaysSeconds=delays.tolist(),reflectionSigns=signs.tolist(),model='Illustrative taps, not a physical room measurement.'),indent=2)+'\n')
pre=int((.12+.025)*SR)
assert np.array_equal(empty[:pre],treated[:pre])
assert np.sum(treated[int(.65*SR):]**2)<np.sum(empty[int(.65*SR):]**2)*.1
print(f'Recorded hand clap: {len(variants)} demos, {len(events)} events; direct sound identical; treated tail energy <10% of empty. Common gain {gain:.3f}')
