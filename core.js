// Shared helpers, saved data, grading and progress maths.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const clone=o=>JSON.parse(JSON.stringify(o));
// Records written by students are never trusted: ids are plain, numbers are numbers, lists are lists.
const cleanId=v=>/^[\w-]{1,80}$/.test(v??'')?String(v):'',numOr=(v,d=null)=>v!=null&&v!==''&&typeof v!=='object'&&Number.isFinite(+v)?+v:d,objOr=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},strOf=(v,n=20000)=>typeof v==='string'||typeof v==='number'?String(v).slice(0,n):'';
const nums=o=>Object.fromEntries(Object.entries(objOr(o)).map(([k,v])=>[k,numOr(v===true?1:v,0)]));
const tidy={
 attempt:a=>({...a,title:strOf(a.title,200)||'Quiz',status:a.status==='open'?'open':'done',course:cleanId(a.course),module:cleanId(a.module),mode:cleanId(a.mode),examId:cleanId(a.examId),exam:!!a.exam,held:!!a.held,start:numOr(a.start,0),end:numOr(a.end,0),limit:numOr(a.limit,0),i:numOr(a.i,0),flags:objOr(a.flags),ans:objOr(a.ans),qs:(Array.isArray(a.qs)?a.qs:[]).filter(q=>q&&cleanId(q.q)).slice(0,300).map(q=>({...q,q:cleanId(q.q),module:cleanId(q.module),course:cleanId(q.course),level:numOr(q.level,1),pts:numOr(q.pts,1),ok:numOr(q.ok)==null?null:Math.min(1,Math.max(0,+q.ok))}))}),
 session:s=>({...s,course:cleanId(s.course),module:cleanId(s.module),ms:numOr(s.ms,0),at:numOr(s.at,0)}),
 sub:s=>({...s,text:strOf(s.text),url:strOf(s.url,2000),at:numOr(s.at,0),late:!!s.late}),
 person:p=>({...p,name:strOf(p.name,60)||'Student',goalText:strOf(p.goalText,200),goal:numOr(p.goal,0),enrolled:objOr(p.enrolled),done:objOr(p.done),days:objOr(p.days),xp:nums(p.xp),watched:objOr(p.watched),path:objOr(p.path)}),
 qa:d=>({...d,name:strOf(d.name,60)||'Student',threads:(Array.isArray(d.threads)?d.threads:[]).filter(t=>t&&cleanId(t.id)&&strOf(t.text)).slice(0,50).map(t=>({id:cleanId(t.id),course:cleanId(t.course),text:strOf(t.text,1500),at:numOr(t.at,0)}))})};
