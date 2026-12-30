(() => {
'use strict';
const by=id=>document.getElementById(id),all=(s,p=document)=>[...p.querySelectorAll(s)];
const clean=s=>s.replace(/\s+/g,' ').trim(), title=e=>clean(e?.textContent||'');
const esc=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('jp27.'+k))??d}catch{return d}};
let toastTimer;
function toast(txt){const e=by('jpSnack');e.hidden=false;e.textContent=txt;clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.hidden=true,4600)}
function write(k,v){try{localStorage.setItem('jp27.'+k,JSON.stringify(v));return true}catch{toast('Telefona kaydedilemedi. Tarayıcının depolama iznini kontrol edin.');return false}}
const days=all('body>article'), meals=all('body>article>section').filter(e=>e.querySelector('aside'));
const route={};let stops=[];
for(const a of days){
 const day=+a.id.slice(1);let line=0;
 route[day]=all(':scope>details,:scope>section',a).map((node,i)=>{
  const ride=node.matches('details'),rideLine=ride&&!node.matches('.w')?window.japanLines[day][line++]:'';
  const name=ride?node.querySelector('summary').firstChild.textContent:title(node.querySelector('h3'));
  const meal=meals.indexOf(node),rest=node.matches('.br-stop'),time=title(node.querySelector('time'));
  const type=ride?(rideLine?'Ulaşım':'Yürüyüş'):meal>=0?title(node.querySelector('.eyebrow')):rest?'Mola':'Durak';
  const entry={node,day,i,name,meal,rest,time,type,ride,rideLine,search:fold([name,time,type,title(node),rideLine].join(' '))};
  stops.push(entry);return entry;
 });
}
function fold(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')}
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date());
const current=/^2027-07-(1[5-9]|2[0-5])$/.test(today)?+today.slice(-2):0;
const state=read('progress',{day:15,at:{}});
if(current&&state.date!==today){state.day=current;state.date=today}
let day=route[state.day]?state.day:15,view='step',installPrompt,reg,ready=false,loading=false,pictureOK=false,linked=false;
const currentStep=()=>route[day][state.at[day]]||route[day][0];
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
let packStatus='Telefon kontrol ediliyor…';
const icons=['M4 4h16v16H4z M8 9h8M8 14h5','M5 17V6q0-3 7-3t7 3v11H5ZM5 11h14M8 17l-3 4m11-4 3 4M9 14h.2m5.8 0h.2','M4 3v6q3 5 6 0V3M7 3v18M19 21V3q-6 4-5 11h5','M20 7H4V5l14-2v4M4 7v13h16V7m0 5h-6v4h6','M4 12h16M4 6h16M4 18h16'];
const tabs=['Adımlar','Hatlar','Yemek','Harcama','Diğer'],modes=['step','lines','food','cash','more'];
const dock=document.createElement('div');dock.id='jpDock';
dock.innerHTML='<div><strong>Japonya cep rehberi</strong></div><p>11 gün · Adım adım ulaşım, sipariş kartları ve harcama takibi</p><p role="status" data-jstatus></p><div><button data-open="step">Rehberi aç →</button><button data-open="more">Telefona kur</button></div>';
by('top').querySelector('h1').after(dock);
document.body.insertAdjacentHTML('beforeend',`<div id="jpSnack" role="status" hidden></div><main hidden id="jpApp">
<div class="jrTop"><div class="jrRow"><strong>Japonya <i>●</i> 2027</strong><button id="jrExit">Tüm program</button></div>
<select aria-label="Gezi günü" id="jrDay">${days.map(a=>'<option value="'+a.id.slice(1)+'">'+esc(title(a.firstElementChild))+'</option>').join('')}</select>
<span data-jstatus role="status"></span></div>
<div id="jrView"></div><div class="jrTabs" role="navigation" aria-label="Cep rehberi">${tabs.map((name,i)=>`<button data-tab="${modes[i]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[i]}"/></svg>${name}</button>`).join('')}</div></main>`);
const app=by('jpApp'),panel=by('jrView'),pick=by('jrDay');
function status(){
 all('[data-jstatus]').forEach(n=>{
  n.classList.toggle('ok',ready);
  n.textContent=(ready?'✓ Çevrimdışı hazır · 11 gün · 256 görsel':packStatus)+(navigator.onLine?'':' · İnternet kapalı');
 });
 if(by('jrReload'))by('jrReload').disabled=loading;
}
const photos=all('img[data-jphoto]');
async function loadPhotos(){
 const lookup={};
 await Promise.all(Array.from({length:6},async(_,i)=>{
  const r=await fetch('/japan-kit/photos-'+i+'.json');
  if(!r.ok)throw Error('pack');Object.assign(lookup,await r.json());
 }));
 for(const img of photos){
  if(!lookup[img.dataset.jphoto])throw Error('missing');
  img.src='data:image/webp;base64,'+lookup[img.dataset.jphoto];
 }
 for(const img of all('#jpApp img[data-jphoto]'))img.src='data:image/webp;base64,'+lookup[img.dataset.jphoto];
 pictureOK=photos.length===222&&Object.keys(lookup).length===205;
 if(!pictureOK)throw Error('images');
}
function check(worker,task){
 return new Promise((resolve,reject)=>{
  const c=new MessageChannel(),t=setTimeout(()=>reject(Error('timeout')),60000);
  c.port1.onmessage=e=>{clearTimeout(t);resolve(e.data.ready)};
  worker.postMessage(task,[c.port2]);
 });
}
async function setup(refresh=false){
 if(loading)return;
 loading=true;ready=false;packStatus='Gezi paketi hazırlanıyor…';status();
 try{
  if(!('serviceWorker' in navigator)){await loadPhotos();throw Error('sw')}
  const start=async()=>{
   reg=await navigator.serviceWorker.getRegistration('/japan');
   if(reg?.active?.scriptURL.endsWith('/japan-sw.js')&&navigator.onLine)reg.update().catch(()=>{});
   if(!reg||!reg.active||!reg.active.scriptURL.endsWith('/japan-sw.js')){
    try{reg=await navigator.serviceWorker.register('/japan-sw.js',{scope:'/japan',updateViaCache:'none'})}catch(e){if(!reg?.active)throw e}
   }
   const r=await Promise.race([navigator.serviceWorker.ready,new Promise((_,no)=>setTimeout(()=>no(Error('wait')),60000))]);
   if(!r.active?.scriptURL.endsWith('/japan-sw.js'))throw Error('wrong scope');
   let ok=await check(r.active,refresh?'refresh':'check');
   if(!ok&&navigator.onLine&&!refresh)ok=await check(r.active,'refresh');
   if(!ok)throw Error('incomplete');
  };
  if(refresh){await start();await loadPhotos()}else await Promise.all([start(),loadPhotos()]);
  ready=pictureOK;
  if(ready&&installed()&&navigator.storage?.persist)navigator.storage.persist().catch(()=>false);
  if(refresh&&ready)location.reload();
 }catch{
  packStatus='Paket tamamlanmadı · Diğer bölümünden çevrim içiyken tekrar deneyin.';
  for(const img of photos)if(!img.src&&navigator.onLine)img.src=img.dataset.jphoto;
 }finally{loading=false;status()}
}
window.addEventListener('online',()=>{status();if(!ready)setup()});
window.addEventListener('offline',status);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;if(by('jrInstall'))by('jrInstall').hidden=false});
window.addEventListener('appinstalled',()=>{installPrompt=null;toast('Kuruldu. Ana ekrandan açıp paket durumunu kontrol edin.')});
const store=()=>{state.day=day;write('progress',state)};
const row=(s,active=false)=>`<button data-jump="${s.day}-${s.i}" aria-pressed="${active}"><span>${s.day} Tem · ${s.time?esc(s.time)+' · ':''}${esc(s.type)} · ${s.i+1}. adım</span>${esc(s.name)}</button>`;
const box=(text,cls='')=>'<div class="jrPanel '+cls+'">'+text+'</div>';
const help=(jp,tr)=>`<details class="jrInfo"><summary>${esc(tr)}</summary><span lang="ja" class="jrJapanese">${esc(jp)}</span></details>`;
const colors={'Ginza':'#e58600','Toei Asakusa':'#dc4058','Midosuji':'#cc2538','Chuo':'#168450','Tanimachi':'#833a7c','Tozai':'#1b97c8','Chiyoda':'#06846d','JR Yamanote':'#77a425','Hibiya':'#8498aa','Oedo':'#b31f62','Karasuma':'#249548','Sakaisuji':'#86503d','Sennichimae':'#d25286'};
function diagram(s){
 return s.rideLine.split(';').map((piece,i)=>{
  const [line,from,dir,to]=piece.split('|');
  return (i?'<div class="jrLabel">Aktarma</div>':'')+`<div class="jrLine" style="--line:${colors[line]||'#16766d'}"><b>${esc(from)}</b><div><strong>${esc(line)}</strong><br>↓ ${esc(dir)}</div><b>${esc(to)}</b></div>`;
 }).join('');
}
function lineCard(s){
 const extra=s.rideLine.startsWith('Taksi')?'':`<details class="jrInfo"><summary>Bu araca bineyim mi?</summary><p>Panodaki yön doğru mu ve ineceğiniz durak listede mi?</p><button data-q="Yön ve durak doğruysa binebilirsiniz. Aktarmada tekrar kontrol edin.">İkisi de doğru</button><button data-q="Bekleyin. İneceğiniz durağı işaret edip aşağıdaki soruyu görevliye gösterin.">Emin değilim</button><p aria-live="polite"></p><span class="jrJapanese" lang="ja">${s.day===16&&s.i===0?'この電車は東銀座駅に止まりますか？':'ここに行きたいのですが、これに乗ればいいですか？'}</span></details>`;
 return '<div class="jrLabel">Biniş ve iniş şeması</div>'+diagram(s)+extra;
}
function order(s){
 const card=s.meal===3?`<div class="jrRow"><button data-delta="-1" aria-label="Bir azalt">−</button><b id="jrQty">4 porsiyon</b><button data-delta="1" aria-label="Bir artır">+</button></div><p id="jrCost"></p>`:'';
 return `<details class="jrInfo"><summary>Japonca sipariş kartı</summary>${card}<span class="jrJapanese" lang="ja" id="jrOrder">${esc(window.japanOrders[s.meal])}</span><div class="jrFine">Garsona gösterin. Sayı belirtilmeyen yemekler için porsiyonu birlikte seçin.</div></details>`;
}
function copy(node){
 const c=node.cloneNode(true);c.removeAttribute('id');
 for(const el of all('[id]',c))el.removeAttribute('id');
 for(const a of all('a.zoom',c))a.onclick=e=>{
  const original=all('a.zoom',node).find(x=>x.href===a.href);
  if(original){e.preventDefault();const dlg=document.querySelector('dialog'),im=dlg.querySelector('img'),photo=a.querySelector('img');im.src=photo.src;im.alt=photo.alt;dlg.querySelector('span').textContent=photo.alt;dlg.querySelector('a').href=original.closest('figure')?.querySelector('figcaption a')?.href||original.href;dlg.showModal()}
 };
 return c;
}
function renderStep(s){
 const len=route[day].length,done=s.i===len-1;
 const airport=day===15?[1,2]:day===25?[4,5,6]:[];
 const first=airport[0],last=airport[airport.length-1];
 const selected=airport.includes(state['flight'+day])?state['flight'+day]:first;
 const choose=airport.length&&(airport.includes(s.i)||s.i===first-1);
 const forward=s.i===first-1?selected:airport.includes(s.i)?(day===25&&s.i===6?9:last+1):s.i+1;
 const back=airport.includes(s.i)?first-1:s.i===last+1?selected:day===25&&s.i===9&&selected===6?6:s.i-1;
 const choices=choose?'<div class="jrPanel"><strong>Biletinize göre seçin</strong><div class="jrItems">'+airport.map((idx,j)=>'<button data-flight="'+idx+'" aria-pressed="'+(idx===selected)+'">'+(day===15?['Haneda · HND','Narita · NRT']:['Kansai · KIX · Airport Rapid','Kansai · KIX · Haruka','Itami · ITM · Otobüs'])[j]+'</button>').join('')+'</div></div>':'';
 panel.innerHTML=`<div class="jrRow"><span class="jrLabel">Adım ${s.i+1} / ${len}</span><span>${esc(title(by('d'+day).querySelector('.wk-values')))}</span></div><div class="jrProgress"><div style="width:${100*(s.i+1)/len}%"></div></div>
 <details class="jrPanel"><summary>Günün durakları · ${esc(title(by('d'+day).querySelector('h2')))}</summary><div class="jrItems">${route[day].map(r=>row(r,s===r)).join('')}</div></details>
 ${choices}<div class="jrNext"><button id="jrPrev" ${s.i?'':'disabled'}>← Geri</button><button class="jrMain" id="jrNext">${done?(day===25?'Gezi özetine git':'Sonraki gün →'):'Sonraki adım →'}</button></div>
 <div class="jrPanel" id="jrStep">${s.rideLine?lineCard(s):''}</div>
 <div class="jrRow"><button id="jrRest">Mola bul</button><button id="jrAll">Günün tamamı</button></div>`;
 const card=by('jrStep'),body=copy(s.node);
 if(!s.i){
  const intro=by('d'+day).querySelector('.intro');
  if(intro)card.insertAdjacentHTML('afterbegin','<div class="jrInfo"><strong>Bu sabah</strong><p>'+esc(title(intro))+'</p></div>');
 }
 if(s.ride)body.open=true;
 card.append(body);
 if(s.meal>=0){
  const target=body.querySelector('aside');
  target.insertAdjacentHTML('beforebegin',order(s));
  if(s.meal===3){
   let n=4;
   const calc=()=>{by('jrQty').textContent=n+' porsiyon';by('jrOrder').textContent='めざまし丼を'+n+'つお願いします。';by('jrCost').textContent=money(n*1000)+' · Tatlı hariç'};
   for(const btn of all('[data-delta]',card))btn.onclick=()=>{n=Math.max(1,Math.min(4,n+(+btn.dataset.delta)));calc()};calc();
  }
 }
 for(const b of all('[data-flight]',panel))b.onclick=()=>go(day,+b.dataset.flight);
 by('jrPrev').onclick=()=>go(day,back);
 by('jrNext').onclick=()=>done?(day===25?full('gezi-butcesi'):go(day+1,0)):go(day,forward);
 by('jrRest').onclick=()=>show('rest');by('jrAll').onclick=()=>full('d'+day);
}
function listScreen(filter,name,desc){
 const set=stops.filter(filter);
 panel.innerHTML=box(`<div class="jrLabel">${set.length} kayıt · 11 gün</div><h2>${name}</h2><div class="jrFine">${desc}</div><input aria-label="Rehberde ara" class="jrSearch" id="jrFind" placeholder="Durak, hat, yemek veya adres ara"><div class="jrRow" style="margin-top:10px"><button id="jrToday">Seçili gün</button><button id="jrEvery">Tüm gezi</button></div>`)+ '<div id="jrList"></div>';
 let each=false;
 function list(){
  const q=fold(by('jrFind').value.trim());let entries=set.filter(s=>(each||s.day===day)&&s.search.includes(q));
  by('jrToday').setAttribute('aria-pressed',String(!each));by('jrEvery').setAttribute('aria-pressed',String(each));
  by('jrList').innerHTML=entries.map(s=>box(`<span class="jrLabel">${s.day} Tem · ${esc(s.time||s.type)}</span><h3>${esc(s.name)}</h3>${s.rideLine?diagram(s):s.meal>=0?'<p>'+esc(title(s.node.querySelector('p')))+'</p>':''}<button data-jump="${s.day}-${s.i}">${s.meal>=0?'Menü ve sipariş':s.rideLine?'Ücret ve yol tarifi':'Bu adıma git'} →</button>`)).join('')||box('Eşleşme yok. Tüm geziyi veya daha kısa bir kelimeyi deneyin.');
 }
 by('jrFind').oninput=()=>{if(by('jrFind').value)each=true;list()};by('jrToday').onclick=()=>{each=false;list()};by('jrEvery').onclick=()=>{each=true;list()};list();
}
function money(y){
 const rate=read('currency',161.9);
 return '¥'+y.toLocaleString('tr-TR',{maximumFractionDigits:2})+' · $'+(y/rate).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
}
function cash(){
 const data=read('spend',[]),list=data.filter(x=>x.day===day);
 const total=(a,split=false)=>money(a.reduce((s,x)=>s+x.yen/(split?x.count:1),0));
 panel.innerHTML=box(`<div class="jrLabel">${day} Temmuz · Girilen toplam</div><b class="jrAmount">${total(list)}</b><div>Benim payım · ${total(list,true)}</div><div class="jrFine">Tüm gezi · ${total(data)}<br>Gezideki payım · ${total(data,true)}</div><button data-full="gezi-butcesi">Tahmini bütçe ve kur →</button>`)+box(`<form id="jrForm" class="jrFields"><h3>Harcama ekle</h3><label>Toplam tutar · JPY<input name="yen" type="number" inputmode="numeric" placeholder="Ör. 4500" required step="1" min="1" max="99999999"></label><label>Kategori<select name="category">${['Yemek','Ulaşım','Bilet','Mola','Alışveriş','Otel','Diğer'].map(x=>'<option>'+x+'</option>').join('')}</select></label><label>Kimler için?<select name="count"><option value="4">Dört kişi</option><option value="1">Yalnız ben</option><option value="2">İki kişi</option><option value="3">Üç kişi</option></select></label><label>Not<input maxlength="80" name="note" placeholder="Mekân veya kısa açıklama"></label><button class="jrMain">Kaydet</button><div class="jrFine">Yalnız bu cihazda tutulur. Payınız toplam tutarın seçilen kişi sayısına bölümüdür.</div></form>`)+box('<h3>Günlük kayıtlar</h3>'+list.map(x=>`<div class="jrSep"><strong>${esc(x.note||x.category)}</strong><p>${money(x.yen)} · ${x.count} kişi</p><button data-remove="${x.id}">Sil</button></div>`).join('')+(list.length?'':'Henüz kayıt yok.')+(data.length?'<p><button id="jrExport">Tüm kayıtları indir</button></p>':''));
 by('jrForm').onsubmit=e=>{
  e.preventDefault();const f=new FormData(e.target),yen=+f.get('yen');
  if(!Number.isInteger(yen)||yen<1)return;
  const next={id:Date.now(),day,yen,category:f.get('category'),count:+f.get('count'),note:f.get('note').trim()};
  if(write('spend',[next,...read('spend',[])])){show('cash');toast('Harcama kaydedildi.')}
 };
 for(const b of all('[data-remove]',panel))b.onclick=()=>{if(confirm('Bu harcama silinsin mi?')&&write('spend',read('spend',[]).filter(x=>x.id!==+b.dataset.remove)))cash()};
 if(by('jrExport'))by('jrExport').onclick=()=>{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='Japonya-harcamalar.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 };
}
function more(){
 panel.innerHTML=box(`<span class="jrLabel">Japonya · 15–25 Temmuz</span><h2>${installed()?'Telefonunuzdaki rehber':'Telefona kurun'}</h2>
 <p role="status" data-jstatus></p>
 <p>11 gün · 223 adım · 128 yol tarifi · 33 öğün · 19 mola</p>
 ${installed()?'':`<button id="jrInstall" class="jrMain" ${installPrompt?'':'hidden'}>Uygulamayı yükle</button><p><strong>iPhone</strong> · Safari’de Paylaş → Ana Ekrana Ekle → Ekle. Görünüyorsa “Web Uygulaması Olarak Aç” seçeneğini açık tutun.</p><p><strong>Android</strong> · Chrome’da ⋮ → Ana ekrana ekle → Yükle.</p>`}
 <p>Ana ekrandaki simgeden internet açıkken ilk kez başlatın. “Çevrimdışı hazır” yazısını gördükten sonra uçak modunda kapatıp açarak sınayın.</p>
 <button id="jrReload">Paketi yenile</button><p class="jrFine">Paket güncellemesi internet gerektirir. Site verilerini silmek indirmeyi, ilerlemenizi ve harcama kayıtlarını kaldırır. Seyahatten önce her cihazı kontrol edin.</p>`)+
 box(`<h3>Hızlı erişim</h3><div class="jrItems"><button data-tab="search">Tüm rehberde ara</button><button data-tab="rest">Mola bul</button><button data-full="tasteatlas">TasteAtlas · 12 lezzet</button><button data-full="rezervasyonlar">Rezervasyon takvimi</button><button data-full="yuruyus">Yürüyüş ve adımlar</button><button data-full="yerler">Yerler ve grup oylaması</button><button data-full="gezi-butcesi">Bütçe ve döviz kuru</button></div>`)+
 box('<h3>Japonca yardım kartları</h3>'+help('道に迷いました。ここはどこですか？','Kayboldum, burası neresi?')+help('この駅のエレベーターはどこですか？','İstasyonun asansörü nerede?')+help('お手洗いはどこですか？','Tuvalet nerede?')+help('4人で座れる席はありますか？','Dört kişilik yer var mı?')+help('豚肉を使っていない料理はどれですか？','Hangi yemeklerde domuz eti yok?')+help('浅草東武ホテルまでお願いします。','Tokyo · Asakusa Tobu Hotel’e gidelim')+help('コートヤード・バイ・マリオット京都四条烏丸までお願いします。','Kyoto · Courtyard Kyoto Shijo Karasuma’ya gidelim')+help('モクシー大阪新梅田までお願いします。','Osaka · Moxy Osaka Umeda’ya gidelim')+'</div>')+
 box('<h3>İnternet olmadan</h3><p>Fotoğraflar, günlük planlar, adımlar, hat şemaları, yemekler, Japonca kartlar ve bütçe cihazda açılır. Hat şemaları planlı yolculukların biniş, aktarma ve iniş noktalarını gösterir.</p><p>Canlı sefer durumu ve GPS navigasyonu sunulmaz. Dış bağlantılar, Google Haritalar, rezervasyon işlemleri ve ortak oyların güncellenmesi internet ister.</p>');
 if(by('jrInstall'))by('jrInstall').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;by('jrInstall').hidden=true}};
 by('jrReload').onclick=async()=>{if(!navigator.onLine)return toast('Paketi yenilemek için internete bağlanın.');await navigator.storage?.persist?.().catch(()=>false);setup(true)};
}
function go(d,i){
 if(!route[d]?.[i])return;day=d;state.at[d]=i;
 if((day===15&&[1,2].includes(i))||(day===25&&[4,5,6].includes(i)))state['flight'+day]=i;store();show('step');
}
function show(tab){
 view=tab;pick.value=day;const s=currentStep();
 for(const b of all('.jrTabs button',app))b.setAttribute('aria-pressed',String(b.dataset.tab===(['rest','search'].includes(view)?'more':view)));
 if(tab==='step')renderStep(s);
 if(tab==='lines')listScreen(x=>!!x.rideLine,'Hangi hatta binelim?','Planlanan güzergâhlarda hat, yön ve aktarma arayın. Şemalarda yalnızca biniş, aktarma ve iniş durakları var. Seferi istasyonda teyit edin.');
 if(tab==='food')listScreen(x=>x.meal>=0,'Ne yiyelim?','Restoran, yemek veya gün seçin. Japonca kartı sipariş verirken açın.');
 if(tab==='search')listScreen(()=>true,'Rehberde ara','Arama yazdığınızda tüm günler taranır.');
 if(tab==='rest'){
  const rests=route[day].filter(r=>r.rest);
  const next=rests.find(r=>r.i>=s.i);
  panel.innerHTML=box('<h2>Mola bul</h2><p>Günlük rota sırasına göre önerilir. Konumunuz izlenmez.</p><div class="jrItems">'+(next?'<strong>Önünüzdeki ilk mola</strong>'+row(next,true):'Bugünkü rotada ileride başka mola yok.')+rests.filter(r=>r!==next).map(r=>row(r)).join('')+'</div><button data-tab="step">Geri dön</button>');
 }
 if(tab==='cash')cash();
 if(tab==='more')more();
 status();window.scrollTo(0,0);
}
function open(tab){
 if(location.hash!=='#cep')history.pushState(null,'','#cep');
 document.body.classList.add('jpRunning');app.hidden=false;show(tab);
}
function closeApp(){app.hidden=true;document.body.classList.remove('jpRunning')}
function full(id){
 closeApp();const target=by(id)||by('top');
 if(target.tagName==='DETAILS')target.open=true;
 history.pushState(null,'','#'+id);target.scrollIntoView({behavior:'instant'});
}
by('jrExit').onclick=()=>full('top');
pick.onchange=()=>{day=+pick.value;store();show(view)};
dock.onclick=e=>{const b=e.target.closest('[data-open]');if(b)open(b.dataset.open)};
app.addEventListener('click',e=>{
 const b=e.target.closest('button'),a=e.target.closest('a');
 if(a?.hash&&a.getAttribute('href').startsWith('#')){e.preventDefault();full(a.hash.slice(1));return}
 if(!b)return;
 const d=b.dataset;
 if(d.tab)show(d.tab);
 if(d.full)full(d.full);
 if(d.jump)go(...d.jump.split('-').map(Number));
 if(d.q)b.parentElement.querySelector('[aria-live]').textContent=d.q;
});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');
 if(!a||navigator.onLine||a.matches('.zoom')||a.origin===location.origin||!a.href.startsWith('http'))return;
 e.preventDefault();e.stopPropagation();toast('Bu dış bağlantı internet istiyor. Kayıtlı yol tariflerini Hatlar bölümünde bulabilirsiniz.');
},true);
window.addEventListener('hashchange',()=>{if(location.hash==='#cep')open('step');else if(!app.hidden)closeApp()});
const rateInput=by('fx-rate');
const storedRate=read('currency',null);
if(storedRate&&storedRate>0){rateInput.value=String(storedRate).replace('.',',');by('fx-apply').click()}
function saveRate(){
 const n=Number(rateInput.value.replace(',','.'));
 if(n>0&&Number.isFinite(n))write('currency',n);
}
by('fx-apply').addEventListener('click',saveRate);
by('fx-reset').addEventListener('click',saveRate);
if(location.hash==='#cep'||(!location.hash&&(installed()||new URLSearchParams(location.search).has('cep')))){
 history.replaceState(null,'','#cep');open('step');
}
status();setup();
})();
