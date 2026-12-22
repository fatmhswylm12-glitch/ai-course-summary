/* תוויות לטבלאות במסך צר */
{
const label = ()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}};
label();
new MutationObserver(label).observe(document.body, { childList: true, subtree: true });
}

{
document.documentElement.classList.add("js");
const KEY = "ai-progress-v1", LAST = "ai-last-v1";
let done = {};
try { done = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { done = {}; }
/* הנושאים lx-1..6 עברו להרצאה 5 */
for (let i = 1; i <= 6; i++) if (done["lx-" + i]) { done["l5-" + (9 + i)] = 1; delete done["lx-" + i]; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} };
const secs = [...document.querySelectorAll("section.lec")];
const ids = secs.map((s) => s.id);
const topicsOf = (sid) => [...document.querySelectorAll(`#${sid} .topic`)];
const allTopics = [...document.querySelectorAll(".topic")];
const toast = document.createElement("div"); toast.className = "toast"; toast.setAttribute("role", "status"); document.body.appendChild(toast);
let tt; const say = (m) => { toast.textContent = m; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), 2200); };

function refresh() {
  let all = 0;
  for (const sid of ids) {
    const ts = topicsOf(sid), n = ts.filter((t) => done[t.dataset.t]).length, pct = ts.length ? Math.round(100 * n / ts.length) : 0;
    all += n;
    document.querySelectorAll(`[data-bar="${sid}"],[data-sbar="${sid}"]`).forEach((b) => (b.style.width = pct + "%"));
    const c = document.querySelector(`[data-cnt="${sid}"]`); if (c) c.textContent = `${n} מתוך ${ts.length} נושאים`;
    const sc = document.querySelector(`[data-scnt="${sid}"]`); if (sc) sc.textContent = `${n}/${ts.length}`;
    const a = document.querySelector(`.side a[data-sec="${sid}"]`); if (a) a.classList.toggle("done", n === ts.length && n > 0);
  }
  allTopics.forEach((t) => {
    const ok = !!done[t.dataset.t];
    t.classList.toggle("done", ok);
    const cb = t.querySelector(".chk input"); if (cb) cb.checked = ok;
    const l = document.querySelector(`.ltoc a[data-j="${t.dataset.t}"]`); if (l) l.classList.toggle("ok", ok);
  });
  const pct = Math.round(100 * all / allTopics.length);
  document.getElementById("allPct").textContent = pct + "%";
  document.getElementById("allCnt").textContent = `${all} מתוך ${allTopics.length} נושאים`;
  document.getElementById("allBar").style.width = pct + "%";
}

function show(sid, focusId, quiet) {
  if (!ids.includes(sid)) sid = ids[0];
  secs.forEach((s) => s.classList.toggle("on", s.id === sid));
  document.querySelectorAll(".side a").forEach((a) => (a.dataset.sec === sid ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  const cur = document.querySelector(`.side a[data-sec="${sid}"]`); if (cur) cur.scrollIntoView({ block: "nearest", inline: "nearest" });
  try { localStorage.setItem(LAST, sid); } catch (e) {}
  const target = focusId && document.getElementById(focusId);
  if (target) target.scrollIntoView({ block: "start" });
  else if (!quiet) document.getElementById("main").scrollIntoView({ block: "start" });
}
function route(quiet) {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h) { show(ids[0], null, quiet); return; }
  if (ids.includes(h)) { show(h); return; }
  const el = document.getElementById(h);
  const sec = el && el.closest("section.lec");
  if (sec) show(sec.id, h); else show(ids[0]);
}
addEventListener("hashchange", () => route(false));

document.addEventListener("change", (e) => {
  const cb = e.target.closest(".chk input"); if (!cb) return;
  const id = cb.dataset.t;
  if (cb.checked) done[id] = 1; else delete done[id];
  save(); refresh();
  const sid = id.split("-")[0], ts = topicsOf(sid);
  if (cb.checked && ts.every((t) => done[t.dataset.t])) say("כל הכבוד! סיימת את כל הנושאים בהרצאה הזו 🎉");
});
document.addEventListener("click", (e) => {
  const m = e.target.closest(".more");
  if (m) {
    const d = document.getElementById(m.getAttribute("aria-controls"));
    const open = m.getAttribute("aria-expanded") !== "true";
    m.setAttribute("aria-expanded", open); d.hidden = !open;
    m.textContent = open ? "סגירת ההסבר" : "הסבר מפורט";
    return;
  }
  const oa = e.target.closest("[data-openall]");
  if (oa) {
    const sid = oa.dataset.openall, btns = [...document.querySelectorAll(`#${sid} .more`)];
    const open = btns.some((b) => b.getAttribute("aria-expanded") !== "true");
    btns.forEach((b) => { b.setAttribute("aria-expanded", open); document.getElementById(b.getAttribute("aria-controls")).hidden = !open; b.textContent = open ? "סגירת ההסבר" : "הסבר מפורט"; });
    oa.textContent = open ? "סגור את כל ההסברים" : "פתח את כל ההסברים";
  }
});
document.getElementById("contBtn").addEventListener("click", () => {
  const next = allTopics.find((t) => !done[t.dataset.t]);
  if (!next) { say("סיימת את כל הנושאים בכל ההרצאות!"); return; }
  location.hash = next.id;
});
const rb = document.getElementById("resetBtn"); let armed = false, rt;
rb.addEventListener("click", () => {
  if (!armed) { armed = true; rb.textContent = "בטוח? לחצי שוב לאיפוס"; rb.classList.add("danger"); rt = setTimeout(() => { armed = false; rb.textContent = "איפוס התקדמות"; rb.classList.remove("danger"); }, 4000); return; }
  clearTimeout(rt); armed = false; done = {}; save(); refresh();
  rb.textContent = "איפוס התקדמות"; rb.classList.remove("danger"); say("ההתקדמות אופסה");
});
refresh();
if (!location.hash) { let last = null; try { last = localStorage.getItem(LAST); } catch (e) {} if (last && ids.includes(last)) { show(last, null, true); } else route(true); }
else route(false);
}

