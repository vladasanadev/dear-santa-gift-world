const $=id=>document.getElementById(id);
const makeUrl=id=>`${location.origin}/?gift=${id}`;
export function installCustomGift({gifts,select,closeCard,showPreview,stopPreview,sound,onAssign}){
  const dialog=$('gift-maker'),form=$('gift-form'),note=$('gift-message'),fileInput=$('gift-image'),status=$('maker-status');
  let data={note:'',to:'',from:'',image:'',variant:0},entry=null,dirty=true,savedId='',uploading=false,saving=false,revision=0,timer;
  const draftKey='dear-santa-draft-v1';
  function values(){return {...data,note:note.value.trim(),to:$('gift-to').value.trim(),from:$('gift-from').value.trim()}}
  function keepDraft(){try{localStorage.setItem(draftKey,JSON.stringify(values()))}catch{}}
  function update(){data=values();dirty=true;savedId='';$('gift-result').hidden=true;$('gift-count').textContent=`${note.value.length}/120`;keepDraft();clearTimeout(timer);timer=setTimeout(()=>showPreview(data.note||'A little\nsomething for you.',data),180)}
  function open(){
    closeCard();
    try{const old=JSON.parse(localStorage.getItem(draftKey));if(old&&typeof old.note==='string')data={note:old.note.slice(0,120),to:String(old.to||'').slice(0,28),from:String(old.from||'').slice(0,28),image:/^data:image\/(jpeg|png|webp);base64,/.test(old.image)?old.image:'',variant:Number.isInteger(old.variant)?old.variant%6:0};else data.variant=Math.floor(Math.random()*6)}catch{data.variant=Math.floor(Math.random()*6)}
    note.value=data.note;$('gift-to').value=data.to;$('gift-from').value=data.from;$('gift-count').textContent=`${data.note.length}/120`;
    $('remove-image').hidden=!data.image;$('image-label').textContent=data.image?'Change reference image':'Add reference image';status.textContent='';$('gift-result').hidden=true;dirty=true;savedId='';
    entry=gifts.custom({...data,note:data.note||'A little something for you.'});onAssign(entry);document.body.classList.add('reading-wish');dialog.showModal();sound.play(entry.id);showPreview(data.note||'A little\nsomething for you.',data);
  }
  $('create-gift').addEventListener('click',open);$('close-maker').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{clearTimeout(timer);stopPreview();keepDraft();document.body.classList.remove('reading-wish')});
  for(const input of [note,$('gift-to'),$('gift-from')])input.addEventListener('input',update);
  $('choose-image').addEventListener('click',()=>fileInput.click());
  $('remove-image').addEventListener('click',()=>{revision++;data.image='';fileInput.value='';$('remove-image').hidden=true;$('image-label').textContent='Add reference image';update()});
  fileInput.addEventListener('change',async()=>{
    const file=fileInput.files[0];if(!file)return;const rev=++revision;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12_000_000){status.textContent='Choose a JPG, PNG or WebP under 12 MB.';fileInput.value='';return}
    uploading=true;$('seal-gift').disabled=true;status.textContent='Preparing your image…';
    try{
      const url=URL.createObjectURL(file),image=new Image();try{image.src=url;await image.decode();}finally{URL.revokeObjectURL(url)}
      const c=document.createElement('canvas'),scale=Math.min(1,768/Math.max(image.naturalWidth,image.naturalHeight));c.width=Math.round(image.naturalWidth*scale);c.height=Math.round(image.naturalHeight*scale);const g=c.getContext('2d');g.fillStyle='#f6efdf';g.fillRect(0,0,c.width,c.height);g.drawImage(image,0,0,c.width,c.height);
      let quality=.86,encoded=c.toDataURL('image/jpeg',quality);while(encoded.length>260000&&quality>.3){quality-=.1;encoded=c.toDataURL('image/jpeg',quality)}
      if(encoded.length>280000)throw new Error('Image too large');if(rev!==revision)return;data.image=encoded;$('remove-image').hidden=false;$('image-label').textContent='Change reference image';status.textContent='';update();
    }catch{status.textContent='This image could not be opened. Try another photo.'}finally{uploading=false;$('seal-gift').disabled=false}
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(uploading||saving||!form.reportValidity())return;
    saving=true;for(const el of form.querySelectorAll('input,textarea,button'))el.disabled=true;status.textContent='Wrapping your gift…';data=values();
    try{
      if(dirty||!savedId){const response=await fetch('/api/gifts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await response.json();if(!response.ok)throw new Error(result.error||'Your gift could not be saved.');savedId=result.id;dirty=false;}
      entry=gifts.custom({...data,note:data.note,sharedId:savedId});$('gift-link').value=makeUrl(savedId);$('gift-result').hidden=false;status.textContent='Your gift is ready.';sound.play(entry.id);
    }catch(error){status.textContent=error.message||'Your note is still here. Try again.'}finally{saving=false;for(const el of form.querySelectorAll('input,textarea,button'))el.disabled=false}
  });
  $('copy-gift-link').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(makeUrl(savedId));status.textContent='Link copied.'}catch{$('gift-link').select();status.textContent='Copy the selected link.'}});
  $('send-gift-link').addEventListener('click',async()=>{try{if(navigator.share)await navigator.share({title:data.to?`A gift for ${data.to}`:'A little gift for you',url:makeUrl(savedId)});else{await navigator.clipboard.writeText(makeUrl(savedId));status.textContent='Link copied.'}}catch(error){if(error.name!=='AbortError')status.textContent='Copy the link to send your gift.'}});
  $('open-created-gift').addEventListener('click',()=>{dialog.close();select(entry.id)});
  async function load(id){
    if(!/^[a-f0-9]{32}$/.test(id))return;
    try{const response=await fetch(`/api/gifts?id=${id}`);const result=await response.json();if(!response.ok)throw new Error(result.error);const received=gifts.custom({...result,sharedId:id});onAssign(received);$('received-gift').hidden=false;$('open-received-gift').textContent=result.to?`For ${result.to}`:'A gift for you';$('open-received-gift').onclick=()=>{$('received-gift').hidden=true;select(received.id)};}
    catch(error){$('world-message').textContent=error.message||'This gift could not be opened.';$('world-message').hidden=false}
  }
  return {load,get isOpen(){return dialog.open}};
}
