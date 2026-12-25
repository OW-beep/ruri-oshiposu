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
      ${PHOTOS[name]?`<img class="face-photo" src="${esc(PHOTOS[name].file)}" alt="${esc(name)}" loading="lazy">`:`<div class="face" aria-hidden="true">${esc([...name][0])}</div>`}
      <div class="name">${YUKARI[name]&&YUKARI[name].approxHex?`<span class="color-dot" style="background:${esc(YUKARI[name].approxHex)}" title="${esc(YUKARI[name].colorName||"")}"></span>`:""}${esc(name)}</div><div class="reading">${esc(reading)}${YUKARI[name]&&YUKARI[name].hometown?`・${esc(YUKARI[name].hometown)}出身`:""}</div>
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
    <h3>${esc(name)}（${esc(reading)}）</h3>${PHOTOS[name]?`<img class="detail-photo" src="${esc(PHOTOS[name].file)}" alt="${esc(name)}"><p class="photo-credit">写真：${esc(PHOTOS[name].author)}（${esc(PHOTOS[name].license)}）<a href="${esc(PHOTOS[name].source)}" target="_blank" rel="noopener">Wikimedia Commons</a></p>`:""}
    <table>
      <tr><th>グループ</th><td>${esc(g.name)}</td></tr>
      <tr><th>個人X</th><td>${handle?`<a href="https://x.com/${esc(handle)}" target="_blank" rel="noopener">@${esc(handle)}</a>`:(xinfo&&xinfo.none?"なし（未公開・2026-12-26調査で確認できず）":"不明（公開情報で確認できていません）")}</td></tr>
      <tr><th>X開設時期</th><td>不明</td></tr>
      ${xinfo&&xinfo.followers?`<tr><th>フォロワー</th><td>${esc(xinfo.followers)}（2026-12-26調査）${xinfo.staff?"／STAFF運用":""}</td></tr>
      <tr><th>投稿数</th><td>${xinfo.posts.toLocaleString()}件（2026-12-26調査）</td></tr>`:`<tr><th>投稿数</th><td>不明</td></tr>`}
      ${(()=>{const y=YUKARI[name];if(!y)return"";const row=(k,v)=>v?`<tr><th>${k}</th><td>${esc(v)}</td></tr>`:"";
      return row("出身地",y.hometown)+row("メンバーカラー",y.colorName||"未発表")+row("愛称",y.nickname)+row("好きなもの・特技",y.likes)+row("代表的な活動",y.works);})()}
      <tr><th>公式サイト</th><td><a href="${esc(g.official)}" target="_blank" rel="noopener">${esc(g.official)}</a></td></tr>
      ${(BLOGS[name]||[]).map(b=>`<tr><th>ブログ・チャンネル</th><td><a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.label)}</a></td></tr>`).join("")}${(BLOGS[g.id]||[]).map(b=>`<tr><th>公式ブログ</th><td><a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.label)}</a></td></tr>`).join("")}<tr><th>Wikipedia</th><td><a href="${esc(g.wiki)}" target="_blank" rel="noopener">${esc(g.name)} - Wikipedia</a></td></tr>
    </table>
    <p>下の記録庫は ${esc(name)} さんの記録だけ表示しています。<button id="clearMember">ぜんぶ見る</button></p>`;
  $("#clearMember").onclick=()=>{state.member=null;renderMemberDetail();renderRecords();};
}
// 検索用に正規化（全角→半角・小文字・カタカナ→ひらがな）
const norm=s=>String(s).normalize("NFKC").toLowerCase()
  .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
function filtered(){
  const words=norm(state.q).split(/\s+/).filter(Boolean);
  return RECORDS.filter(r=>{
    const g=groupById(r.group);
    const m=g.members.find(x=>x[0]===r.member);
    const hay=norm([r.title,r.summary,r.text||"",r.member&&YUKARI[r.member]?[YUKARI[r.member].hometown,YUKARI[r.member].nickname,YUKARI[r.member].colorName].join(" "):"",r.member||"",m?m[1]:"",m&&m[2]?m[2]:"",r.cat,r.date,g.name,g.reading].join(" "));
    return (words.length||r.group===state.group) && // 検索中は全グループ横断
    (state.cat==="すべて"||r.cat===state.cat) &&
    (state.month==="すべて"||r.date.startsWith(state.month)) &&
    (!state.member||r.member===state.member) &&
    words.every(w=>hay.includes(w));
  }).sort((a,b)=>b.date.localeCompare(a.date));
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
    <div class="bar" style="height:${Math.round(counts[m]/max*42)}px"></div>
    <div class="bar-label">${m.replace("-","/")}</div></div>`).join("")
    :`<p class="empty">まだ記録がありません</p>`;
}
function renderRecords(){
  const list=filtered();
  $("#records").innerHTML=list.map(r=>`
    <article class="record">
      <div class="meta"><span>${esc(r.date)}</span><span class="cat">${esc(r.cat)}</span>
      <span>${esc(groupById(r.group).name)}${r.member?"・"+esc(r.member):""}</span><span>出典：${esc(r.source)}</span></div>
      <h3>${esc(r.title)}</h3>${r.text?`<blockquote class="post-text">${esc(r.text)}</blockquote>`:""}<p class="summary">${esc(r.summary)}</p>
      ${r.stats?`<p class="stats">${[r.stats.reply?`返信 ${r.stats.reply.toLocaleString()}`:"",r.stats.repost?`リポスト ${r.stats.repost.toLocaleString()}`:"",r.stats.like!=null?`いいね ${r.stats.like.toLocaleString()}`:"",r.stats.imp?`インプレッション ${r.stats.imp.toLocaleString()}`:""].filter(Boolean).join("／")}（調査時点）</p>`:""}
      <a href="${esc(r.url)}" target="_blank" rel="noopener">${r.text?"元の投稿を見る（写真はこちら）":"元のお知らせを見る"}</a>
    </article>`).join("");
  $("#emptyMsg").hidden=list.length>0;
  $("#emptyMsg").textContent=state.q
    ?`「${state.q}」に合う記録は見つかりませんでした。言葉を変えてみてください。`
    :"まだ記録がありません。これから少しずつ増やしていきます。";
  $("#resultCount").textContent=state.q?`検索結果 ${list.length}件（全グループ）`:`${list.length}件`;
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
// アフィリエイト枠：カテゴリ別サムネイルカード（画像は使わずCSS/SVGで描く）
const AFFILIATE_CATEGORIES=[
  {label:"CD・Blu-ray",word:"CD Blu-ray",icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="5"/></svg>'},
  {label:"グッズ",word:"グッズ",icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 18h24l-2 20H14z"/><path d="M18 18v-3a6 6 0 0 1 12 0v3"/></svg>'},
  {label:"写真集・雑誌",word:"写真集 雑誌",icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 10h16a4 4 0 0 1 4 4v24H18a4 4 0 0 1-4-4z"/><path d="M14 34a4 4 0 0 1 4-4h16"/></svg>'},
  {label:"ライブグッズ",word:"ライブ グッズ ペンライト",icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="20" y="6" width="8" height="22" rx="4"/><path d="M24 28v12"/><path d="M19 40h10"/></svg>'}
];
function renderAffiliate(){
  const g=groupById(state.group);
  const kw=RAKUTEN_KEYWORDS[state.group]||RAKUTEN_KEYWORDS.generic;
  const base=kw.replace(/\s*グッズ$/,""); // 「○○ グッズ」→「○○」
  const initial=esc([...g.name][0]);
  $("#affiliate").innerHTML=`
    <span class="pr">PR</span>
    <p class="affiliate-lead">${esc(g.name)}のCD・グッズなどは楽天・Amazonで探せます</p>
    <div class="affiliate-grid">${AFFILIATE_CATEGORIES.map(c=>{
      const word=c.word==="グッズ"?kw:`${base} ${c.word}`;
      return `<div class="affiliate-card">
        <a class="affiliate-thumb" href="${esc(rakutenUrl(word))}" target="_blank" rel="nofollow sponsored noopener"
           style="background:color-mix(in srgb, ${esc(g.color)} 16%, #fff)" aria-label="楽天で『${esc(word)}』を探す">
          <span class="affiliate-initial" style="color:${esc(g.color)}">${initial}</span>
          <span class="affiliate-icon" style="color:${esc(g.color)}">${c.icon}</span>
        </a>
        <div class="affiliate-label">${esc(g.name)} ${esc(c.label)}</div>
        <div class="affiliate-links">
          <a href="${esc(rakutenUrl(word))}" target="_blank" rel="nofollow sponsored noopener">楽天で探す</a>
          <a href="${esc(amazonUrl(word))}" target="_blank" rel="nofollow sponsored noopener">Amazonで探す</a>
        </div>
      </div>`;}).join("")}
    </div>`;
}
function renderAll(){renderGroups();renderMembers();renderFilters();renderGraph();renderRecords();renderAffiliate();}
$("#q").addEventListener("input",e=>{
  state.q=e.target.value.trim();
  $("#clearQ").hidden=!state.q;
  renderRecords();
});
$("#clearQ").onclick=()=>{state.q="";$("#q").value="";$("#clearQ").hidden=true;renderRecords();$("#q").focus();};
renderAll();