{
const $=(id)=>document.getElementById(id);
const E=(s)=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const box=(id)=>$(id).querySelector(".lb");
const safe=(name,fn)=>{try{fn()}catch(e){console.error("lab "+name,e)}};
const L=(s)=>`<bdi dir="ltr">${s}</bdi>`;
/* נגן צעדים משותף: frames = מערך, draw(frame,i) מצייר */
function player(host,draw){
  host.innerHTML=`<div class="ctl"><button type="button" class="btn" data-k="r">להתחלה</button><button type="button" class="btn" data-k="p">צעד אחורה</button><button type="button" class="btn go" data-k="n">צעד קדימה</button><button type="button" class="btn" data-k="a">הרצה</button><span class="ct" aria-live="polite"></span></div>`;
  let F=[],i=0,t=null;const ab=host.querySelector("[data-k=a]"),ct=host.querySelector(".ct");
  const stop=()=>{clearInterval(t);t=null;ab.textContent="הרצה"};
  const show=()=>{draw(F[i],i);ct.textContent=`צעד ${i} מתוך ${F.length-1}`;if(i>=F.length-1)stop()};
  host.onclick=(e)=>{const k=e.target.dataset?.k;if(!k)return;
    if(k==="a"){if(t){stop();return}if(i>=F.length-1)i=0;ab.textContent="עצירה";t=setInterval(()=>{if(i<F.length-1)i++;show()},Math.max(120,Math.min(700,14000/F.length)));show();return}
    stop();if(k==="r")i=0;if(k==="p")i=Math.max(0,i-1);if(k==="n")i=Math.min(F.length-1,i+1);show()};
  return (frames,at=0)=>{stop();F=frames;i=Math.min(at,F.length-1);show()};
}
const seg=(name,opts,val)=>`<div class="segs" data-seg="${name}">${opts.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${v===val}">${l}</button>`).join("")}</div>`;
function onSeg(root,name,cb){const s=root.querySelector(`[data-seg=${name}]`);s.addEventListener("click",(e)=>{const b=e.target.closest("button");if(!b)return;s.querySelectorAll("button").forEach((x)=>x.setAttribute("aria-pressed",x===b));cb(b.dataset.v)})}

/* ---------- מפת רומניה ---------- */
const XY={Arad:[91,492],Bucharest:[400,327],Craiova:[253,288],Drobeta:[165,299],Eforie:[562,293],Fagaras:[305,449],Giurgiu:[375,270],Hirsova:[534,350],Iasi:[473,506],Lugoj:[165,379],Mehadia:[168,339],Neamt:[406,537],Oradea:[131,571],Pitesti:[320,368],Rimnicu:[233,410],Sibiu:[207,457],Timisoara:[94,410],Urziceni:[456,350],Vaslui:[509,444],Zerind:[108,531]};
const RD="Arad-Zerind-75,Arad-Sibiu-140,Arad-Timisoara-118,Zerind-Oradea-71,Oradea-Sibiu-151,Timisoara-Lugoj-111,Lugoj-Mehadia-70,Mehadia-Drobeta-75,Drobeta-Craiova-120,Craiova-Rimnicu-146,Craiova-Pitesti-138,Sibiu-Fagaras-99,Sibiu-Rimnicu-80,Rimnicu-Pitesti-97,Fagaras-Bucharest-211,Pitesti-Bucharest-101,Bucharest-Giurgiu-90,Bucharest-Urziceni-85,Urziceni-Hirsova-98,Hirsova-Eforie-86,Urziceni-Vaslui-142,Vaslui-Iasi-92,Iasi-Neamt-87".split(",").map((x)=>x.split("-"));
const HH={Arad:366,Bucharest:0,Craiova:160,Drobeta:242,Eforie:161,Fagaras:176,Giurgiu:77,Hirsova:151,Iasi:226,Lugoj:244,Mehadia:241,Neamt:234,Oradea:380,Pitesti:100,Rimnicu:193,Sibiu:253,Timisoara:329,Urziceni:80,Vaslui:199,Zerind:374};
const HE={Arad:"אראד",Bucharest:"בוקרשט",Craiova:"קראיובה",Drobeta:"דרובטה",Eforie:"אפוריה",Fagaras:"פגארס",Giurgiu:"ג'ורג'ו",Hirsova:"הירשובה",Iasi:"יאשי",Lugoj:"לוגוז'",Mehadia:"מהדיה",Neamt:"נאמץ",Oradea:"אוראדיה",Pitesti:"פיטשט",Rimnicu:"רימניקו",Sibiu:"סיביו",Timisoara:"טימישוארה",Urziceni:"אורזיצ'ני",Vaslui:"ואסלוי",Zerind:"זרינד"};
const NB={};for(const c in XY)NB[c]=[];for(const [a,b,d] of RD){NB[a].push([b,+d]);NB[b].push([a,+d])}for(const c in NB)NB[c].sort((x,y)=>x[0]<y[0]?-1:1);
function mapRun(alg,W){
  const key=alg==="gbfs"?(n)=>n.h:alg==="astar"?(n)=>n.g+n.h:alg==="wa"?(n)=>n.g+W*n.h:alg==="ucs"?(n)=>n.g:null;
  let open=[{s:"Arad",g:0,h:HH.Arad,p:null}],closed=new Set(),dist={},exp=0;const F=[];
  const snap=(cur,msg,path)=>F.push({open:open.map((n)=>({...n,k:key?key(n):null})),closed:[...closed],cur,msg,path,exp});
  snap(null,"מתחילים: רק אראד ב-OPEN.");
  const pathOf=(n)=>{const p=[];while(n){p.unshift(n.s);n=n.p}return p};
  if(alg==="rand"){let n=open[0];open=[];let r=7;const rnd=()=>(r=(r*1103515245+12345)%2147483648)/2147483648;
    for(let k=0;k<60;k++){exp++;if(n.s==="Bucharest"){snap(n.s,`הגענו במקרה, אחרי ${exp-1} צעדים.`,pathOf(n));return F}const c=NB[n.s][Math.floor(rnd()*NB[n.s].length)];n={s:c[0],g:n.g+c[1],h:0,p:n};closed.add(n.p.s);snap(n.s,`צעד אקראי אל ${HE[n.s]}.`)}
    snap(n.s,"60 צעדים, ועדיין לא הגענו. זו בדיוק הבעיה.");return F}
  while(open.length){
    let i=0;if(key)for(let j=1;j<open.length;j++)if(key(open[j])<key(open[i]))i=j;
    const n=open.splice(i,1)[0];
    if(closed.has(n.s)&&!(["astar","wa","ucs"].includes(alg)&&n.g<dist[n.s])){snap(n.s,`${HE[n.s]} כבר סגורה, מדלגים.`);continue}
    closed.add(n.s);dist[n.s]=n.g;exp++;
    if(n.s==="Bucharest"){snap(n.s,`בוקרשט נשלפה, סיימנו. עלות ${n.g} ק"מ, ${exp} צמתים פותחו.`,pathOf(n));return F}
    const ch=NB[n.s].map(([c,d])=>({s:c,g:n.g+d,h:HH[c],p:n}));
    if(alg==="dfs")ch.forEach((c)=>open.unshift(c));else open.push(...ch);
    snap(n.s,`פיתחנו את ${HE[n.s]}: ${ch.length} בנים נכנסו ל-OPEN.`)}
  return F}
function mapSvg(f){
  const P=(c)=>[XY[c][0]-60,590-XY[c][1]];const on=new Set();if(f.path)for(let i=1;i<f.path.length;i++){on.add(f.path[i-1]+f.path[i]);on.add(f.path[i]+f.path[i-1])}
  const op=new Set(f.open.map((n)=>n.s)),cl=new Set(f.closed);
  return `<svg viewBox="-22 -14 590 362" style="min-width:540px" role="img" aria-label="מפת הערים">`+RD.map(([a,b,d])=>{const p=P(a),q=P(b);return `<path class="ln ${on.has(a+b)?"onp":"rdline"}" d="M${p}L${q}"/><text class="dst" x="${(p[0]+q[0])/2+(["AradZerind","ZerindOradea","LugojMehadia","MehadiaDrobeta","BucharestGiurgiu"].includes(a+b)?-22:3)}" y="${(p[1]+q[1])/2-3}">${d}</text>`}).join("")
  +Object.keys(XY).map((c)=>{const p=P(c),k=f.cur===c?"cur":cl.has(c)?"cl":op.has(c)?"op":"";const R=["Lugoj","Mehadia","Bucharest"].includes(c),dy=R?(c==="Bucharest"?20:5):["Rimnicu","Craiova","Drobeta","Giurgiu","Pitesti"].includes(c)?22:c==="Arad"?-15:-12;return `<circle class="nd ${k}" cx="${p[0]}" cy="${p[1]}" r="${c==="Arad"||c==="Bucharest"?10:7}"/><text x="${p[0]+(R?13:0)}" y="${p[1]+dy}" text-anchor="${R?"start":"middle"}" class="ct2">${HE[c]}</text>`}).join("")+`</svg>`}
