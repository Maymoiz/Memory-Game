/* Flip Match core: game logic, storage, tracking, sound, nav. Logic is pure and exported for tests. */
(function(root){
'use strict';
var LEVELS=[{id:'easy',name:'Easy',cols:4,rows:3},{id:'medium',name:'Medium',cols:4,rows:4},{id:'hard',name:'Hard',cols:5,rows:4}];
LEVELS.forEach(function(l){l.pairs=l.cols*l.rows/2;});
var SYMBOLS=['🚀','🛰️','🌍','⭐','🔭','☄️','🪐','🌙','🌞','👽'];

var Game={
  shuffle:function(arr,rng){rng=rng||Math.random;var a=arr.slice();
    for(var i=a.length-1;i>0;i--){var j=Math.floor(rng()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;},
  deck:function(pairs,rng){var c=[];SYMBOLS.slice(0,pairs).forEach(function(s,k){c.push({id:k*2,key:k,s:s},{id:k*2+1,key:k,s:s});});return Game.shuffle(c,rng);},
  isMatch:function(a,b){return a.key===b.key&&a.id!==b.id;},
  stars:function(moves,pairs){return moves<=Math.ceil(pairs*1.6)?3:moves<=Math.ceil(pairs*2.6)?2:1;}
};
if(typeof module!=='undefined')module.exports={Game:Game,LEVELS:LEVELS};
if(typeof document==='undefined')return;

var KEY='flipmatch.v1';
var Store={
  read:function(){try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return {};}},
  write:function(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}},
  record:function(id,r){var d=Store.read(),p=d[id]||{};
    d[id]={time:p.time&&p.time<r.time?p.time:r.time,moves:p.moves&&p.moves<r.moves?p.moves:r.moves,stars:Math.max(p.stars||0,r.stars)};
    Store.write(d);return d[id];},
  unlocked:function(id){var i=LEVELS.findIndex(function(l){return l.id===id;});return i<1||!!Store.read()[LEVELS[i-1].id];},
  reset:function(){try{localStorage.removeItem(KEY);}catch(e){}}
};

/* Swap this one function for Campaign Manager, GA4 or any analytics. */
root.dataLayer=root.dataLayer||[];
function track(event,p){root.dataLayer.push(Object.assign({event:event,page:location.pathname.split('/').pop()||'index.html'},p));}

var ac=null;
function beep(f,d){if(!Store.read().sound)return;
  try{ac=ac||new(root.AudioContext||root.webkitAudioContext)();}catch(e){return;}
  var o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.value=.06;
  o.connect(g);g.connect(ac.destination);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.start();o.stop(ac.currentTime+d);}

function fmt(ms){var s=Math.floor(ms/1000);return Math.floor(s/60)+':'+('0'+s%60).slice(-2);}
function stars(n){return '★★★'.slice(0,n)+'☆☆☆'.slice(0,3-n);}

function nav(){
  var here=location.pathname.split('/').pop()||'index.html';
  function a(h,t){return '<a class="l" href="'+h+'"'+(here===h?' aria-current="page"':'')+'>'+t+'</a>';}
  var h=document.createElement('header');h.className='top';
  h.innerHTML='<a class="logo" href="index.html">Flip Match</a>'+a('levels.html','Play')+a('scores.html','Scores')+'<button id="snd" aria-pressed="false"></button>';
  document.body.prepend(h);
  var b=h.querySelector('#snd');
  function paint(){var on=!!Store.read().sound;b.textContent=on?'Sound on':'Sound off';b.setAttribute('aria-pressed',on);}
  b.onclick=function(){var d=Store.read();d.sound=!d.sound;Store.write(d);paint();beep(660,.08);};
  paint();
}
nav();
root.FM={Game:Game,LEVELS:LEVELS,Store:Store,track:track,beep:beep,fmt:fmt,stars:stars};
})(window);