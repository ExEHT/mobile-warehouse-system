(() => {
  "use strict";
  const KEY = "hbntech.recovery.v1";
  const SKIP = new Set(["password", "csrf_token", "request_key", "submit", "button", "file", "hidden"]);
  const safeForms = () => [...document.forms].filter(f => f.method.toLowerCase() !== "get" && (f.hasAttribute("data-recover-draft") || f.hasAttribute("data-offline-draft")));
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (_) { return {}; } };
  const write = value => { try { localStorage.setItem(KEY, JSON.stringify(value)); } catch (_) { show("Cihaz depolama alanı dolu; taslak kaydedilemedi.", "error"); } };
  let timer;
  const submitting = new WeakSet();
  function snapshot(form) {
    const fields = {};
    [...form.elements].forEach(el => {
      if (!el.name || SKIP.has((el.type || "").toLowerCase()) || SKIP.has(el.name.toLowerCase()) || /password|token|secret|key/i.test(el.name)) return;
      if (["checkbox","radio"].includes(el.type)) { if (el.checked) fields[el.name] = el.value || "on"; }
      else fields[el.name] = el.value;
    });
    return { action: form.action, page: location.pathname, savedAt: new Date().toISOString(), fields };
  }
  function show(message, kind="info") {
    let bar = document.getElementById("recovery-status");
    if (!bar) { bar=document.createElement("div"); bar.id="recovery-status"; bar.className="alert"; bar.setAttribute("role","status"); bar.style.margin="12px 0"; const main=document.querySelector("main") || document.body; main.prepend(bar); }
    bar.className = "alert " + (kind === "error" ? "alert-error" : "alert-info");
    bar.textContent = message;
  }
  function save(form) {
    const all=read(), id=form.id || form.getAttribute("action") || location.pathname;
    all[id]=snapshot(form); write(all);
  }
  function init() {
    const all=read();
    const drafts=Object.entries(all).filter(([,v])=>v && v.page===location.pathname);
    if (drafts.length) {
      show("Bu ekranda " + drafts.length + " kurtarılabilir taslak bulundu. İlgili formda 'Taslağı geri yükle' seçeneğini kullanabilirsiniz.");
      drafts.forEach(([id,draft])=>{
        const form=safeForms().find(f=>(f.id || f.getAttribute("action") || location.pathname)===id);
        if (!form) return;
        const button=document.createElement("button"); button.type="button"; button.className="btn btn-secondary"; button.textContent="Taslağı geri yükle";
        button.addEventListener("click",()=>{
          Object.entries(draft.fields||{}).forEach(([name,value])=>{
            const el=form.elements.namedItem(name); if(!el) return;
            if (el.type==="checkbox" || el.type==="radio") el.checked=String(el.value||"on")===String(value);
            else el.value=value;
          });
          show("Taslak geri yüklendi. Kaydetmeden önce bilgileri kontrol edin.");
        });
        form.prepend(button);
      });
    }
    safeForms().forEach(form=>{
      form.addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(()=>save(form),250);});
      form.addEventListener("change",()=>save(form));
      form.addEventListener("submit",(event)=>{queueMicrotask(()=>{if(event.defaultPrevented)return;submitting.add(form);const all=read();delete all[form.id || form.getAttribute("action") || location.pathname];write(all);});});
    });
    window.addEventListener("beforeunload",()=>safeForms().forEach(form=>{if(!submitting.has(form))save(form);}));
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init,{once:true}); else init();
})();