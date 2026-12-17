
async function cacheDashboardSnapshot(){
 if(!document.body || document.body.dataset.page!=="dashboard") return;
 try{
  const response=await fetch("/api/offline-snapshot",{credentials:"same-origin",cache:"no-store"});
  if(!response.ok) return;
  const snapshot=await response.json();
  await storeAction("snapshots","readwrite",store=>store.put(snapshot));
  const status=document.getElementById("offline-cache-status");
  if(status) status.textContent="Çevrimdışı stok verileri bu cihaza kaydedildi.";
 }catch(_){const status=document.getElementById("offline-cache-status");if(status)status.textContent="Cihaz verileri indirilemedi; internet bağlantısını kontrol edin.";}
}
document.addEventListener("DOMContentLoaded",cacheDashboardSnapshot);
"use strict";
const DB_NAME="warehouse-local-v2", DB_VERSION=1;
function openLocalDb(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB_NAME,DB_VERSION);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains("snapshots"))d.createObjectStore("snapshots",{keyPath:"user_id"});if(!d.objectStoreNames.contains("queue"))d.createObjectStore("queue",{keyPath:"id"});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function storeAction(name,mode,fn){const db=await openLocalDb();return new Promise((resolve,reject)=>{const tx=db.transaction(name,mode),v=fn(tx.objectStore(name));tx.oncomplete=()=>{db.close();resolve(v);};tx.onerror=()=>{db.close();reject(tx.error);};});}
async function allRecords(name){const db=await openLocalDb();return new Promise((resolve,reject)=>{const tx=db.transaction(name,"readonly"),r=tx.objectStore(name).getAll();r.onsuccess=()=>{db.close();resolve(r.result);};r.onerror=()=>{db.close();reject(r.error);};});}
function safe(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function initOfflineWorkspace(){
 const form=document.getElementById("offline-form");if(!form)return;
 const info=document.getElementById("offline-info"),product=document.getElementById("offline-product"),loc=document.getElementById("offline-location"),target=document.getElementById("offline-target"),stock=document.getElementById("offline-stock"),queueEl=document.getElementById("offline-queue");
 let snapshot=(await allRecords("snapshots")).sort((a,b)=>String(b.captured_at).localeCompare(String(a.captured_at)))[0];
 const message=(m,error)=>{info.textContent=m;info.dataset.state=error?"error":"ok";};
 const fill=(node,items,id,label)=>{node.innerHTML=items.map(x=>'<option value="'+safe(x[id])+'">'+safe(label(x))+'</option>').join("");};
 async function renderQueue(){const q=await allRecords("queue");document.getElementById("queue-count").textContent=q.length;queueEl.innerHTML=q.length?q.map(x=>'<tr><td>'+safe(x.label)+'</td><td>'+safe(x.created_at)+'</td><td>Bekliyor</td></tr>').join(""):'<tr><td colspan="3">Bekleyen işlem yok.</td></tr>';}
 function renderSnapshot(){if(!snapshot){stock.innerHTML='<tr><td colspan="4">Veri yok. İnternet varken giriş yapıp paneli açın.</td></tr>';return;}stock.innerHTML=snapshot.stock.map(x=>'<tr><td>'+safe(x.product_code)+' — '+safe(x.product_name)+'</td><td>'+safe(x.warehouse_name)+' / '+safe(x.location_code)+'</td><td>'+safe(x.quantity)+' '+safe(x.unit)+'</td><td>'+(Number(x.critical_level)>0&&Number(x.quantity)<=Number(x.critical_level)?"Kritik":"Normal")+'</td></tr>').join("")||'<tr><td colspan="4">Stok kaydı yok.</td></tr>';}
 function fillSnapshot(){if(!snapshot)return;fill(product,snapshot.products,"product_id",x=>x.product_code+" — "+x.product_name);fill(loc,snapshot.locations,"location_id",x=>x.warehouse_name+" / "+x.location_code);fill(target,snapshot.transfer_targets||snapshot.locations,"location_id",x=>x.warehouse_name+" / "+x.location_code);}
 async function refresh(){try{const r=await fetch("/api/offline-snapshot",{credentials:"same-origin",cache:"no-store"});if(!r.ok)throw new Error(r.status===302||r.status===401?"Oturum sona ermiş. İnternet varken tekrar giriş yapın.":"Stok verisi indirilemedi.");snapshot=await r.json();await storeAction("snapshots","readwrite",s=>s.put(snapshot));fillSnapshot();renderSnapshot();message("Cihazın stok kopyası güncellendi: "+snapshot.captured_at);}catch(e){message(e.message,true);}}
 fillSnapshot();renderSnapshot();await renderQueue();
 if(snapshot)message("Cihazdaki son stok kopyası: "+snapshot.captured_at+". İnternet yokken bu veri eski olabilir.");
 else message("Bu cihazda henüz stok verisi yok. İlk kullanımda çevrimiçi giriş yapıp paneli açın.",true);
 form.addEventListener("submit",async e=>{e.preventDefault();if(!snapshot){message("Önce çevrimiçi olarak stok verisini indirin.",true);return;}const d=new FormData(form),kind=d.get("kind"),key=crypto.randomUUID();let url="/operations",fields={request_key:key,product_id:d.get("product_id"),quantity:d.get("quantity"),notes:d.get("notes")||"Çevrimdışı cihaz işlemi"};if(kind==="IN"||kind==="OUT"){fields.transaction_type=kind;fields.location_id=d.get("location_id");if(kind==="IN"){fields.batch_code=d.get("batch_code")||("OFFLINE-"+key.slice(0,8));fields.expiry_date=d.get("expiry_date")||"";}}else if(kind==="TRANSFER"){url="/transfer-requests";fields.source_location_id=d.get("location_id");fields.destination_location_id=d.get("target_location_id");}else{url="/counts";fields.location_id=d.get("location_id");fields.counted_quantity=d.get("quantity");fields.notes=d.get("notes")||"Çevrimdışı fiziksel sayım";}
 const p=snapshot.products.find(x=>String(x.product_id)===String(fields.product_id)),l=snapshot.locations.find(x=>String(x.location_id)===String(fields.location_id));await storeAction("queue","readwrite",s=>s.add({id:key,url,fields,user_id:snapshot.user_id,label:kind+" · "+(p?.product_name||"Ürün")+" · "+(l?.location_code||"Konum"),created_at:new Date().toLocaleString("tr-TR")}));form.reset();await renderQueue();message("İşlem bu cihazda kuyruğa alındı. Henüz ortak stoğa işlenmedi.");});
 document.getElementById("refresh-offline-data").addEventListener("click",refresh);
 document.getElementById("sync-offline-data").addEventListener("click",async()=>{if(!navigator.onLine){message("Eşitlemek için internet gerekir.",true);return;}await refresh();if(!snapshot?.csrf_token){message("Giriş oturumu bulunamadı. Giriş yapıp tekrar deneyin.",true);return;}const all=await allRecords("queue");if(all.some(x=>x.user_id!==snapshot.user_id)){message("Kuyrukta başka kullanıcıya ait işlem var. O kullanıcıyla giriş yaparak eşitleyin.",true);return;}let sent=0;for(const item of all){const body=new URLSearchParams({...item.fields,csrf_token:snapshot.csrf_token});try{const r=await fetch(item.url,{method:"POST",body,credentials:"same-origin",redirect:"follow",headers:{"Content-Type":"application/x-www-form-urlencoded"}});const html=await r.text(),doc=new DOMParser().parseFromString(html,"text/html");if(r.url.includes("/login"))throw new Error("Oturum sona ermiş. Giriş yapıp tekrar eşitleyin.");if(doc.querySelector(".alert-success")){await storeAction("queue","readwrite",s=>s.delete(item.id));sent++;}else{message(doc.querySelector(".alert-error,.alert-warning")?.textContent?.trim()||"Sunucu işlemi doğrulayamadı. Kayıt kuyrukta korundu.",true);break;}}catch(err){message(err.message||"Bağlantı kesildi; işlem kuyrukta korundu.",true);break;}}await renderQueue();if(sent){await refresh();message(sent+" işlem sunucu tarafından kabul edildi; stok kopyası yenilendi.");}else if(!all.length)message("Bekleyen işlem yok.");});
 if(navigator.onLine)refresh();
}
document.addEventListener("DOMContentLoaded",initOfflineWorkspace);
