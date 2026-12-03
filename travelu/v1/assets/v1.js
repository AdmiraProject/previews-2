/* Travelu v1 — interactions (header headroom, mega menu, carousels, accordion, reveals, filters) */
(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* header: transparent over hero → hides on scroll down (translateY(-200%), .2s linear) → returns solid #f9f9f9 on scroll up */
var hdr=$('.hdr'), sub=$('.subnav'), last=window.scrollY, hasHero=!!$('.hero');
function onScroll(){
  var y=window.scrollY, down=y>last;
  if(hdr){
    if(y<=5){hdr.classList.remove('is-hidden');if(hasHero)hdr.classList.remove('is-solid');}
    else{
      if(down&&y>52){hdr.classList.add('is-hidden');closeMega();}
      else if(!down){hdr.classList.remove('is-hidden');}
      hdr.classList.add('is-solid');
    }
  }
  if(sub){
    var top=sub.getBoundingClientRect().top;
    sub.classList.toggle('is-fixed',top<=0);
    sub.classList.toggle('is-under',!!hdr&&!hdr.classList.contains('is-hidden')&&y>5);
    // active link
    var links=$$('a[href^="#"]',sub),cur=null;
    links.forEach(function(a){var t=document.getElementById(a.getAttribute('href').slice(1));if(t&&t.getBoundingClientRect().top<140)cur=a;});
    links.forEach(function(a){a.classList.toggle('is-on',a===cur);});
  }
  var rd=$('.ready'); if(rd&&!rd.dataset.closed){rd.classList.toggle('is-on',y>400);}
  last=y;
}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();

/* mega menu (desktop) */
var mega=$('.mega'),mt;
function openMega(){if(!mega)return;clearTimeout(mt);mega.classList.add('is-open');hdr.classList.add('is-solid');}
function closeMega(){if(!mega)return;mega.classList.remove('is-open');if(hasHero&&window.scrollY<=5)hdr.classList.remove('is-solid');}
$$('[data-mega]').forEach(function(b){
  b.addEventListener('mouseenter',function(){openMega();selTab(b.getAttribute('data-mega'));});
  b.addEventListener('click',function(e){e.preventDefault();mega.classList.contains('is-open')?closeMega():(openMega(),selTab(b.getAttribute('data-mega')));});
  b.addEventListener('mouseleave',function(){mt=setTimeout(closeMega,250);});
});
if(mega){mega.addEventListener('mouseenter',function(){clearTimeout(mt);});mega.addEventListener('mouseleave',function(){mt=setTimeout(closeMega,250);});}
function selTab(k){if(!mega)return;$$('.mega__tabs button',mega).forEach(function(b){b.classList.toggle('is-on',b.dataset.k===k)});$$('.mega__panel',mega).forEach(function(p){p.classList.toggle('is-on',p.dataset.k===k)});}
$$('.mega__tabs button').forEach(function(b){b.addEventListener('mouseenter',function(){selTab(b.dataset.k)});b.addEventListener('click',function(){selTab(b.dataset.k)});});

/* mobile menu */
var mn=$('.mnav');
$$('.hdr__mtog,.hdr__menu').forEach(function(b){b.addEventListener('click',function(){mn&&mn.classList.add('is-open')})});
$$('.mnav__x').forEach(function(b){b.addEventListener('click',function(){mn.classList.remove('is-open')})});
$$('.mnav [data-activate]').forEach(function(b){b.addEventListener('click',function(){mn.classList.remove('is-open')})});

/* smooth anchor scroll (subnav + scroll cue) */
$$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var id=a.getAttribute('href').slice(1);var t=id?document.getElementById(id):null;
  if(a.classList.contains('js-down')){t=a.closest('section').nextElementSibling;}
  if(!t)return;e.preventDefault();var y=t.getBoundingClientRect().top+window.scrollY-(a.closest('.subnav')?50:0);window.scrollTo({top:y,behavior:reduce?'auto':'smooth'});});});

/* signature hero carousel: 6s autoplay, tab progress, fade .8s */
$$('.hc').forEach(function(hc){
  var s=$$('.hc__s',hc),tabs=$$('.hc__tabs button',hc),nx=$('.hc__nx em',hc),i=0,t;
  function go(n){i=(n+s.length)%s.length;s.forEach(function(e,k){e.classList.toggle('is-on',k===i);var v=$('video',e);if(v){k===i?v.play&&v.play().catch(function(){}):v.pause&&v.pause();}});
    $$('.hc__txt',hc).forEach(function(e,k){e.style.display=k===i?'':'none'});
    tabs.forEach(function(b,k){b.classList.remove('is-on');void b.offsetWidth;if(k===i)b.classList.add('is-on')});
    if(nx)nx.textContent=s[(i+1)%s.length].dataset.title;
    clearTimeout(t);if(!reduce)t=setTimeout(function(){go(i+1)},6000);}
  tabs.forEach(function(b,k){b.addEventListener('click',function(){go(k)})});
  var p=$('.hc__prev',hc),n=$('.hc__next',hc);p&&p.addEventListener('click',function(){go(i-1)});n&&n.addEventListener('click',function(){go(i+1)});
  go(0);
});

