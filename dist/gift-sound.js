// A paper opening and three soft celesta notes, independent of background music.
import {PaperSound} from 'papercraft/lib/paper-sound.js';
export function createGiftSound(button) {
  const paper=new PaperSound({volume:.52,spacing:.18,spacingJitter:0,groupWindow:.15});
  let enabled=true,count=0,last=-10;
  async function play(id=0,closing=false){
    if(!enabled)return;
    try{
      const ctx=paper.unlock();await ctx.resume();
      if(ctx.currentTime-last<.16)return;last=ctx.currentTime;
      paper.flap({size:.45,up:!closing,seed:560+id,key:`wish-${count++}`});
      if(!closing){
        const notes=[523.25,659.25,1046.5];
        for(let i=0;i<notes.length;i++)for(const [partial,volume,decay] of [[1,.045,1.3],[2.003,.012,.65],[3.99,.003,.3]]){
          const at=ctx.currentTime+.045+i*.085,osc=ctx.createOscillator(),gain=ctx.createGain();
          osc.type='sine';osc.frequency.value=notes[i]*partial;
          gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+.008);gain.gain.exponentialRampToValueAtTime(.0001,at+decay);
          osc.connect(gain);gain.connect(paper.chain.bus);osc.start(at);osc.stop(at+decay+.03);osc.onended=()=>{osc.disconnect();gain.disconnect()};
        }
      }
      button.dataset.audioState=ctx.state;button.dataset.played=String(count);
    }catch{button.dataset.audioState='unavailable'}
  }
  button.addEventListener('click',()=>{
    enabled=!enabled;paper.setMuted(!enabled);button.setAttribute('aria-pressed',String(enabled));button.setAttribute('aria-label',enabled?'Mute gift sounds':'Enable gift sounds');button.querySelector('use').setAttribute('href',enabled?'#i-sound':'#i-mute');if(enabled)play();
  });
  document.addEventListener('visibilitychange',()=>paper.setMuted(document.hidden||!enabled));
  return {play};
}
