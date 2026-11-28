const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const loadingLabel = document.getElementById("loadingLabel");
const soundButton = document.getElementById("soundButton");
const soundText = document.getElementById("soundText");
const stages = [[0,"CARGANDO EL PARAÍSO"],[24,"PREPARANDO LA COSTA"],[49,"ESTABLECIENDO EL AMANECER"],[73,"SINTONIZANDO EL ATLÁNTICO"],[100,"BIENVENIDO A DONOSTIA"]];
let progressIndex = 0;
function updateLoading(){
  const [progress,label]=stages[progressIndex];
  progressBar.style.width=`${progress}%`; progressText.textContent=`${progress}%`; loadingLabel.textContent=label; progressIndex++;
  if(progressIndex<stages.length) window.setTimeout(updateLoading,900+Math.random()*900);
}
window.setTimeout(updateLoading,450);
let audioContext,masterGain,ambientNodes=[],playing=false;
function createAmbientSoundtrack(){
  audioContext=new (window.AudioContext||window.webkitAudioContext)();
  masterGain=audioContext.createGain(); masterGain.gain.value=.0001; masterGain.connect(audioContext.destination);
  const noiseBuffer=audioContext.createBuffer(1,audioContext.sampleRate*4,audioContext.sampleRate);
  const samples=noiseBuffer.getChannelData(0); for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
  const noise=audioContext.createBufferSource(); noise.buffer=noiseBuffer; noise.loop=true;
  const lowpass=audioContext.createBiquadFilter(); lowpass.type="lowpass"; lowpass.frequency.value=520;
  const waveGain=audioContext.createGain(); waveGain.gain.value=.12;
  const waveLfo=audioContext.createOscillator(); const waveLfoGain=audioContext.createGain(); waveLfo.frequency.value=.09; waveLfoGain.gain.value=.055;
  waveLfo.connect(waveLfoGain); waveLfoGain.connect(waveGain.gain); noise.connect(lowpass).connect(waveGain).connect(masterGain); noise.start(); waveLfo.start();
  const chords=[[220,261.63,329.63],[196,246.94,293.66],[174.61,220,261.63],[196,246.94,329.63]];
  chords.forEach((chord,chordIndex)=>{chord.forEach((frequency,voiceIndex)=>{const oscillator=audioContext.createOscillator();const gain=audioContext.createGain();oscillator.type=voiceIndex===0?"triangle":"sine";oscillator.frequency.value=frequency;oscillator.detune.value=(voiceIndex-1)*3;gain.gain.value=.018;oscillator.connect(gain).connect(masterGain);oscillator.start();const lfo=audioContext.createOscillator();const lfoGain=audioContext.createGain();lfo.frequency.value=.025+chordIndex*.004;lfoGain.gain.value=3;lfo.connect(lfoGain).connect(oscillator.detune);lfo.start();ambientNodes.push(oscillator,gain,lfo,lfoGain)})});
  ambientNodes.push(noise,lowpass,waveGain,waveLfo,waveLfoGain);
}
function setAmbientVolume(target){if(!masterGain||!audioContext)return;masterGain.gain.cancelScheduledValues(audioContext.currentTime);masterGain.gain.setTargetAtTime(target,audioContext.currentTime,.35)}
soundButton.addEventListener("click",async()=>{if(!audioContext)createAmbientSoundtrack();if(audioContext.state==="suspended")await audioContext.resume();playing=!playing;setAmbientVolume(playing?.28:.0001);soundText.textContent=playing?"SONIDO ACTIVADO":"ACTIVAR SONIDO";soundButton.setAttribute("aria-label",playing?"Desactivar sonido":"Activar sonido")});