/* review band: 4 per view (3 tablet, 1 mobile), autoplay 6s, slide .5s ease, dots */
$$('.rb').forEach(function(rb){
  var tr=$('.rb__tr',rb),items=$$('.rb__i',rb),dots=$('.dots',rb),page=0,t;
  function per(){return innerWidth<768?1:innerWidth<1181?3:4}
  function pages(){return Math.max(1,Math.ceil(items.length/per()))}
  function draw(){dots.innerHTML='';for(var k=0;k<pages();k++){var b=document.createElement('button');b.setAttribute('aria-label','slide '+(k+1));(function(k){b.addEventListener('click',function(){go(k)})})(k);dots.appendChild(b);}mark();}
  function mark(){$$('button',dots).forEach(function(b,k){b.classList.toggle('is-on',k===page)})}
  function go(k){page=(k+pages())%pages();tr.style.transform='translateX(-'+(page*100)+'%)';mark();clearTimeout(t);if(!reduce)t=setTimeout(function(){go(page+1)},6000);}
  draw();go(0);window.addEventListener('resize',function(){draw();go(0)});
});

/* manual testimonial pair: mobile swipe dots */
$$('.tmn-wrap').forEach(function(w){var g=$('.tmn',w),d=$('.dots',w);if(!d)return;var it=$$('.tmn__i',g);
  function upd(){var k=Math.round(g.scrollLeft/(g.clientWidth||1));$$('button',d).forEach(function(b,j){b.classList.toggle('is-on',j===k)})}
  it.forEach(function(_,k){var b=document.createElement('button');b.addEventListener('click',function(){g.scrollTo({left:k*g.clientWidth,behavior:'smooth'})});d.appendChild(b)});g.addEventListener('scroll',upd,{passive:true});upd();});

/* portrait carousel next arrow */
$$('.pc').forEach(function(pc){var tr=$('.pc__track',pc),n=$('.pc__next',pc);if(n&&tr)n.addEventListener('click',function(){var max=tr.scrollWidth-tr.clientWidth;tr.scrollBy({left:tr.scrollLeft>=max-5?-max:336,behavior:'smooth'})});});
$$('.fc-wrap').forEach(function(w){var tr=$('.fc',w),p=$('.fc-prev',w),n=$('.fc-next',w);n&&n.addEventListener('click',function(){tr.scrollBy({left:tr.clientWidth/2,behavior:'smooth'})});p&&p.addEventListener('click',function(){tr.scrollBy({left:-tr.clientWidth/2,behavior:'smooth'})});});

/* card loops: play destination loop on hover (desktop) / in view (touch) */
var touch=matchMedia('(hover: none)').matches;
function vplay(card){var v=$('video',card);if(!v||reduce)return;if(!v.src&&v.dataset.loop){v.muted=true;v.loop=true;v.playsInline=true;v.src=v.dataset.loop;}var p=v.play();p&&p.then&&p.then(function(){card.classList.add('is-playing')}).catch(function(){});}
function vstop(card){var v=$('video',card);if(!v)return;v.pause();card.classList.remove('is-playing');}
$$('[data-loopcard]').forEach(function(c){if(!touch){c.addEventListener('mouseenter',function(){vplay(c)});c.addEventListener('mouseleave',function(){vstop(c)});}});
if(touch&&'IntersectionObserver' in window){var lo=new IntersectionObserver(function(es){es.forEach(function(e){e.intersectionRatio>.6?vplay(e.target):vstop(e.target)})},{threshold:[0,.6]});$$('[data-loopcard]').forEach(function(c){lo.observe(c)});}

/* accordion: height .4s ease, chevron rotate */
$$('.acc__q').forEach(function(q){q.addEventListener('click',function(){var i=q.parentNode,a=$('.acc__a',i),open=i.classList.contains('is-open');
  if(open){a.style.height=a.scrollHeight+'px';requestAnimationFrame(function(){a.style.height='0px'});i.classList.remove('is-open');q.setAttribute('aria-expanded','false');}
  else{a.style.height=a.scrollHeight+'px';i.classList.add('is-open');q.setAttribute('aria-expanded','true');a.addEventListener('transitionend',function f(){if(i.classList.contains('is-open'))a.style.height='auto';a.removeEventListener('transitionend',f)});}});});