const day=(d=new Date())=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fmtD=t=>t?new Date(t).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'';
const mins=ms=>{const m=Math.round(ms/6e4);return m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min'};
const clockT=ms=>{const s=Math.max(0,Math.floor(ms/1e3)),p=n=>String(n).padStart(2,'0');return (s>=3600?Math.floor(s/3600)+':':'')+p(Math.floor(s/60)%60)+':'+p(s%60)};
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const pct=x=>x==null?'—':Math.round(x*100)+'%';
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const mailLink=t=>esc(t).replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g,m=>`<a href="mailto:${m}">${m}</a>`);
const safeUrl=u=>/^https:\/\//i.test(u||'')?u:'';
const lines=t=>String(t||'').split('\n').map(x=>x.trim()).filter(Boolean);
const ul=t=>{const l=lines(t);return l.length?'<ul>'+l.map(x=>`<li>${esc(x)}</li>`).join('')+'</ul>':''};
const clean=h=>window.DOMPurify?DOMPurify.sanitize(h||'',{FORBID_TAGS:['style','form','input','button','textarea','select'],FORBID_ATTR:['style','color','bgcolor']}):esc(new DOMParser().parseFromString(h||'','text/html').body.textContent);
const blob=f=>f&&/^[\w-]+$/.test(f.id||'')?(self.APEX?.files||'/_blob/')+f.id:'';
const PRE='#';
const IC={game:'M7 8h10a4 4 0 0 1 4 4l.800 4.500a2.500 2.500 0 0 1-4.500 1.800L15.500 16h-7l-1.800 2.300a2.500 2.500 0 0 1-4.500-1.800L3 12a4 4 0 0 1 4-4zM8 10.500v3M6.500 12h3M15 12h.01M17.500 11h.01',dash:'M4 13h6V4H4zM14 20h6V4h-6zM4 20h6v-3H4z',book:'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M19 19v2H6',find:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',play:'M4 5h16v14H4zM10 9l5 3-5 3z',star:'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.200 9.400l6.100-.8z',quiz:'M9 9a3 3 0 1 1 4 2.800c-.7.300-1 .8-1 1.700M12 17h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',exam:'M7 3h10v18H7zM10 8h4M10 12h4M10 16h2',task:'M9 4h6v3H9zM6 6H5v15h14V6h-1M9 14l2 2 4-4',flask:'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9',gauge:'M4 18a9 9 0 1 1 16 0M12 15l4-5',chart:'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6',clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',save:'M6 3h12v18l-6-4-6 4z',medal:'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM9 14l-2 7 5-2 5 2-2-7',bell:'M6 17V11a6 6 0 1 1 12 0v6l2 2H4zM10 21h4',gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100',menu:'M4 7h16M4 12h16M4 17h16',users:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0-1-5.800M18 15a6 6 0 0 1 4 6',chat:'M4 5h16v11H9l-5 4z',file:'M6 3h8l4 4v14H6zM14 3v4h4',more:'M12 6h.01M12 12h.01M12 18h.01',home:'M4 11l8-7 8 7v9H4zM10 20v-6h4v6',layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]||IC.book}"/></svg>`;
const LOGO='<i class="lg shine" aria-hidden="true"><img src="apex-mark.webp?v=1798158293" alt=""></i>';
const dnaPath=(n,k)=>'M'+Array.from({length:n*12+1},(_,i)=>`${i*6} ${(60+k*44*Math.sin(i/6*Math.PI/1.6)).toFixed(1)}`).join('L');
const ART={biochem:['#0C4A60','#0A1E36'],biology:['#1B3F8F','#0A1836'],genchem:['#14507A','#0A1B38'],organic:['#123B7A','#0B1E40'],physics:['#23306E','#0B1838'],general:['#1E3A74','#0A1B38']};
const art=k=>`<img class="pic" src="art-${ART[k]?k:'general'}.jpg" alt="" loading="lazy">`;

const S={db:null,user:null,assets:null,downloads:null,uid:null,admin:false,asStudent:false,seed:new Map(),itemsRaw:new Map(),pubRaw:new Map(),master:new Map(),view:new Map(),me:null,attempts:[],sessions:[],subs:[],grades:new Map(),mine:[],qa:[],replies:new Map(),hold:false,stale:false,loaded:new Set(),err:''};
const isAdmin=()=>S.admin&&!S.asStudent;

function toast(t,bad){const h=$('#toasts'),d=document.createElement('div');d.textContent=t;if(bad)d.className='err';h.append(d);try{h.popover='manual';if(h.matches(':popover-open'))h.hidePopover();h.showPopover()}catch{}setTimeout(()=>{d.remove();if(!h.children.length)try{h.hidePopover()}catch{}},bad?7000:3200)}
function ask(title,text,yes='Delete',danger=true){return new Promise(res=>{const d=$('#ask');d.innerHTML=`<div><h3>${esc(title)}</h3><p>${esc(text)}</p><div class="row"><button class="${danger?'danger':'pri'}" data-y="1">${esc(yes)}</button><button data-y="0">Cancel</button></div></div>`;const done=v=>{d.onclick=null;d.oncancel=null;d.close();res(v)};d.onclick=e=>{const b=e.target.closest('[data-y]');if(b)done(b.dataset.y==='1')};d.oncancel=e=>{e.preventDefault();done(false)};d.showModal()})}
const why=e=>({quota_exceeded:'Storage is full. Delete something first.',resource_exhausted:'Too many changes at once. Wait a moment and try again.',invalid_argument:'You don’t have permission to save this here.',revoked:'The connection to your saved data was lost. Reload the page.'}[e?.code]||e?.message||'Something went wrong.');

// --- saving: one write at a time for each document ---
const chains=new Map();
function put(path,data,mode='set'){
  if(!S.db)return Promise.reject({message:'You are not signed in, so nothing can be saved.'});
  const body=data&&clone(data),run=async()=>{const r=S.db.doc(path);const go=()=>mode==='delete'?r.delete():mode==='update'?r.update(body):r.set(body);
    try{await go()}catch(e){if(e?.code!=='unavailable')throw e;await new Promise(r=>setTimeout(r,500+Math.random()*700));await go()}};
  const p=(chains.get(path)||Promise.resolve()).catch(()=>{}).then(run);chains.set(path,p);return p}
