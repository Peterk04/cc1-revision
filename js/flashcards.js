/* Flashcards page: tap to reveal, mark Got it / Missed. Needs data/cards.js. */
const $=s=>document.getElementById(s);
const key=c=>c.c+"|"+c.t+"|"+c.f;
let missed=new Set();
try{missed=new Set(JSON.parse(localStorage.getItem("cc1-missed")||"[]"))}catch(e){}
const save=()=>{try{localStorage.setItem("cc1-missed",JSON.stringify([...missed]))}catch(e){}};
const st={chunk:"all",type:"all",samp:false,miss:false,shuf:false};
let deck=[],pos=0,open=false,got=0,mis=0,hist=[];

const sel=$("chunk");
sel.innerHTML=`<option value="all">All topics (${C.length} cards)</option>`+CH.slice(1).map((n,i)=>`<option value="${i+1}">${i+1}. ${n} (${C.filter(c=>c.c===i+1).length})</option>`).join("");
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
function build(){
  deck=C.filter(c=>(st.chunk==="all"||c.c==+st.chunk)&&(st.type==="all"||c.t===st.type)&&(!st.samp||c.s)&&(!st.miss||missed.has(key(c))));
  if(st.shuf){for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}}
  pos=0;open=false;got=0;mis=0;hist=[];render();
}
function render(){
  $("f-miss").textContent=`Missed (${missed.size})`;
  const card=$("card"),dock=$("dock");
  $("bar").style.width=deck.length?(pos/deck.length*100)+"%":"0";
  if(!deck.length){
    card.className="card done";
    card.innerHTML=`<p>${st.miss?"No missed cards. Nice.":"No cards match these filters."}</p>`;
    dock.innerHTML="";$("count").textContent="0 cards";return;
  }
  if(pos>=deck.length){
    card.className="card done";
    card.innerHTML=`<div class="big">${got} / ${deck.length}</div><p>Got ${got}, missed ${mis} this round.</p><div class="row">${missed.size?`<button class="pri" id="redo">Go over missed (${missed.size})</button>`:""}<button id="again">Restart this set</button></div>`;
    dock.innerHTML="";$("count").textContent="Round done";
    $("again").onclick=build;
    if($("redo"))$("redo").onclick=()=>{setF("miss",true);st.samp=false;$("f-samp").setAttribute("aria-pressed","false");st.chunk="all";sel.value="all";build()};
    return;
  }
  const c=deck[pos];
  $("count").textContent=`${pos+1} / ${deck.length}`;
  const tag=c.s?`<span class="tag s">Sample question</span>`:c.t==="q"?`<span class="tag q">Exam question</span>`:`<span class="tag">Definition</span>`;
  const prompt=c.t==="d"?c.f:c.f;
  card.className="card"+(open?" open":"");
  card.innerHTML=`<div class="meta">${tag}<span>${c.c}. ${esc(CH[c.c])}</span></div>
  <p class="front">${esc(prompt)}</p>
  ${open?`<div class="back">${fmt(c.b)}<div class="ref">${esc(c.r)}</div></div>`:`<div class="hint">${c.t==="d"?"Say the definition out loud, then tap.":"Answer in keywords, then tap."}</div>`}`;
  dock.innerHTML=`<button class="back-btn" id="prev" aria-label="Previous card">←</button>`+(open?`<button class="miss" id="bmiss">Missed it</button><button class="got" id="bgot">Got it</button>`:`<button class="show" id="bshow">Show answer</button>`);
  $("prev").onclick=prev;
  if(open){$("bmiss").onclick=()=>mark(false);$("bgot").onclick=()=>mark(true)}else $("bshow").onclick=reveal;
}
function reveal(){if(pos<deck.length&&!open){open=true;render()}}
function mark(ok){
  const c=deck[pos],k=key(c);
  hist.push({pos,ok,had:missed.has(k)});
  if(ok){got++;missed.delete(k)}else{mis++;missed.add(k)}
  save();pos++;open=false;render();window.scrollTo({top:0});
}
function prev(){
  if(!hist.length)return;
  const h=hist.pop();const k=key(deck[h.pos]);
  if(h.ok)got--;else mis--;
  if(h.had)missed.add(k);else missed.delete(k);
  save();pos=h.pos;open=false;render();
}
$("card").onclick=reveal;
function setF(n,v){st[n]=v;$("f-"+n).setAttribute("aria-pressed",String(v))}
sel.onchange=()=>{st.chunk=sel.value;build()};
["all","d","q"].forEach(t=>$("t-"+t).onclick=()=>{st.type=t;["all","d","q"].forEach(x=>$("t-"+x).setAttribute("aria-pressed",String(x===t)));build()});
$("f-samp").onclick=()=>{setF("samp",!st.samp);build()};
$("f-miss").onclick=()=>{setF("miss",!st.miss);build()};
$("f-shuf").onclick=()=>{setF("shuf",!st.shuf);build()};
document.addEventListener("keydown",e=>{
  if(e.target.tagName==="SELECT")return;
  if(e.key===" "||e.key==="Enter"){e.preventDefault();open?mark(true):reveal()}
  else if(e.key==="1"&&open)mark(false);
  else if(e.key==="2"&&open)mark(true);
  else if(e.key==="ArrowLeft")prev();
});
build();