/* gallery: centered slide, side slides .2 opacity, .5s */
$$('.gal').forEach(function(g){var tr=$('.gal__tr',g),s0=$$('.gal__s',g);if(!s0.length)return;if(s0.length>1){var cl=s0[s0.length-1].cloneNode(true),cf=s0[0].cloneNode(true);cl.classList.add('gal__cl');cf.classList.add('gal__cl');tr.insertBefore(cl,s0[0]);tr.appendChild(cf);}var s=s0,ct=g.nextElementSibling&&g.nextElementSibling.classList.contains('gal__ct')?g.nextElementSibling:null,i=0;
  function go(n){i=(n+s.length)%s.length;var w=s[0].getBoundingClientRect().width+10;var off=s0.length>1?1:0;tr.style.transform='translateX('+(-((i+off)*w)-w/2+5)+'px)';s.forEach(function(e,k){e.classList.toggle('is-on',k===i)});if(ct)ct.innerHTML='<span>'+(i+1)+'</span> / '+s.length;}
  $('.gp',g).addEventListener('click',function(){go(i-1)});$('.gn',g).addEventListener('click',function(){go(i+1)});
  var sx=null;g.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});g.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)go(i+(dx<0?1:-1));sx=null;});
  window.addEventListener('resize',function(){go(i)});go(0);});

/* tabs */
$$('[data-tabs]').forEach(function(w){var bs=$$('.tabs button',w),ps=$$('.tabp',w);bs.forEach(function(b,k){b.addEventListener('click',function(){bs.forEach(function(x,j){x.classList.toggle('is-on',j===k)});ps.forEach(function(p,j){p.classList.toggle('is-on',j===k)})})})});

/* trips listing filters */
$$('[data-filter]').forEach(function(w){var grid=$('.pgrid',w),cards=$$('[data-region]',grid),st={region:'all',kind:'all',len:'all'};
  function apply(){var n=0;cards.forEach(function(c){var ok=(st.region==='all'||c.dataset.region===st.region)&&(st.kind==='all'||c.dataset.kind===st.kind)&&(st.len==='all'||c.dataset.len===st.len);c.classList.toggle('is-hide',!ok);if(ok)n++;});var e=$('.empty',w);if(e)e.style.display=n?'none':'block';}
  $$('.flt',w).forEach(function(row){var key=row.dataset.key;$$('button',row).forEach(function(b){b.addEventListener('click',function(){$$('button',row).forEach(function(x){x.classList.toggle('is-on',x===b)});st[key]=b.dataset.v;apply();})})});
  var h=location.hash.replace('#','');if(h){var b=$('.flt button[data-v="'+h+'"]',w);if(b)b.click();}
});

/* reveals: fade-in-up 20px 1s; fade-left/right 20px (.75s opacity / 2s transform) */
if('IntersectionObserver' in window&&!reduce){var ro=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var d=+(e.target.dataset.d||0);setTimeout(function(){e.target.classList.add('is-in')},d);ro.unobserve(e.target);}})},{rootMargin:'0px 0px -8% 0px'});$$('.rv').forEach(function(e){ro.observe(e)});}
else $$('.rv').forEach(function(e){e.classList.add('is-in')});

/* sticky "ready" bar close */
$$('.ready .x').forEach(function(x){x.addEventListener('click',function(){var r=x.closest('.ready');r.dataset.closed='1';r.classList.remove('is-on')})});

/* video lightbox */
var lb=$('.lb');
$$('[data-lightbox]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();if(!lb)return;var v=$('video',lb);v.src=b.dataset.lightbox;if(b.dataset.poster)v.poster=b.dataset.poster;lb.classList.add('is-open');v.play().catch(function(){});})});
if(lb){var cl=function(){var v=$('video',lb);v.pause();lb.classList.remove('is-open')};$('button',lb).addEventListener('click',cl);lb.addEventListener('click',function(e){if(e.target===lb)cl()});document.addEventListener('keydown',function(e){if(e.key==='Escape')cl()});}

/* newsletter: no backend → route into the activation flow */
$$('form.js-nl').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();if(window.TraveluActivate)TraveluActivate.open({trip:'',mode:'wa'});});});
})();
/* subtle parallax on chapter media (transform only, rAF) */
(function(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var els=[].slice.call(document.querySelectorAll('.day__m img,.day__m video'));if(!els.length)return;var tick=false;
function run(){var vh=innerHeight;els.forEach(function(e){var r=e.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;var k=(r.top+r.height/2-vh/2)/vh;e.style.transform='translate3d(0,'+(-k*40-30).toFixed(1)+'px,0)';});tick=false;}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(run)}},{passive:true});run();})();
/* destination: "view more" reveals the remaining text-media panels instantly (reference: height → auto, button hidden) */
document.querySelectorAll('.js-more').forEach(function(b){b.addEventListener('click',function(){var w=b.closest('.bestof');var p=w&&w.querySelector('.bestof__posts');if(p)p.classList.remove('is-clamped');b.parentNode.style.display='none';});});
/* sub-nav link that opens a tab (Dónde dormir → hotels tab) */
document.querySelectorAll('a[data-tab]').forEach(function(a){a.addEventListener('click',function(){var t=document.getElementById(a.getAttribute('href').slice(1));var w=t&&t.closest('[data-tabs]');if(!w)return;var b=w.querySelectorAll('.tabs button')[+a.dataset.tab];if(b)b.click();},true);});