async function tell(p,ok){try{await p;if(ok)toast(ok);return true}catch(e){toast('Not saved. '+why(e),true);return false}}

// --- content: shipped starter material with saved edits on top ---
function rebuild(){
  const mix=raw=>{const m=new Map(S.seed);for(const [k,v] of raw){if(v.hidden||v.deleted)m.delete(k);else m.set(k,{...v,id:k})}return m};
  S.master=mix(S.itemsRaw);S.view=mix(S.pubRaw)}
const live=x=>x&&(x.status==='published'||(x.status==='scheduled'&&x.releaseAt&&new Date(x.goLive||x.releaseAt)<=new Date()));
function seen(x){if(!x)return false;if(isAdmin())return true;if(!live(x))return false;for(const k of ['course','module'])if(x[k]){const p=S.view.get(x[k]);if(!live(p))return false}return true}
const map=()=>isAdmin()?S.master:S.view;
const get=id=>{const x=map().get(id);return seen(x)?x:null};
const byOrder=(a,b)=>(a.order??1e6)-(b.order??1e6)||String(a.title||'').localeCompare(b.title||'');
const all=(kind,f={})=>[...map().values()].filter(x=>x.kind===kind&&seen(x)&&(isAdmin()&&f._all||x.status!=='archived')&&Object.entries(f).every(([k,v])=>k==='_all'||!v||x[k]===v)).sort(byOrder);
const name=id=>map().get(id)?.title||'';
const site=()=>({title:'Apex Review',tagline:'Master the fundamentals. Excel beyond.',hero:'Master the fundamentals. Excel beyond.',heroText:'Biochemistry, biology, chemistry and physics at university level. Learn the ideas, work the problems, and know you’re ready before you walk in.',founders:'',instructor:'',bio:'',contact:'',faq:'',...(map().get('site')||{})});
const PUBKEYS_HIDE=['answer','tol','accept','explain','miscon'];
function publicCopy(x){const c=clone(x);delete c.wip;if(x.kind==='question'&&x.use==='exam'){PUBKEYS_HIDE.forEach(k=>delete c[k]);if(c.options)c.options=c.options.map(o=>({t:o.t}));if(c.pairs){c.rights=shuffle(c.pairs.map(p=>p.b));c.pairs=c.pairs.map(p=>({a:p.a}))}c.sealed=true}return c}
async function saveItem(x,{draftOnly}={}){
  x=clone(x);x.updated=Date.now();if(x.status==='scheduled'&&x.releaseAt)x.goLive=new Date(x.releaseAt).toISOString();else delete x.goLive;x.created||=Date.now();if(draftOnly)x.wip=true;else delete x.wip;
  await put('items/'+x.id,x);S.itemsRaw.set(x.id,x);
  if(!draftOnly){const on=x.status==='published'||x.status==='scheduled';
    if(on){const c=publicCopy(x);await put('pub/'+x.id,c);S.pubRaw.set(x.id,c)}
    else if(S.seed.has(x.id)){await put('pub/'+x.id,{hidden:true});S.pubRaw.set(x.id,{hidden:true})}
    else{await put('pub/'+x.id,null,'delete');S.pubRaw.delete(x.id)}}
  rebuild()}
async function removeItem(id){const x=S.master.get(id);
  if(S.seed.has(id)){await put('pub/'+id,{hidden:true});await put('items/'+id,{deleted:true});S.pubRaw.set(id,{hidden:true});S.itemsRaw.set(id,{deleted:true})}
  else{await put('pub/'+id,null,'delete');await put('items/'+id,null,'delete');S.pubRaw.delete(id);S.itemsRaw.delete(id)}
  rebuild();
  const f=x?.file?.id;if(f&&S.assets&&![...S.master.values()].some(y=>y.file?.id===f))try{await S.assets.delete(f)}catch{}}
const childrenOf=x=>{const k=x.kind;return [...S.master.values()].filter(y=>y.id!==x.id&&(k==='course'?y.course===x.id:k==='module'?y.module===x.id:false))};

