(function(){
  var chat=document.getElementById('chat');
  var STEPS=[
    {k:'out',t:'Je te raconte une histoire ?',h:'08:02'},
    {k:'in', t:'Vas-y 😄',h:'08:02'},
    {k:'out',t:'Il y avait deux amis : « Je t’aime » et « Je te déteste »',h:'08:03'},
    {k:'note',b:'Elle a déjà dit oui',t:'Tu poses une question facile. Elle entre dans ton jeu avant de s’en rendre compte.'},
    {k:'in', t:'Ok, continue',h:'08:03'},
    {k:'out',t:'« Je t’aime » a tiré dans le ballon… et cassé la vitre des voisins',h:'08:04'},
    {k:'in', t:'Oups 😬',h:'08:04'},
    {k:'out',t:'Entre les deux, c’est qui le responsable ?',h:'08:05'},
    {k:'in', t:'Je t’aime 😅',h:'08:05'},
    {k:'note',b:'Le détail qui change tout',t:'Pour répondre, elle doit écrire « Je t’aime ». Tu n’as rien demandé de plus.'}
  ];
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(step){
    var d=document.createElement('div');
    if(step.k==='note'){d.className='note';d.innerHTML='<b></b><span></span>';d.firstChild.textContent=step.b;d.lastChild.textContent=step.t;return d;}
    d.className='msg '+step.k;var p=document.createElement('p');p.textContent=step.t;var tm=document.createElement('time');tm.textContent=step.h;d.appendChild(p);d.appendChild(tm);return d;
  }
  function trim(){while(chat.scrollHeight>chat.clientHeight+2&&chat.children.length>1){chat.removeChild(chat.firstChild);}}
  var timer=null,i=0,running=false;
  function wait(ms){return new Promise(function(r){timer=setTimeout(r,ms);});}
  async function play(){
    if(running)return;running=true;
    while(running){
      chat.innerHTML='';
      for(i=0;i<STEPS.length&&running;i++){
        var s=STEPS[i];
        if(s.k==='in'){var ty=document.createElement('div');ty.className='typing';ty.innerHTML='<i></i><i></i><i></i>';chat.appendChild(ty);trim();await wait(850);if(!running)return;chat.removeChild(ty);}
        else if(s.k==='out'){await wait(900);if(!running)return;}
        else {await wait(500);if(!running)return;}
        chat.appendChild(el(s));trim();
        await wait(s.k==='note'?3200:700);
      }
      await wait(2200);
    }
  }
  function stop(){running=false;clearTimeout(timer);}
  if(chat){
    if(reduce){STEPS.forEach(function(s){chat.appendChild(el(s));});trim();}
    else if('IntersectionObserver' in window){
      new IntersectionObserver(function(e){e[0].isIntersecting?play():stop();},{threshold:.35}).observe(document.getElementById('phone'));
    } else play();
  }
  /* sticky buy bar once the hero button leaves the screen */
  var sticky=document.getElementById('sticky'),first=document.querySelector('.hero [data-buy]');
  if(sticky&&first&&'IntersectionObserver' in window){
    new IntersectionObserver(function(e){sticky.classList.toggle('show',!e[0].isIntersecting&&e[0].boundingClientRect.top<0);}).observe(first);
  }
})();