function mapLab(id,algs,first){
  const b=box(id);let alg=first,W=2;
  b.innerHTML=seg("alg",algs,first)+(algs.some((a)=>a[0]==="wa")?`<label class="rng" hidden>W = <b>2</b><input type="range" id="${id}-w" min="0" max="10" step="0.5" value="2" aria-label="W"></label>`:"")+`<div class="pl"></div><p class="msg" aria-live="polite"></p><div class="scroll svgb"></div><p class="key2"><i class="cur"></i>נוכחי <i class="op"></i>ב-OPEN <i class="cl"></i>סגור</p><div class="open"></div><div class="cmp"></div>`;
  const q=(s)=>b.querySelector(s);
  const set=player(q(".pl"),(f)=>{q(".msg").textContent=f.msg;q(".svgb").innerHTML=mapSvg(f);const o=f.open.slice();if(o[0]&&o[0].k!=null)o.sort((x,y)=>x.k-y.k);q(".open").innerHTML=alg==="rand"?"אין OPEN: מחזיקים צומת אחד בלבד.":`<b>OPEN</b> (${o.length}): `+(o.slice(0,9).map((n)=>`<span class="chip">${HE[n.s]}${n.k!=null?" "+L(+n.k.toFixed(1)):""}</span>`).join("")||"ריק")+(o.length>9?" …":"")});
  const cmp=()=>{q(".cmp").innerHTML=`<table><thead><tr><th>אלגוריתם</th><th>מסלול</th><th>ק"מ</th><th>פותחו</th></tr></thead><tbody>`+algs.filter((a)=>a[0]!=="rand").map(([k,l])=>{const F=mapRun(k,W),f=F[F.length-1];let g=0;for(let i=1;i<f.path.length;i++)g+=NB[f.path[i-1]].find((x)=>x[0]===f.path[i])[1];return `<tr><td>${l}${k==="wa"?" (W="+W+")":""}</td><td>${f.path.map((c)=>HE[c]).join(" ← ")}</td><td>${g}</td><td>${f.exp}</td></tr>`}).join("")+"</tbody></table>"};
  const go=()=>{const w=q(".rng");if(w)w.hidden=alg!=="wa";set(mapRun(alg,W));cmp()};
  onSeg(b,"alg",(v)=>{alg=v;go()});
  const r=q(".rng input");if(r)r.addEventListener("input",()=>{W=+r.value;q(".rng b").textContent=W;go()});
  go()}
safe("map1",()=>mapLab("lab-map1",[["bfs","BFS"],["dfs","DFS"],["ucs","Uniform-Cost"],["rand","Random walk"]],"bfs"));
safe("map2",()=>mapLab("lab-map2",[["gbfs","GBFS"],["astar",L("A*")],["wa",L("Weighted A*")]],"gbfs"));

/* ---------- 8-puzzle ---------- */
safe("puz",()=>{
  const b=box("lab-puz"),S0=[7,2,4,5,0,6,8,3,1];let s=S0.slice(),n=0,star=null;
  const md=(v,i)=>v?Math.abs(Math.floor(i/3)-Math.floor((v-1)/3))+Math.abs(i%3-(v-1)%3):0;
  const near=(i,j)=>Math.abs(Math.floor(i/3)-Math.floor(j/3))+Math.abs(i%3-j%3)===1;
  let D=null;const table=()=>{if(D)return D;D=new Map();const g="123456780";D.set(g,0);let q=[g];const mv=Array.from({length:9},(_,i)=>[...Array(9).keys()].filter((j)=>near(i,j)));while(q.length){const nx=[];for(const t of q){const z=t.indexOf("0"),d=D.get(t)+1;for(const j of mv[z]){const a=t.split("");a[z]=a[j];a[j]="0";const u=a.join("");if(!D.has(u)){D.set(u,d);nx.push(u)}}}q=nx}return D};
  const draw=()=>{const mt=s.filter((v,i)=>v&&v!==i+1).length,m=s.reduce((a,v,i)=>a+md(v,i),0);if(D)star=D.get(s.join(""));
    b.innerHTML=`<div class="pz"><div class="grid9" dir="ltr">${s.map((v,i)=>`<button type="button" data-i="${i}" class="${v===0?"e":v===i+1?"ok":""}" ${v===0?"disabled":""} aria-label="אריח ${v}">${v||""}${v?`<small>${md(v,i)}</small>`:""}</button>`).join("")}</div><div class="hv"><div><b>${mt}</b>${L("h<sup>MT</sup>")} אריחים לא במקום</div><div><b>${m}</b>${L("h<sup>MD</sup>")} סכום מרחקי מנהטן</div><div><b>${star??"?"}</b>${L("h*")} המרחק האמיתי</div><p class="hint">המספר הקטן על כל אריח הוא המרחק שלו ממקומו. מהלכים: ${n}</p><div class="ctl"><button type="button" class="btn go" data-a="star">חשב ${L("h*")}</button><button type="button" class="btn" data-a="mix">ערבוב</button><button type="button" class="btn" data-a="re">הלוח מהסיכום</button></div></div></div>`};
  b.addEventListener("click",(e)=>{const t=e.target.closest("button");if(!t)return;if(t.dataset.i){const i=+t.dataset.i,z=s.indexOf(0);if(near(i,z)){s[z]=s[i];s[i]=0;n++;draw()}}else if(t.dataset.a==="star"){table();draw()}else{if(t.dataset.a==="re")s=S0.slice();else for(let k=0;k<40;k++){const z=s.indexOf(0),o=[...Array(9).keys()].filter((j)=>near(z,j)),j=o[Math.floor(Math.random()*o.length)];s[z]=s[j];s[j]=0}n=0;draw()}});
  draw()});