// --- student record ---
const merge=(a,b)=>{for(const k in b){if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==='object')merge(a[k],b[k]);else a[k]=b[k]}return a};
async function patchMe(p){if(!S.me)throw{message:'Set up your student profile first.'};S.me=merge(clone(S.me),clone(p));await put('students/'+S.uid,p,'update')}
const enrolled=id=>!!S.me&&(id==='cbc'||!!S.me.enrolled?.[id]);
const XP={lesson:20,check:30,improve:25,assignment:40,module:60,weak:15,exam:80};
const LV=[[0,'Academic Rookie'],[150,'Knowledge Explorer'],[400,'Concept Builder'],[900,'Science Specialist'],[1800,'Academic Strategist'],[3200,'Science Master']];
const xpTotal=(m=S.me)=>Object.values(m?.xp||{}).reduce((a,b)=>a+b,0);
const levelOf=x=>{let i=0;LV.forEach((l,k)=>{if(x>=l[0])i=k});return {n:i+1,name:LV[i][1],from:LV[i][0],next:LV[i+1]?.[0]}};
// Each reward has its own key, so repeating an activity never pays twice.
async function award(list,extra={}){const xp={};let g=0;for(const [k,t] of list)if(!S.me?.xp?.[k]&&!xp[k]){xp[k]=XP[t];g+=XP[t]}
  const before=levelOf(xpTotal()).n;await patchMe({...extra,xp,days:{[day()]:true}});
  if(g){const n=levelOf(xpTotal());toast(n.n>before?`+${g} XP. Level ${n.n}: ${n.name}`:`+${g} XP`)}}
function streak(days=S.me?.days||{}){let n=0;const d=new Date();if(!days[day(d)])d.setDate(d.getDate()-1);while(days[day(d)]){n++;d.setDate(d.getDate()-1)}return n}

// --- grading ---
const norm=s=>String(s??'').toLowerCase().replace(/[₀-₉]/g,c=>c.charCodeAt(0)-8320).replace(/[^a-z0-9+\-.]/g,'');
const optsOf=q=>q.type==='tf'?[{t:'True',ok:q.answer==='true'},{t:'False',ok:q.answer==='false'}]:(q.options||[]);
const blank=r=>r==null||r===''||(Array.isArray(r)&&!r.length)||(typeof r==='object'&&!Array.isArray(r)&&!Object.values(r).some(Boolean));
function grade(q,r){try{return gradeRaw(q,r)}catch{return 0}}
function gradeRaw(q,r){ // 1 right, 0 wrong, fraction for matching, null = a person must grade it
  if(!q||q.sealed)return null;
  if(q.type==='essay'||(['short','fill'].includes(q.type)&&!lines((q.accept||'').replace(/\|/g,'\n')).length))return blank(r)?0:null;
  if(blank(r))return 0;
  if(q.type==='mcq'||q.type==='tf')return optsOf(q)[r]?.ok?1:0;
  if(q.type==='multi')return optsOf(q).every((o,i)=>!!o.ok===r.includes(i))?1:0;
  if(q.type==='numeric'){const v=parseFloat(String(r).replace(/,/g,'').replace(/[−–]/g,'-').replace(/\s*[x×*]\s*10\^?/i,'e'));return Number.isFinite(v)&&Math.abs(v-Number(q.answer))<=Number(q.tol||0)+1e-9*Math.max(1,Math.abs(q.answer))?1:0}
  if(q.type==='match'){const p=q.pairs||[];return p.length?p.filter((x,i)=>r[i]===x.b).length/p.length:0}
  return q.accept.split('|').some(a=>norm(a)===norm(r))?1:0}
