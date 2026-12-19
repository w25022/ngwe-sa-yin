export const CATEGORIES=['food','dining','household','child','transport','utilities','rent','shopping','medical','other'];
export const METHODS=['cash','paypay','card','other'];
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
export const todayISO=(d=new Date())=>{const x=new Date(d);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,10)};
export const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function validDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return false;const[y,m,d]=s.split('-').map(Number);const dt=new Date(Date.UTC(y,m-1,d));return dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d}
function parseAmount(v){if(typeof v==='number')return v;const s=String(v??'').trim().replace(/[¥￥円,\s　]/g,'');if(!/^-?\d+(\.\d+)?$/.test(s))return NaN;return Number(s)}
export function sanitizeExpense(e){if(!e||typeof e!=='object')return null;const amount=Math.round(parseAmount(e.amount));if(!Number.isFinite(amount)||amount<=0||amount>9999999)return null;const date=validDate(e.date)?e.date:todayISO();
 const photo=typeof e.photo==='string'&&/^data:image\/(jpeg|png|webp);/.test(e.photo)&&e.photo.length<=400000?e.photo:'';
 const createdAt=Number(e.createdAt);return{id:String(e.id||uid()).slice(0,80),amount,date,category:CATEGORIES.includes(e.category)?e.category:'other',method:METHODS.includes(e.method)?e.method:'cash',note:String(e.note||'').slice(0,200),photo,createdAt:createdAt>0&&createdAt<=Date.now()+864e5?createdAt:Date.now()}}
export function sanitizeTemplate(t,now=new Date()){if(!t||typeof t!=='object')return null;const amount=Math.round(parseAmount(t.amount));if(!Number.isFinite(amount)||amount<=0||amount>9999999)return null;
 const day=Math.min(31,Math.max(1,Math.round(+t.day)||1));const cur=todayISO(now).slice(0,7);
 return{id:String(t.id||uid()).slice(0,80),amount,category:CATEGORIES.includes(t.category)?t.category:'other',method:METHODS.includes(t.method)?t.method:'cash',note:String(t.note||'').slice(0,200),day,createdYm:/^\d{4}-\d{2}$/.test(t.createdYm||'')?t.createdYm:cur}}
export function dedupeById(list){const seen=new Set(),out=[];for(const e of list||[]){if(!e)continue;if(seen.has(e.id)){if(String(e.id).startsWith('rec-'))continue;e.id=uid()}seen.add(e.id);out.push(e)}return out}
export const sum=list=>list.reduce((a,e)=>a+e.amount,0);
export function groupSum(list,key){const o={};for(const e of list)o[e[key]]=(o[e[key]]||0)+e.amount;return o}
export const monthExpenses=(list,ym)=>list.filter(e=>e.date.startsWith(ym));
export const dayExpenses=(list,day)=>list.filter(e=>e.date===day);
export function normalizeText(t){let s=String(t||'').replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/，/g,',').replace(/￥/g,'¥');
 for(let i=0;i<4;i++)s=s.replace(/(\d)[\s　](\d{3})(?=\b|円)/g,'$1$2');return s}
export function detectMethod(text){const t=normalizeText(text);
 if(/paypay|ペイペイ/i.test(t)&&/支払い完了|支払完了|決済完了|支払い済/.test(t))return'paypay';
 if(/お預り|お預かり|お釣り|釣銭|現金/.test(t))return'cash';
 if(/paypay|ペイペイ/i.test(t))return'paypay';
 const noPoint=t.replace(/ポイントカード|会員カード|ポイント/g,'');
 if(/クレジット|カード|visa|mastercard|jcb|amex/i.test(noPoint))return'card';return null}
