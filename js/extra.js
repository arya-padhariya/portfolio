(function(){
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function all(s){return Array.prototype.slice.call(document.querySelectorAll(s))}
  // Twinkling stars and the odd shooting star
  if(!calm){
    var c=document.createElement('canvas');c.id='sky';document.body.appendChild(c);
    var x=c.getContext('2d'),stars=[],shot=null;
    var size=function(){c.width=innerWidth;c.height=innerHeight;stars=Array.from({length:Math.min(90,innerWidth/14)},function(){return{x:Math.random()*c.width,y:Math.random()*c.height,r:Math.random()*1.3+.3,p:Math.random()*7}})};
    addEventListener('resize',size);size();
    (function draw(t){
      x.clearRect(0,0,c.width,c.height);x.fillStyle='#cdd3ff';
      stars.forEach(function(s){x.globalAlpha=.3+.7*Math.abs(Math.sin(t/900+s.p));x.beginPath();x.arc(s.x,(s.y-scrollY*.08*s.r%c.height+c.height)%c.height,s.r,0,7);x.fill()});
      if(!shot&&Math.random()<.004)shot={x:Math.random()*c.width,y:Math.random()*c.height*.4,l:1};
      if(shot){x.globalAlpha=shot.l;x.strokeStyle='#aab6ff';x.lineWidth=2;x.beginPath();x.moveTo(shot.x,shot.y);x.lineTo(shot.x-90,shot.y-35);x.stroke();shot.x+=12;shot.y+=4.6;shot.l-=.018;if(shot.l<=0)shot=null}
      requestAnimationFrame(draw);
    })(0);
  }
  // Blog pages only: menu and topic filters
  if(document.querySelector('.read')){
    var menu=document.getElementById('menu'),btn=document.querySelector('.menu-btn');
    btn.addEventListener('click',function(){var o=menu.classList.toggle('is-open');btn.setAttribute('aria-expanded',o)});
    all('.filters button').forEach(function(b){b.addEventListener('click',function(){
      all('.filters button').forEach(function(y){y.setAttribute('aria-pressed',y===b)});
      var n=0;all('.post').forEach(function(p){p.hidden=b.textContent!=='All'&&p.dataset.topic!==b.textContent;if(!p.hidden)n++});
      document.getElementById('none').hidden=n>0;
    })});
  }
})();
