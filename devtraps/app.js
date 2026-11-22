(function(){
  var A = window.ARTICLES, TAGS = ["Security & pitfalls","AI & tools","Backend & databases"];
  var EMAIL = "abdirahmanl368@gmail.com";
  var app = document.getElementById("app");
  var state = {q:"", tag:""};
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
  function fmt(d){return new Date(d+"T00:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}
  var CLS={"Security & pitfalls":"c-sec","AI & tools":"c-ai","Backend & databases":"c-be"};
  function tagsHtml(t){return '<div class="tags">'+t.map(function(x){return '<span class="tag '+(CLS[x]||"")+'">'+esc(x)+'</span>'}).join("")+'</div>'}
  function item(a){return '<a class="card '+(CLS[a.tags[0]]||"")+'" href="#article-'+a.slug+'">'+tagsHtml(a.tags)+'<h3>'+esc(a.title)+'</h3><p>'+esc(a.summary)+'</p><div class="foot"><time datetime="'+a.date+'">'+fmt(a.date)+'</time><span>'+a.read+' min read</span></div></a>'}
  function count(t){return A.filter(function(a){return a.tags.indexOf(t)>-1}).length}
  function home(){
    var tiles=TAGS.map(function(t){return '<button type="button" class="topic '+CLS[t]+'" data-go="'+esc(t)+'"><strong>'+esc(t)+'</strong><span>'+count(t)+' articles</span></button>'}).join("");
    return '<section class="term"><div class="term-bar"><span></span><span></span><span></span><em>devtraps ~ zsh</em></div><div class="term-body"><p class="cmd">devtraps --explain "common developer mistakes"</p><h1>Learn the traps <span class="hl">before</span> they ship.</h1><p class="lead">Short, practical articles on application security, AI-assisted coding and backend pitfalls.</p><a class="cta" href="#articles">$ read --all</a><div class="stats"><span><b>'+A.length+'</b> articles</span><span><b>3</b> topics</span><span><b>0</b> fluff</span></div></div></section>'+
      '<div class="topics">'+tiles+'</div>'+
      '<div class="section-head"><h2>Latest articles</h2><a href="#articles">view all &rarr;</a></div><div class="grid">'+A.slice(0,6).map(item).join("")+'</div>';
  }
  function list(){
    var chips='<button class="chip" aria-pressed="'+(state.tag===""?"true":"false")+'" data-tag="">all</button>'+TAGS.map(function(t){return '<button class="chip" aria-pressed="'+(state.tag===t?"true":"false")+'" data-tag="'+esc(t)+'">'+esc(t)+'</button>'}).join("");
    return '<p class="prompt">ls articles/</p><h1>All articles</h1><div class="tools"><label for="q" class="meta">search</label><input id="q" class="search" type="search" placeholder="Search title, topic, keyword" value="'+esc(state.q)+'"><div class="chips" role="group" aria-label="Filter by topic">'+chips+'</div><div class="meta" id="count"></div></div><div class="grid" id="results"></div>';
  }
  function results(){
    var q=state.q.toLowerCase(), r=A.filter(function(a){
      return (!state.tag||a.tags.indexOf(state.tag)>-1) && (!q||(a.title+" "+a.summary+" "+a.tags.join(" ")).toLowerCase().indexOf(q)>-1)});
    document.getElementById("count").textContent=r.length+" of "+A.length+" articles";
    document.getElementById("results").innerHTML = r.length? r.map(item).join("") : '<p class="empty">// no matches. clear the search or pick another topic.</p>';
  }
  function post(slug){
    var a=A.filter(function(x){return x.slug===slug})[0];
    if(!a) return '<p class="empty">Article not found.</p><a href="#articles">Back to articles</a>';
    document.title=a.title+" | DevTraps";
    return '<article class="post"><a class="back" href="#articles">&larr; cd ..</a><h1>'+esc(a.title)+'</h1><div class="meta"><time datetime="'+a.date+'">'+fmt(a.date)+'</time><span>'+a.read+' min read</span></div>'+tagsHtml(a.tags)+'<div style="margin-top:2rem">'+a.body+'</div></article>';
  }
  function about(){
    return '<div class="about"><div><p class="prompt">cat about.md</p><h1>About DevTraps</h1><p class="lead">A technical publication for working developers. Each article explains one pitfall, why it happens, and the fix.</p></div>'+
      '<p>Topics: application security, AI-assisted development, backend and database engineering. Articles are written to be checked, not just read: short, specific, with code.</p>'+
      '<div class="contact"><h2>Contact</h2><p>Questions, corrections, or article ideas:</p><code id="mail">'+EMAIL+'</code><div class="row"><a class="btn2" href="mailto:'+EMAIL+'">Open email app</a><button class="btn2" id="copy" type="button">Copy address</button></div></div></div>';
  }
  function route(){
    var h=(location.hash||"#home").slice(1), view=h, html;
    document.title="DevTraps";
    if(h.indexOf("article-")===0){view="articles";html=post(h.slice(8))}
    else if(h==="articles") html=list();
    else if(h==="about") html=about();
    else {view="home";html=home()}
    app.innerHTML=html;
    document.querySelectorAll("nav a").forEach(function(a){a.getAttribute("href")==="#"+view?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current")});
    if(h==="articles") results();
    window.scrollTo(0,0);
  }
  app.addEventListener("input",function(e){if(e.target.id==="q"){state.q=e.target.value;results()}});
  app.addEventListener("click",function(e){
    var g=e.target.closest("[data-go]");
    if(g){state.tag=g.getAttribute("data-go");state.q="";location.hash="#articles";return}
    var c=e.target.closest(".chip");
    if(c){state.tag=c.getAttribute("data-tag");document.querySelectorAll(".chip").forEach(function(b){b.setAttribute("aria-pressed",b===c?"true":"false")});results()}
    if(e.target.id==="copy"){var b=e.target;(navigator.clipboard?navigator.clipboard.writeText(EMAIL):Promise.reject()).then(function(){b.textContent="Copied"},function(){var r=document.createRange();r.selectNodeContents(document.getElementById("mail"));var s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent="Selected"})}
  });
  var root=document.documentElement, tb=document.getElementById("theme");
  try{var t=localStorage.getItem("dt-theme");if(t)root.setAttribute("data-theme",t)}catch(e){}
  tb.addEventListener("click",function(){
    var dark=root.getAttribute("data-theme")?root.getAttribute("data-theme")==="dark":matchMedia("(prefers-color-scheme:dark)").matches;
    var n=dark?"light":"dark";root.setAttribute("data-theme",n);try{localStorage.setItem("dt-theme",n)}catch(e){}
  });
  window.addEventListener("hashchange",route);route();
})();
