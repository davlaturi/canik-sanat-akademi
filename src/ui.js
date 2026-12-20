export const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
export const e=escapeHtml;
export async function api(path,body){
 const r=await fetch('/api/'+path,body===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const v=await r.json();if(!r.ok)throw new Error(v.error||'Bağlantı kurulamadı.');return v
}
export async function fetchMaterial(id){
 const r=await fetch('/api/file/'+id,{cache:'no-store'});
 if(!r.ok)throw new Error('Materyal açılamadı. Oturumu ve dosya erişimini kontrol edin.');
 return {blob:await r.blob()};
}
export const day=d=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
export const time=d=>new Date(d).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',dateStyle:'medium',timeStyle:'short'});
export const input=(name,label,type='text',value='',attr='required')=>`<label>${label}<input name="${name}" type="${type}" value="${e(value)}" ${attr}></label>`;
export const area=(name,label,value='',attr='')=>`<label>${label}<textarea name="${name}" ${attr}>${e(value)}</textarea></label>`;
export function select(name,label,items,value='',attr='required'){
 return `<label>${label}<select name="${name}" ${attr}>${items.map(x=>{const [v,t]=Array.isArray(x)?x:[x,x];return '<option value="'+e(v)+'" '+(value===v?'selected':'')+'>'+e(t)+'</option>'}).join('')}</select></label>`
}
export const check=(name,label,on=false,attr='')=>`<label class="tick"><input name="${name}" type="checkbox" ${on?'checked':''} ${attr}>${label}</label>`;
export const choices=(name,label,items)=>`<fieldset><legend>${label}</legend>${items.map(i=>'<label class="tick"><input type="checkbox" name="'+name+'" value="'+e(i.id)+'">'+e(i.name)+'</label>').join('')}</fieldset>`;
export const options=items=>items.map(i=>[i.id,i.name]);
export const act=(op,label,id='',secondary=false)=>`<button type="button" class="${secondary?'secondary':'primary'}" data-op="${op}" data-id="${e(id)}">${label}</button>`;
export const empty=t=>'<p class="empty">'+t+'</p>';
export const formData=form=>{const fd=new FormData(form),data=Object.fromEntries(fd);for(const k of ['students','programs','ids'])data[k]=fd.getAll(k);for(const c of form.querySelectorAll('input[type=checkbox]:not([value])'))data[c.name]=c.checked;return data};
export function dialog(title,fields,submit,label='Kaydet'){
 const d=document.getElementById('dialog'),f=document.getElementById('form');document.getElementById('title').textContent=title;
 document.getElementById('fields').innerHTML=fields;document.getElementById('actions').innerHTML=submit?'<button type="submit" class="primary">'+label+'</button>':'';document.getElementById('error').textContent='';
 f.onsubmit=async event=>{event.preventDefault();const b=f.querySelector('button[type=submit]');if(!submit||b.disabled)return;b.disabled=true;try{const keep=await submit(formData(f),f);if(keep!==false)d.close()}catch(err){document.getElementById('error').textContent=err.message}finally{b.disabled=false}};
 if(!d.open)d.showModal()
}
export function message(t){const n=document.getElementById('toast');n.textContent=t;clearTimeout(message.timer);message.timer=setTimeout(()=>n.textContent='',2800)}

