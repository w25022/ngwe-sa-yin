import {CATEGORIES,METHODS,sanitizeExpense,sum,groupSum,monthExpenses,dayExpenses,todayISO,parseReceipt,parseStatementText,isDuplicate,budgetPace,monthStats,recurringDue,recurringMonths,sanitizeTemplate,dedupeById,isRecentDuplicate,escapeHtml,toCSV,uid} from './logic.js';
const $=id=>document.getElementById(id);
const T={
my:{sub:'ပုံရိုက်လိုက် — ကျန်တာ အလိုအလျောက်',today:'ဒီနေ့',month:'ရွေးထားတဲ့လ',photoT:'📷 Slip / PayPay / Card',camera:'📷 ပုံရိုက်မယ်',gallery:'🖼 ပုံရွေးမယ် (screenshot)',paste:'📋 PayPay/Card စာရင်း စာသား paste လုပ်ထည့်မယ်',pasteBtn:'အကုန်ထည့်မယ်',add:'ကိုယ်တိုင်ထည့်ရန်',amount:'ပမာဏ ¥',date:'နေ့စွဲ',cat:'အမျိုးအစား',method:'ပေးချေနည်း',note:'မှတ်ချက် / ဆိုင်နာမည်',addBtn:'ထည့်မယ်',editBtn:'ပြင်ပြီးသိမ်းမယ်',rec:'🔁 ဒါကို လစဉ် ပုံသေ လုပ်မယ် (အိမ်လခ/မီတာ)',list:'စာရင်း (နှိပ်ရင် ပြင်လို့ရ)',search:'ရှာရန်…',imp:'JSON ↑',privacy:'Data က ဒီဖုန်းထဲမှာပဲ သိမ်းတယ်။ ပုံကို server မပို့ဘူး — browser ထဲမှာ OCR ဖတ်တယ် (ပထမဆုံး internet လိုတယ်)။ မှားရင် စာရင်းနှိပ်ပြီး ပြင်ပါ၊ Undo လည်းရတယ်။',ocr:'ပုံဖတ်နေတယ်…',ocrFail:'ပမာဏ မဖတ်နိုင်ပါ — အောက်မှာ ကိုယ်တိုင်ထည့်ပါ (ပုံ သိမ်းထားမယ်)',dup:'ဒီစာရင်း ရှိပြီးသား — ထပ်မထည့်ပါ',cancel:'မပြင်တော့ဘူး',none:'စာရင်း မတွေ့ပါ — စာသား စစ်ပါ',offline:'Internet မရှိပါ — cache မဖျက်ဘဲ ဒီအတိုင်းထားတယ်',recDup:'ဒီ လစဉ်ပုံသေ ရှိပြီးသား',del:'ဖျက်',undo:'Undo',saved:'သိမ်းပြီး',deleted:'ဖျက်ပြီး',byCat:'အမျိုးအစားအလိုက်',byMethod:'ပေးချေနည်းအလိုက်',budget:'လစဉ် budget ¥',budgetSave:'သိမ်း',left:'ကျန်',perDay:'တစ်နေ့ သုံးလို့ရ',forecast:'လကုန် ခန့်မှန်း',avg:'တစ်နေ့ပျမ်းမျှ',vsPrev:'အရင်လနှင့်',backupWarn:'⚠ Backup မလုပ်တာ ကြာပြီ — JSON ↓ နှိပ်ပြီး သိမ်းထားပါ',cats:{food:'စားသောက်ကုန်',dining:'အပြင်စာ',household:'အိမ်သုံး',child:'ကလေး',transport:'သွားလာရေး',utilities:'မီး/ရေ/ဖုန်း',rent:'အိမ်လခ',shopping:'ဈေးဝယ်',medical:'ဆေးဝါး',other:'အခြား'},methods:{cash:'ငွေသား',paypay:'PayPay',card:'Credit Card',other:'အခြား'}},
ja:{sub:'写真を撮るだけ — あとは自動',today:'今日',month:'選択中の月',photoT:'📷 レシート / PayPay / カード',camera:'📷 撮影',gallery:'🖼 画像を選ぶ',paste:'📋 PayPay/カード明細を貼り付け',pasteBtn:'まとめて追加',add:'手入力',amount:'金額 ¥',date:'日付',cat:'カテゴリ',method:'支払い方法',note:'メモ / 店名',addBtn:'追加',editBtn:'修正を保存',rec:'🔁 毎月の固定費にする',list:'一覧（タップで修正）',search:'検索…',imp:'JSON ↑',privacy:'データはこの端末内のみ。写真は送信されずブラウザ内でOCRします。',ocr:'読み取り中…',ocrFail:'金額を読めませんでした。下で手入力してください',dup:'登録済みのため追加しません',cancel:'キャンセル',none:'明細が見つかりません',offline:'オフラインのためキャッシュを消しません',recDup:'この固定費は登録済みです',del:'削除',undo:'元に戻す',saved:'保存しました',deleted:'削除しました',byCat:'カテゴリ別',byMethod:'支払い別',budget:'月の予算 ¥',budgetSave:'保存',left:'残り',perDay:'1日あたり',forecast:'月末予測',avg:'1日平均',vsPrev:'前月比',backupWarn:'⚠ バックアップが古いです — JSON ↓ で保存してください',cats:{food:'食費',dining:'外食',household:'日用品',child:'子ども',transport:'交通',utilities:'光熱・通信',rent:'家賃',shopping:'買い物',medical:'医療',other:'その他'},methods:{cash:'現金',paypay:'PayPay',card:'クレジットカード',other:'その他'}},
en:{sub:'Snap a photo — the rest is automatic',today:'Today',month:'Selected month',photoT:'📷 Receipt / PayPay / Card',camera:'📷 Take photo',gallery:'🖼 Choose image',paste:'📋 Paste PayPay/card statement text',pasteBtn:'Add all',add:'Add manually',amount:'Amount ¥',date:'Date',cat:'Category',method:'Payment method',note:'Note / shop',addBtn:'Add',editBtn:'Save edit',rec:'🔁 Make monthly recurring',list:'Expenses (tap to edit)',search:'Search…',imp:'JSON ↑',privacy:'Data stays on this phone. Photos are never uploaded; OCR runs in-browser.',ocr:'Reading photo…',ocrFail:'Could not read amount — enter it below (photo kept)',dup:'Already recorded — not added again',cancel:'Cancel edit',none:'No entries found — check the text',offline:'Offline — cache kept',recDup:'This recurring cost already exists',del:'Delete',undo:'Undo',saved:'Saved',deleted:'Deleted',byCat:'By category',byMethod:'By payment',budget:'Monthly budget ¥',budgetSave:'Save',left:'Left',perDay:'Per day left',forecast:'Month-end forecast',avg:'Daily average',vsPrev:'vs last month',backupWarn:'⚠ Backup is old — tap JSON ↓ to save one',cats:{food:'Groceries',dining:'Eating out',household:'Household',child:'Child',transport:'Transport',utilities:'Utilities',rent:'Rent',shopping:'Shopping',medical:'Medical',other:'Other'},methods:{cash:'Cash',paypay:'PayPay',card:'Credit card',other:'Other'}}};
let lang=localStorage.getItem('ngwe-lang')||'my';if(!T[lang])lang='my';
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch{return d}};
const arr=v=>Array.isArray(v)?v:[];
let items=dedupeById(arr(load('ngwe-items',[])).map(sanitizeExpense).filter(Boolean));
let templates=dedupeById(arr(load('ngwe-recurring',[])).map(t=>sanitizeTemplate(t)).filter(Boolean));
let skipped=arr(load('ngwe-rec-skipped',[])).filter(x=>typeof x==='string').slice(-200);
let budget=Math.min(99999999,Math.max(0,Math.round(+localStorage.getItem('ngwe-budget')||0)));
let photoData='',editId=null,undoStack=[],ocrBusy=false;
const save=(quiet=false)=>{try{localStorage.setItem('ngwe-items',JSON.stringify(items));return true}catch{if(!quiet)alert('Storage full — JSON backup လုပ်ပြီး ပုံဟောင်းတွေ ဖျက်ပါ');return false}};
const saveSettings=()=>{try{localStorage.setItem('ngwe-recurring',JSON.stringify(templates));localStorage.setItem('ngwe-budget',budget);localStorage.setItem('ngwe-rec-skipped',JSON.stringify(skipped))}catch{}};
const yen=n=>'¥'+Math.round(n).toLocaleString();
function toast(msg,undoFn){$('toastText').textContent=msg;$('undoBtn').textContent=T[lang].undo;$('toast').hidden=false;undoStack=undoFn?[undoFn]:[];$('undoBtn').style.display=undoFn?'':'none';clearTimeout(toast._t);toast._t=setTimeout(()=>$('toast').hidden=true,10000)}
$('undoBtn').onclick=()=>{undoStack.pop()?.();$('toast').hidden=true;save();render()};
function applyRecurring(){let added=false;for(const t of templates)for(const ym of recurringMonths(t)){const due=recurringDue([t],items,ym,skipped);if(due.length){items.push(...due);added=true}}if(added)save(true)}
function render(){const t=T[lang];document.documentElement.lang=lang;$('lang').value=lang;
 const set=(id,v)=>$(id).textContent=v;
 set('subtitle',t.sub);set('todayLabel',t.today);set('monthLabel',t.month);set('photoTitle',t.photoT);set('cameraLabel',t.camera);set('galleryLabel',t.gallery);set('pasteTitle',t.paste);set('pasteBtn',t.pasteBtn);set('addTitle',t.add);set('amountLabel',t.amount);set('dateLabel',t.date);set('catLabel',t.cat);set('methodLabel',t.method);set('noteLabel',t.note);set('add',editId?t.editBtn:t.addBtn);set('recurringBtn',t.rec);set('listTitle',t.list);set('importLabel',t.imp);set('privacy',t.privacy);set('budgetSave',t.budgetSave);set('cancelEdit',t.cancel);$('cancelEdit').hidden=!editId;$('theme').textContent=document.body.classList.contains('light')?'🌙':'☀️';
 $('search').placeholder=t.search;$('budget').placeholder=t.budget;if(document.activeElement!==$('budget'))$('budget').value=budget||'';
 const pc=$('category').value,pm=$('method').value,pp=$('pasteMethod').value;
 $('category').innerHTML=CATEGORIES.map(c=>`<option value="${c}">${t.cats[c]}</option>`).join('');if(pc)$('category').value=pc;
 const mo=METHODS.map(m=>`<option value="${m}">${t.methods[m]}</option>`).join('');
 $('method').innerHTML=mo;if(pm)$('method').value=pm;$('pasteMethod').innerHTML=mo;$('pasteMethod').value=pp||'card';
 $('quick').innerHTML=[500,1000,2000,3000,5000,10000].map(n=>`<button data-q="${n}">${yen(n)}</button>`).join('');
 document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{$('amount').value=b.dataset.q;$('amount').focus()});
 const today=todayISO(),ym=$('month').value||today.slice(0,7);$('month').value=ym;
 const st=monthStats(items,ym);
 $('todayTotal').textContent=yen(sum(dayExpenses(items,today)));$('monthTotal').textContent=yen(st.total);
 $('monthMeta').textContent=`${t.avg} ${yen(st.dailyAvg)} · ${t.forecast} ${yen(st.forecast)}${st.changePct!==null?` · ${t.vsPrev} ${st.changePct>0?'+':''}${st.changePct}%`:''}`;
 const pace=ym===today.slice(0,7)?budgetPace(budget,st.total):null;
 $('budgetInfo').innerHTML=pace?`<strong>${t.budget}: ${yen(pace.budget)}</strong> · ${t.left} <strong class="${pace.remaining<0?'warn':''}">${yen(pace.remaining)}</strong> · ${t.perDay} ${yen(pace.perDay)}<div class="bar ${pace.pct>=100?'over':pace.pct>=80?'near':''}" style="width:${Math.min(100,pace.pct)}%"></div><small class="muted">${pace.pct}%</small>`:`<span class="muted">${t.budget}</span>`;
 const q=($('search').value||'').toLowerCase();
 const ml=monthExpenses(items,ym).filter(e=>!q||(e.note+' '+t.cats[e.category]+' '+t.methods[e.method]+' '+e.amount+' '+e.date).toLowerCase().includes(q)).sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt-a.createdAt);
 const total=sum(monthExpenses(items,ym))||1;
 const sec=(title,obj,labels)=>`<h3>${title}</h3>`+(Object.entries(obj).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div>${labels[k]||k}: ${yen(v)} (${Math.round(v/total*100)}%)<div class="bar" style="width:${Math.round(v/total*100)}%"></div></div>`).join('')||'<p class="muted">—</p>');
 $('summary').innerHTML=sec(t.byMethod,groupSum(monthExpenses(items,ym),'method'),t.methods)+sec(t.byCat,groupSum(monthExpenses(items,ym),'category'),t.cats);
 $('list').innerHTML=ml.map(e=>`<li data-edit="${e.id}"><span>${e.date.slice(5)} ${t.cats[e.category]} · ${t.methods[e.method]}${e.note?' · '+escapeHtml(e.note):''}${e.photo?' 📷':''}</span><span><strong>${yen(e.amount)}</strong> <button data-del="${e.id}">${t.del}</button></span></li>`).join('')||'<li class="muted">—</li>';
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const gone=items.find(e=>e.id===b.dataset.del);if(!gone)return;items=items.filter(e=>e.id!==gone.id);if(editId===gone.id)editId=null;if(gone.id.startsWith('rec-')){skipped.push(gone.id);saveSettings()}save();render();toast(t.deleted,()=>{items.push(gone);skipped=skipped.filter(x=>x!==gone.id);saveSettings()})});
 document.querySelectorAll('[data-edit]').forEach(li=>li.onclick=()=>{const e=items.find(x=>x.id===li.dataset.edit);if(!e)return;editId=e.id;$('amount').value=e.amount;$('date').value=e.date;$('category').value=e.category;$('method').value=e.method;$('note').value=e.note;photoData=e.photo;if(e.photo){$('preview').src=e.photo;$('preview').hidden=false}else $('preview').hidden=true;render();$('amount').focus();window.scrollTo({top:0,behavior:'smooth'})});
 $('recList').innerHTML=templates.map(x=>`<div>🔁 ${escapeHtml(x.note||t.cats[x.category])} ${yen(x.amount)} · ${x.day} <button data-recdel="${x.id}">${t.del}</button></div>`).join('');
 document.querySelectorAll('[data-recdel]').forEach(b=>b.onclick=()=>{const gone=templates.find(x=>x.id===b.dataset.recdel);templates=templates.filter(x=>x.id!==b.dataset.recdel);saveSettings();render();toast(t.deleted,()=>{if(gone)templates.push(gone);saveSettings()})});
 const last=+localStorage.getItem('ngwe-backup-at')||0;
 $('backupWarn').textContent=items.length>5&&Date.now()-last>30*864e5?t.backupWarn:'';
}
$('date').value=todayISO();$('month').value=todayISO().slice(0,7);
if(localStorage.getItem('ngwe-theme')!=='dark')document.body.classList.add('light');
$('theme').onclick=()=>{document.body.classList.toggle('light');localStorage.setItem('ngwe-theme',document.body.classList.contains('light')?'light':'dark')};
$('lang').onchange=e=>{lang=e.target.value;localStorage.setItem('ngwe-lang',lang);render()};
$('month').onchange=render;$('search').oninput=render;
$('refresh').onclick=async()=>{if(!navigator.onLine){toast(T[lang].offline,null);return}try{if('caches'in window)for(const k of await caches.keys())await caches.delete(k);const r=await navigator.serviceWorker?.getRegistration();await r?.update()}catch{}location.reload()};
$('budgetSave').onclick=()=>{budget=Math.min(99999999,Math.max(0,Math.round(+$('budget').value||0)));saveSettings();render()};
async function makeImages(file){let img;try{img=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{img=await createImageBitmap(file)}
 const make=(max,q)=>{const scale=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)};
 const out={ocr:make(1800,.85),thumb:make(800,.62)};img.close?.();return out}
async function handlePhoto(file){if(!file||ocrBusy)return;ocrBusy=true;const t=T[lang];editId=null;let ocrImg='';
 try{const imgs=await makeImages(file);photoData=imgs.thumb;ocrImg=imgs.ocr}catch{ocrBusy=false;$('ocrStatus').textContent=t.ocrFail;return}
 $('preview').src=photoData;$('preview').hidden=false;$('ocrStatus').textContent=t.ocr;render();
 try{if(!window.Tesseract)await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';s.onload=res;s.onerror=rej;document.head.append(s)});
  const{data}=await Tesseract.recognize(ocrImg,'jpn+eng');const r=parseReceipt(data.text);
  if(r.method)$('method').value=r.method;if(r.category)$('category').value=r.category;if(r.date)$('date').value=r.date;if(r.merchant&&!$('note').value)$('note').value=r.merchant;
  if(!r.amount){$('ocrStatus').textContent=t.ocrFail;return}
  $('amount').value=r.amount;
  const e=sanitizeExpense({id:uid(),amount:r.amount,date:$('date').value,category:$('category').value,method:$('method').value,note:$('note').value,photo:photoData});
  if(isRecentDuplicate(items,e)){$('ocrStatus').textContent=t.dup;$('amount').value='';$('note').value='';photoData='';$('preview').hidden=true;$('date').value=todayISO();return}
  items.push(e);if(!save(true)){e.photo='';save()}
  $('amount').value='';$('note').value='';photoData='';$('preview').hidden=true;$('date').value=todayISO();$('ocrStatus').textContent='✓ '+yen(e.amount);
  render();toast('✓ '+yen(e.amount)+' · '+t.saved,()=>{items=items.filter(x=>x.id!==e.id)});
 }catch{$('ocrStatus').textContent=t.ocrFail}finally{ocrBusy=false}}
$('photo').onchange=e=>{handlePhoto(e.target.files[0]);e.target.value=''};
$('photoCam').onchange=e=>{handlePhoto(e.target.files[0]);e.target.value=''};
$('pasteBtn').onclick=()=>{const t=T[lang];const parsed=parseStatementText($('paste').value,$('pasteMethod').value);const before=[...items];let added=0;const addedIds=[];
 for(const e of parsed){if(isDuplicate(before,e))continue;items.push(e);added++;addedIds.push(e.id)}
 if(added){save();$('paste').value='';render();toast(`✓ ${added} · ${yen(sum(items.filter(x=>addedIds.includes(x.id))))} · ${t.saved}`,()=>{items=items.filter(x=>!addedIds.includes(x.id))})}
 else toast(parsed.length?t.dup:t.none,null)};
function formExpense(id){return sanitizeExpense({id:id||uid(),amount:$('amount').value,date:$('date').value,category:$('category').value,method:$('method').value,note:$('note').value,photo:photoData})}
function resetForm(){$('amount').value='';$('note').value='';photoData='';$('preview').hidden=true;$('ocrStatus').textContent='';editId=null}
$('cancelEdit').onclick=()=>{resetForm();$('date').value=todayISO();render()};
$('add').onclick=()=>{const prev=editId?items.find(x=>x.id===editId):null;const e=formExpense(editId);if(!e){alert(T[lang].amount);return}
 if(editId&&!prev){editId=null;alert(T[lang].none);render();return}
 if(editId)items=items.map(x=>x.id===editId?{...e,createdAt:x.createdAt}:x);else items.push(e);
 save();resetForm();render();toast('✓ '+yen(e.amount)+' · '+T[lang].saved,prev?()=>{items=items.map(x=>x.id===prev.id?prev:x)}:()=>{items=items.filter(x=>x.id!==e.id)})};
$('recurringBtn').onclick=()=>{const e=formExpense();if(!e){alert(T[lang].amount);return}
 const tpl=sanitizeTemplate({id:uid(),amount:e.amount,category:e.category,method:e.method,note:e.note,day:+e.date.slice(8)});
 if(templates.some(x=>x.amount===tpl.amount&&x.category===tpl.category&&x.method===tpl.method&&x.note===tpl.note&&x.day===tpl.day)){toast(T[lang].recDup,null);return}
 templates.push(tpl);saveSettings();applyRecurring();resetForm();render();toast('🔁 '+yen(e.amount),null)};
function download(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
$('csv').onclick=()=>download('expenses-'+$('month').value+'.csv','\ufeff'+toCSV(monthExpenses(items,$('month').value)),'text/csv');
$('export').onclick=()=>{download('ngwe-backup.json',JSON.stringify({items,templates,budget,skipped},null,2),'application/json');localStorage.setItem('ngwe-backup-at',Date.now());render()};
$('import').onchange=async e=>{try{const data=JSON.parse(await e.target.files[0].text());const arr=Array.isArray(data)?data:data.items;if(!Array.isArray(arr))throw 0;
 const clean=dedupeById(arr.map(sanitizeExpense).filter(Boolean));if(!confirm(`Replace ${items.length} → ${clean.length}?`))return;
 download('ngwe-before-import.json',JSON.stringify({items,templates,budget,skipped},null,2),'application/json');
 items=clean;templates=dedupeById(arr(data.templates).map(t=>sanitizeTemplate(t)).filter(Boolean));
 budget=Math.min(99999999,Math.max(0,Math.round(+data.budget||0)));skipped=arr(data.skipped).filter(x=>typeof x==='string').slice(-200);
 if(!save(true)){items=items.map(x=>({...x,photo:''}));save()}saveSettings();applyRecurring();render()}catch{alert('Invalid file')}e.target.value=''};
saveSettings();applyRecurring();render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