/* ---------- Hill climbing ---------- */
safe("hill",()=>{
  const b=box("lab-hill"),H=[6,5,4,3,4,5,4,3,2,1,0,2],st=0;
  const hc=()=>{const F=[{at:st,seen:[],m:`מתחילים במצב 0, h=${H[st]}`}];let c=st;for(let k=0;k<9;k++){if(H[c]===0){F.push({at:c,seen:[],m:"מטרה!"});break}const o=[c-1,c+1].filter((x)=>x>=0&&x<H.length);o.sort((x,y)=>H[x]-H[y]);const stuck=H[o[0]]>=H[c];c=o[0];F.push({at:c,seen:[],m:stuck?`כל השכנים גרועים יותר. היינו במינימום לוקאלי, ונאלצנו לעלות ל-h=${H[c]}. בצעד הבא נחזור לשם.`:`עברנו לשכן הכי טוב, h=${H[c]}`})}if(H[c])F.push({at:c,seen:[],m:"לולאה: יוצאים מהעמק וחוזרים אליו שוב ושוב. אין פתרון."});return F};
  const ehc=()=>{const F=[{at:st,seen:[],m:`מתחילים במצב 0, h=${H[st]}`}];let c=st;while(H[c]>0){let q=[c],cl=new Set(),f=null;while(q.length){const x=q.shift();if(cl.has(x))continue;cl.add(x);if(H[x]<H[c]){f=x;break}F.push({at:c,seen:[...cl],m:`improve: BFS מ-h=${H[c]}, בדקנו מצב ${x} (h=${H[x]}), לא טוב יותר`});q.push(...[x-1,x+1].filter((y)=>y>=0&&y<H.length))}if(f==null)break;c=f;F.push({at:c,seen:[],m:`נמצא מצב טוב יותר: ${c}, h=${H[c]}`})}F.push({at:c,seen:[],m:"הגענו למטרה, h=0."});return F};
  b.innerHTML=seg("a",[["hc","Hill Climbing"],["ehc","Enforced HC"]],"hc")+`<div class="pl"></div><p class="msg" aria-live="polite"></p><div class="hills" dir="ltr"></div>`;
  const set=player(b.querySelector(".pl"),(f)=>{b.querySelector(".msg").textContent=f.m;b.querySelector(".hills").innerHTML=H.map((h,i)=>`<div class="${i===f.at?"at":f.seen.includes(i)?"sn":""} ${h===0?"gl":""}"><i style="height:${h*20+4}px"></i><span>${h}</span></div>`).join("")});
  onSeg(b,"a",(v)=>set(v==="hc"?hc():ehc()));set(hc())});

/* ---------- משאית STRIPS ---------- */
safe("truck",()=>{
  const b=box("lab-truck"),A={LoadA:[["PA","TA"],["PT"],["PA"]],LoadB:[["PB","TB"],["PT"],["PB"]],UnloadA:[["PT","TA"],["PA"],["PT"]],UnloadB:[["PT","TB"],["PB"],["PT"]],DriveAB:[["TA"],["TB"],["TA"]],DriveBA:[["TB"],["TA"],["TB"]]};
  const N={PA:"החבילה ב-A",PB:"החבילה ב-B",PT:"החבילה על המשאית",TA:"המשאית ב-A",TB:"המשאית ב-B"};let s=new Set(["PA","TA"]),log=[],rel=false;const sub=(x)=>L(x[0]+"<sub>"+x[1]+"</sub>");
  b.innerHTML=`<label class="tg"><input type="checkbox" id="truck-rel"> הרפיה: להתעלם מ-del</label><div class="t"></div>`;
  const draw=()=>{b.querySelector(".t").innerHTML=`<div class="bulbs">${Object.keys(N).map((k)=>`<div class="${s.has(k)?"on":""}"><b>${sub(k)}</b>${N[k]}</div>`).join("")}</div><div class="acts">${Object.entries(A).map(([k,[p,a,d]])=>`<button type="button" class="btn" data-a="${k}" ${p.every((x)=>s.has(x))?"":"disabled"}><b>${L(k)}</b><small>pre ${p.map(sub).join(" ")} · add ${a.map(sub).join(" ")} · del ${rel?"∅":d.map(sub).join(" ")}</small></button>`).join("")}</div><p class="msg" aria-live="polite">${s.has("PB")?`<b class="grn">המטרה הושגה</b> אחרי ${log.length} פעולות. `:""}${log.length?"התוכנית: "+L(log.join(", ")):"בחרי פעולה. אפורה = תנאי הקדם לא מתקיימים."}</p><button type="button" class="btn" data-a="re">איפוס</button>`};
  b.addEventListener("click",(e)=>{const t=e.target.closest("[data-a]");if(!t)return;const k=t.dataset.a;if(k==="re"){s=new Set(["PA","TA"]);log=[]}else{const[,a,d]=A[k];if(!rel)d.forEach((x)=>s.delete(x));a.forEach((x)=>s.add(x));log.push(k)}draw()});
  $("truck-rel").addEventListener("change",(e)=>{rel=e.target.checked;s=new Set(["PA","TA"]);log=[];draw()});draw()});

