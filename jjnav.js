/* JJ.GG 사이트 모음(런처) — 왼쪽 위 JNYG 단추를 누르면 7개 사이트 격자가 열림
   - 기존 5개 페이지: #jjMenuBtn 단추는 그대로 두고, 아래 목록(#jjMenu) 대신 격자 패널을 띄움
   - 대문·주정증권·주정기사: #jjnav.jjnav-slot 칸에 같은 단추를 만들어 넣음 (스크립트가 없으면 칸 안의 대문 링크가 그대로 동작)
   사이트를 늘리거나 줄일 땐 아래 S 목록만 고치면 됨 */
(function(){
var S=[
 ['ps.html','주정PS','#2563eb','PS','영웅 티어·매치업·세이버'],
 ['opgg.html','주정GG','#0b9b6c','GG','개인 전적·조합 승률'],
 ['archive.html','기록보관소','#d97706','기','경기 기록 전체'],
 ['namuwiki.html','나무위키','#6958f5','나','팀 문서 (패러디)'],
 ['fancafe.html','팬카페','#e5484d','카','가상 팬카페'],
 ['jjstock.html','주정증권','#0891b2','증','판 기록으로 만든 가상 증권'],
 ['jjgi.html','주정기사','#64748b','뉴','판 기록 자동 패러디 신문']];
var here=(location.pathname.split('/').pop()||'index.html').toLowerCase();
var F="font-family=\"Pretendard,Inter,'Segoe UI','Apple SD Gothic Neo',Arial,sans-serif\"";
function sq(x,y,c,t,tc,tx){return '<rect x="'+x+'" y="'+y+'" width="9.6" height="9.6" rx="2.4" fill="'+c+'"/><text x="'+tx+'" y="'+(y+7.8)+'" text-anchor="middle" font-size="8.4" font-weight="800" '+F+' fill="'+tc+'">'+t+'</text>';}
var ICON='<svg class="jjic" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">'+sq(2,2,'#ef5148','J','#fff',6.8)+sq(12.4,2,'#58a8f2','N','#fff',17.2)+sq(2,12.4,'#f6cb2e','Y','#2b2300',6.8)+sq(12.4,12.4,'#5ec46c','G','#fff',17.2)+'</svg>';
var CSS='.jl-slotbtn{display:inline-grid;place-items:center;width:44px;height:44px;flex:none;border-radius:12px;border:1px solid rgba(148,163,184,.35);background:transparent;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent;transition:border-color .15s,box-shadow .15s}'+
'.jl-slotbtn:hover,.jl-slotbtn[aria-expanded="true"]{border-color:#7fb3ff;box-shadow:0 0 0 3px rgba(127,179,255,.22)}.jl-slotbtn svg{display:block}'+
'.jl-bg{position:fixed;inset:0;z-index:998;background:rgba(5,8,14,.12);opacity:0;transition:opacity .16s}'+
'.jl-pan{position:fixed;z-index:999;width:320px;max-width:calc(100vw - 16px);box-sizing:border-box;background:#121826;color:#e8edf7;border:1px solid #243049;border-radius:16px;box-shadow:0 24px 60px -20px rgba(0,0,0,.7);padding:12px;opacity:0;transform:translateY(-6px) scale(.98);transform-origin:top left;transition:opacity .16s,transform .16s;font-family:Pretendard,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;text-align:left}'+
'.jl-on .jl-bg{opacity:1}.jl-on .jl-pan{opacity:1;transform:none}'+
'.jl-g{display:grid;grid-template-columns:1fr 1fr;gap:6px}'+
'.jl-t{display:flex;flex-direction:column;gap:3px;padding:11px 11px 10px;border-radius:12px;color:#e8edf7;text-decoration:none;border:1px solid transparent;min-height:64px;box-sizing:border-box}'+
'.jl-t:hover,.jl-t:focus-visible{background:#1a2336;text-decoration:none;color:#e8edf7}'+
'.jl-t .ic{width:22px;height:22px;border-radius:7px;background:var(--c);display:grid;place-items:center;font-size:12px;font-weight:900;color:#fff}'+
'.jl-t b{font-size:13.5px;font-weight:800}.jl-t small{font-size:11px;color:#8e9ab3;line-height:1.3}'+
'.jl-t.cur{border-color:#2d3c5c;background:#172034}.jl-t.cur b::after{content:" · 지금";font-size:10.5px;color:#7fb3ff}'+
'.jl-t.gate{min-height:0;grid-column:1/-1;flex-direction:row;align-items:center;gap:8px;padding:8px 11px}.jl-t.gate b{font-size:12.5px;color:#aab4c8}.jl-t.gate small{margin-left:auto}'+
'@media(max-width:640px){.jl-bg{background:rgba(5,8,14,.5)}.jl-pan{left:0!important;right:0;top:auto!important;bottom:0;width:auto;max-width:none;border-radius:18px 18px 0 0;padding:10px 12px calc(14px + env(safe-area-inset-bottom));transform:translateY(24px)}.jl-pan::before{content:"";display:block;width:38px;height:4px;border-radius:9px;background:#3a4763;margin:0 auto 10px}.jl-t{min-height:70px}}';
var st=document.createElement('style');st.id='jjnavCss';st.textContent=CSS;document.head.appendChild(st);

var btn=document.getElementById('jjMenuBtn'),old=document.getElementById('jjMenu'),slot=document.getElementById('jjnav');
if(btn){var nb=btn.cloneNode(true);btn.parentNode.replaceChild(nb,btn);btn=nb;if(old){old.hidden=true;old.parentNode.removeChild(old);}btn.removeAttribute('aria-controls');}
else if(slot&&slot.classList.contains('jjnav-slot')){btn=document.createElement('button');btn.type='button';btn.className='jl-slotbtn';btn.innerHTML=ICON;slot.innerHTML='';slot.appendChild(btn);}
else return;
btn.setAttribute('aria-label','JJ.GG 사이트 모음');btn.setAttribute('title','JJ.GG 사이트 모음');btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');

function tile(x){var c=x[0]===here;return '<a class="jl-t'+(c?' cur':'')+'" href="'+x[0]+'" style="--c:'+x[2]+'"'+(c?' aria-current="page"':'')+'><span class="ic">'+x[3]+'</span><b>'+x[1]+'</b><small>'+x[4]+'</small></a>';}
var gate=here==='index.html'||here==='';
var box=document.createElement('div');box.hidden=true;
box.innerHTML='<div class="jl-bg"></div><div class="jl-pan" role="dialog" aria-label="JJ.GG 사이트 모음"><div class="jl-g">'+S.map(tile).join('')+
 '<a class="jl-t gate'+(gate?' cur':'')+'" href="index.html" style="--c:#3a4763"'+(gate?' aria-current="page"':'')+'><span class="ic">대</span><b>대문</b><small>최근 10판 장부 · 경기 뉴스</small></a></div></div>';
document.body.appendChild(box);
var pan=box.querySelector('.jl-pan');
function place(){var r=btn.getBoundingClientRect(),w=pan.offsetWidth||320;pan.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';pan.style.top=(r.bottom+8)+'px';}
function set(o){if(o){box.hidden=false;place();requestAnimationFrame(function(){box.classList.add('jl-on');});}else{box.classList.remove('jl-on');setTimeout(function(){if(!box.classList.contains('jl-on'))box.hidden=true;},170);}btn.setAttribute('aria-expanded',String(o));}
btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();set(box.hidden);});
btn.addEventListener('keydown',function(e){e.stopPropagation();});
box.querySelector('.jl-bg').addEventListener('click',function(){set(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!box.hidden){set(false);btn.focus();}});
addEventListener('resize',function(){if(!box.hidden)place();});
addEventListener('hashchange',function(){set(false);});
addEventListener('pageshow',function(){set(false);});
})();
