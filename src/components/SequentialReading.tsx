'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';
type Item={id:string;titleZh:string};
export function SequentialReading({items,currentId,children}:{items:Item[];currentId:string;children:ReactNode}){
 const key='kayven-reading:'+items.map(x=>x.id).join('|');
 const [done,setDone]=useState<string[]>([]),[ready,setReady]=useState(false),[atEnd,setAtEnd]=useState(false),[error,setError]=useState('');const end=useRef<HTMLDivElement>(null);
 const index=items.findIndex(x=>x.id===currentId),unlocked=index>=0&&items.slice(0,index).every(x=>done.includes(x.id));
 useEffect(()=>{try{const value=JSON.parse(localStorage.getItem(key)||'[]');setDone(Array.isArray(value)?value.filter(x=>typeof x==='string'):[]);}catch{setError('浏览器无法保存阅读进度，请允许网站存储后重试。');}setReady(true);const sync=(e:StorageEvent)=>{if(e.key===key){try{const v=JSON.parse(e.newValue||'[]');setDone(Array.isArray(v)?v:[]);}catch{}}};window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);},[key]);
 useEffect(()=>{if(!ready||!unlocked||!end.current)return;const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting)setAtEnd(true);},{threshold:.5});observer.observe(end.current);return()=>observer.disconnect();},[ready,unlocked,currentId]);
 function complete(){try{const saved=JSON.parse(localStorage.getItem(key)||'[]');const merged=[...new Set([...done,...(Array.isArray(saved)?saved.filter(x=>typeof x==='string'):[]),currentId])];localStorage.setItem(key,JSON.stringify(merged));setDone(merged);setError('');if(items[index+1])window.location.assign('/exhibit/'+items[index+1].id);}catch{setError('进度未保存，暂未跳转。请允许浏览器保存网站数据后重试。');}}
 const nextUnread=items.find(x=>!done.includes(x.id))||items[0];
 return <div>{!ready?<p role="status">正在读取阅读进度…</p>:!unlocked?<section className="page-intro"><p className="micro">READ IN ORDER / 按序阅读</p><h2>这一篇尚未解锁</h2><p>请先读完前面的文章，再从文末进入下一篇。</p><a className="back-link" href={'/exhibit/'+nextUnread.id}>继续阅读：{nextUnread.titleZh} →</a></section>:<><p className="micro">偷故事的人 · 第 {index+1} / {items.length} 篇</p>{children}<div ref={end} style={{height:24}}/><section style={{padding:'32px 0',borderTop:'1px solid currentColor'}}><p>阅读进度保存在当前浏览器。换设备或清除网站数据后会重新开始。</p><button type="button" className="admin-button" disabled={!atEnd} onClick={complete}>{done.includes(currentId)&&!items[index+1]?'已完成全部阅读':items[index+1]?'读完了，解锁并进入下一篇 →':'读完了，完成本馆阅读'}</button></section></>}{error&&<p role="alert">{error}</p>}<noscript>本馆需要启用 JavaScript 保存逐篇阅读进度。</noscript></div>;
}
export function SequentialList({items}:{items:Item[]}){
 const key='kayven-reading:'+items.map(x=>x.id).join('|');const [done,setDone]=useState<string[]>([]),[ready,setReady]=useState(false);
 useEffect(()=>{try{const v=JSON.parse(localStorage.getItem(key)||'[]');setDone(Array.isArray(v)?v:[]);}catch{}setReady(true);},[key]);
 return <section><p>按顺序阅读 · 在每篇文末确认读完后，解锁下一篇。</p><ol>{items.map((item,i)=>{const open=ready&&items.slice(0,i).every(x=>done.includes(x.id));return <li key={item.id} style={{padding:'20px 0',borderBottom:'1px solid #777'}}>{open?<a href={'/exhibit/'+item.id}>{item.titleZh} · {done.includes(item.id)?'已读，可回看':'开始阅读'} →</a>:<span aria-disabled="true">{item.titleZh} · {ready?'尚未解锁':'读取进度中'}</span>}</li>;})}</ol></section>;
}