/* ---------- RPG ---------- */
safe("rpg",()=>{
  const b=box("lab-rpg"),V="abcdefgh".split(""),AC=[["a1","a","bc"],["a2","ac","d"],["a3","bc","e"],["a4","b","f"],["a5","d","ef"],["a6","d","g"]],G="cdefg".split("");
  const Pl=[new Set(["a"])],Al=[];for(let i=0;i<3;i++){const ac=AC.filter((x)=>[...x[1]].every((p)=>Pl[i].has(p)));Al.push(ac);const n=new Set(Pl[i]);ac.forEach((x)=>[...x[2]].forEach((p)=>n.add(p)));Pl.push(n)}
  const costs=(m)=>{const P=[{a:0}],C=[];for(let i=0;i<3;i++){const c={},n={...P[i]};for(const[k,p,a]of Al[i]){const v=[...p].map((x)=>P[i][x]);c[k]=1+(m==="max"?Math.max(...v):v.reduce((x,y)=>x+y,0));for(const q of a)n[q]=Math.min(n[q]??1e9,c[k])}C.push(c);P.push(n)}return{P,C}};
  const X=(l)=>30+l*150,Y=(v)=>28+V.indexOf(v)*42,AY=(i)=>50+i*42;
  const svg=(o)=>{let e="";for(let l=0;l<=3;l++){for(const v of V){if(l<3)e+=`<path class="ln thin ${o.me?.has(`i${l}${v}`)?"onp":""}" d="M${X(l)+15} ${Y(v)}H${X(l+1)-15}"/>`}if(l<3)for(const[k,p,a]of Al[l]){const i=+k[1]-1,y=AY(i),x=X(l)+75,on=o.me?.has(`a${l}${k}`);for(const q of p)e+=`<path class="ln thin ${on?"onp":""}" d="M${X(l)+15} ${Y(q)}L${x-13} ${y}"/>`;for(const q of a)e+=`<path class="ln thin ${on&&o.me.has(`p${l+1}${q}`)?"onp":""}" d="M${x+13} ${y}L${X(l+1)-15} ${Y(q)}"/>`}}
    for(const g of G)e+=`<path class="ln thin" d="M${X(3)+15} ${Y(g)}L${X(3)+72} ${Y("e")}"/>`;
    for(let l=0;l<=3;l++){for(const v of V){const has=Pl[l].has(v),val=o.lp>=l&&has&&o.P?o.P[l][v]:null;e+=`<circle class="nd ${has?(o.me?.has(`p${l}${v}`)?"cur":"lit"):"off"}" cx="${X(l)}" cy="${Y(v)}" r="15"/><text x="${X(l)}" y="${Y(v)+5}" text-anchor="middle" class="tk">${val??v}</text>`}if(l<3)for(const[k]of Al[l]){const i=+k[1]-1,on=o.me?.has(`a${l}${k}`);e+=`<rect class="nd ${on?"cur":"act"}" x="${X(l)+61}" y="${AY(i)-13}" width="28" height="26"/><text x="${X(l)+75}" y="${AY(i)+5}" text-anchor="middle" class="tk">${o.la>=l&&o.C?o.C[l][k]:k}</text>`}}
    e+=`<rect class="nd gg" x="${X(3)+72}" y="${Y("e")-16}" width="36" height="32"/><text x="${X(3)+90}" y="${Y("e")+5}" text-anchor="middle" class="tw2">${o.g??"G"}</text>`;return `<svg viewBox="0 0 600 350" style="min-width:560px" role="img" aria-label="גרף תכנון רפוי">${e}</svg>`};
  const fwd=(m)=>{const{P,C}=costs(m),nm=m==="max"?"המקסימום":"הסכום",F=[{lp:-1,la:-1,m:"הגרף בנוי. עכשיו מחשבים עלויות משמאל לימין."},{lp:0,la:-1,P,C,m:"שכבה P0: רק a נכון, עלות 0."}];for(let l=0;l<3;l++){F.push({lp:l,la:l,P,C,m:`פעולות שכבה ${l}: ${nm} של תנאי הקדם, ועוד 1.`});F.push({lp:l+1,la:l,P,C,m:`עובדות שכבה ${l+1}: המינימום מבין הדרכים להשיג כל עובדה.`})}const v=G.map((g)=>P[3][g]);F.push({lp:3,la:2,P,C,g:m==="max"?Math.max(...v):v.reduce((a,c)=>a+c,0),m:m==="max"?`המטרה: max(${v.join(", ")}) = 3. זו h_max.`:`המטרה: ${v.join("+")} = 11. זו h_add.`});return F};
  const ff=()=>{const me=new Set(),F=[{lp:-1,la:-1,me:new Set(),m:"מתחילים מהמטרה והולכים אחורה."}];let need=new Set(G);need.forEach((g)=>me.add("p3"+g));F.push({lp:-1,la:-1,me:new Set(me),m:"מסמנים את כל אטומי המטרה בשכבה האחרונה: c, d, e, f, g."});let acts=[];
    for(let l=2;l>=0;l--){const nx=new Set(),now=[];for(const g of need){if(Pl[l].has(g)){nx.add(g);me.add(`i${l}${g}`)}else{const a=Al[l].find((x)=>x[2].includes(g));if(!now.includes(a[0])){now.push(a[0]);me.add(`a${l}${a[0]}`)}[...a[1]].forEach((p)=>nx.add(p))}}nx.forEach((p)=>me.add(`p${l}${p}`));acts.push(...now);need=nx;F.push({lp:-1,la:-1,me:new Set(me),m:`שכבה ${l}: מה שכבר דלק קודם מגיע ב-idle arc בחינם. לשאר צריך את ${now.join(", ")}.`})}
    F.push({lp:-1,la:-1,me,g:acts.length,m:`נבחרו ${acts.length} פעולות: ${acts.sort().join(", ")}. לכן h_FF = ${acts.length}. (הרפויה האופטימלית: a1, a2, a5, a6, כלומר h⁺ = 4.)`});return F};
  b.innerHTML=`<p class="hint">הפעולות: ${AC.map(([k,p,a])=>L(`${k}: ${[...p].join(",")} → ${[...a].join(",")}`)).join(" · ")}. המטרה: ${L("c, d, e, f, g")}.</p>`+seg("m",[["max",L("h<sub>max</sub>")],["add",L("h<sub>add</sub>")],["ff",L("h<sub>FF</sub>")]],"max")+`<div class="pl"></div><p class="msg" aria-live="polite"></p><div class="scroll sv"></div>`;
  const set=player(b.querySelector(".pl"),(f)=>{b.querySelector(".msg").innerHTML=f.m.replace(/h_(\w+)/g,"<bdi>h<sub>$1</sub></bdi>");b.querySelector(".sv").innerHTML=svg(f)});
  onSeg(b,"m",(v)=>set(v==="ff"?ff():fwd(v)));set(fwd("max"))});

/* ---------- מלכות ---------- */
const board=(n,q,o={})=>`<div class="bd" dir="ltr" style="--n:${n}">${Array.from({length:n*n},(_,k)=>{const r=Math.floor(k/n),c=k%n,h=q[c]===r;return `<div class="${(r+c)%2?"dk":""} ${o.c===c&&o.r===r?(o.bad?"no":"yes"):""} ${h&&o.att?.has(c)?"no":""}">${h||(o.c===c&&o.r===r)?"♛":o.nums&&o.nc===c?`<small>${o.nums[r]}</small>`:""}</div>`}).join("")}</div>`;
const hit=(q,c,r)=>q.some((x,i)=>x>=0&&i!==c&&(x===r||Math.abs(x-r)===Math.abs(i-c)));
safe("q",()=>{
  const b=box("lab-q");
  const run=(n)=>{const F=[{q:Array(n).fill(-1),m:"לוח ריק."}],q=Array(n).fill(-1);let tries=0;
    const rec=(c)=>{if(c===n){F.push({q:q.slice(),m:`פתרון! אחרי ${tries} בדיקות.`});return true}for(let r=0;r<n;r++){tries++;if(hit(q.slice(0,c),c,r)){F.push({q:q.slice(),c,r,bad:1,m:`עמודה ${c+1}, שורה ${r+1}: מאוימת.`});continue}q[c]=r;F.push({q:q.slice(),c,r,m:`עמודה ${c+1}, שורה ${r+1}: פנוי, מציבים.`});if(rec(c+1))return true;q[c]=-1;F.push({q:q.slice(),m:`אין המשך חוקי. backtrack: מסירים את המלכה מעמודה ${c+1}.`})}return false};
    if(!rec(0))F.push({q:Array(n).fill(-1),m:`נוסו כל האפשרויות (${tries} בדיקות). אין פתרון.`});return F};
  b.innerHTML=seg("n",[["3","3"],["4","4"],["5","5"],["6","6"]],"4")+`<div class="pl"></div><p class="msg" aria-live="polite"></p><div class="bb"></div>`;
  const set=player(b.querySelector(".pl"),(f)=>{b.querySelector(".msg").textContent=f.m;b.querySelector(".bb").innerHTML=board(f.q.length,f.q,f)});
  onSeg(b,"n",(v)=>set(run(+v)));set(run(4))});
safe("rep",()=>{
  const b=box("lab-rep"),n=8;let q,k,last;const cnt=(c,r)=>q.filter((x,i)=>i!==c&&(x===r||Math.abs(x-r)===Math.abs(i-c))).length;
  const att=()=>new Set(q.map((r,c)=>cnt(c,r)?c:-1).filter((x)=>x>=0));const tot=()=>q.reduce((a,r,c)=>a+cnt(c,r),0)/2;
  const neu=()=>{q=Array.from({length:n},()=>Math.floor(Math.random()*n));k=0;last="השמה מלאה ואקראית."};
  const step=()=>{const a=[...att()];if(!a.length)return;const c=a[Math.floor(Math.random()*a.length)],v=q.map((_,r)=>cnt(c,r)),m=Math.min(...v),o=v.map((x,i)=>x===m?i:-1).filter((x)=>x>=0),r=o[Math.floor(Math.random()*o.length)];last=`המלכה בעמודה ${c+1}: עוברת לשורה ${r+1} עם ${m} קונפליקטים.`;q[c]=r;k++};
  const draw=()=>{const t=tot();b.innerHTML=`<div class="ctl"><button type="button" class="btn go" data-k="s" ${t?"":"disabled"}>תיקון אחד</button><button type="button" class="btn" data-k="m" ${t?"":"disabled"}>עד 50 תיקונים</button><button type="button" class="btn" data-k="n">לוח חדש (restart)</button></div><p class="msg" aria-live="polite">${last} ${t?`זוגות מאיימים: ${t}. תיקונים: ${k}.`:`<b class="grn">אין קונפליקטים. נפתר ב-${k} תיקונים.</b>`}</p>`+board(n,q,{att:att()})};
  b.addEventListener("click",(e)=>{const x=e.target.dataset?.k;if(!x)return;if(x==="n")neu();if(x==="s")step();if(x==="m")for(let i=0;i<50&&tot();i++)step();draw()});neu();draw()});

