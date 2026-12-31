/* The Games room (31 Dec 2026). Deal me in: say how many are playing and three of the real table kit cards land face up.
   Under it, every game in big colour bands by the sort of fun it is. The games themselves are listed in friends.js (RDPlay.games);
   card pictures are card.webp in the kits repo. A new game with no band here still shows, in the last band. */
(function(){
  "use strict";
  /* name on two lines, band colour, ink, the card on the band, then the games by page name */
  const BANDS=[
    ["film","While the|film plays","#17386b","#ffd23f","beach-bingo",""],
    ["mind","Read their|mind","#16211c","#8ee04e","esp","esp wishes ten-foods twelve-words sorting-hat campfire twenty-questions where-to in-common find-someone what-am-i"],
    ["bluff","Bluff|and lie","#c4241c","#ffeccb","aztec-gold","an-offer the-cut contraband aztec-gold fact-or-bluff hide-three bluff-the-expert sit-in-a-circle the-wink who-bears-it the-rat guilty-or-not real-or-rekall spot-the-replicant the-swap battle-of-wits first-clean-shot dream-job alias fish-story"],
    ["act","Act|it up","#f4a9c4","#5a0f33","pull-a-face","bad-jokes take-it-literally breaking-news say-it speak-whale pull-a-face big-face straight-face sound-check forest-talk clap-it-back sell-it talk-your-way-in good-vibes freeze stare-down quick-draw ants-eye-view ninny-muggins summon-me five-notes tear-it engine-noise coop-charades campfire-clues stay-polite"],
    ["race","Beat|the clock","#f07a1c","#1d0d02","fifty-seconds","fifty-seconds shrimp-list hot-seat categories twenty-seconds detroit-or-bh mathletes hidden la-or-hk answer-the-phone hero-or-villain partners count-the-beat last-standing the-order out-of-the-maze anagrams grab-it up-and-down carpet-ride eleven-seconds rope-team"],
    ["dice","Roll|the dice","#1f6b3c","#f6e7b4","jungle-run","jungle-run fill-the-canister twenty-one higher-lower dice-baseball bunny-home over-or-under drill-deep anyone-can-cook four-elements whatever storm-duel buy-or-sell judgment-day"],
    ["side","Pick|a side","#f3e6c8","#a5161f","barbershop-debate","most-likely barbershop-debate objection caption-contest last-brownie incident-report explain-yourself excuse ligers dare-ladder mission-fix"],
    ["sharp","Look|sharp","#ffc93c","#3a1206","the-tangle","dig-at-tanis gopher-holes heat-vision motion-tracker sneak-up find-the-pea multiply the-tangle flick-golf trust-your-feelings stack-training sharp-eyes spot-the-change feet-up teacher-says mother-says crane-stance moving-day coat-check stepping-stones combination highland-games island-time bobsled-run cornfield-ball ask-nicely fine-machine"],
    ["know","Know|your stuff","#6b3416","#ffe0a8","excellent-or-bogus","excellent-or-bogus guess-the-year pub-quiz six-steps real-paint whats-it-worth before-or-after then-or-now party-hangman whose-pet"]];
  /* fewest players, where it is not two. Read from each game's own min and oneMin */
  const ONE="ten-frames what-happened-first undercover-report beach-bingo how-many-times whose-pet last-one-standing night-in-order detroit-or-bh take-the-stairs hidden one-in-a-million food-bracket build-the-phone flick-golf who-cops-it stepping-stones helicopter-list guess-the-year the-tangle which-fork judges-card trust-your-feelings party-hangman fill-the-chest out-of-the-maze anagrams real-paint twenty-one who-said-it moving-day kansas-or-oz lock-on categories up-and-down what-year coat-check find-the-pea".split(" ");
  const THREE="first-clean-shot wishes barbershop-debate most-likely incident-report objection explain-yourself mother-says last-brownie sneak-up caption-contest who-bears-it sit-in-a-circle last-standing freeze guilty-or-not sharp-eyes talk-your-way-in the-swap teacher-says real-or-rekall spot-the-replicant mission-fix bluff-the-expert".split(" ");
  const FOUR="the-wink the-rat partners".split(" ");
  const TOP="esp beach-bingo ten-frames undercover-report what-happened-first tps-report sector-7 breaking-news jungle-run excellent-or-bogus one-in-a-million who-cops-it most-likely detroit-or-bh aztec-gold helicopter-list take-the-stairs fill-the-canister fill-the-chest wishes hot-seat dice-baseball objection moving-day hidden six-steps battle-of-wits last-standing categories how-many-times build-the-phone fact-or-bluff barbershop-debate pub-quiz caption-contest".split(" ");
  const slug=u=>u.replace(/^.*\/|\.html$/g,"");
  const least=s=>ONE.includes(s)?1:THREE.includes(s)?3:FOUR.includes(s)?4:2;
  const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const plain=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/['’]/g,"").replace(/[^a-z0-9 ]/g," ");
  const $=id=>document.getElementById(id);
  const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  let L=[],n=4,deck=[],at=0,front=1,open="";
  try{n=Math.min(5,Math.max(1,+localStorage.getItem("rd-players")||4))}catch(e){}

  function list(){
    const G=window.RDPlay&&RDPlay.games;if(!G)return [];
    return Object.keys(G).map(k=>{const f=RDPlay.find(k);if(!f)return null;const g=G[k],s=slug(g[0]);
      return {k,f,s,url:g[0],name:g[1],line:g[2],film:!!g[3],min:least(s),q:plain([g[1],f.title,g[2],f.year].join(" "))}}).filter(Boolean);
  }
  const pic=k=>(window.KIT_BASE==null?"https://kits.reeldinner.com/":window.KIT_BASE)+"assets/kits/"+k+"/card.webp";
  /* a card that cannot load falls back to the film's poster */
  const img=(g,lazy)=>`<img src="${E(pic(g.k))}" alt="" width="480" height="678"${lazy?' loading="lazy"':""} decoding="async" onerror="this.onerror=null;this.src='https://image.tmdb.org/t/p/w342${E((typeof TMDB_POSTERS!=="undefined"&&TMDB_POSTERS[g.f.id])||"")}'">`;
  const who=g=>g.min===1?"1 or more":g.min+" or more";

  function shuffle(){
    deck=L.filter(g=>g.min<=n);for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
    /* the best looking cards come out first */
    deck.sort((a,b)=>TOP.includes(b.s)-TOP.includes(a.s));at=0;front=1;
  }
  const hand=()=>{const c=Math.min(3,deck.length);return Array.from({length:c},(_,i)=>deck[(at+i)%deck.length])};
  function deal(fly){
    const box=$("grFan");if(!box)return;const h=hand();if(!h.length)return;if(front>=h.length)front=0;
    box.innerHTML=h.map((g,i)=>`<button type="button" class="gr-card${fly&&!calm()?" fly":""}" data-i="${i}" style="--d:${i*90}ms">${img(g)}</button>`).join("");
    show();
  }
  function show(){
    const h=hand(),g=h[front];if(!g)return;
    document.querySelectorAll("#grFan .gr-card").forEach((b,i)=>{const p=(i-front+h.length)%h.length;b.dataset.p=p;b.setAttribute("aria-label",p?`Bring ${h[i].name} to the front`:`Play ${h[i].name}`)});
    $("grName").textContent=g.name;$("grFilm").textContent=g.f.title+".";$("grLine").textContent=g.line;$("grPlay").href=g.url;$("grWho").textContent=who(g)+" to play";
  }
  const tile=g=>`<li><a class="gr-g" href="${E(g.url)}">${img(g,1)}<b>${E(g.name)}</b><span>${E(g.f.title)}</span><small>${E(g.line)}</small></a></li>`;

  function bands(){
    const used=new Set(),pg=s=>s.split(" ");
    const B=BANDS.map(b=>{const l=b[0]==="film"?L.filter(g=>g.film):pg(b[5]).map(s=>L.find(g=>g.s===s&&!g.film)).filter(Boolean);l.forEach(g=>used.add(g.k));return [b,l]});
    const rest=L.filter(g=>!used.has(g.k));if(rest.length)B.push([["more","Fresh|off the press","#160a0c","#ffe3a1",rest[0].s,""],rest]);
    return B.filter(x=>x[1].length);
  }

  function room(){
    const v=$("viewGames");if(!v||!window.RDPlay)return;
    L=list();if(!L.length)return;shuffle();open="";
    const B=bands();
    v.innerHTML=`<section class="gr-top"><div class="gr-say"><h2>Deal me in</h2>
      <div class="gr-seats" role="group" aria-label="How many are playing"><span>Players</span>${[1,2,3,4,5].map(i=>`<button type="button" data-n="${i}" aria-pressed="${i===n}">${i===5?"5+":i}</button>`).join("")}</div></div>
      <div class="gr-fan" id="grFan"></div>
      <div class="gr-pick"><div aria-live="polite"><h3 id="grName"></h3><p><b id="grFilm"></b> <span id="grLine"></span></p><p class="gr-who" id="grWho"></p></div>
      <div class="gr-acts"><a class="gr-go" id="grPlay" href="#">Play this one</a><button type="button" id="grDeal">Deal again</button></div></div></section>
      <form class="gr-code"><label for="gmCode">Joining a table?</label><input id="gmCode" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="Code" aria-describedby="gmErr"><button type="submit">Join</button><p id="gmErr" role="alert"></p></form>
      <div class="gr-find"><h3>Every game on the shelf</h3><input type="search" id="gmFind" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="Find a game or a film" aria-label="Find a game or a film"><p id="gmFound" role="status"></p><ul class="gr-list" id="gmHits" hidden></ul></div>
      <div class="gr-bands" id="grBands">${B.map(([b,l])=>{const c=l.find(g=>g.s===b[4])||l[0];return `<div class="gr-b" data-b="${b[0]}" style="--bg:${b[2]};--ink:${b[3]}"><button type="button" class="gr-band" aria-expanded="false" aria-controls="grl-${b[0]}"><strong>${E(b[1]).replace("|"," <br>")}</strong><em>${l.length} games</em>${img(c,1)}</button><ul class="gr-list" id="grl-${b[0]}" hidden></ul></div>`}).join("")}</div>
      <div class="gr-any"><h3>Goes with any film</h3><ul id="grAny"></ul></div>`;
    const by=Object.fromEntries(B.map(([b,l])=>[b[0],l]));
    deal(true);

    v.querySelector(".gr-seats").onclick=e=>{const b=e.target.closest("[data-n]");if(!b)return;n=+b.dataset.n;try{localStorage.setItem("rd-players",n)}catch(x){}
      v.querySelectorAll(".gr-seats [data-n]").forEach(x=>x.setAttribute("aria-pressed",String(+x.dataset.n===n)));shuffle();deal(true);snap()};
    $("grDeal").onclick=()=>{if(at+6>deck.length)shuffle();else at+=3;front=1;deal(true);snap()};
    const fan=$("grFan");let x0=null,moved=false;
    fan.onclick=e=>{if(moved){moved=false;return}const b=e.target.closest(".gr-card");if(!b)return;const i=+b.dataset.i;if(i===front)location.assign($("grPlay").href);else{front=i;show();snap()}};
    fan.onpointerdown=e=>{x0=e.clientX;moved=false};
    fan.onpointerup=e=>{if(x0==null)return;const d=e.clientX-x0,c=hand().length;x0=null;if(Math.abs(d)>40&&c>1){moved=true;setTimeout(()=>{moved=false},80);front=(front+(d<0?1:c-1))%c;show();snap()}};
    fan.onpointercancel=()=>{x0=null};fan.ondragstart=e=>e.preventDefault();

    v.querySelector(".gr-code").onsubmit=e=>{e.preventDefault();const c=$("gmCode").value.toUpperCase().replace(/[^A-Z0-9]/g,"");if(/^[A-Z]{3}[2-9]$/.test(c))location.assign("/join.html?t="+c);else{$("gmErr").textContent="Codes are three letters and a number.";$("gmCode").focus()}};
    $("gmFind").oninput=e=>{const w=plain(e.target.value).split(" ").filter(Boolean),h=$("gmHits");$("grBands").hidden=!!w.length;h.hidden=!w.length;
      if(!w.length){$("gmFound").textContent="";h.innerHTML="";return}
      const r=L.filter(g=>w.every(x=>g.q.includes(x)));h.innerHTML=r.map(tile).join("");$("gmFound").textContent=r.length?r.length+(r.length===1?" game":" games")+" found":"No games match that. Try a film title."};
    $("grBands").onclick=e=>{const b=e.target.closest(".gr-band");if(!b)return;const w=b.parentNode,id=w.dataset.b,was=open===id;
      const y0=b.getBoundingClientRect().top;
      v.querySelectorAll(".gr-b.on").forEach(x=>{x.classList.remove("on");x.querySelector(".gr-band").setAttribute("aria-expanded","false");x.querySelector(".gr-list").hidden=true});
      open="";if(was){scrollBy(0,b.getBoundingClientRect().top-y0);return}
      open=id;const u=w.querySelector(".gr-list");if(!u.innerHTML)u.innerHTML=by[id].map(tile).join("");u.hidden=false;w.classList.add("on");b.setAttribute("aria-expanded","true");
      /* the band stays under the thumb while the one above it folds away, then slides up under the header */
      scrollBy(0,b.getBoundingClientRect().top-y0);snap();const h=document.querySelector(".top");scrollTo({top:Math.max(0,b.getBoundingClientRect().top+scrollY-(h?h.offsetHeight:0)),behavior:calm()?"auto":"smooth"})};

    const any=$("grAny"),add=(t,s,fn)=>{const li=document.createElement("li"),b=document.createElement("button");b.type="button";b.innerHTML=`<b>${t}</b><span>${s}</span>`;b.onclick=fn;li.append(b);any.append(li)};
    add("Name that film","Today's puzzle",()=>RDNameFilm.open());
    add("Quiz night","Same ten questions",()=>{goView("wheel");$("modeQuiz").click()});
    add("Match night","Swipe to find a film",()=>{goView("wheel");$("modeMatch").click()});
    add("Mystery night","A sealed menu",()=>RDMystery.open());
    add("Film trivia","Pick any film",()=>RDPlay.pick());
  }
  function snap(){try{sfx.clunk()}catch(e){}try{buzz(12)}catch(e){}}
  document.addEventListener("rd-games",room);
  if(document.body.classList.contains("in-games"))room();
  window.RDGames={BANDS,least,slug};
})();