// An attempt joined with any marks the instructor has released.
function joined(a,grades=S.grades){const g=grades.get(a.id);const per=a.qs.map(x=>({...x,ok:g?.per?.[x.q]??x.ok}));const known=per.filter(x=>x.ok!=null);const pts=known.reduce((s,x)=>s+(x.pts||1),0);return {...a,qs:per,g,held:a.held&&!g,pending:per.length-known.length,score:pts?known.reduce((s,x)=>s+x.ok*(x.pts||1),0)/pts:null}}
const doneAttempts=(course,src=S.attempts,gr=S.grades)=>src.filter(a=>a.status==='done'&&(!course||a.course===course||a.qs.some(q=>q.course===course))).map(a=>joined(a,gr)).filter(a=>!a.held).sort((x,y)=>x.end-y.end);
function answersOf(course,src,gr){const o=[];for(const a of doneAttempts(course,src,gr))for(const q of a.qs)if(q.ok!=null&&(!course||q.course===course))o.push({...q,at:a.end,exam:a.exam});return o}
function missed(course){const last={};for(const a of answersOf(course))last[a.q]=a;return Object.values(last).filter(a=>a.ok<1)}
function moduleStats(course,src,gr){const m={};for(const a of answersOf(course,src,gr))(m[a.module||'none']||=[]).push(a);return Object.entries(m).map(([id,l])=>({id,n:l.length,acc:avg(l.slice(-20).map(x=>x.ok))}))}
function lessonProgress(course,me=S.me){const l=all('lesson',{course});return l.length?l.filter(x=>me?.done?.[x.id]).length/l.length:0}
const RW={quiz:['Quiz performance',20],exam:['Practice exams',25],mastery:['Topic mastery',20],apply:['Application questions',10],retain:['Retention after a day or more',10],steady:['Consistency',5],fixed:['Fixing past mistakes',10]};
function readiness(course,src=S.attempts,gr=S.grades){
  const at=doneAttempts(course,src,gr).filter(a=>a.score!=null),an=answersOf(course,src,gr),c={};
  const acc=l=>avg(l.map(x=>x.ok));
  const qz=at.filter(a=>!a.exam).slice(-6),ex=at.filter(a=>a.exam).slice(-4);
  const wavg=l=>{let s=0,w=0;l.forEach((a,i)=>{s+=a.score*(i+1);w+=i+1});return s/w};
  if(qz.length)c.quiz=wavg(qz);if(ex.length)c.exam=wavg(ex);
  const ms=all('module',{course}).filter(m=>all('question',{module:m.id}).length),st=Object.fromEntries(moduleStats(course,src,gr).map(x=>[x.id,x]));
  if(an.length&&ms.length)c.mastery=avg(ms.map(m=>st[m.id]?.acc??0));
  const ap=an.filter(x=>x.level>=3);if(ap.length>=3)c.apply=acc(ap.slice(-20));
  const by={};an.forEach(a=>(by[a.q]||=[]).push(a));const re=[],fx=[];
  Object.values(by).forEach(l=>{l.slice(1).forEach((a,i)=>{if(a.at-l[i].at>=864e5)re.push(a)});const k=l.findIndex(a=>a.ok<1);if(k>=0)fx.push(l.at(-1).ok===1?1:0)});
  if(re.length>=3)c.retain=acc(re);if(fx.length)c.fixed=avg(fx);
  const ls=at.slice(-5).map(a=>a.score);if(ls.length>=3){const m=avg(ls);c.steady=Math.max(0,1-2*Math.sqrt(avg(ls.map(x=>(x-m)**2))))}
  let s=0,w=0;for(const k in c){s+=c[k]*RW[k][1];w+=RW[k][1]}
  const enough=an.length>=15&&at.length>=2,score=w?Math.round(100*s/w):null;
  return {score,enough,parts:c,n:an.length,tries:at.length,weak:Object.values(st).filter(x=>x.id!=='none'&&x.n>=3&&x.acc<.6).sort((a,b)=>a.acc-b.acc),untested:ms.filter(m=>!st[m.id]).length,label:score==null?'No data yet':score<40?'Not ready yet':score<60?'Developing understanding':score<75?'Approaching readiness':score<90?'Exam ready':'Strong mastery'}}
function meter(r,size=220){const v=r.score??0,L=Math.PI*80;return `<svg viewBox="0 0 200 118" width="${size}" style="max-width:100%" role="img" aria-label="Readiness ${r.score??'not available'}"><path d="M20 104a80 80 0 0 1 160 0" fill="none" stroke="var(--line)" stroke-width="16" stroke-linecap="round"/><path d="M20 104a80 80 0 0 1 160 0" fill="none" stroke="${r.enough?'var(--sky)':'var(--mut)'}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${L*v/100} ${L+20}" opacity="${v?1:0}"/><text x="100" y="98" text-anchor="middle" fill="var(--ink)" style="font:800 36px Manrope,sans-serif">${r.score==null?'—':r.score+'%'}</text></svg>`}

