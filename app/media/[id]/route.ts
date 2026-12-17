import {getOwner} from '@/src/server/owner';
import {getDatabase} from '@/db';
import {imageBucket} from '@/src/server/images';
export const dynamic='force-dynamic';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;if(!/^[a-f0-9-]{36}$/.test(id))return new Response('Not found',{status:404});
 try{
  const owner=await getOwner();
  if(!owner){const linked=await getDatabase().prepare(`SELECT 1 FROM manuscripts WHERE deleted=0 AND published IS NOT NULL AND (json_extract(published,'$.image')=? OR EXISTS (SELECT 1 FROM json_each(published,'$.materials') WHERE json_extract(value,'$.url')=?)) AND json_extract(published,'$.status')!='coming-soon' UNION ALL SELECT 1 FROM documents WHERE deleted=0 AND published IS NOT NULL AND json_extract(published,'$.image')=? LIMIT 1`).bind('/media/'+id,'/media/'+id,'/media/'+id).first();if(!linked)return new Response('Not found',{status:404,headers:{'cache-control':'no-store'}});}
  const asset=await getDatabase().prepare('SELECT mime FROM image_assets WHERE id=?').bind(id).first<{mime:string}>();if(!asset)return new Response('Not found',{status:404});
  const object=await imageBucket().get(id);if(!object)return new Response('Not found',{status:404});
  const bytes=new Uint8Array(object.body);const range=_request.headers.get('range');if(range){const match=/^bytes=(\d+)-(\d*)$/.exec(range);if(!match)return new Response(null,{status:416,headers:{'content-range':`bytes */${bytes.length}`}});const start=Number(match[1]),end=match[2]?Math.min(Number(match[2]),bytes.length-1):bytes.length-1;if(start>end||start>=bytes.length)return new Response(null,{status:416,headers:{'content-range':`bytes */${bytes.length}`}});return new Response(bytes.slice(start,end+1),{status:206,headers:{'content-type':asset.mime,'accept-ranges':'bytes','content-range':`bytes ${start}-${end}/${bytes.length}`,'cache-control':'no-store','x-content-type-options':'nosniff'}});}
  return new Response(bytes.buffer,{headers:{'content-type':asset.mime,'cache-control':'no-store','x-content-type-options':'nosniff','content-security-policy':"default-src 'none'"}});
 }catch(error){console.error('Image unavailable',error);return new Response('Image temporarily unavailable',{status:503,headers:{'cache-control':'no-store'}});}
}
