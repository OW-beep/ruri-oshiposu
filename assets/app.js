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
  $("#members").innerHTML=g.members.map(([name,reading,handle,xinfo])=>`
    <div class="member-card" data-name="${esc(name)}" tabindex="0" role="button" aria-label="${esc(name)}の詳細">
      <div class="face" aria-hidden="true">${esc([...name][0])}</div>
      <div class="name">${esc(name)}</div><div class="reading">${esc(reading)}</div>
      ${handle?`<div class="handle">@${esc(handle)}</div>`:(xinfo&&xinfo.none?`<div class="unknown">個人X：なし（未公開）</div>`:`<div class="unknown">個人X：不明</div>`)}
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
      <tr><th>個人X</th><td>${handle?`<a href="https://x.com/${esc(handle)}" target="_blank" rel="noopener">@${esc(handle)}</a>`:(xinfo&&xinfo.none?"なし（未公開・2026-12-26調査で確認できず）":"不明（公開情報で確認できていません）")}</td></tr>
      <tr><th>X開設時期</th><td>不明</td></tr>
      ${xinfo&&xinfo.followers?`<tr><th>フォロワー</th><td>${esc(xinfo.followers)}（2026-12-26調査）${xinfo.staff?"／STAFF運用":""}</td></tr>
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
// 楽天検索リンク（アフィリエイトIDが入っていればアフィリエイトURL、空なら通常検索）
function rakutenUrl(keyword){
  const search="https://search.rakuten.co.jp/search/mall/"+encodeURIComponent(keyword)+"/";
  if(!RAKUTEN_AFFILIATE_ID)return search;
  const enc=encodeURIComponent(search);
  return `https://hb.afl.rakuten.co.jp/ichiba/${RAKUTEN_AFFILIATE_ID}/?pc=${enc}&m=${enc}`;
}
// Amazon検索リンク（タグが入っていればアソシエイトURL、空なら通常検索）
function amazonUrl(keyword){
  const base="https://www.amazon.co.jp/s?k="+encodeURIComponent(keyword);
  return AMAZON_ASSOCIATE_TAG?`${base}&tag=${encodeURIComponent(AMAZON_ASSOCIATE_TAG)}`:base;
}
function renderAffiliate(){
  const g=groupById(state.group);
  const kw=RAKUTEN_KEYWORDS[state.group]||RAKUTEN_KEYWORDS.generic;
  $("#affiliate").innerHTML=`
    <span class="pr">PR</span>
    <p>${esc(g.name)}のCD・Blu-ray・グッズは楽天・Amazonで探せます</p>
    <a href="${esc(rakutenUrl(kw))}" target="_blank" rel="nofollow sponsored noopener">楽天で『${esc(kw)}』を探す</a>
    <a href="${esc(amazonUrl(kw))}" target="_blank" rel="nofollow sponsored noopener">Amazonで『${esc(kw)}』を探す</a>`;
}
function renderAll(){renderGroups();renderMembers();renderFilters();renderGraph();renderRecords();renderAffiliate();}
$("#q").addEventListener("input",e=>{state.q=e.target.value.trim();renderRecords();});
renderAll();
