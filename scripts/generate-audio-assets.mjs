import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = path.join(ROOT, 'public', 'assets', 'audio');
const RATE = 24_000;
const CHANNELS = 1; // Mono keeps offline music light on older Android devices.
const SECONDS = 64; // 24 complete bars at 90 BPM.
const FRAMES = RATE * SECONDS;
const TABLE_SIZE = 4096;
const TABLE_MASK = TABLE_SIZE - 1;
const SINE = Float32Array.from({ length: TABLE_SIZE }, (_, i) => Math.sin(i * Math.PI * 2 / TABLE_SIZE));
const QUARTER = 60 / 90;

const VOICES = {
  felt: { harmonics: [[1,.76],[2,.16],[3,.045]], attack:.014, decay:1.5, release:.24, gain:.10 },
  bell: { harmonics: [[1,.72],[2,.33],[3,.17],[4,.065]], attack:.004, decay:2.3, release:.42, gain:.067 },
  plucked: { harmonics: [[1,.78],[2,.24],[3,.09],[4,.025]], attack:.006, decay:2.0, release:.2, gain:.082 },
  marimba: { harmonics: [[1,.82],[2,.32],[3,.13]], attack:.003, decay:2.8, release:.16, gain:.084 },
  bass: { harmonics: [[1,.92],[2,.11]], attack:.025, decay:.55, release:.13, gain:.11 },
  softBass: { harmonics: [[1,.96],[2,.04]], attack:.055, decay:.72, release:.3, gain:.083 },
  pad: { harmonics: [[1,.72],[2,.18],[3,.035]], attack:.42, decay:.12, release:.55, gain:.039 },
  warmPad: { harmonics: [[1,.8],[2,.12]], attack:.62, decay:.1, release:.72, gain:.043 }
};

const TRACKS = {
  home: {
    file:'home.wav', voice:'felt', bass:'bass', pad:'pad', tone:'bell', pan:.12,
    chords:[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]],
    melody:[72,76,79,76,74,79,83,79,72,76,81,79,74,79,83,86]
  },
  'art-studio': {
    file:'art-studio.wav', voice:'plucked', bass:'softBass', pad:'warmPad', tone:'bell', pan:-.15,
    chords:[[60,64,67,71],[57,60,64,69],[53,57,60,64],[55,59,62,67]],
    melody:[76,79,83,79,81,84,88,84,79,83,86,83,76,79,84,83]
  },
  'memory-garden': {
    file:'memory-garden.wav', voice:'bell', bass:'softBass', pad:'warmPad', tone:'bell', pan:.2,
    chords:[[48,55,60,64],[50,57,62,65],[53,60,64,67],[45,52,57,60]],
    melody:[84,88,91,88,86,89,93,89,84,88,91,96,83,86,91,88]
  },
  'code-breaker': {
    file:'code-breaker.wav', voice:'marimba', bass:'bass', pad:'pad', tone:'plucked', pan:-.1,
    chords:[[48,55,60,63],[51,58,63,67],[53,60,65,68],[46,53,58,62]],
    melody:[72,75,79,82,79,75,70,75,72,77,80,84,82,77,74,70]
  },
  'spot-difference': {
    file:'spot-difference.wav', voice:'plucked', bass:'softBass', pad:'warmPad', tone:'bell', pan:.08,
    chords:[[55,62,67,71],[52,59,64,67],[48,55,60,64],[50,57,62,66]],
    melody:[79,83,86,83,81,86,90,86,79,83,88,86,78,81,86,83]
  },
  'word-scramble': {
    file:'word-scramble.wav', voice:'felt', bass:'softBass', pad:'pad', tone:'plucked', pan:-.08,
    chords:[[53,60,65,69],[48,55,60,64],[50,57,62,65],[45,52,57,60]],
    melody:[77,81,84,81,79,84,88,84,77,81,86,84,76,79,84,81]
  }
};

const frequency = note => 440 * 2 ** ((note - 69) / 12);

function buildEvents(track) {
  const events = [];
  for (let bar = 0; bar < 24; bar++) {
    const start = bar * 4 * QUARTER;
    const chord = track.chords[bar % track.chords.length];

    chord.forEach((note, index) => events.push({
      start, duration:3.95*QUARTER, note, voice:track.pad,
      velocity:.86, pan:track.pan+(index-1.5)*.13
    }));

    const root = chord[0] - 12;
    events.push({ start, duration:1.55*QUARTER, note:root, voice:track.bass, velocity:.95, pan:-.08 });
    events.push({ start:start+2*QUARTER, duration:1.3*QUARTER, note:root+7, voice:track.bass, velocity:.68, pan:.08 });

    const offset = (bar * 3) % track.melody.length;
    for (let step=0; step<4; step++) {
      const note = track.melody[(offset+step*2)%track.melody.length];
      events.push({
        start:start+(step+.48)*QUARTER, duration:.76*QUARTER,
        note, voice:track.voice, velocity:step===0?.82:.64,
        pan:track.pan+(step-1.5)*.12
      });
    }

    if (bar % 2 === 1) {
      events.push({ start:start+3.5*QUARTER, duration:.42*QUARTER,
        note:chord[2]+12, voice:track.tone, velocity:.3, pan:-track.pan });
    }
    for (const beat of [1,3]) {
      events.push({ start:start+beat*QUARTER, duration:.12, noise:true,
        velocity:.11, pan:beat===1?-.2:.2, seed:0x5a17+bar*19+beat });
    }
  }
  return events;
}