/* ---------- אוסטרליה ---------- */
safe("aus",()=>{
  const b=box("lab-aus"),P={WA:[60,120],NT:[160,55],SA:[180,155],Q:[290,60],NSW:[320,155],V:[250,230],T:[370,245]},EG=[["WA","NT"],["WA","SA"],["NT","SA"],["NT","Q"],["SA","Q"],["SA","NSW"],["SA","V"],["Q","NSW"],["NSW","V"]],CN={R:"אדום",G:"ירוק",B:"כחול"},vs=Object.keys(P);
  const nb=(v)=>EG.flatMap(([a,c])=>a===v?[c]:c===v?[a]:[]);let A=[],sel="WA",mode="fc";
  const calc=()=>{const D={};vs.forEach((v)=>D[v]=["R","G","B"]);for(const[v,h]of A){D[v]=D[v].includes(h)?[h]:[];if(mode==="fc")nb(v).forEach((u)=>{if(!A.some((x)=>x[0]===u))D[u]=D[u].filter((x)=>x!==h)});else{let Q=EG.flatMap(([a,c])=>[[a,c],[c,a]]);while(Q.length&&vs.every((z)=>D[z].length)){const[x,y]=Q.shift(),k=D[x].filter((p)=>D[y].some((r)=>r!==p));if(k.length<D[x].length){D[x]=k;nb(x).forEach((w)=>Q.push([w,x]))}}}}return D};
  b.innerHTML=seg("m",[["fc","Forward Checking"],["ac","AC-3"]],"fc")+`<div class="r"></div>`;
  const draw=()=>{const D=calc(),as=Object.fromEntries(A),dead=vs.filter((v)=>!D[v].length);
    b.querySelector(".r").innerHTML=`<div class="scroll"><svg viewBox="0 0 440 285" style="min-width:380px;max-width:560px" role="group" aria-label="גרף המדינות">${EG.map(([x,y])=>`<path class="ln" d="M${P[x]}L${P[y]}"/>`).join("")}${vs.map((v)=>`<g data-v="${v}" tabindex="0" role="button" aria-label="${v}"><circle class="nd c${as[v]||""} ${sel===v?"sel":""} ${D[v].length?"":"dead"}" cx="${P[v][0]}" cy="${P[v][1]}" r="24"/><text class="${as[v]?"tw2":""}" x="${P[v][0]}" y="${P[v][1]+5}" text-anchor="middle">${v}</text>${["R","G","B"].map((c,i)=>`<circle class="dot ${D[v].includes(c)?"c"+c:"x"}" cx="${P[v][0]-13+i*13}" cy="${P[v][1]+34}" r="5"/>`).join("")}</g>`).join("")}</svg></div><div class="ctl"><span>לצבוע את <b>${sel}</b>:</span>${["R","G","B"].map((c)=>`<button type="button" class="btn sw c${c}" data-c="${c}" ${as[sel]||!D[sel].includes(c)||dead.length?"disabled":""}>${CN[c]}</button>`).join("")}<button type="button" class="btn" data-c="u" ${A.length?"":"disabled"}>ביטול אחרון</button><button type="button" class="btn" data-c="r">איפוס</button><button type="button" class="btn" data-c="d">הדוגמה: WA אדום, Q ירוק</button></div><p class="msg" aria-live="polite">${dead.length?`<b class="red">Dead end:</b> ל-${dead.join(", ")} לא נשאר ערך. backtrack.`:A.length===7?`<b class="grn">כל המפה צבועה!</b>`:`MRV: המשתנה הבא המומלץ: <b>${vs.filter((v)=>!as[v]).sort((x,y)=>D[x].length-D[y].length||nb(y).filter((u)=>!as[u]).length-nb(x).filter((u)=>!as[u]).length)[0]}</b>. העיגולים הקטנים הם L(v).`}</p>`};
  const pick=(e)=>{const g=e.target.closest("g[data-v]");if(g){sel=g.dataset.v;draw();return true}};
  b.addEventListener("keydown",(e)=>{if((e.key==="Enter"||e.key===" ")&&e.target.closest("g[data-v]")){e.preventDefault();const v=e.target.closest("g[data-v]").dataset.v;pick(e);b.querySelector(`g[data-v=${v}]`).focus()}});
  b.addEventListener("click",(e)=>{if(pick(e))return;const c=e.target.dataset?.c;if(!c)return;if(c==="u")A.pop();else if(c==="r")A=[];else if(c==="d"){A=[["WA","R"],["Q","G"]];sel="V"}else A.push([sel,c]);draw()});
  onSeg(b,"m",(v)=>{mode=v;draw()});draw()});

/* ---------- R ---------- */
safe("r",()=>{
  const b=box("lab-r"),K=["אדום","ירוק","כחול"];
  const run=(useR)=>{const F=[{R:[],O:[],m:"סדר ההיוריסטיקה: אדום, ירוק, כחול."}];let R=[],O=[];for(const c of K){(useR?R:O).unshift(c);F.push({R:R.slice(),O:O.slice(),m:`דוחפים ${c} ל-${useR?"R":"OPEN"}.`})}while(R.length){const c=R.shift();O.unshift(c);F.push({R:R.slice(),O:O.slice(),m:`מעבירים ${c} מ-R ל-OPEN.`})}const t=O[0];F.push({R,O,top:1,m:`Pop מ-OPEN: ${t}. ${useR?"בדיוק הבחירה הראשונה של ההיוריסטיקה.":"זו הבחירה האחרונה של ההיוריסטיקה, הסדר התהפך."}`});return F};
  b.innerHTML=seg("m",[["1","עם R"],["0","בלי R"]],"1")+`<div class="pl"></div><p class="msg" aria-live="polite"></p><div class="stk"></div>`;
  const col=(n,a,t)=>`<div><b>${L(n)}</b><div class="stx">${a.map((c,i)=>`<span class="${t&&!i?"yes":""}">${c}</span>`).join("")||"<em>ריקה</em>"}</div></div>`;
  const set=player(b.querySelector(".pl"),(f)=>{b.querySelector(".msg").textContent=f.m;b.querySelector(".stk").innerHTML=col("R",f.R)+col("OPEN",f.O,f.top)});
  onSeg(b,"m",(v)=>set(run(v==="1")));set(run(true))});

