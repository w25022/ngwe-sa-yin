export const CATEGORIES=['food','dining','household','child','transport','utilities','rent','shopping','medical','other'];
export const METHODS=['cash','paypay','card','other'];
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
export const todayISO=(d=new Date())=>{const x=new Date(d);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,10)};
export const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function validDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return false;const[y,m,d]=s.split('-').map(Number);const dt=new Date(Date.UTC(y,m-1,d));return dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d}
export function sanitizeExpense(e){if(!e||typeof e!=='object')return null;const raw=typeof e.amount==='number'?e.amount:Number(String(e.amount).trim().replace(/,/g,''));const amount=Math.round(raw);if(!Number.isFinite(amount)||amount<=0||amount>9999999)return null;const date=validDate(e.date)?e.date:todayISO();return{id:String(e.id||uid()),amount,date,category:CATEGORIES.includes(e.category)?e.category:'other',method:METHODS.includes(e.method)?e.method:'cash',note:String(e.note||'').slice(0,200),photo:typeof e.photo==='string'&&e.photo.startsWith('data:image/')?e.photo:'',createdAt:Number(e.createdAt)||Date.now()}}
export const sum=list=>list.reduce((a,e)=>a+e.amount,0);
export function groupSum(list,key){const o={};for(const e of list)o[e[key]]=(o[e[key]]||0)+e.amount;return o}
export const monthExpenses=(list,ym)=>list.filter(e=>e.date.startsWith(ym));
export const dayExpenses=(list,day)=>list.filter(e=>e.date===day);
export const normalizeText=t=>String(t||'').replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/，/g,',').replace(/￥/g,'¥').replace(/(\d)[\s　](\d{3}\b)/g,'$1$2');
export function detectMethod(text){const t=normalizeText(text);if(/paypay|ペイペイ/i.test(t))return'paypay';if(/クレジット|カード|visa|mastercard|jcb|amex/i.test(t))return'card';if(/現金|お預り|お釣り/.test(t))return'cash';return null}
const CAT_RULES=[['medical',/薬局|ドラッグ|マツモトキヨシ|ウエルシア|病院|クリニック|歯科|眼科/],['child',/保育|幼稚園|ベビー|西松屋|アカチャン|おむつ|ミルク/],['transport',/電車|バス|タクシー|ガソリン|駐車|高速|suica|ゆいレール|モノレール/i],['utilities',/電気|水道|ガス料金|携帯|スマホ|インターネット|softbank|docomo|rakuten mobile/i],['rent',/家賃|賃料/],['dining',/レストラン|カフェ|食堂|ラーメン|寿司|マクドナルド|スターバックス|居酒屋|弁当/],['household',/ダイソー|セリア|ニトリ|ホームセンター|洗剤|ティッシュ|日用品/],['food',/スーパー|コンビニ|セブン|ファミリーマート|ローソン|イオン|サンエー|かねひで|ユニオン|食品|牛乳|野菜|パン|卵/],['shopping',/amazon|楽天市場|ユニクロ|しまむら|メルカリ|temu/i]];
export function detectCategory(text){const t=normalizeText(text);for(const[c,re]of CAT_RULES)if(re.test(t))return c;return null}
export function parseDateFromText(text,now=new Date()){const t=normalizeText(text);let m=t.match(/(20\d{2})[\/年.-](\d{1,2})[\/月.-](\d{1,2})/);if(m){const s=`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;return validDate(s)?s:null}m=t.match(/(?:^|\s)(\d{1,2})[\/月](\d{1,2})日?/);if(m){const s=`${now.getFullYear()}-${m[1].padStart(2,'0')}-${m[2].padStart(2,'0')}`;return validDate(s)?s:null}return null}
const SKIP=/(お預り|お預かり|お釣り|釣銭|ポイント|残高|小計|税額|消費税|内税|外税|対象額|値引|割引|クーポン|電話|tel|登録番号|レジ|担当)/i;
const TOTAL_KW=/(税込合計|合計金額|お買上合計|お買い上げ合計|請求金額|ご請求|お支払い金額|支払金額|支払い|合計|total|amount due)/i;
function numsIn(line){return[...line.matchAll(/¥?\s*(\d{1,3}(?:,\d{3})+|\d{2,7})\s*円?/g)].map(m=>+m[1].replace(/,/g,'')).filter(n=>n>=10&&n<=999999)}
export function parseReceiptText(text){
 if(!text)return null;const lines=normalizeText(text).split(/\n+/).map(s=>s.trim()).filter(Boolean);let best=null;
 for(const line of lines){if(SKIP.test(line)&&!/合計|請求|支払/.test(line))continue;if(!TOTAL_KW.test(line))continue;const ns=numsIn(line);if(ns.length)best=Math.max(best||0,...ns)}
 if(best)return best;
 const yen=[];for(const line of lines){if(SKIP.test(line))continue;if(/¥|円/.test(line))yen.push(...numsIn(line))}
 return yen.length?Math.max(...yen):null;
}
export function parseReceipt(text,now=new Date()){
 const t=normalizeText(text);const lines=t.split(/\n+/).map(s=>s.trim()).filter(Boolean);
 const merchant=(lines.find(l=>l.length>=2&&l.length<=40&&!/^\d|¥|円|合計|レシート|領収|明細|paypay/i.test(l))||'').slice(0,60);
 return{amount:parseReceiptText(t),date:parseDateFromText(t,now),method:detectMethod(t),category:detectCategory(t),merchant};
}
export function parseStatementText(text,defaultMethod='card',now=new Date()){
 const out=[];for(const raw of normalizeText(text).split(/\n+/)){const line=raw.trim();if(!line||SKIP.test(line)||TOTAL_KW.test(line))continue;
  const date=parseDateFromText(line,now)||todayISO(now);
  const rest=line.replace(/(20\d{2})[\/年.-]\d{1,2}[\/月.-]\d{1,2}日?/g,' ').replace(/(?:^|\s)\d{1,2}\/\d{1,2}/g,' ');
  const ns=numsIn(rest);if(!ns.length)continue;const amount=ns[ns.length-1];
  const note=rest.replace(/¥?\s*(\d{1,3}(?:,\d{3})+|\d{2,7})\s*円?/g,' ').replace(/\s+/g,' ').trim().slice(0,80);
  out.push(sanitizeExpense({amount,date,method:detectMethod(line)||defaultMethod,category:detectCategory(line)||'other',note}));
 }return out.filter(Boolean);
}
export const isDuplicate=(list,e)=>list.some(x=>x.date===e.date&&x.amount===e.amount&&x.method===e.method&&(x.note||'')===(e.note||''));
export function budgetPace(budget,spent,now=new Date()){
 if(!budget||budget<=0)return null;const y=now.getFullYear(),m=now.getMonth();const days=new Date(y,m+1,0).getDate();const day=now.getDate();
 const remaining=budget-spent;const daysLeft=Math.max(1,days-day+1);
 return{budget,spent,remaining,days,daysLeft,perDay:Math.floor(remaining/daysLeft),pct:Math.min(999,Math.round(spent/budget*100)),forecast:Math.round(spent/day*days)};
}
export function monthStats(list,ym,now=new Date()){
 const cur=monthExpenses(list,ym);const[y,m]=ym.split('-').map(Number);const prevYm=`${m===1?y-1:y}-${String(m===1?12:m-1).padStart(2,'0')}`;
 const prev=sum(monthExpenses(list,prevYm));const total=sum(cur);
 const isCur=ym===todayISO(now).slice(0,7);const elapsed=isCur?now.getDate():new Date(y,m,0).getDate();
 return{total,count:cur.length,prev,changePct:prev?Math.round((total-prev)/prev*100):null,dailyAvg:elapsed?Math.round(total/elapsed):0,forecast:isCur?Math.round(total/Math.max(1,now.getDate())*new Date(y,m,0).getDate()):total};
}
export function recurringDue(templates,list,ym){
 const out=[];for(const t of templates||[]){const id=`rec-${t.id}-${ym}`;if(list.some(e=>e.id===id))continue;
  const[y,m]=ym.split('-').map(Number);const day=Math.min(Math.max(1,t.day||1),new Date(y,m,0).getDate());
  const e=sanitizeExpense({...t,id,date:`${ym}-${String(day).padStart(2,'0')}`,photo:''});if(e)out.push(e)}return out;
}
export function toCSV(list){const esc=v=>`"${String(v??'').replace(/"/g,'""').replace(/^[=+\-@]/,"'$&")}"`;return['date,amount,category,method,note',...list.map(e=>[e.date,e.amount,e.category,e.method,esc(e.note)].join(','))].join('\n')}