function addTone(left, right, event) {
  const profile = VOICES[event.voice];
  const first = Math.max(0, Math.floor(event.start*RATE));
  const last = Math.min(FRAMES, Math.ceil((event.start+event.duration+profile.release)*RATE));
  const step = frequency(event.note)*TABLE_SIZE/RATE;
  const pan = Math.max(-.85,Math.min(.85,event.pan ?? 0));
  const gainL = Math.sqrt((1-pan)*.5);
  const gainR = Math.sqrt((1+pan)*.5);
  let phase = 0;

  for (let frame=first; frame<last; frame++) {
    const t=(frame-first)/RATE;
    let envelope=t<profile.attack?t/profile.attack:Math.exp(-profile.decay*(t-profile.attack));
    const remaining=event.start+event.duration+profile.release-frame/RATE;
    if (remaining<profile.release) envelope*=Math.max(0,remaining/profile.release);
    let sample=0;
    for (const [harmonic,level] of profile.harmonics) {
      sample+=SINE[Math.floor(phase*harmonic)&TABLE_MASK]*level;
    }
    sample*=envelope*event.velocity*profile.gain;
    left[frame]+=sample*gainL;
    right[frame]+=sample*gainR;
    phase+=step;
  }
}

function addNoise(left,right,event) {
  let state=event.seed>>>0;
  const random=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;};
  const first=Math.max(0,Math.floor(event.start*RATE));
  const last=Math.min(FRAMES,first+Math.ceil(event.duration*RATE));
  const pan=event.pan ?? 0;
  const gainL=Math.sqrt((1-pan)*.5),gainR=Math.sqrt((1+pan)*.5);
  let previous=0;
  for(let frame=first;frame<last;frame++){
    const white=random()*2-1;
    const high=white-previous*.72;
    previous=white;
    const envelope=Math.sin(Math.PI*(frame-first)/Math.max(1,last-first));
    const sample=high*envelope*event.velocity*.018;
    left[frame]+=sample*gainL;
    right[frame]+=sample*gainR;
  }
}

async function renderTrack(name,track) {
  const left=new Float32Array(FRAMES);
  const right=new Float32Array(FRAMES);
  const events=buildEvents(track);
  for(const event of events) event.noise?addNoise(left,right,event):addTone(left,right,event);

  const dataBytes=FRAMES*CHANNELS*2;
  const wav=Buffer.allocUnsafe(44+dataBytes);
  wav.write('RIFF',0); wav.writeUInt32LE(wav.length-8,4);
  wav.write('WAVE',8); wav.write('fmt ',12); wav.writeUInt32LE(16,16);
  wav.writeUInt16LE(1,20); wav.writeUInt16LE(CHANNELS,22);
  wav.writeUInt32LE(RATE,24); wav.writeUInt32LE(RATE*CHANNELS*2,28);
  wav.writeUInt16LE(CHANNELS*2,32); wav.writeUInt16LE(16,34);
  wav.write('data',36); wav.writeUInt32LE(dataBytes,40);

  const fadeFrames=Math.floor(RATE*.12);
  for(let frame=0;frame<FRAMES;frame++){
    const fade=Math.min(1,frame/fadeFrames,(FRAMES-1-frame)/fadeFrames);
    const offset=44+frame*2;
    // Downmix the generated stereo image while preserving average signal energy.
    const mono=Math.tanh((left[frame]+right[frame])/Math.SQRT2*2.15)*.72*fade;
    wav.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(mono*32767))),offset);
  }

  const destination=path.join(OUTPUT,track.file);
  await writeFile(destination,wav);
  console.log(`Original ${name} soundtrack: ${wav.length.toLocaleString()} bytes (64 seconds, mono, 24 kHz / 16-bit).`);
  if(wav.length!==44+RATE*SECONDS*CHANNELS*2) throw new Error(`Unexpected PCM size in ${track.file}`);
}

await mkdir(OUTPUT,{recursive:true});
for(const [name,track] of Object.entries(TRACKS)) await renderTrack(name,track);
console.log('Six offline soundtracks generated. Total PCM payload: 18,432,264 bytes.');
