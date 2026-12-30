// Shared helpers. Every number on this site comes from the seeded random generator below.
const PAGES=[['index.html','Overview'],['fnv.html','FnV'],['szs.html','SZS'],['mrp.html','MRP and min/max'],['forecast.html','Forecasting'],['abc-xyz.html','ABC-XYZ'],['safety-stock.html','Safety stock']];
const $=s=>document.querySelector(s);
const fmt=n=>Math.round(n).toLocaleString('en-US');
const short=n=>Math.abs(n)>=1e6?(n/1e6).toFixed(1)+'M':Math.abs(n)>=1e4?(n/1e3).toFixed(0)+'K':fmt(n);
const pct=n=>(n*100).toFixed(1)+'%';
const sum=(a,f=x=>x)=>a.reduce((t,x)=>t+f(x),0);
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const STORES=['Store A','Store B','Store C','Store D'];
const DEPTS=['Beverages','Snacks','Dairy','Household','Personal care','Bakery'];
const BUYERS=['Buyer 1','Buyer 2','Buyer 3'];
// Invented SKU master
function catalog(n,seed){const r=rng(seed);return Array.from({length:n},(_,i)=>{
  const d=i%6,daily=+(1+Math.pow(r(),3)*60).toFixed(1),lead=2+Math.floor(r()*9),pack=[6,12,24][Math.floor(r()*3)];
  const min=Math.ceil(daily*(lead+3)),max=Math.ceil(min+daily*14);
  return{sku:'DEMO-'+(1001+i),name:DEPTS[d]+' item '+(Math.floor(i/6)+1),dept:DEPTS[d],store:STORES[Math.floor(r()*4)],buyer:BUYERS[d%3],vendor:'Vendor '+(1+Math.floor(r()*12)),daily,lead,pack,min,max,price:40+Math.floor(r()*900),
  soh:r()<.05?-Math.ceil(r()*12):r()<.07?0:Math.round(max*r()*1.5),po:r()<.3?pack*Math.ceil(r()*8):0,sto:r()<.15?pack*Math.ceil(r()*4):0}})}
document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;600;700&display=swap">');
const here=location.pathname.split('/').pop()||'index.html';
document.body.insertAdjacentHTML('afterbegin','<nav aria-label="Dashboards">'+PAGES.map(p=>`<a href="${p[0]}"${p[0]===here?' aria-current="page"':''}>${p[1]}</a>`).join('')+'</nav>');
document.body.insertAdjacentHTML('beforeend','<div id="tip"></div>');
if($('.lead'))$('.lead').insertAdjacentHTML('afterend','<p class="demo">Demo data only. Every store, vendor, SKU and figure here is invented.</p>');
const tip=$('#tip');
function showTip(e,t){tip.textContent=t;tip.style.display='block';const w=tip.offsetWidth;tip.style.left=Math.max(4,Math.min(e.clientX+14,innerWidth-w-8))+'px';tip.style.top=Math.max(4,e.clientY-tip.offsetHeight-10)+'px'}
const hideTip=()=>tip.style.display='none';
const kpis=(id,a)=>$(id).innerHTML=a.map(k=>`<div class="card"><small>${k[0]}</small><b>${k[1]}</b><small>${k[2]||''}</small></div>`).join('');
const options=(id,a,all)=>$(id).innerHTML=(all?`<option value="">${all}</option>`:'')+a.map(x=>`<option>${x}</option>`).join('');
const STATUS={good:['●','var(--good)'],warn:['▲','var(--warn)'],bad:['■','var(--bad)']};
const pill=(k,t)=>`<span class="pill"><i style="color:${STATUS[k][1]}">${STATUS[k][0]}</i>${t}</span>`;
const mini=(h,rows)=>`<details><summary>View as table</summary><div class="scroll"><table><thead><tr>${h.map((x,i)=>`<th class="${i?'n':''}">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((x,i)=>`<td class="${i?'n':''}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
const redraw={};let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>Object.values(redraw).forEach(f=>f()),120)});
function niceMax(m){const p=10**Math.floor(Math.log10(m||1));return[1,2,2.5,4,5,8,10].map(k=>k*p).find(k=>k>=m)||m}
// Line chart: {x:[labels], series:[{name,color,values}], refs:[{name,value}], f:formatter}
function lines(id,o){const el=$(id);redraw[id]=()=>lines(id,o);const f=o.f||short,W=Math.max(260,el.clientWidth),H=250,L=48,R=14,T=18,B=26,n=o.x.length;
  const mx=f===pct?1:niceMax(Math.max(...o.series.flatMap(s=>s.values.filter(v=>v!=null)),...(o.refs||[]).map(r=>r.value))*1.02);
  const X=i=>L+(W-L-R)*i/(n-1),Y=v=>H-B-(H-B-T)*v/mx,step=Math.ceil(n/(W/85));
  let g='';for(let i=0;i<=4;i++){const v=mx*i/4;g+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L-7}" y="${Y(v)+4}" text-anchor="end">${f(v)}</text>`}
  o.x.forEach((t,i)=>{if(i%step===0)g+=`<text x="${X(i)}" y="${H-7}" text-anchor="${i?'middle':'start'}">${t}</text>`});
  (o.refs||[]).forEach(r=>g+=`<line x1="${L}" x2="${W-R}" y1="${Y(r.value)}" y2="${Y(r.value)}" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="6 4"/><text class="v" x="${W-R}" y="${Y(r.value)-5}" text-anchor="end">${r.name} ${f(r.value)}</text>`);
  o.series.forEach(s=>{let d='',pen='M';s.values.forEach((v,i)=>{if(v==null)pen='M';else{d+=pen+X(i).toFixed(1)+' '+Y(v).toFixed(1);pen='L'}});g+=`<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`});
  el.innerHTML=(o.series.length>1?`<div class="legend">${o.series.map(s=>`<span><i style="background:${s.color}"></i>${s.name}</span>`).join('')}</div>`:'')+`<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${o.label}">${g}<line class="c" y1="${T}" y2="${H-B}" stroke="var(--mute)" visibility="hidden"/></svg>`+mini(['Period',...o.series.map(s=>s.name)],o.x.map((t,i)=>[t,...o.series.map(s=>s.values[i]==null?'-':f===pct?pct(s.values[i]):fmt(s.values[i]))]));
  const svg=el.querySelector('svg'),c=svg.querySelector('.c');
  svg.onpointermove=e=>{const b=svg.getBoundingClientRect(),i=Math.max(0,Math.min(n-1,Math.round(((e.clientX-b.left)*W/b.width-L)/(W-L-R)*(n-1))));c.setAttribute('x1',X(i));c.setAttribute('x2',X(i));c.setAttribute('visibility','visible');
    showTip(e,[o.x[i],...o.series.filter(s=>s.values[i]!=null).map(s=>s.name+': '+(f===pct?pct(s.values[i]):fmt(s.values[i])))].join('\n'))};
  svg.onpointerleave=()=>{hideTip();c.setAttribute('visibility','hidden')}}
