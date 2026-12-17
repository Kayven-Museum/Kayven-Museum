import {getDatabase} from '@/db';
import {publicDocs} from './documents';
import type {Specimen} from '@/src/components/FleshRoom';
// Only catalogue metadata may leave the server for unpublished specimens.
export async function fleshSpecimens():Promise<Specimen[]>{
 if(!(await publicDocs('room')).some(r=>r.id==='grammar-of-flesh'&&r.museum==='evidence'))return [];
 const rows=await getDatabase().prepare(`SELECT id, draft, published FROM manuscripts WHERE deleted=0 AND json_extract(COALESCE(published,draft),'$.room')='grammar-of-flesh' AND json_extract(COALESCE(published,draft),'$.museum')='evidence'`).all<{id:string;draft:string;published:string|null}>();
 return rows.results.map(row=>{const e=JSON.parse(row.published||row.draft);return {id:row.id,code:e.code,titleZh:e.titleZh,titleEn:e.titleEn,order:Number(e.order)||0,available:!!row.published&&e.status!=='coming-soon'};}).sort((a,b)=>a.order-b.order||a.code.localeCompare(b.code));
}
