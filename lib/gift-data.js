import sharp from 'sharp';
export const MAX_BODY=300_000;
export const validGiftId=id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id);
export class GiftInputError extends Error {}
function field(value,max,required=false){
  if(value===undefined&&!required)return '';
  if(typeof value!=='string'||value.length>max)throw new GiftInputError('Keep your note under 120 characters and names under 28.');
  const clean=value.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g,'').trim();
  if(required&&!clean)throw new GiftInputError('Add a little note first.');return clean;
}
export async function validateGift(body){
  if(!body||typeof body!=='object'||Array.isArray(body))throw new GiftInputError('Invalid gift.');
  const note=field(body.note,120,true),to=field(body.to,28),from=field(body.from,28);
  const variant=Number.isInteger(body.variant)&&body.variant>=0&&body.variant<6?body.variant:0;
  let image='';
  if(body.image){
    if(typeof body.image!=='string'||body.image.length>280_000||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(body.image))throw new GiftInputError('Choose a JPG, PNG or WebP image.');
    try{const data=Buffer.from(body.image.slice(body.image.indexOf(',')+1),'base64');const output=await sharp(data,{limitInputPixels:16_000_000,animated:false}).rotate().resize({width:768,height:768,fit:'inside',withoutEnlargement:true}).flatten({background:'#f6efdf'}).jpeg({quality:82}).toBuffer();image='data:image/jpeg;base64,'+output.toString('base64');}
    catch{throw new GiftInputError('This image could not be opened. Try another photo.');}
  }
  return {note,to,from,variant,image};
}
export async function readGiftBody(request){
  if(Number(request.headers.get('content-length'))>MAX_BODY)throw new GiftInputError('The image is too large.');
  const reader=request.body?.getReader();if(!reader)throw new GiftInputError('Add a note first.');let size=0;const parts=[];
  while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BODY){await reader.cancel();throw new GiftInputError('The image is too large.');}parts.push(value);}
  try{return JSON.parse(Buffer.concat(parts).toString())}catch{throw new GiftInputError('Invalid gift.');}
}