/* ---------- B&B ---------- */
safe("bnb",()=>{
  const b=box("lab-bnb"),W=[["B","C",3],["C","D",2],["B","D",1]],vs=["B","C","D"],nm={r:"אדום",b:"כחול"};
  const B=(a)=>W.reduce((s,[x,y,w])=>s+(a[x]&&a[x]===a[y]?w:0),0),str=(a)=>Object.keys(a).length?vs.filter((v)=>a[v]).map((v)=>`${v}=${nm[a[v]]}`).join(", "):"השמה ריקה";
  const F=[];let O=[{a:{},b:0}],best=1e9,nb=null,pr=0;const snap=(m,cur)=>F.push({O:O.slice(),best,nb,pr,m,cur});
  snap("OPEN מכיל רק את השורש. Best = ∞.");
  while(O.length){O.sort((x,y)=>x.b-y.b||Object.keys(y.a).length-Object.keys(x.a).length);const n=O.shift();
    if(Object.keys(n.a).length===3){if(n.b<best){best=n.b;nb=n.a;snap(`${str(n.a)}: פתרון מלא בעלות ${n.b}. זה ה-Best החדש.`,n)}else{pr++;snap(`${str(n.a)}: מלא, אבל עלות ${n.b} לא טובה מ-Best. נזרק.`,n)}continue}
    let add=0,cut=0;for(const v of vs)if(!n.a[v])for(const h of["r","b"]){const a={...n.a,[v]:h},c=B(a);if(c<best){O.push({a,b:c});add++}else{cut++;pr++}}
    snap(`פיתחנו: ${str(n.a)} (B=${n.b}). נכנסו ${add} בנים, נגזמו ${cut}.`,n)}
  snap(`OPEN ריק. הפתרון: ${str(nb)}, עלות ${best}. מפרים רק את האילוץ הזול.`);
  b.innerHTML=`<p class="hint">עלות אם שתי המדינות באותו צבע: ${W.map(([x,y,w])=>L(`${x}–${y}: ${w}`)).join(" · ")}. B(n) = סכום ההפרות עד כה, וזה חסם תחתון כי הפרות רק מתווספות.</p><div class="pl"></div><p class="msg" aria-live="polite"></p><div class="hv3"></div><div class="open"></div>`;
  player(b.querySelector(".pl"),(f)=>{b.querySelector(".msg").textContent=f.m;b.querySelector(".hv3").innerHTML=`<div><b>${f.best>1e8?"∞":f.best}</b>Best</div><div><b>${f.O.length}</b>ב-OPEN</div><div><b>${f.pr}</b>נגזמו</div>`;const o=f.O.slice().sort((x,y)=>x.b-y.b);b.querySelector(".open").innerHTML="<b>OPEN</b>: "+(o.slice(0,8).map((n)=>`<span class="chip">${str(n.a)} · ${L("B="+n.b)}</span>`).join("")||"ריק")+(o.length>8?` ועוד ${o.length-8}`:"")})(F)});

/* ---------- PSP ---------- */
safe("pop",()=>{
  const b=box("lab-pop"),N={s:[70,150,"*start*"],c:[230,50,"C → Table"],b:[300,150,"B → C"],a:[440,245,"A → B"],e:[560,150,"*end*"]};
  const F=[
   {n:"se",l:[],o:[],g:["on(a,b) עבור end","on(b,c) עבור end"],m:"הצומת ההתחלתי (π₀, A₀). שני פגמים פתוחים: תנאי המטרה."},
   {n:"sea",l:["ae:on(a,b)"],o:[],g:["on(b,c) עבור end","clear(a) עבור A→B","clear(b) עבור A→B"],m:"הפגם on(a,b): מוסיפים פעולה חדשה, A→B, עם causal link ל-end. תנאי הקדם שלה נכנסים ל-Agenda."},
   {n:"seab",l:["ae:on(a,b)","be:on(b,c)"],o:[],g:["clear(a) עבור A→B","clear(b) עבור A→B","clear(b), clear(c) עבור B→C"],m:"הפגם on(b,c): מוסיפים B→C."},
   {n:"seabc",l:["ae:on(a,b)","be:on(b,c)","ca:clear(a)"],o:[],g:["clear(b) עבור A→B","clear(b), clear(c) עבור B→C","clear(c) עבור C→Table"],m:"הפגם clear(a): C יושב על a. מוסיפים C→Table, שמפנה את a."},
   {n:"seabc",l:["ae:on(a,b)","be:on(b,c)","ca:clear(a)","sb:clear(b), clear(c)","sc:clear(c)","sa:clear(b)"],o:[],g:["איום: A→B הורסת clear(b) ש-B→C צריכה","איום: B→C הורסת clear(c) ש-C→Table צריכה"],m:"את שאר התנאים *start* כבר מספקת: משתמשים בפעולה קיימת. אבל עכשיו נוצרו שני קשרים לא בטוחים."},
   {n:"seabc",l:["ae:on(a,b)","be:on(b,c)","ca:clear(a)","sb:clear(b), clear(c)","sc:clear(c)","sa:clear(b)"],o:["ba"],g:["איום: B→C הורסת clear(c) ש-C→Table צריכה"],m:"איום ראשון: מסדרים את A→B אחרי B→C. (לפני *start* אי אפשר.)"},
   {n:"seabc",l:["ae:on(a,b)","be:on(b,c)","ca:clear(a)","sb:clear(b), clear(c)","sc:clear(c)","sa:clear(b)"],o:["ba","cb"],g:[],m:"איום שני: B→C אחרי C→Table. ה-Agenda ריקה, והתוכנית וואלידית: C לשולחן, B על C, A על B."}];
  b.innerHTML=`<div class="pl"></div><p class="msg" aria-live="polite"></p><div class="scroll sv"></div><p class="key2"><span><i class="lk"></i><bdi>causal link</bdi></span> <span><i class="ok2"></i><bdi>order link</bdi> (קו מקווקו)</span></p><div class="open"></div>`;
  const ln=(x,y,c,t,k)=>{const p=N[x],q=N[y],bend={se:0,sb:0,sa:40,sc:-20,ae:20,be:0,ca:62,ba:-14,cb:-14}[x+y]||0,mx=(p[0]+q[0])/2+(x+y==="ca"?130:0),my=(p[1]+q[1])/2+(x+y==="ca"?0:bend);const cut=(P,tx,ty)=>{const dx=tx-P[0],dy=ty-P[1],s=Math.min(48/Math.max(1,Math.abs(dx)),19/Math.max(1,Math.abs(dy)));return[P[0]+dx*s,P[1]+dy*s]};const A1=cut(p,mx,my),A2=cut(q,mx,my);const T=x+y==="ca"?[378,100]:[(A1[0]+2*mx+A2[0])/4,(A1[1]+2*my+A2[1])/4-5];return `<path class="ln ${c}" d="M${A1}Q${mx} ${my} ${A2}" marker-end="url(#pa)"/>`+(t?`<text class="dst" x="${T[0]}" y="${T[1]}" text-anchor="middle">${t}</text>`:"")};
  player(b.querySelector(".pl"),(f)=>{b.querySelector(".msg").textContent=f.m;b.querySelector(".sv").innerHTML=`<svg viewBox="0 0 640 290" style="min-width:600px" role="img" aria-label="התוכנית החלקית"><defs><marker id="pa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>${f.l.map((x)=>ln(x[0],x[1],"bl",x.slice(3))).join("")}${f.o.map((x)=>ln(x[0],x[1],"rd dash","")).join("")}${[...f.n].map((k)=>`<rect class="nd ${"se".includes(k)?"op":"cur"}" x="${N[k][0]-47}" y="${N[k][1]-18}" width="94" height="36" rx="5"/><text class="tk" x="${N[k][0]}" y="${N[k][1]+5}" text-anchor="middle">${N[k][2]}</text>`).join("")}</svg>`;b.querySelector(".open").innerHTML="<b>Agenda</b>: "+(f.g.map((x)=>`<span class="chip">${x}</span>`).join("")||"<b class='grn'>ריקה</b>")})(F)});