const CAT_RULES=[['medical',/薬局|ドラッグ|マツモトキヨシ|ウエルシア|病院|クリニック|歯科|眼科/],['child',/保育|幼稚園|ベビー|西松屋|アカチャン|おむつ|ミルク/],['transport',/電車|バス|タクシー|ガソリン|駐車|高速|suica|ゆいレール|モノレール/i],['utilities',/電気|水道|ガス料金|携帯|スマホ|インターネット|softbank|docomo|rakuten mobile/i],['rent',/家賃|賃料/],['dining',/レストラン|カフェ|食堂|ラーメン|寿司|マクドナルド|スターバックス|居酒屋/],['household',/ダイソー|セリア|ニトリ|ホームセンター|日用品/],['food',/スーパー|コンビニ|セブン|ファミリーマート|ローソン|イオン|サンエー|かねひで|ユニオン|食品|牛乳|野菜|パン|卵|弁当/],['shopping',/amazon|楽天市場|ユニクロ|しまむら|メルカリ|temu/i]];
export function detectCategory(text){const t=normalizeText(text);for(const[c,re]of CAT_RULES)if(re.test(t))return c;return null}
export function parseDateFromText(text,now=new Date()){const t=normalizeText(text);let m=t.match(/令和\s*(\d{1,2})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/);
 if(m){const s=`${2018+ +m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;return validDate(s)?s:null}
 m=t.match(/(20\d{2})[\/年.-](\d{1,2})[\/月.-](\d{1,2})/);
 if(m){const s=`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;return validDate(s)?s:null}
 m=t.match(/(\d{1,2})[\/月](\d{1,2})日?/);
 if(m){let y=now.getFullYear();let s=`${y}-${m[1].padStart(2,'0')}-${m[2].padStart(2,'0')}`;if(!validDate(s))return null;
  if(s>todayISO(new Date(now.getTime()+864e5)))s=`${y-1}-${m[1].padStart(2,'0')}-${m[2].padStart(2,'0')}`;return validDate(s)?s:null}
 return null}
