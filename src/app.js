import {CATEGORIES,METHODS,sanitizeExpense,sum,groupSum,monthExpenses,dayExpenses,todayISO,parseReceiptText,toCSV,uid} from './logic.js';
const $=id=>document.getElementById(id);
const T={
my:{sub:'နေ့စဉ် / လစဉ် အိမ်သုံးစရိတ်',today:'ဒီနေ့',month:'ဒီလ',add:'စရိတ်ထည့်ရန်',amount:'ပမာဏ ¥',date:'နေ့စွဲ',cat:'အမျိုးအစား',method:'ပေးချေနည်း',note:'မှတ်ချက်',photo:'ပြေစာ / PayPay / Card screenshot ပုံရိုက်ရန်',addBtn:'ထည့်မယ်',list:'စာရင်း',imp:'JSON ↑',privacy:'Data က ဒီဖုန်းထဲမှာပဲ သိမ်းတယ်။ OCR က internet ရှိမှ အလုပ်လုပ်ပြီး ပုံကို server မပို့ဘူး (browser ထဲမှာဖတ်တယ်)။ မရရင် ပမာဏကိုယ်တိုင်ထည့်ပါ။',ocr:'ပုံဖတ်နေတယ်…',ocrOk:'ဖတ်ရတဲ့ ပမာဏ ထည့်ထားတယ်၊ စစ်ပြီးမှ သိမ်းပါ',ocrFail:'OCR မရပါ — ပမာဏ ကိုယ်တိုင်ထည့်ပါ (ပုံသိမ်းထားမယ်)',del:'ဖျက်',byCat:'အမျိုးအစားအလိုက်',byMethod:'ပေးချေနည်းအလိုက်',cats:{food:'အစားအသောက်',transport:'သွားလာရေး',utilities:'မီး/ရေ/ဖုန်း',child:'ကလေး',shopping:'ဈေးဝယ်',medical:'ဆေးဝါး',other:'အခြား'},methods:{cash:'ငွေသား',paypay:'PayPay',card:'Credit Card',other:'အခြား'}},
ja:{sub:'日々・月々の家計簿',today:'今日',month:'今月',add:'支出を追加',amount:'金額 ¥',date:'日付',cat:'カテゴリ',method:'支払い方法',note:'メモ',photo:'レシート / PayPay / カード明細の写真',addBtn:'追加',list:'一覧',imp:'JSON ↑',privacy:'データはこの端末内のみ。OCRはネット接続時にブラウザ内で読み取ります。読めない場合は金額を手入力してください。',ocr:'読み取り中…',ocrOk:'金額を入力しました。確認して保存してください',ocrFail:'OCRできませんでした。金額を手入力してください（写真は保存）',del:'削除',byCat:'カテゴリ別',byMethod:'支払い別',cats:{food:'食費',transport:'交通',utilities:'光熱・通信',child:'子ども',shopping:'買い物',medical:'医療',other:'その他'},methods:{cash:'現金',paypay:'PayPay',card:'クレジットカード',other:'その他'}},
en:{sub:'Daily / monthly household expenses',today:'Today',month:'This month',add:'Add expense',amount:'Amount ¥',date:'Date',cat:'Category',method:'Payment method',note:'Note',photo:'Receipt / PayPay / card screenshot photo',addBtn:'Add',list:'Expenses',imp:'JSON ↑',privacy:'Data stays on this phone only. OCR runs in-browser when online; if it fails, enter amount manually.',ocr:'Reading photo…',ocrOk:'Amount filled — check before saving',ocrFail:'OCR failed — enter amount manually (photo kept)',del:'Delete',byCat:'By category',byMethod:'By payment',cats:{food:'Food',transport:'Transport',utilities:'Utilities',child:'Child',shopping:'Shopping',medical:'Medical',other:'Other'},methods:{cash:'Cash',paypay:'PayPay',card:'Credit card',other:'Other'}}};
let lang=localStorage.getItem('ngwe-lang')||'my';
let items=[];try{items=(JSON.parse(localStorage.getItem('ngwe-items')||'[]')).map(sanitizeExpense).filter(Boolean)}catch{}
let photoData='';
const save=()=>{try{localStorage.setItem('ngwe-items',JSON.stringify(items))}catch(e){alert('Storage full — export backup and delete old photos')}};
const yen=n=>'¥'+n.toLocaleString();
function render(){const t=T[lang];document.documentElement.lang=lang;$('lang').value=lang;$('subtitle').textContent=t.sub;$('todayLabel').textContent=t.today;$('monthLabel').textContent=t.month;$('addTitle').textContent=t.add;$('amountLabel').textContent=t.amount;$('dateLabel').textContent=t.date;$('catLabel').textContent=t.cat;$('methodLabel').textContent=t.method;$('noteLabel').textContent=t.note;$('photoLabel').textContent=t.photo;$('add').textContent=t.addBtn;$('listTitle').textContent=t.list;$('importLabel').textContent=t.imp;$('privacy').textContent=t.privacy;
$('category').innerHTML=CATEGORIES.map(c=>`<option value="${c}">${t.cats[c]}</option>`).join('');$('method').innerHTML=METHODS.map(m=>`<option value="${m}">${t.methods[m]}</option>`).join('');
const today=todayISO(),ym=$('month').value||today.slice(0,7);$('month').value=ym;
$('todayTotal').textContent=yen(sum(dayExpenses(items,today)));$('monthTotal').textContent=yen(sum(monthExpenses(items,ym)));
const ml=monthExpenses(items,ym).sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt-a.createdAt);
const total=sum(ml)||1;const sec=(title,obj,labels)=>`<h3>${title}</h3>`+Object.entries(obj).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div>${labels[k]||k}: ${yen(v)}<div class="bar" style="width:${Math.round(v/total*100)}%"></div></div>`).join('');
$('summary').innerHTML=sec(t.byCat,groupSum(ml,'category'),t.cats)+sec(t.byMethod,groupSum(ml,'method'),t.methods);
$('list').innerHTML=ml.map(e=>`<li><span>${e.date} ${t.cats[e.category]} · ${t.methods[e.method]} ${e.note?'· '+e.note.replace(/</g,'&lt;'):''}${e.photo?' 📷':''}</span><span>${yen(e.amount)} <button data-del="${e.id}">${t.del}</button></span></li>`).join('');
document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{items=items.filter(e=>e.id!==b.dataset.del);save();render()});}
$('date').value=todayISO();$('month').value=todayISO().slice(0,7);
if(localStorage.getItem('ngwe-theme')==='light')document.body.classList.add('light');
$('theme').onclick=()=>{document.body.classList.toggle('light');localStorage.setItem('ngwe-theme',document.body.classList.contains('light')?'light':'dark')};
$('lang').onchange=e=>{lang=e.target.value;localStorage.setItem('ngwe-lang',lang);render()};
$('month').onchange=render;
$('refresh').onclick=async()=>{if('caches'in window)for(const k of await caches.keys())await caches.delete(k);location.reload()};
async function compress(file){const img=await createImageBitmap(file);const scale=Math.min(1,900/img.width);const c=document.createElement('canvas');c.width=img.width*scale;c.height=img.height*scale;c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.72)}
$('photo').onchange=async e=>{const f=e.target.files[0];if(!f)return;photoData=await compress(f);$('preview').src=photoData;$('preview').hidden=false;$('ocrStatus').textContent=T[lang].ocr;
try{if(!window.Tesseract){await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';s.onload=res;s.onerror=rej;document.head.append(s)})}
const {data}=await Tesseract.recognize(photoData,'jpn+eng');const amt=parseReceiptText(data.text);if(amt){$('amount').value=amt;const e=sanitizeExpense({id:uid(),amount:amt,date:$('date').value,category:$('category').value,method:$('method').value,note:$('note').value,photo:photoData});if(e){items.push(e);save();render();$('amount').value='';photoData='';$('preview').hidden=true;$('photo').value='';$('ocrStatus').textContent='✓ '+yen(amt)}else $('ocrStatus').textContent=T[lang].ocrOk}else $('ocrStatus').textContent=T[lang].ocrFail;
}catch{$('ocrStatus').textContent=T[lang].ocrFail}};
$('add').onclick=()=>{const e=sanitizeExpense({id:uid(),amount:$('amount').value,date:$('date').value,category:$('category').value,method:$('method').value,note:$('note').value,photo:photoData});if(!e){alert(T[lang].amount);return}items.push(e);save();$('amount').value='';$('note').value='';photoData='';$('preview').hidden=true;$('photo').value='';$('ocrStatus').textContent='';render()};
function download(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click()}
$('csv').onclick=()=>download('expenses-'+$('month').value+'.csv','\ufeff'+toCSV(monthExpenses(items,$('month').value)),'text/csv');
$('export').onclick=()=>download('ngwe-backup.json',JSON.stringify(items,null,2),'application/json');
$('import').onchange=async e=>{try{const data=JSON.parse(await e.target.files[0].text());if(!confirm('Replace data?'))return;items=data.map(sanitizeExpense).filter(Boolean);save();render()}catch{alert('Invalid file')}};
render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