// Horizontal bars: rows [[label,value]]
function bars(id,rows,f,label,head){const el=$(id);redraw[id]=()=>bars(id,rows,f,label,head);if(!rows.length){el.innerHTML='<p class="mute">Nothing matches these filters.</p>';return}
  const W=Math.max(260,el.clientWidth),h=28,L=Math.min(130,W*.36),H=rows.length*h+6,mx=Math.max(...rows.map(r=>r[1]))||1;
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${label}">`+rows.map((r,i)=>{const w=Math.max(1,(W-L-64)*r[1]/mx),y=i*h+6,q=Math.min(4,w);return`<g data-i="${i}"><rect x="0" y="${y-5}" width="${W}" height="${h}" fill="transparent"/><text x="${L-8}" y="${y+13}" text-anchor="end">${r[0]}</text><path d="M${L} ${y}h${w-q}q${q} 0 ${q} ${q}v${18-2*q}q0 ${q} ${-q} ${q}h${q-w}z" fill="var(--s1)"/><text class="v" x="${L+w+6}" y="${y+13}">${f(r[1])}</text></g>`}).join('')+'</svg>'+mini(head,rows.map(r=>[r[0],f(r[1])]));
  el.querySelectorAll('g').forEach(g=>{g.onpointermove=e=>showTip(e,rows[g.dataset.i][0]+'\n'+head[1]+': '+f(rows[g.dataset.i][1]));g.onpointerleave=hideTip})}
// Sortable table with CSV download: cols [{h,k,n:numeric,f:formatter}]
function grid(id,cols,rows,file){const el=$(id),st=el._s||(el._s={k:null,d:1});let r=[...rows];if(st.k)r.sort((a,b)=>(a[st.k]>b[st.k]?1:a[st.k]<b[st.k]?-1:0)*st.d);
  el.innerHTML=`<div class="bar"><span class="mute">${fmt(rows.length)} rows</span><button type="button" class="csv">Download demo CSV</button></div><div class="scroll" tabindex="0" role="region" aria-label="Data table"><table><thead><tr>${cols.map(c=>`<th class="${c.n?'n':''}" aria-sort="${st.k===c.k?(st.d>0?'ascending':'descending'):'none'}"><button type="button" data-k="${c.k}">${c.h}${st.k===c.k?(st.d>0?' ↑':' ↓'):''}</button></th>`).join('')}</tr></thead><tbody>${r.map(x=>`<tr>${cols.map(c=>`<td class="${c.n?'n':''}">${c.f?c.f(x[c.k],x):c.n?fmt(x[c.k]):x[c.k]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  el.querySelectorAll('th button').forEach(b=>b.onclick=()=>{st.d=st.k===b.dataset.k?-st.d:1;st.k=b.dataset.k;grid(id,cols,rows,file)});
  el.querySelector('.csv').onclick=()=>{const t=[cols.map(c=>c.h),...r.map(x=>cols.map(c=>x[c.k]))].map(a=>a.map(v=>`"${v}"`).join(',')).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=file+'-demo.csv';a.click()}}