const SKIP=/(お預り|お預かり|お釣り|釣銭|ポイント|残高|小計|税額|消費税|内税|外税|対象額|値引|割引|クーポン|電話|tel|登録番号|レジ|担当)/i;
const TOTAL_KW=/(税込合計|合計金額|お買上合計|お買い上げ合計|請求金額|ご請求|お支払い金額|支払金額|ご利用金額|利用金額|お支払い|支払い|合計|total|amount due)/i;
const stripDates=s=>s.replace(/令和\s*\d{1,2}\s*年\s*\d{1,2}\s*月\s*\d{1,2}\s*日/g,' ').replace(/20\d{2}[\/年.-]\d{1,2}[\/月.-]\d{1,2}日?/g,' ').replace(/\d{1,2}[\/月]\d{1,2}日?/g,' ').replace(/\d{1,2}:\d{2}(:\d{2})?/g,' ');
function amountsIn(line){return[...stripDates(line).matchAll(/(¥)?\s*(\d{1,3}(?:,\d{3})+|\d{1,7})\s*(円)?/g)].map(m=>({n:+m[2].replace(/,/g,''),marked:!!(m[1]||m[3])})).filter(a=>a.n>=1&&a.n<=9999999)}
const numsIn=(line,min=10)=>amountsIn(line).filter(a=>a.marked||a.n>=min).map(a=>a.n);
export function parseReceiptText(text){
 if(!text)return null;const lines=normalizeText(text).split(/\n+/).map(s=>s.trim()).filter(Boolean);let best=null;
 for(let i=0;i<lines.length;i++){const line=lines[i];if(SKIP.test(line)&&!/合計|請求|支払|利用金額/.test(line))continue;if(!TOTAL_KW.test(line))continue;
  let ns=numsIn(line,1);if(!ns.length)for(let j=i+1;j<Math.min(lines.length,i+3);j++){if(SKIP.test(lines[j]))continue;ns=numsIn(lines[j],1);if(ns.length)break}
  if(ns.length)best=Math.max(best||0,...ns)}
 if(best)return best;
 const yen=[];for(const line of lines){if(SKIP.test(line))continue;yen.push(...amountsIn(line).filter(a=>a.marked).map(a=>a.n))}
 return yen.length?Math.max(...yen):null;
}
export function parseReceipt(text,now=new Date()){
 const t=normalizeText(text);const lines=t.split(/\n+/).map(s=>s.trim()).filter(Boolean);
 const merchant=(lines.find(l=>l.length>=2&&l.length<=40&&!/^\d|¥|円|合計|レシート|領収|明細|paypay|令和|支払|利用金額/i.test(l))||'').slice(0,60);
 return{amount:parseReceiptText(t),date:parseDateFromText(t,now),method:detectMethod(t),category:detectCategory(t),merchant};
}
const STMT_SKIP=/(チャージ|返金|入金|取消|キャンセル|振込|給与|賞与|ポイント付与|ポイント利用|残高|繰越|お預り|お釣り)/;
export function parseStatementText(text,defaultMethod='card',now=new Date()){
 const out=[];for(const raw of normalizeText(text).split(/\n+/)){const line=raw.trim();if(!line||SKIP.test(line)||/(税込合計|合計金額|お買上合計|お買い上げ合計|請求金額|ご請求|合計|total)/i.test(line)||STMT_SKIP.test(line))continue;
  if(/[-−△▲]\s*¥?\s*[\d,]+\s*円?/.test(line))continue;
  const date=parseDateFromText(line,now)||todayISO(now);
  const rest=stripDates(line);
  const ns=numsIn(rest);if(!ns.length)continue;const amount=ns[ns.length-1];
  const note=rest.replace(/¥?\s*(\d{1,3}(?:,\d{3})+|\d{1,7})\s*円?/g,' ').replace(/\s+/g,' ').trim().slice(0,80);
  out.push(sanitizeExpense({amount,date,method:detectMethod(line)||defaultMethod,category:detectCategory(line)||'other',note}));
 }return out.filter(Boolean);
}
export const isDuplicate=(list,e)=>list.some(x=>x.date===e.date&&x.amount===e.amount&&x.method===e.method&&(x.note||'')===(e.note||''));
export const isRecentDuplicate=(list,e,windowMs=5*60e3,now=Date.now())=>list.some(x=>x.date===e.date&&x.amount===e.amount&&x.method===e.method&&(x.note||'')===(e.note||'')&&now-(x.createdAt||0)<windowMs);
export function budgetPace(budget,spent,now=new Date()){
 if(!budget||budget<=0)return null;const y=now.getFullYear(),m=now.getMonth();const days=new Date(y,m+1,0).getDate();const day=now.getDate();
 const remaining=budget-spent;const daysLeft=Math.max(1,days-day+1);
 return{budget,spent,remaining,days,daysLeft,perDay:Math.floor(remaining/daysLeft),pct:Math.min(999,Math.round(spent/budget*100)),forecast:Math.round(spent/day*days)};
}
export function monthStats(list,ym,now=new Date()){
 const cur=monthExpenses(list,ym);const[y,m]=ym.split('-').map(Number);const prevYm=`${m===1?y-1:y}-${String(m===1?12:m-1).padStart(2,'0')}`;
 const prev=sum(monthExpenses(list,prevYm));const total=sum(cur);
 const isCur=ym===todayISO(now).slice(0,7);const elapsed=isCur?now.getDate():new Date(y,m,0).getDate();
 const futureFixed=isCur?sum(cur.filter(e=>e.date>todayISO(now)&&String(e.id).startsWith('rec-'))):0;
 const spentSoFar=total-futureFixed;
 return{total,count:cur.length,prev,changePct:prev?Math.round((total-prev)/prev*100):null,dailyAvg:elapsed?Math.round(spentSoFar/elapsed):0,forecast:isCur?Math.round(spentSoFar/Math.max(1,now.getDate())*new Date(y,m,0).getDate())+futureFixed:total};
}
export function recurringDue(templates,list,ym,skipped=[]){
 if(!/^\d{4}-\d{2}$/.test(ym||''))return[];const out=[],seen=new Set((list||[]).map(e=>e.id)),skip=new Set(skipped||[]);
 for(const raw of templates||[]){const t=sanitizeTemplate(raw);if(!t)continue;const id=`rec-${t.id}-${ym}`;if(seen.has(id)||skip.has(id))continue;seen.add(id);
  const[y,m]=ym.split('-').map(Number);const day=Math.min(Math.max(1,t.day||1),new Date(y,m,0).getDate());
  const e=sanitizeExpense({...t,id,date:`${ym}-${String(day).padStart(2,'0')}`,photo:''});if(e)out.push(e)}return out;
}
export function recurringMonths(template,now=new Date()){const t=sanitizeTemplate(template,now);if(!t)return[];const cur=todayISO(now).slice(0,7);const out=[];let[y,m]=t.createdYm.split('-').map(Number);
 for(let i=0;i<24;i++){const ym=`${y}-${String(m).padStart(2,'0')}`;if(ym>cur)break;out.push(ym);m++;if(m>12){m=1;y++}}return out.slice(-12)}
export function toCSV(list){const esc=v=>`"${String(v??'').replace(/"/g,'""').replace(/^(\s*)([=+\-@\t\r])/,'$1\'$2')}"`;return['date,amount,category,method,note',...[...list].sort((a,b)=>a.date.localeCompare(b.date)).map(e=>[e.date,e.amount,e.category,e.method,esc(e.note)].join(','))].join('\n')}
