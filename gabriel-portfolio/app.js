(function(){
  var d=document,r=d.documentElement;
  function $(s,c){return (c||d).querySelector(s)}
  function $$(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))}

  // theme
  var tb=$('#theme');
  function setTheme(t){r.setAttribute('data-theme',t);if(tb){tb.textContent=t==='light'?'\u263E':'\u2600';tb.setAttribute('aria-label',t==='light'?'Switch to dark mode':'Switch to light mode')}}
  setTheme(r.getAttribute('data-theme')||'dark');
  if(tb)tb.addEventListener('click',function(){var t=r.getAttribute('data-theme')==='light'?'dark':'light';setTheme(t);try{localStorage.setItem('gx-theme',t)}catch(e){}});

  // menu
  var mb=$('#menu'),nav=$('#nav');
  if(mb&&nav){
    mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.textContent=o?'\u2715':'\u2630'});
    $$('a',nav).forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.textContent='\u2630'})});
  }

  // scroll progress + back to top
  var prog=$('#prog'),top=$('#top');
  function onScroll(){
    var h=r.scrollHeight-r.clientHeight,y=window.scrollY||r.scrollTop;
    if(prog)prog.style.width=(h>0?Math.min(100,y/h*100):0)+'%';
    if(top)top.classList.toggle('on',y>700);
  }
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  if(top)top.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});

  // folder case study
  $$('.folder').forEach(function(f){
    var b=$('.open-btn',f);
    b.addEventListener('click',function(){var o=f.classList.toggle('open');b.setAttribute('aria-expanded',o);$('em',b).textContent=o?'Tap to close':'Tap to open'});
  });

  // lightbox + filters
  var lb=$('#lb');
  if(lb){
    var li=$('img',lb);
    function close(){lb.classList.remove('on')}
    $$('[data-full]').forEach(function(el){el.addEventListener('click',function(){li.src=el.getAttribute('data-full');li.alt=el.getAttribute('data-alt')||'';lb.classList.add('on');$('button',lb).focus()})});
    $('button',lb).addEventListener('click',close);
    lb.addEventListener('click',function(e){if(e.target===lb)close()});
    d.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  }
  var fs=$$('.filters button');
  fs.forEach(function(b){b.addEventListener('click',function(){
    fs.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    var k=b.getAttribute('data-f');
    $$('.gallery [data-k]').forEach(function(el){el.style.display=(k==='all'||el.getAttribute('data-k')===k)?'':'none'});
  })});
})();

/* Contact brief: email it to Gabriel instantly, keep a Netlify copy */
(function(){
  var f=document.querySelector('form[name="contact"]'); if(!f) return;
  f.addEventListener('submit',function(e){
    var mail=f.getAttribute('data-mail'); if(!mail||!window.fetch) return;
    e.preventDefault();
    var btn=f.querySelector('button[type=submit]'), old=btn.textContent;
    btn.disabled=true; btn.textContent='Sending...';
    var fd=new FormData(f);
    var data={}; fd.forEach(function(v,k){ if(k!=='form-name'&&k!=='bot-field') data[k]=v; });
    if(fd.get('bot-field')){ location.href='thanks.html'; return; }
    data._subject='New project brief from '+(data.name||'a client')+(data.brand?' ('+data.brand+')':'');
    data._replyto=data.email; data._captcha='false'; data._template='table';
    var netlify=fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams(fd).toString()}).catch(function(){});
    var email=fetch('https://formsubmit.co/ajax/'+mail,{method:'POST',
      headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)})
      .then(function(r){return r.json();});
    Promise.all([email,netlify]).then(function(res){
      if(res[0]&&(res[0].success===true||res[0].success==='true')){ location.href='thanks.html'; }
      else throw new Error('mail');
    }).catch(function(){
      netlify.then(function(){ location.href='thanks.html'; });
    });
  });
})();
