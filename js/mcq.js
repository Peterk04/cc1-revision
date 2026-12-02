/* MCQ page: pick one of four options. Needs data/cards.js and data/mcq.js. */
const $=s=>document.getElementById(s);
MQ.forEach((m,i)=>{C[i].m=m});
const key=c=>c.c+"|"+c.t+"|"+c.f;
let missed=new Set();
try{missed=new Set(JSON.parse(localStorage.getItem("cc1-mcq-missed")||"[]"))}catch(e){}
const save=()=>{try{localStorage.setItem("cc1-mcq-missed",JSON.stringify([...missed]))}catch(e){}};
const st={chunk:"all",type:"all",samp:false,miss:false,shuf:false};
let deck=[],pos=0,order=[0,1,2,3],picked=null,got=0,mis=0,hist=[];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

const sel=$("chunk");
sel.innerHTML=`<option value="all">All topics (${C.length} questions)</option>`+CH.slice(1).map((n,i)=>`<option value="${i+1}">${i+1}. ${n} (${C.filter(c=>c.c===i+1).length})</option>`).join("");
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;");
function fmt(s){
  const b=t=>esc(t).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");
  let out="",ul=false;
  for(const l of s.split("\n")){
    if(l.startsWith("- ")){if(!ul){out+="<ul>";ul=true}out+="<li>"+b(l.slice(2))+"</li>"}
    else{if(ul){out+="</ul>";ul=false}out+="<p>"+b(l)+"</p>"}
  }
  return out+(ul?"</ul>":"");
}
function newCard(){order=shuffle([0,1,2,3]);picked=null}
function build(){
  deck=C.filter(c=>(st.chunk==="all"||c.c==+st.chunk)&&(st.type==="all"||c.t===st.type)&&(!st.samp||c.s)&&(!st.miss||missed.has(key(c))));
  if(st.shuf)shuffle(deck);
  pos=0;got=0;mis=0;hist=[];newCard();render();
}
function render(){
  $("f-miss").textContent=`Missed (${missed.size})`;
  const card=$("card"),dock=$("dock");
  $("bar").style.width=deck.length?(pos/deck.length*100)+"%":"0";
  if(!deck.length){
    card.className="card done";
    card.innerHTML=`<p>${st.miss?"No missed questions. Nice.":"No questions match these filters."}</p>`;
    dock.innerHTML="";$("count").textContent="0 questions";return;
  }
  if(pos>=deck.length){
    card.className="card done";
    card.innerHTML=`<div class="big">${got} / ${deck.length}</div><p>Right ${got}, wrong ${mis} this round.</p><div class="row">${missed.size?`<button class="pri" id="redo">Redo wrong ones (${missed.size})</button>`:""}<button id="again">Restart this set</button></div>`;
    dock.innerHTML="";$("count").textContent="Round done";
    $("again").onclick=build;
    if($("redo"))$("redo").onclick=()=>{setF("miss",true);setF("samp",false);st.chunk="all";sel.value="all";build()};
    return;
  }
  const c=deck[pos],m=c.m,done=picked!==null;
  $("count").textContent=`${pos+1} / ${deck.length} · ${got} right`;
  const tag=c.s?`<span class="tag s">Sample question</span>`:c.t==="q"?`<span class="tag q">Exam question</span>`:`<span class="tag">Definition</span>`;
  const opts=order.map((o,i)=>{
    let cls="opt";
    if(done){if(o===0)cls+=" right";else if(i===picked)cls+=" wrong";else cls+=" dim"}
    const mark=done&&o===0?"✓":done&&i===picked?"✗":"ABCD"[i];
    return `<button class="${cls}" data-i="${i}" ${done?"disabled":""}><span class="l">${mark}</span><span>${esc(m[o+1])}</span></button>`;
  }).join("");
  card.className="card";
  card.innerHTML=`<div class="meta">${tag}<span>${c.c}. ${esc(CH[c.c])}</span></div>
  <p class="front">${esc(m[0])}</p>
  <div class="opts">${opts}</div>
  ${done?`<div class="back"><p class="why ${order[picked]===0?"ok":"no"}">${order[picked]===0?"Right.":"Not quite."} From the card: <b>${esc(c.f)}</b></p>${fmt(c.b)}<div class="ref">${esc(c.r)}</div></div>`:""}`;
  card.querySelectorAll(".opt").forEach(b=>b.onclick=()=>pick(+b.dataset.i));
  dock.innerHTML=`<button class="back-btn" id="prev" aria-label="Previous question">←</button>`+(done?`<button class="show" id="bnext">Next</button>`:`<button class="wait" disabled>Pick an answer</button>`);
  $("prev").onclick=prev;
  if(done)$("bnext").onclick=next;
}
function pick(i){
  if(picked!==null||pos>=deck.length)return;
  const c=deck[pos],k=key(c),ok=order[i]===0;
  hist.push({pos,ok,had:missed.has(k),order:order.slice(),i});
  picked=i;
  if(ok){got++;missed.delete(k)}else{mis++;missed.add(k)}
  save();render();
}
function next(){if(picked===null)return;pos++;newCard();render();window.scrollTo({top:0})}
function prev(){
  if(!hist.length)return;
  const h=hist.pop();const k=key(deck[h.pos]);
  if(h.ok)got--;else mis--;
  if(h.had)missed.add(k);else missed.delete(k);
  save();pos=h.pos;order=h.order;picked=null;render();
}
function setF(n,v){st[n]=v;$("f-"+n).setAttribute("aria-pressed",String(v))}
sel.onchange=()=>{st.chunk=sel.value;build()};
["all","d","q"].forEach(t=>$("t-"+t).onclick=()=>{st.type=t;["all","d","q"].forEach(x=>$("t-"+x).setAttribute("aria-pressed",String(x===t)));build()});
$("f-samp").onclick=()=>{setF("samp",!st.samp);build()};
$("f-miss").onclick=()=>{setF("miss",!st.miss);build()};
$("f-shuf").onclick=()=>{setF("shuf",!st.shuf);build()};
document.addEventListener("keydown",e=>{
  if(e.target.tagName==="SELECT")return;
  const n="1234".indexOf(e.key),a="abcd".indexOf(e.key.toLowerCase());
  if(picked===null&&(n>=0||a>=0)){pick(n>=0?n:a)}
  else if((e.key==="Enter"||e.key===" ")&&picked!==null){e.preventDefault();next()}
  else if(e.key==="ArrowLeft")prev();
});
build();
