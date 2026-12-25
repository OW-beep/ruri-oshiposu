const state={group:GROUPS[0].id,cat:"すべて",month:"すべて",q:"",member:null};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const groupById=id=>GROUPS.find(g=>g.id===id);

function renderGroups(){
  $("#groupNav").innerHTML=GROUPS.map(g=>
    `<button data-g="${g.id}" class="${g.id===state.group?"active":""}" style="${g.id===state.group?`background:${g.color}`:""}">${esc(g.name)}</button>`).join("");
  document.querySelectorAll("#groupNav button").forEach(b=>b.onclick=()=>{state.group=b.dataset.g;state.member=null;renderAll();});
}
function renderMembers(){
  const g=groupById(state.group);
  $("#memberTitle").textContent=`${g.name}（${g.reading}）メンバー`;
  $("#members").innerHTML=g.members.map(([name,reading,handle])=>`
    <div class="member-card" data-name="${esc(name)}" tabindex="0" role="button" aria-label="${esc(name)}の詳細">
      <div class="face" aria-hidden="true">${esc([...name][0])}</div>
      <div class="name">${esc(name)}</div><div class="reading">${esc(reading)}</div>
      ${handle?`<div class="handle">@${esc(handle)}</div>`:`<div class="unknown">個人X：不明</div>`}
    </div>`).join("");
  document.querySelectorAll(".member-card").forEach(c=>{
    const open=()=>{state.member=c.dataset.name;renderMemberDetail();renderRecords();};
    c.onclick=open;c.onkeydown=e=>{if(e.key==="Enter")open();};
  });
  renderMemberDetail();
}
function renderMemberDetail(){
  const box=$("#memberDetail");const g=groupById(state.group);
  const m=g.members.find(x=>x[0]===state.member);
  if(!m){box.hidden=true;box.innerHTML="";return;}
  const [name,reading,handle,xinfo]=m;
  box.hidden=false;
  box.innerHTML=`
    <h3>${esc(name)}（${esc(reading)}）</h3>
    <table>
      <tr><th>グループ</th><td>${esc(g.name)}</td></tr>
      <tr><th>個人X</th><td>${handle?`<a href="https://x.com/${esc(handle)}" target="_blank" rel="noopener">@${esc(handle)}</a>`:"不明（公開情報で確認できていません）"}</td></tr>
      <tr><th>X開設時期</th><td>不明</td></tr>
      ${xinfo?`<tr><th>フォロワー</th><td>${esc(xinfo.followers)}（2026-12-26調査）${xinfo.staff?"／STAFF運用":""}</td></tr>
      <tr><th>投稿数</th><td>${xinfo.posts.toLocaleString()}件（2026-12-26調査）</td></tr>`:`<tr><th>投稿数</th><td>不明</td></tr>`}
      <tr><th>公式サイト</th><td><a href="${esc(g.official)}" target="_blank" rel="noopener">${esc(g.official)}</a></td></tr>
      <tr><th>Wikipedia</th><td><a href="${esc(g.wiki)}" target="_blank" rel="noopener">${esc(g.name)} - Wikipedia</a></td></tr>
    </table>
    <p>下の記録庫は ${esc(name)} さんの記録だけ表示しています。<button id="clearMember">ぜんぶ見る</button></p>`;
  $("#clearMember").onclick=()=>{state.member=null;renderMemberDetail();renderRecords();};
}
function filtered(){
  return RECORDS.filter(r=>
    r.group===state.group &&
    (state.cat==="すべて"||r.cat===state.cat) &&
    (state.month==="すべて"||r.date.startsWith(state.month)) &&
    (!state.member||r.member===state.member) &&
    (!state.q||(r.title+r.summary+(r.member||"")+r.cat).includes(state.q))
  ).sort((a,b)=>b.date.localeCompare(a.date));
}
function renderFilters(){
  $("#catFilters").innerHTML=["すべて",...CATEGORIES].map(c=>
    `<button data-c="${c}" class="${c===state.cat?"active":""}">${c}</button>`).join("");
  document.querySelectorAll("#catFilters button").forEach(b=>b.onclick=()=>{state.cat=b.dataset.c;renderFilters();renderRecords();});
  const months=[...new Set(RECORDS.filter(r=>r.group===state.group).map(r=>r.date.slice(0,7)))].sort().reverse();
  $("#monthFilters").innerHTML=["すべて",...months].map(m=>
    `<button data-m="${m}" class="${m===state.month?"active":""}">${m==="すべて"?"全期間":m.replace("-","年")+"月"}</button>`).join("");
  document.querySelectorAll("#monthFilters button").forEach(b=>b.onclick=()=>{state.month=b.dataset.m;renderFilters();renderRecords();});
}
function renderGraph(){
  const counts={};
  RECORDS.filter(r=>r.group===state.group).forEach(r=>{const m=r.date.slice(0,7);counts[m]=(counts[m]||0)+1;});
  const months=Object.keys(counts).sort();
  const max=Math.max(1,...Object.values(counts));
  $("#graph").innerHTML=months.length?months.map(m=>`
    <div class="bar-col"><div class="bar-num">${counts[m]}</div>
    <div class="bar" style="height:${Math.round(counts[m]/max*64)}px"></div>
    <div class="bar-label">${m.replace("-","/")}</div></div>`).join("")
    :`<p class="empty">まだ記録がありません</p>`;
}
function renderRecords(){
  const list=filtered();
  $("#records").innerHTML=list.map(r=>`
    <article class="record">
      <div class="meta"><span>${esc(r.date)}</span><span class="cat">${esc(r.cat)}</span>
      <span>${esc(groupById(r.group).name)}${r.member?"・"+esc(r.member):""}</span><span>出典：${esc(r.source)}</span></div>
      <h3>${esc(r.title)}</h3><p>${esc(r.summary)}</p>
      ${r.stats?`<p class="stats">返信 ${r.stats.reply.toLocaleString()}／リポスト ${r.stats.repost.toLocaleString()}／いいね ${r.stats.like.toLocaleString()}（調査時点）</p>`:""}
      <a href="${esc(r.url)}" target="_blank" rel="noopener">元の投稿・お知らせを見る</a>
    </article>`).join("");
  $("#emptyMsg").hidden=list.length>0;
}
function renderAll(){renderGroups();renderMembers();renderFilters();renderGraph();renderRecords();}
$("#q").addEventListener("input",e=>{state.q=e.target.value.trim();renderRecords();});
renderAll();
