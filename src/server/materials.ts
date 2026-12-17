import {getDatabase} from '@/db';
import type {Exhibit} from '@/src/data/exhibits';
export async function validateMaterials(raw:FormDataEntryValue|null):Promise<NonNullable<Exhibit['materials']>>{
 const items=JSON.parse(typeof raw==='string'&&raw?raw:'[]');
 if(!Array.isArray(items)||items.length>30)throw Error('艺术材料最多 30 件。');
 return Promise.all(items.map(async item=>{
 if(typeof item.url!=='string'||!/^\/media\/[a-f0-9-]{36}$/.test(item.url)||typeof item.caption!=='string'||item.caption.length>2000)throw Error('艺术材料格式无效。');
 const asset=await getDatabase().prepare('SELECT mime FROM image_assets WHERE id=?').bind(item.url.slice(7)).first<{mime:string}>();if(!asset)throw Error('材料不存在，请重新上传。');
 return {url:item.url,mime:asset.mime,caption:item.caption};
 }));
}
