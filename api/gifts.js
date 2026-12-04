import {randomBytes,createHmac} from 'node:crypto';
import {put,get} from '@vercel/blob';
import {validateGift,readGiftBody,validGiftId,GiftInputError} from '../lib/gift-data.js';
const opts={access:'private',addRandomSuffix:false,contentType:'application/json'};
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(data,status=200,extra={})=>Response.json(data,{status,headers:{...headers,...extra}});
export async function GET(request){
  const id=new URL(request.url).searchParams.get('id');if(!validGiftId(id))return json({error:'This gift could not be found.'},404);
  try{const result=await get(`gifts/${id}.json`,{access:'private'});if(!result||result.statusCode!==200)return json({error:'This gift could not be found.'},404);return new Response(result.stream,{headers:{...headers,'Content-Type':'application/json'}})}
  catch(error){console.error('Gift read failed',error.name);return json({error:'Please try opening your gift again.'},503)}
}
export async function POST(request){
  const origin=request.headers.get('origin'),host=new URL(request.url).host;
  let originHost='';try{originHost=new URL(origin).host}catch{}
  if(originHost!==host)return json({error:'Please create your gift on this website.'},403);
  if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Invalid gift.'},415);
  try{
    const gift=await validateGift(await readGiftBody(request));
    // An atomic, expiring marker limits anonymous uploads across function instances.
    const ip=request.headers.get('x-vercel-forwarded-for')||request.headers.get('x-forwarded-for')||'local';
    const fingerprint=createHmac('sha256',process.env.BLOB_READ_WRITE_TOKEN).update(ip.split(',')[0]).digest('hex').slice(0,24);
    const slot=Math.floor(Date.now()/15000);
    const marker=`limits/${fingerprint}-${slot}.json`;
    const recent=await get(marker,{access:'private',useCache:false});
    if(recent)return json({error:'Give the elves a few seconds, then try again.'},429,{'Retry-After':'15'});
    try{await put(marker,'{}',{...opts,allowOverwrite:false,ttlDays:1})}catch(error){if(/exist|conflict/i.test(error.message))return json({error:'Give the elves a few seconds, then try again.'},429,{'Retry-After':'15'});throw error;}
    const id=randomBytes(16).toString('hex');
    await put(`gifts/${id}.json`,JSON.stringify({...gift,id}),{...opts,allowOverwrite:false});
    return json({id},201);
  }catch(error){
    if(error instanceof GiftInputError)return json({error:error.message},400);
    console.error('Gift creation failed',error.name);return json({error:'Your gift could not be saved. Your note is still here — try again.'},503);
  }
}