/* ---------- Monte Carlo ---------- */
safe("mc",()=>{
  const b=box("lab-mc"),PI={"1,1":"U","2,1":"L","3,1":"L","4,1":"L","1,2":"U","3,2":"U","1,3":"R","2,3":"R","3,3":"R"},DV={U:[0,1],D:[0,-1],L:[-1,0],R:[1,0]},AR={U:"↑",L:"←",R:"→"};let n=0,sum=0,hist=[];
  const ep=()=>{let x=1,y=1;for(let k=0;k<500;k++){if(x===4&&y===3)return 1;if(x===4&&y===2)return -1;let d=PI[x+","+y];if(Math.random()>.8){const o=["U","D","L","R"].filter((q)=>q!==d);d=o[Math.floor(Math.random()*3)]}const X=x+DV[d][0],Y=y+DV[d][1];if(X>=1&&X<=4&&Y>=1&&Y<=3&&!(X===2&&Y===2)){x=X;y=Y}}return 0};
  const draw=()=>{const w=560,h=150,pts=hist.map((v,i)=>`${(i/Math.max(1,hist.length-1))*(w-50)+42},${h/2-v*60}`).join(" ");b.innerHTML=`<div class="mc"><div class="g43" dir="ltr">${[3,2,1].map((y)=>[1,2,3,4].map((x)=>`<div class="${x===2&&y===2?"wall":x===4&&y===3?"pl1":x===4&&y===2?"mi1":""}">${x===4&&y===3?"+1":x===4&&y===2?"−1":AR[PI[x+","+y]]||""}</div>`).join("")).join("")}</div><div><div class="ctl">${[1,10,100,1000].map((k)=>`<button type="button" class="btn ${k===10?"go":""}" data-n="${k}">${k===1?"הרצה אחת":k+" הרצות"}</button>`).join("")}<button type="button" class="btn" data-n="0">איפוס</button></div><p class="msg" aria-live="polite">${n?`אחרי ${n} הרצות, הממוצע ב-(1,1): <b>${L((sum/n).toFixed(3))}</b>`:"עוד לא הרצנו."}</p></div></div><div class="scroll"><svg viewBox="0 0 ${w} ${h}" style="min-width:420px" role="img" aria-label="הממוצע לאורך ההרצות"><path class="ln thin" d="M42 15V135M42 75H550"/><text x="34" y="20" text-anchor="end" class="dst">1</text><text x="34" y="80" text-anchor="end" class="dst">0</text><text x="34" y="138" text-anchor="end" class="dst">−1</text><polyline class="ln onp" points="${pts}"/></svg></div>`};
  b.addEventListener("click",(e)=>{const k=e.target.dataset?.n;if(k==null)return;if(k==="0"){n=0;sum=0;hist=[]}else for(let i=0;i<+k;i++){sum+=ep();n++;hist.push(sum/n)}if(hist.length>1200)hist=hist.filter((_,i)=>i%2===0);draw()});draw()});

/* ---------- Bayes ---------- */
safe("bayes",()=>{
  const b=box("lab-bayes"),vs=["C","T","R"],nm={C:"קר (C)",T:"טמפרטורה (T)",R:"גשם (R)"};let ev={C:"?",T:"1",R:"0"},Q="C",pc=.2,pt=.5;const CP={"11":.9,"01":0,"10":.3,"00":0};
  b.innerHTML=`<div class="evs">${vs.map((v)=>`<div><b>${nm[v]}</b>${seg("e"+v,[["?","לא ידוע"],["1","true"],["0","false"]],ev[v])}</div>`).join("")}<div><b>שואלים על</b>${seg("q",vs.map((v)=>[v,v]),Q)}</div></div><label class="rng">P(C) = <b id="bpc">0.2</b><input type="range" id="bay-pc" min="0" max="1" step="0.05" value="0.2" aria-label="P(C)"></label><label class="rng">P(T) = <b id="bpt">0.5</b><input type="range" id="bay-pt" min="0" max="1" step="0.05" value="0.5" aria-label="P(T)"></label><div class="o"></div>`;
  const f=(x)=>+x.toFixed(4);
  const draw=()=>{const o=b.querySelector(".o");const E1={...ev};if(E1[Q]!=="?"){E1[Q]="?"}const rows=[];let s={1:0,0:0};for(const c of[1,0])for(const t of[1,0])for(const r of[1,0]){const p=(c?pc:1-pc)*(t?pt:1-pt)*(r?CP[`${c}${t}`]:1-CP[`${c}${t}`]),v={C:c,T:t,R:r},on=vs.every((x)=>E1[x]==="?"||+E1[x]===v[x]);if(on)s[v[Q]]+=p;rows.push([c,t,r,p,on,v[Q]])}
    const z=s[1]+s[0],e=vs.filter((x)=>E1[x]!=="?").map((x)=>(E1[x]==="1"?"":"¬")+x).join(","),hid=vs.filter((x)=>x!==Q&&E1[x]==="?");
    o.innerHTML=`<p class="msg" aria-live="polite">${z?`<b>${L(`P(${Q}${e?" | "+e:""}) = ${f(s[1])} / ${f(z)} = ${(s[1]/z).toFixed(3)}`)}</b><br>`:"הראיות האלה בלתי אפשריות (הסתברות 0), אז אין מה לנרמל.<br>"}Hidden: ${hid.join(", ")||"אין"}. ${z?`μ = ${L(`1/${f(z)}`)}`:""}${ev[Q]!=="?"?` (מתעלמים מהראיה על ${Q}, כי עליו שואלים.)`:""}</p><table><thead><tr><th>C</th><th>T</th><th>R</th><th>P(C,T,R)</th><th>נספר ל-</th></tr></thead><tbody>${rows.map(([c,t,r,p,on,q])=>`<tr class="${on?"in":"out"}"><td>${c?"T":"F"}</td><td>${t?"T":"F"}</td><td>${r?"T":"F"}</td><td>${f(p)}</td><td>${on?L((q?"":"¬")+Q):"–"}</td></tr>`).join("")}</tbody></table>`};
  vs.forEach((v)=>onSeg(b,"e"+v,(x)=>{ev[v]=x;draw()}));onSeg(b,"q",(x)=>{Q=x;draw()});
  $("bay-pc").addEventListener("input",(e)=>{pc=+e.target.value;$("bpc").textContent=pc;draw()});$("bay-pt").addEventListener("input",(e)=>{pt=+e.target.value;$("bpt").textContent=pt;draw()});draw()});
}
