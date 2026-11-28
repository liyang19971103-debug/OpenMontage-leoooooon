/* Short, original diagrams. Each loop is a study of one named action. */
(() => {
  const W = 960, H = 540;
  const ink = '#29433a', pine = '#507b68', cream = '#f0eedf', rust = '#b94b3a', sand = '#e0cf9c';
  const blue = '#507a89', muted = '#a8b6a4';
  const ease = (p) => Math.max(0, Math.min(1, p)) ** 2 * (3 - 2 * Math.max(0, Math.min(1, p)));
  const pulse = (t) => (1 - Math.cos(Math.PI * t / 2)) / 2;
  const rect = (ctx,x,y,w,h,c) => {ctx.fillStyle=c; ctx.fillRect(x,y,w,h);};
  function disk(ctx,x,y,r,c) {
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,Math.max(.01,r),0,2*Math.PI);ctx.fill();
  }
  function path(ctx,points,color,width=3) {
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';
    ctx.beginPath();
    points.forEach(([x,y],i)=>{if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});ctx.stroke();
  }
  function label(ctx,text,x,y,size=25,c=ink) {
    ctx.font=`700 ${size}px -apple-system, "PingFang SC", sans-serif`;ctx.fillStyle=c;ctx.fillText(text,x,y);
  }
  function grid(ctx) {
    rect(ctx,0,0,W,H,cream);
    for(let i=40;i<W;i+=55)path(ctx,[[i,0],[i,H]],'#c6cdba77',1);
    for(let i=38;i<H;i+=55)path(ctx,[[0,i],[W,i]],'#c6cdba77',1);
  }
  function hill(ctx, x=0, y=0) {
    ctx.save();ctx.translate(x,y);
    rect(ctx,0,0,W,H,'#dce4d4');
    disk(ctx,690,150,52,'#dfca85');
    ctx.fillStyle=muted;ctx.beginPath();ctx.moveTo(0,395);ctx.lineTo(230,178);ctx.lineTo(375,342);
    ctx.lineTo(543,208);ctx.lineTo(W,390);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
    rect(ctx,0,427,W,112,pine);
    ctx.restore();
  }
  function cards(ctx,t) {
    grid(ctx);const p=pulse(t);
    for(let i=0;i<3;i++){
      const x=135+i*236, y=260-120*ease(p*1.55-i*.19);
      rect(ctx,x,y,187,160,['#dbcbae','#b1c6b6','#adc2c7'][i]);
      rect(ctx,x+20,y+39,99,8,ink);rect(ctx,x+20,y+62,126,5,'#687e70');
      disk(ctx,x+34,y+116,12,[rust,ink,blue][i]);
    }
  }
  function wipe(ctx,t) {
    const p=ease(pulse(t));
    hill(ctx);ctx.save();ctx.beginPath();ctx.rect(0,0,W*p,H);ctx.clip();
    rect(ctx,0,0,W,H,'#d3d8c8');disk(ctx,590,174,73,'#b46c5b');rect(ctx,0,373,W,167,'#8a9e8c');
    ctx.restore();path(ctx,[[W*p,0],[W*p,H]],rust,5);
  }
  function dissolve(ctx,t) {
    hill(ctx);ctx.save();ctx.globalAlpha=pulse(t);
    rect(ctx,0,0,W,H,'#597081');disk(ctx,650,131,54,'#e6dfbd');
    rect(ctx,0,395,W,145,'#2b4b4c');ctx.restore();
  }
  function iris(ctx,t) {
    rect(ctx,0,0,W,H,ink);ctx.save();ctx.beginPath();ctx.arc(W/2,H/2,30+pulse(t)*550,0,2*Math.PI);ctx.clip();
    hill(ctx);ctx.restore();
  }
  function zoom(ctx,t) {
    grid(ctx);const z=1+pulse(t)*2.25;
    ctx.save();ctx.translate(480,270);ctx.scale(z,z);
    rect(ctx,-125,-95,250,190,'#c5cfbe');disk(ctx,15,-10,49,pine);
    path(ctx,[[-125,95],[-42,4],[13,53],[83,-32],[125,9]],ink,5);ctx.restore();
  }
  function pan(ctx,t) {
    grid(ctx);ctx.save();ctx.translate(235-460*pulse(t),0);
    for(let i=-2;i<9;i++){const h=120+(i+2)*57%220;rect(ctx,i*185,425-h,135,h,i%2?blue:pine);}
    ctx.restore();path(ctx,[[475,65],[475,477]],rust,2);
  }
  function rack(ctx,t) {
    grid(ctx);const p=pulse(t);ctx.save();ctx.filter=`blur(${p*16}px)`;disk(ctx,300,300,130,pine);ctx.restore();
    ctx.save();ctx.filter=`blur(${(1-p)*16}px)`;rect(ctx,564,142,126,148,rust);ctx.restore();
  }
  function light(ctx,t) {
    grid(ctx);
    const x=250+475*pulse(t), g=ctx.createRadialGradient(x,275,8,x,275,258);
    g.addColorStop(0,'#f1db9b');g.addColorStop(1,'#b2ac8900');
    disk(ctx,475,270,117,pine);rect(ctx,0,0,W,H,g);disk(ctx,x,166,19,rust);
  }
  function frame(ctx,t) {
    grid(ctx);const p=pulse(t);
    for(let i=0;i<5;i++){
      const x=120+i*155, y=367-177*ease(p*2-i*.22);
      disk(ctx,x,y,30,i===4?rust:pine);
      path(ctx,[[x,407],[x,430]],muted,2);
    }
  }
  function ghost(ctx,t) {
    grid(ctx);
    for(let i=7;i>=0;i--){
      const p=pulse(t-i*.115);ctx.save();ctx.globalAlpha=(8-i)/9;
      disk(ctx,240+470*p,235+60*Math.sin(p*Math.PI),59,i?pine:rust);ctx.restore();
    }
  }
  function morph(ctx,t) {
    grid(ctx);const p=pulse(t);
    ctx.fillStyle=pine;ctx.beginPath();
    for(let i=0;i<=64;i++){
      const a=i/64*2*Math.PI, r=116*(1-p)+p*(116/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))));
      const x=480+Math.cos(a)*r,y=270+Math.sin(a)*r;
      if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
    }
    ctx.fill();
  }
  function particles(ctx,t) {
    grid(ctx);const p=pulse(t);
    for(let i=0;i<118;i++){
      const a=i/118*2*Math.PI, row=(i*73%101)/100;
      disk(ctx,480+Math.cos(a)*(105+(row-.5)*446*p),270+Math.sin(a)*(105+(row-.5)*280*p),2+row*4,i%8?pine:rust);
    }
  }
  function wave(ctx,t) {
    grid(ctx);
    for(let row=0;row<3;row++)path(ctx,Array.from({length:72},(_,i)=>[72+11.5*i,155+row*111+Math.sin(i*.18-t*Math.PI/2+row)*38]),[pine,blue,rust][row],4);
  }
  function glitch(ctx,t) {
    grid(ctx);const p=pulse(t);
    ctx.save();ctx.globalAlpha=.65;
    rect(ctx,330-p*50,150,300,230,'#b9534b');rect(ctx,330+p*55,150,300,230,'#487b96');ctx.restore();
    for(let i=0;i<12;i++)if((Math.floor(t*8)+i*3)%9<3){const y=138+i*22;rect(ctx,302+(i%4)*33,y,295+(i%3)*24,9,[ink,pine,blue][i%3]);}
  }
  function type(ctx,t) {
    grid(ctx);
    '信息标题'.split('').forEach((s,i)=>{
      const p=ease(pulse(t)*1.55-i*.12);
      ctx.save();ctx.globalAlpha=p;label(ctx,s,253+i*120,302+93*(1-p),96,i===0?rust:ink);ctx.restore();
    });
  }
  function drawline(ctx,t) {
    grid(ctx);const p=pulse(t), steps=[[[120,374],[295,374]],[[295,374],[409,213]],[[409,213],[574,213]],[[574,213],[640,148]],[[640,148],[786,148]]];
    steps.forEach(([a,b],i)=>{
      const d=ease(p*steps.length-i);
      path(ctx,[a,[a[0]+(b[0]-a[0])*d,a[1]+(b[1]-a[1])*d]],ink,5);
      if(d>.9)disk(ctx,b[0],b[1],7,rust);
    });
  }
  function clock(ctx,t) {
    grid(ctx);const p=pulse(t);
    for(let i=0;i<36;i++){
      const a=i/36*2*Math.PI;path(ctx,[[480+Math.cos(a)*151,270+Math.sin(a)*151],[480+Math.cos(a)*(i%3?139:129),270+Math.sin(a)*(i%3?139:129)]],ink,2);
    }
    path(ctx,[[480,270],[480+107*Math.sin(p*2*Math.PI),270-107*Math.cos(p*2*Math.PI)]],rust,5);disk(ctx,480,270,9,rust);
  }
  function flip(ctx,t) {
    grid(ctx);const p=pulse(t), w=Math.max(8,363*Math.abs(Math.cos(p*Math.PI)));
    rect(ctx,480-w/2,142,w,255,p<.5?pine:blue);
    if(w>70)label(ctx,p<.5?'01':'02',462,282,31,cream);
  }
  function graph(ctx,t) {
    grid(ctx);const p=pulse(t);
    path(ctx,[[139,139],[139,406],[817,406]],ink,3);
    for(let i=0;i<6;i++){
      const h=(67+i*31+(i%2)*23)*ease(p*1.7-i*.12);rect(ctx,174+i*106,406-h,66,h,i===5?rust:pine);
    }
  }
  function orbit(ctx,t) {
    grid(ctx);const a=t/4*Math.PI*2;
    for(let i=0;i<75;i++){const b=i/75*Math.PI*2;disk(ctx,480+Math.cos(b)*226,270+Math.sin(b)*104,1.6,muted);}
    disk(ctx,480,270,89,pine);
    disk(ctx,480+Math.cos(a)*226,270+Math.sin(a)*104,24,rust);
  }
  function assemble(ctx,t) {
    grid(ctx);const p=pulse(t);
    for(let i=0;i<4;i++){
      const y=168+i*48+(i-1.5)*100*p;rect(ctx,308,y,344,38,i%2?muted:pine);rect(ctx,307,y+35,347,3,ink);
    }
  }
  function bounce(ctx,t) {
    grid(ctx);const p=Math.max(0,Math.sin((t-.15)*Math.PI/2));const y=352-180*p-13*p*Math.sin(t*15);
    path(ctx,[[114,398],[846,398]],ink,3);rect(ctx,388,y,184,45,rust);label(ctx,'标题',451,y+32,28,cream);
  }
  function rotate(ctx,t) {
    grid(ctx);ctx.save();ctx.translate(480,270);ctx.rotate(t/4*Math.PI*2);
    rect(ctx,-108,-108,216,216,pine);rect(ctx,-74,-74,148,148,cream);disk(ctx,0,0,42,rust);ctx.restore();
  }
  function photo(ctx,t) {
    grid(ctx);const p=pulse(t);
    for(let i=0;i<6;i++){
      const x=100+(i%3)*253+(i-2.5)*28*p, y=100+Math.floor(i/3)*171+(i%3-1)*40*p;
      rect(ctx,x,y,193,142,'#fcf8eb');rect(ctx,x+11,y+11,171,109,[muted,blue,pine][i%3]);disk(ctx,x+115,y+42,17,sand);
    }
  }
  function split(ctx,t) {
    grid(ctx);const p=pulse(t);
    rect(ctx,117,138,726,264,pine);rect(ctx,117+726*p,138,726*(1-p),264,blue);
    path(ctx,[[117+726*p,138],[117+726*p,402]],cream,5);
  }
  function hold(ctx,t) {
    grid(ctx);const p=t<.8?t/.8:t<2.5?1:1-ease((t-2.5)/1.5);
    disk(ctx,214+534*p,270,53,pine);
    if(t>=.8&&t<2.5)label(ctx,'停住',439,389,31,rust);
  }
  function stop(ctx,t) {
    grid(ctx);const p=Math.round(pulse(t)*8)/8;
    rect(ctx,160+555*p,216,100,100,pine);path(ctx,[[123,345],[836,345]],muted,2);
  }
  function mirror(ctx,t) {
    grid(ctx);const a=t/4*Math.PI*2;ctx.save();ctx.translate(480,270);
    for(let i=0;i<9;i++){ctx.save();ctx.rotate(a+i*2*Math.PI/9);rect(ctx,33,0,143,27,i%2?blue:pine);disk(ctx,171,13,15,i%3?muted:rust);ctx.restore();}
    ctx.restore();
  }
  Object.assign(window.VISUAL_ATLAS_DEMOS,{cards,wipe,dissolve,iris,zoom,pan,rack,light,frame,ghost,morph,particles,wave,glitch,type,drawline,clock,flip,graph,orbit,assemble,bounce,rotate,photo,split,hold,stop,mirror});
})();
