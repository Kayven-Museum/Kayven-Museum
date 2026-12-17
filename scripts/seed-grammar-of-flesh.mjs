import {createClient} from '@libsql/client';
const db=createClient({url:process.env.TURSO_DATABASE_URL,authToken:process.env.TURSO_AUTH_TOKEN});
const tx=await db.transaction('write');
try{
 await tx.execute('CREATE TABLE IF NOT EXISTS exhibition_migrations (id TEXT PRIMARY KEY, applied_at TEXT NOT NULL)');
 const done=await tx.execute({sql:'SELECT id FROM exhibition_migrations WHERE id=?',args:['grammar-of-flesh-v1']});
 if(!done.rows.length){
 const rooms=await tx.execute("SELECT draft,published FROM documents WHERE id LIKE 'room:%' AND deleted=0");
 const docs=rooms.rows.map(r=>JSON.parse(r.published||r.draft)).filter(d=>d.museum==='evidence');
 const portrait=docs.find(d=>d.titleZh==='共犯的肖像');
 const order=portrait?Number(portrait.order)+1:Math.max(3,...docs.map(d=>Number(d.order)||0))+1;
 const room={id:'grammar-of-flesh',kind:'room',museum:'evidence',number:'04',order:String(order),titleZh:'肉身的语法',title:'THE GRAMMAR OF FLESH',exhibitionType:'实验性艺术展厅 / Experimental Art Exhibition',note:'An unfinished linguistic study of the human body. Its subjects, syntax and methods of translation remain disputed. All specimens are presented for observation; their meanings remain unverified by the subjects themselves.',noteZh:'一部关于身体的未完成语言学著作。研究对象、语言系统及翻译方法均存在争议。全部标本仅供观察，其含义未经本人确认。',preface:'',image:'/portfolio/grammar-of-flesh.png',imageAlt:'由织物、石膏残片、手绘骨骼与旧纸张构成的错位人体拼贴',imageCaption:'展厅入口视觉 / Exhibition identity',imagePosition:'center'};
 const now=new Date().toISOString();
 const exists=await tx.execute({sql:'SELECT id FROM documents WHERE id=?',args:['room:grammar-of-flesh']});if(exists.rows.length)throw Error('Room slug already exists; refusing to overwrite');
 await tx.execute({sql:'INSERT INTO documents (id,draft,published,revision,updated_at,published_at,updated_by,deleted) VALUES (?,?,?,1,?,?,?,0)',args:['room:grammar-of-flesh',JSON.stringify(room),JSON.stringify(room),now,now,'exhibition-migration']});
 const titles=[['语素','MORPHEME'],['句法','SYNTAX'],['括弧','PARENTHESIS'],['屈折','INFLECTION'],['误译','MISTRANSLATION'],['复数','PLURAL'],['失语症','APHASIA'],['未成句','THE UNSPOKEN SENTENCE']];
 for(const [i,[titleZh,titleEn]] of titles.entries()){
 const code='E4-'+String(i+1).padStart(2,'0'),id=code.toLowerCase();
 const work={id,code,museum:'evidence',room:room.id,titleZh,titleEn,object:titleEn,keywords:[],curatorialNote:'',excerpt:'',fullText:'',status:'coming-soon',order:i+1,legacySlug:id,image:'',materials:[]};
 await tx.execute({sql:'INSERT INTO manuscripts (id,draft,published,revision,updated_at,published_at,updated_by,deleted) VALUES (?,?,NULL,1,?,NULL,?,0)',args:[id,JSON.stringify(work),now,'exhibition-migration']});
 }
 await tx.execute({sql:'INSERT INTO exhibition_migrations VALUES (?,?)',args:['grammar-of-flesh-v1',now]});
 }
 await tx.commit();console.log('Grammar of Flesh seed verified (existing edits preserved).');
}catch(e){await tx.rollback();throw e;}finally{tx.close();db.close();}
