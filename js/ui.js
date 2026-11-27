'use strict';
// =====================================================================
//  UI · infraestructura
// =====================================================================
const ui={tab:'hoy',wk:null,day:0,mode:'dia',balWk:null,session:null,scrollNow:true,openEx:{}};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),2200)}
function sheet(html){const r=$('#sheet');r.innerHTML=`<div class="sh-bg" data-a="closeSheet"></div><div class="sh" role="dialog" aria-modal="true"><div class="sh-grip"></div>${html}</div>`;r.classList.add('open');document.body.style.overflow='hidden'}
function closeSheet(){const r=$('#sheet');r.classList.remove('open');r.innerHTML='';document.body.style.overflow=''}
function confirmSheet(msg,yesLabel,fn){window._confirmFn=fn;sheet(`<h3>¿Seguro?</h3><p class="muted">${msg}</p><div class="grid2" style="margin-top:14px"><button class="btn" data-a="closeSheet">Cancelar</button><button class="btn pri" data-a="confirmYes">${yesLabel}</button></div>`)}
function ring(v,size=64,color){const r=size/2-5,C=2*Math.PI*r,p=v==null?0:clamp(v,0,100);const c=color||(v==null?'var(--line2)':v>=75?'var(--ok)':v>=50?'var(--warn)':'var(--bad)');
  return`<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-label="${v==null?'sin datos':Math.round(v)}"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="4"/><circle class="ring-p" cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(C*p/100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${size/2} ${size/2})"/><text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" class="ring-t" style="font-size:${size>70?20:15}px">${v==null?'–':Math.round(v)}</text></svg>`}
function lineChart(labels,series,o={}){
  const Wd=340,H=o.h||150,L=34,R=10,T=12,B=22;const vals=series.flatMap(s=>s.v.filter(x=>x!=null));
  if(!vals.length)return'<p class="muted small">Sin datos todavía.</p>';
  let lo=o.min??Math.min(...vals),hi=o.max??Math.max(...vals);if(lo===hi){lo-=1;hi+=1}
  const pd_=(hi-lo)*.15;if(o.min==null)lo-=pd_;if(o.max==null)hi+=pd_;
  const n=labels.length,x=i=>L+(n<2?(Wd-L-R)/2:i*(Wd-L-R)/(n-1)),y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo));
  let s=`<svg class="chart" viewBox="0 0 ${Wd} ${H}" role="img">`;
  for(let k=0;k<=3;k++){const v=lo+(hi-lo)*k/3,yy=y(v);s+=`<line x1="${L}" x2="${Wd-R}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-dasharray="${k?'3 4':''}"/><text x="${L-6}" y="${yy+3}" text-anchor="end">${fNum(v,o.dec??1)}${o.unit||''}</text>`}
  const step=Math.ceil(n/6);labels.forEach((l,i)=>{if(i%step===0||i===n-1)s+=`<text x="${x(i)}" y="${H-5}" text-anchor="middle">${esc(l)}</text>`});
  for(const se of series){let dpath='',pen=false;se.v.forEach((v,i)=>{if(v==null){pen=false;return}dpath+=(pen?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)+' ';pen=true});
    s+=`<path d="${dpath}" fill="none" stroke="${se.c}" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"/>`;
    se.v.forEach((v,i)=>{if(v!=null)s+=`<circle cx="${x(i)}" cy="${y(v)}" r="${i===se.v.length-1?3:1.8}" fill="${se.c}" stroke="var(--card)" stroke-width="1.5"/>`})}
  return s+'</svg>'+(series.length>1?`<div class="legend">${series.map(se=>`<span><i class="sw" style="background:${se.c}"></i>${esc(se.n)}</span>`).join('')}</div>`:'');
}
const catOptions=(sel)=>Object.entries(CATS).map(([c,o])=>`<optgroup label="${o.n}">${Object.entries(o.subs).map(([s,n])=>`<option value="${c}|${s}" ${sel===c+'|'+s?'selected':''}>${n}</option>`).join('')}</optgroup>`).join('');
const slotOptions=(sel,from=0,to=NS)=>{let h='';for(let i=from;i<to;i++)h+=`<option value="${i}" ${i===sel?'selected':''}>${slotLabel(i)}</option>`;return h};
const durOptions=sel=>{let h='';for(let n=1;n<=10;n++)h+=`<option value="${n}" ${n===sel?'selected':''}>${fNum(n/2)} h</option>`;return h};
function weekLabel(wk){const a=pd(wk),b=pd(addDays(wk,6));return a.getUTCMonth()===b.getUTCMonth()?`${a.getUTCDate()} – ${b.getUTCDate()} ${MS[b.getUTCMonth()]}`:`${a.getUTCDate()} ${MS[a.getUTCMonth()]} – ${b.getUTCDate()} ${MS[b.getUTCMonth()]}`}
function weekRel(wk){const n=diffDays(weekStart(TODAY),wk)/7;return n===0?'Esta semana':n===-1?'Semana pasada':n===1?'Semana que viene':n<0?`Hace ${-n} semanas`:`Dentro de ${n} semanas`}

