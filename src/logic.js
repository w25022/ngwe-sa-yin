export const CATEGORIES=['food','transport','utilities','child','shopping','medical','other'];
export const METHODS=['cash','paypay','card','other'];
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
export const todayISO=(d=new Date())=>{const x=new Date(d);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,10)};
export function sanitizeExpense(e){if(!e||typeof e!=='object')return null;const amount=Math.round(Number(e.amount));if(!Number.isFinite(amount)||amount<=0)return null;const date=/^\d{4}-\d{2}-\d{2}$/.test(e.date)?e.date:todayISO();return{id:String(e.id||uid()),amount,date,category:CATEGORIES.includes(e.category)?e.category:'other',method:METHODS.includes(e.method)?e.method:'cash',note:String(e.note||'').slice(0,200),photo:typeof e.photo==='string'&&e.photo.startsWith('data:image/')?e.photo:'',createdAt:Number(e.createdAt)||Date.now()}}
export const sum=list=>list.reduce((a,e)=>a+e.amount,0);
export function groupSum(list,key){const o={};for(const e of list)o[e[key]]=(o[e[key]]||0)+e.amount;return o}
export function monthExpenses(list,ym){return list.filter(e=>e.date.startsWith(ym))}
export function dayExpenses(list,day){return list.filter(e=>e.date===day)}
export function parseReceiptText(text){
 if(!text)return null;
 const clean=text.replace(/[，,]/g,'').replace(/[¥￥]/g,'¥');
 const lines=clean.split(/\n+/);
 const kw=/(合計|お買上|お買い上げ|請求金額|支払|total|amount)/i;
 let cands=[];
 for(const line of lines){const nums=[...line.matchAll(/¥?\s*(\d{2,7})\s*円?/g)].map(m=>+m[1]).filter(n=>n>=10&&n<=999999);if(!nums.length)continue;const score=kw.test(line)?2:(/¥|円/.test(line)?1:0);for(const n of nums)cands.push({n,score})}
 if(!cands.length)return null;
 cands.sort((a,b)=>b.score-a.score||b.n-a.n);
 // Prefer keyword line; among those largest (total usually largest on that line)
 return cands[0].n;
}
export function toCSV(list){const esc=v=>`"${String(v??'').replace(/"/g,'""').replace(/^[=+\-@]/,"'$&")}"`;return['date,amount,category,method,note',...list.map(e=>[e.date,e.amount,e.category,e.method,esc(e.note)].join(','))].join('\n')}
