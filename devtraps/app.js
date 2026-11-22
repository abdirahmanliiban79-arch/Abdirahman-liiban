(function(){
  var A = window.ARTICLES, TAGS = ["Security & pitfalls","AI & tools","Backend & databases"];
  var EMAIL = "hello@devtraps.example"; // replace with your real address
  var app = document.getElementById("app");
  var state = {q:"", tag:""};
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
  function fmt(d){return new Date(d+"T00:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}
  function tagsHtml(t){return '<div class="tags">'+t.map(function(x){return '<span class="tag">'+esc(x)+'</span>'}).join("")+'</div>'}
  function item(a){return '<div class="item"><time datetime="'+a.date+'">'+fmt(a.date)+'</time><div><h3><a href="#article-'+a.slug+'">'+esc(a.title)+'</a></h3><p>'+esc(a.summary)+'</p>'+tagsHtml(a.tags)+'</div></div>'}
  function home(){
    return '<section class="hero"><p class="eyebrow">Engineering notes</p><h1>The mistakes developers repeat, and how to avoid them.</h1><p class="lead">DevTraps documents common pitfalls in application security, AI-assisted development, and backend systems.</p><a class="cta" href="#articles">Read the articles</a></section>'+
      '<div class="section-head"><h2>Latest</h2><a href="#articles">All articles</a></div><div class="list">'+A.slice(0,3).map(item).join("")+'</div>';
  }
  function list(){
    var chips='<button class="chip" aria-pressed="'+(state.tag===""?"true":"false")+'" data-tag="">All</button>'+TAGS.map(function(t){return '<button class="chip" aria-pressed="'+(state.tag===t?"true":"false")+'" data-tag="'+esc(t)+'">'+esc(t)+'</button>'}).join("");
    return '<p class="eyebrow">Archive</p><h1>Articles</h1><div class="tools" style="margin-top:2rem"><label for="q" class="meta">Search articles</label><input id="q" class="search" type="search" placeholder="Search by title or topic" value="'+esc(state.q)+'"><div class="chips" role="group" aria-label="Filter by topic">'+chips+'</div></div><div class="list" id="results"></div>';
  }
  function results(){
    var q=state.q.toLowerCase(), r=A.filter(function(a){
      return (!state.tag||a.tags.indexOf(state.tag)>-1) && (!q||(a.title+" "+a.summary+" "+a.tags.join(" ")).toLowerCase().indexOf(q)>-1)});
    document.getElementById("results").innerHTML = r.length? r.map(item).join("") : '<p class="empty">No articles match. Clear the search or choose another topic.</p>';
  }
  function post(slug){
    var a=A.filter(function(x){return x.slug===slug})[0];
    if(!a) return '<p class="empty">Article not found.</p><a href="#articles">Back to articles</a>';
    document.title=a.title+" | DevTraps";
    return '<article class="post"><a class="back" href="#articles">&larr; All articles</a><h1>'+esc(a.title)+'</h1><div class="meta"><time datetime="'+a.date+'">'+fmt(a.date)+'</time><span>'+a.read+' min read</span></div>'+tagsHtml(a.tags)+'<div style="margin-top:2rem">'+a.body+'</div></article>';
  }
  function about(){
    return '<div class="about"><div><p class="eyebrow">About</p><h1>About DevTraps</h1><p class="lead">A technical publication for working developers. Each article explains one pitfall, why it happens, and the fix.</p></div>'+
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
