/* Offline illustrations of specific techniques not covered by the basic motion studies. */
(() => {
  const W=960,H=540,PI=Math.PI,ink='#263e35',green='#688a75',red='#bd5c4a',blue='#61899b',paper='#eeeede', sand='#ded09a';
  const range=(n)=>Array.from({length:n},(_,i)=>i);
  const phase=(t)=>(1-Math.cos(t*PI/2))/2;
  function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
  function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill();}
  function trace(c,pts,col,width=3){c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
  function name(c,txt,x,y,sz=24,col=ink){c.font=`650 ${sz}px -apple-system, sans-serif`;c.fillStyle=col;c.fillText(txt,x,y);}
  function base(c,col=paper){box(c,0,0,W,H,col);}
  function figure(c,x,y,p,style='solid'){
    const step=Math.sin(p*2*PI)*44;
    const hue=style==='glass'?sand:ink;
    if(style==='outline'){c.strokeStyle=hue;c.lineWidth=4;c.beginPath();c.arc(x,y-101,23,0,2*PI);c.stroke();}
    else dot(c,x,y-101,23,hue);
    trace(c,[[x,y-75],[x-2,y+1],[x+step,y+58]],hue,style==='outline'?4:11);
    trace(c,[[x-2,y+1],[x-step,y+57]],hue,style==='outline'?4:11);
    trace(c,[[x-32-step*.42,y-18],[x,y-64],[x+29+step*.42,y-28]],hue,style==='outline'?4:9);
  }
  function cut(c,t,{variant}){
    const i=Math.floor(t*2)%8, stage=i<4?0:1;
    base(c,stage?'#c4d0bf':'#e8d8ba');
    if(variant==='match'){
      if(stage){dot(c,480,255,82,blue);trace(c,[[418,257],[542,257]],paper,4);trace(c,[[480,194],[480,314]],paper,4);}
      else {dot(c,480,255,82,red);dot(c,480,255,49,paper);}
      name(c,stage?'镜头 2 · 圆形接圆形':'镜头 1 · 记住中心圆',92,468);
    } else {
      figure(c,170+i*89,288,i/3);
      trace(c,[[86,353],[870,353]],green,3);
      name(c,i<3?'镜头没换':'直接跳过中间动作',92,468);
    }
  }
  function time(c,t,{variant}){
    base(c);const forward=(t/4)%1, play=(variant==='reverse'?1-forward:variant==='ramp'?forward**2:variant==='slow'?forward*.6:forward);
    const p=variant==='undercrank'?Math.floor(play*8)/8:play;
    for(let i=0;i<10;i++)trace(c,[[95+i*85,411],[95+i*85,434]],green,3);
    trace(c,[[95,411],[860,411]],green,3);
    let x=100+765*p;
    if(variant==='interpolate'||variant==='flow'){
      for(let i=0;i<8;i++)dot(c,100+108*i,271,23,i%2?'#b6c1ac':green);
      if(variant==='flow') for(let i=0;i<7;i++)trace(c,[[125+i*108,330],[181+i*108,330],[168+i*108,322]],green,3);
    }
    if(variant==='difference'){
      box(c,x-54,181,106,112,'#b6c6b7');box(c,x-30,181,106,112,green);box(c,x-54,181,24,112,red);box(c,x+52,181,24,112,red);
    }else {
      c.save();
      c.globalAlpha=Math.min(1,t*6,(4-t)*6);
      dot(c,x,270,48,red);
      c.restore();
    }
  }
  function loopWheel(c,t,{variant}){
    base(c);
    const cx=480,cy=266,a=t*PI/2;
    if(variant==='disc'){
      dot(c,cx,cy,187,green);dot(c,cx,cy,136,paper);
      for(const i of range(12)){const b=a+i*PI/6;dot(c,cx+164*Math.cos(b),cy+164*Math.sin(b),6,ink);dot(c,cx+111*Math.cos(b),cy+111*Math.sin(b),9,sand);}
      figure(c,cx,cy+35,t);
    }else{
      for(const i of range(10)){const b=a+i*PI/5;const x=cx+181*Math.cos(b),y=cy+150*Math.sin(b);box(c,x-25,y-32,50,64,i%2?blue:green);dot(c,x,y-8,7,paper);}
      figure(c,cx,cy+35,t);
    }
    name(c,'连续图格 · 视像形成循环',71,480);
  }
  function layering(c,t,{variant}){
    base(c,variant==='backlight'?'#29483d':paper);
    const p=phase(t);
    if(variant==='face'||variant==='age'||variant==='replace'||variant==='puppet'){
      const x=460+(variant==='replace'||variant==='face'?108*(p-.5):0), y=255;
      box(c,108,110,740,300,'#cad2ba');
      dot(c,x,y,103,variant==='age'&&p>.52?'#bfd2ba':sand);
      dot(c,x-34,y-16,8,ink);dot(c,x+34,y-16,8,ink);
      trace(c,[[x-39,y+37],[x,y+35+14*p],[x+39,y+37]],ink,5);
      if(variant==='face') {trace(c,[[x-79,y-28],[x-13,y-28],[x,y-15],[x+13,y-28],[x+79,y-28]],red,9);}
      if(variant==='age')for(let i=0;i<5;i++){c.globalAlpha=1-p;trace(c,[[x-34,y-54+7*i],[x+35,y-54+7*i]],green,2);c.globalAlpha=1;}
      if(variant==='replace'){c.globalAlpha=p;dot(c,x,y+12,90,'#be8071');c.globalAlpha=1;dot(c,x-36,y-17,8,ink);dot(c,x+36,y-17,8,ink);trace(c,[[x-39,y+38],[x+40,y+29]],ink,5);}
      if(variant==='puppet'){trace(c,[[x,y-105],[x+130,60],[x+160,380]],green,5);dot(c,x+130,60,9,red);}
    }else{
      box(c,96,109,768,316,variant==='backlight'?'#d5b97c':'#c9d7c2');
      const x=270+420*p;
      for(const i of range(4))box(c,133+200*i,200-i*16,115,200+i*16,i%2?green:blue);
      box(c,101,390,762,35,green);
      if(variant==='printer'){
        c.globalAlpha=p;box(c,96,109,768,316,blue);dot(c,586,181,50,sand);c.globalAlpha=1;
      }else if(variant==='cinemat'){
        dot(c,666,165,43,sand);
        box(c,101,337,762,83,'#9db8af');
        for(let i=0;i<7;i++){
          const yy=348+9*i;
          trace(c,range(35).map(n=>[112+n*21,yy+Math.sin(n*.68+t*PI/2+i*.8)*4]),blue,2);
        }
      }else figure(c,x,310,t,variant==='rotoscope'?'outline':variant==='backlight'?'glass':'solid');
      if(variant==='rotoscope'){c.globalAlpha=.2;figure(c,x+12,314,t);c.globalAlpha=1;}
    }
  }
  function material(c,t,{variant}){
    base(c,variant==='sand'?'#393d33':paper);
    const p=phase(t);
    if(variant==='flicker'){const q=Math.floor(t*2)%2;box(c,110,110,740,320,q?'#c2d1bc':'#25362e');dot(c,480,270,83,q?red:blue);return;}
    if(variant==='bars'||variant==='scan'){
      const count=16;
      for(let i=0;i<count;i++){
        const h=20,w=570,x=196+110*Math.sin(t*PI/2+i*.39),y=100+i*21;
        box(c,x,y,w,h,variant==='bars'?[green,blue,red,sand][i%4]:(i%2?green:ink));
      }
      return;
    }
    if(variant==='rain'){
      base(c,'#20352d');for(let i=0;i<20;i++)for(let j=0;j<7;j++)name(c,String((i*j+17)%10),70+i*44,((j*74+t*130+i*53)%520)+4,21,j===6?'#b9d1ae':green);
      return;
    }
    if(variant==='pin'){
      for(let i=0;i<30;i++)for(let j=0;j<14;j++)dot(c,130+i*24,105+j*24,4+4*Math.sin(i*.47+j*.41+t*PI/2),ink);
      return;
    }
    if(variant==='holo'){
      const a=t*PI/2;const x=480+Math.cos(a)*84;dot(c,x,250,96,'#b6d7ca');
      for(let i=0;i<6;i++)trace(c,[[x-88+i*24,306],[x-58+i*24,170]],blue,2);
      return;
    }
    for(let i=0;i<250;i++){
      const x=100+i*87%760,y=105+i*53%335;
      const dist=Math.hypot(x-480,y-270);
      if(variant==='sand'&&dist>(120+115*p))continue;
      if(variant==='palette')dot(c,x,y,10,[green,blue,red,sand][(i+Math.floor(t*2))%4]);
      else dot(c,x,y,variant==='celluloid'?3:6,variant==='sand'?sand:(i%3?green:red));
    }
  }
  function pendulum(c,t){
    base(c);const a=t*PI/2;
    const points=range(350).map(i=>{const q=i*.07;return[480+190*Math.sin(2.9*q+a)*Math.exp(-q*.038),270+145*Math.sin(3.1*q+a+.7)*Math.exp(-q*.045)];});
    trace(c,points,green,2);dot(c,...points[0],9,red);
  }
  function carry(c,t){
    base(c,'#dfe5d5');
    const p=phase(t),x=225+504*p;
    dot(c,x,275,78,green);
    for(let i=0;i<38;i++){
      const w=14+i*19%60, s=(i*37%101)/101;
      box(c,x-(7+218*p)*s,211+i*19%151,w,7+i%8,[blue,red,sand,ink][i%4]);
    }
  }
  function stage(c,t,{variant}){
    base(c,'#e0e7d9');const p=phase(t);
    box(c,210,346,540,44,green);dot(c,480,320,29,red);
    const height=125, width=175+104*p;
    box(c,480-width/2,221-40*p,width,height,ink);box(c,485-width/2,227-40*p,width*.78,height*.74,blue);
    if(variant==='opening')name(c,'开场标题',417,155-28*p,34,ink);
  }
  function interp(c,t,{variant}){
    base(c);const p=phase(t);
    const steps=variant==='vector'?5:18;
    for(let i=0;i<=steps;i++){
      const a=i/steps*2*PI+t*PI/2;
      const x=480+220*Math.cos(a),y=270+117*Math.sin(a);
      if(variant==='vector')trace(c,[[480,270],[x,y]],green,2);
      dot(c,x,y,4+(11+6*p)*(i%3)/2,i%3?blue:red);
    }
    dot(c,480,270,55+39*p,green);
  }
  Object.assign(window.VISUAL_ATLAS_DEMOS,{cut,time,loopWheel,layering,material,pendulum,carry,stage,interp});
})();
