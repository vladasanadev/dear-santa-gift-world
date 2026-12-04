import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {validateGift,validGiftId,readGiftBody,MAX_BODY} from '../lib/gift-data.js';
test('accepts a short gift and preserves safe text without executing markup',async()=>{const g=await validateGift({note:'  <b>Clean inbox.</b>  ',to:'Alex',from:'V',variant:3});assert.equal(g.note,'<b>Clean inbox.</b>');assert.equal(g.variant,3);assert.equal(g.image,'')});
test('rejects empty, oversized and remote image payloads',async()=>{for(const body of [{note:''},{note:'x'.repeat(121)},{note:'Hi',image:'https://example.com/x.jpg'},{note:'Hi',image:'data:image/svg+xml;base64,PHN2Zz4='},{note:'Hi',image:'data:image/jpeg;base64,AAAA'}])await assert.rejects(()=>validateGift(body));});
test('decodes, resizes and re-encodes uploaded images',async()=>{const image=await sharp({create:{width:1000,height:700,channels:3,background:'#950521'}}).png().toBuffer();const g=await validateGift({note:'A red gift',image:'data:image/png;base64,'+image.toString('base64')});const meta=await sharp(Buffer.from(g.image.split(',')[1],'base64')).metadata();assert.equal(meta.format,'jpeg');assert.equal(meta.width,768);assert.ok(!meta.exif)});
test('share ids cannot become paths or other URLs',()=>{assert.equal(validGiftId('a'.repeat(32)),true);for(const id of ['../secrets','https://example.com','',null,'A'.repeat(32)])assert.equal(validGiftId(id),false)});
test('bounds request size even without Content-Length',async()=>{const request=new Request('https://example.com/api/gifts',{method:'POST',body:'a'.repeat(MAX_BODY+1)});await assert.rejects(()=>readGiftBody(request));});