function due(c){return !c.due||c.due<=Date.now()}
const flash=course=>S.mine.filter(x=>x.kind==='flash'&&(!course||x.course===course)).sort((a,b)=>(due(b)-due(a))||((b.lapses||0)-(a.lapses||0))||((a.due||0)-(b.due||0)));
function nextMoves(){const r=[],push=(s,t,why,a)=>r.push({s,t,why,a}),now=Date.now(),cs=all('course').filter(c=>enrolled(c.id));
  const open=S.attempts.find(a=>a.status==='open');if(open)push(100,'Finish '+open.title,'You left this one part-way.',`data-a="resume:${esc(open.id)}"`);
  for(const c of cs){
    all('assignment',{course:c.id}).forEach(a=>{if(a.due&&!S.subs.some(s=>s.id===a.id)){const d=(new Date(a.due)-now)/864e5;if(d<7)push(d<0?88:95-d*3,a.title,d<0?'This assignment is overdue.':`Due ${fmtD(a.due)}.`,`href="${PRE}assignment-${a.id}"`)}});
    all('exam',{course:c.id}).filter(e=>e.date).forEach(e=>{const d=(new Date(e.date)-now)/864e5;if(d>0&&d<14)push(85-d*2,'Practice for '+e.title,`The exam is ${fmtD(e.date)}.`,`href="${PRE}quizzes-${c.id}"`)});
    const mi=missed(c.id);if(mi.length)push(70+Math.min(10,mi.length),`Retry ${mi.length} missed question${mi.length>1?'s':''}`,`${c.title}: your latest answer to ${mi.length>1?'these was':'this was'} wrong.`,`data-a="quick:missed:${c.id}"`);
    const w=readiness(c.id).weak[0];if(w)push(76,'Strengthen '+name(w.id),`${pct(w.acc)} correct so far in ${c.title}.`,`href="${PRE}module-${w.id}"`);
    const last=S.me?.lastLesson,nx=all('lesson',{course:c.id}).find(l=>!S.me?.done?.[l.id]);if(nx)push(nx.id===last?66:55,(nx.id===last?'Continue: ':'Read: ')+nx.title,`Next unfinished lesson in ${c.title}.`,`href="${PRE}lesson-${nx.id}"`);
    if(!doneAttempts(c.id).length&&all('question',{course:c.id,use:'practice'}).length)push(50,'Take a first check in '+c.title,'Five questions show where you stand.',`data-a="quick:quick:${c.id}"`)}
  const fd=flash().filter(due).length;if(fd)push(72,`Review ${fd} flashcard${fd>1?'s':''}`,'They are due today.',`href="${PRE}bank-review"`);
  return r.sort((a,b)=>b.s-a.s).slice(0,3)}
async function uploadFile(f){const ext=f.name.split('.').pop().toLowerCase(),T={csv:'text/csv',md:'text/markdown',txt:'text/plain',json:'application/json',pdf:'application/pdf'};
  if(!self.APEX&&['doc','docx','ppt','pptx','key','pages'].includes(ext))throw{message:'Word and PowerPoint files can’t be stored here. Export it as a PDF, or paste a Google Drive link instead.'};
  if(f.size>32*1048576)throw{message:'That file is over the 32 MB limit.'};
  if(!S.assets)throw{message:'File uploads are only open to instructors in this version.'};
  const r=await S.assets.upload(f,T[ext]?{type:T[ext]}:undefined);return {id:r.id,name:f.name,type:r.contentType,size:r.sizeBytes}}
async function download(filename,text){if(!S.downloads)return toast('Downloads are not available in this view.',true);try{await S.downloads.save({filename,data:new Blob([text],{type:'text/csv'})})}catch(e){toast('File not saved. '+why(e),true)}}
const csvCell=v=>{v=String(v??'');if(/^[=+\-@]/.test(v)&&isNaN(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const toCsv=r=>r.map(x=>x.map(csvCell).join(',')).join('\n');
function parseCsv(t){const R=[];let r=[],c='',q=false;t=t.replace(/^\ufeff/,'');for(let i=0;i<t.length;i++){const h=t[i];if(q){if(h==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=h}else if(h==='"')q=true;else if(h===','){r.push(c);c=''}else if(h==='\n'){r.push(c);R.push(r);r=[];c=''}else if(h!=='\r')c+=h}if(c||r.length){r.push(c);R.push(r)}return R.filter(x=>x.some(y=>y.trim()))}
