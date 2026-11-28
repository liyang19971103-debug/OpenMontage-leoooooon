/* Original five-second loops approved in the reference review. */
(() => {
  const background = '#f0eedf', surface = '#faf8f0', edge = '#a8b6a4';
  const ink = '#29433a', quiet = '#52695d', accent = '#a84331';
  const canvases = new WeakMap();

  function createExamples(ctx) {
    const clamp = p => Math.max(0, Math.min(1, p));
    const mix = (a,b,p) => a+(b-a)*p;
    const ease = (a,b,t) => { const p=clamp((t-a)/(b-a)); return p*p*(3-2*p); };
    function rect(x,y,w,h,{fill,stroke,weight=2,r=10}={}) {
      ctx.beginPath();
      ctx.roundRect(x,y,w,h,r);
      if (fill) { ctx.fillStyle=fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle=stroke; ctx.lineWidth=weight; ctx.stroke(); }
    }
    function line(points,color,weight=2) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const point of points.slice(1)) ctx.lineTo(...point);
      ctx.strokeStyle=color;
      ctx.lineWidth=weight;
      ctx.stroke();
    }
    function label(text,x,y,{size=24,color=ink,align='center',mono=false}={}) {
      ctx.font='500 '+size+'px '+(mono?'ui-monospace, monospace':'system-ui, sans-serif');
      ctx.textAlign=align;
      ctx.textBaseline='middle';
      ctx.fillStyle=color;
      ctx.fillText(text,x,y);
    }
    function dot(x,y,r,color) {
      ctx.beginPath();
      ctx.arc(x,y,r,0,Math.PI*2);
      ctx.fillStyle=color;
      ctx.fill();
    }
    function blend(alpha,draw) {
      if (alpha<=0) return;
      ctx.save();
      ctx.globalAlpha*=alpha;
      draw();
      ctx.restore();
    }
    function exhibit(t) {
      rect(92,63,456,208,{stroke:edge,r:14});
      label('展区平面图',320,35,{color:quiet});
      ['A','B','C'].forEach((name,i) => {
        const x=124+i*134;
        rect(x,103,124,95,{fill:surface,stroke:edge,r:7});
        label(name,x+62,151,{size:30,mono:true});
      });
      blend(ease(.55,1.25,t),() => {
        rect(253,98,134,105,{stroke:accent,weight:5});
        label('当前展位',320,226);
      });
      blend(ease(2.15,3.15,t),() => {
        ctx.setLineDash([9,6]);
        rect(104,77,432,181,{stroke:accent,weight:3,r:12});
        ctx.setLineDash([]);
        label('活动范围',456,291);
      });
    }
    function countUp(t) {
      const value=Math.round(120*ease(.9,2.35,t));
      label('已报名',320,73,{size:28,color:quiet});
      label(String(value),320,159,{size:106,mono:true});
      label('人',320,243,{size:26,color:quiet});
    }
    function floors(t) {
      const rows=[185,124,63];
      rect(142,55,356,191,{stroke:edge,r:9});
      rows.forEach((y,i) => {
        rect(150,y,340,53,{fill:surface,stroke:edge,r:5});
        line([[320,y],[320,y+53]],edge);
        label(String(i+1)+' 楼',122,y+26,{color:quiet,align:'right'});
        label('A',235,y+26,{mono:true});
        label('B',405,y+26,{mono:true});
      });
      blend(ease(.55,1.1,t)*(1-ease(1.75,2.15,t)),() => rect(150,rows[0],340,53,{stroke:accent,weight:5,r:5}));
      blend(ease(1.75,2.15,t)*(1-ease(3.05,3.45,t)),() => rect(150,rows[1],340,53,{stroke:accent,weight:5,r:5}));
      blend(ease(3.05,3.45,t),() => rect(321,rows[1],169,53,{stroke:accent,weight:5,r:5}));
      label(t<.65?'全楼平面':t<1.95?'一楼':t<3.25?'二楼':'二楼 B 室',320,280);
    }
    function cause(t) {
      const drop=31*ease(1.1,1.85,t);
      const turn=.10*ease(1.7,2.55,t);
      const roll=ease(2.25,3.96,t);
      line([[105,246],[535,246]],edge,3);
      rect(156,160,19,86,{fill:surface,stroke:edge,r:3});
      rect(464,195,19,51,{fill:surface,stroke:edge,r:3});
      rect(464,158+drop,19,37-drop,{fill:surface,stroke:drop>1?accent:edge,weight:3,r:3});
      ctx.save();
      ctx.translate(165,146);
      ctx.rotate(turn);
      rect(-21,0,360,14,{fill:ink,r:4});
      const x=145+157*roll;
      dot(x,-17,17,accent);
      ctx.save();
      ctx.translate(x,-17);
      ctx.rotate(9*roll);
      dot(-5,-6,4,ink);
      ctx.restore();
      ctx.restore();
      label(t<1.15?'支架托住托盘':t<2.23?'右侧接头下沉':'托盘倾斜，小球滚动',320,278,{size:26});
    }
    function cutaway(t) {
      const up=58*ease(2.45,3.5,t);
      const cover=1-ease(.8,2.0,t);
      ctx.save();
      ctx.translate(0,-up);
      rect(158,80,324,166,{stroke:edge,r:14});
      blend(1-cover,() => {
        rect(181,107,105,102,{fill:surface,stroke:edge,r:8});
        label('水箱',234,159);
        rect(379,122,76,70,{fill:surface,stroke:edge,r:8});
        label('水泵',417,157);
        line([[286,157],[379,157]],accent,7);
        blend(ease(2.6,3.45,t),() => {
          line([[417,192],[417,287],[234,287],[234,209]],accent,7);
          label('回流管',475,285,{color:quiet});
        });
      });
      blend(cover,() => {
        rect(158,80,324,166,{fill:surface,stroke:edge,r:14});
        label('设备外壳',320,163,{size:28});
      });
      ctx.restore();
    }
    function notifications(t) {
      const notices=[['11:00','写五分钟提纲'],['13:30','录一段旁白'],['15:15','检查初剪']];
      const positions=[.45,1.65,2.85].map(start=>ease(start,start+.4,t));
      rect(168,17,304,286,{stroke:edge,weight:3,r:22});
      label('提醒',320,47,{size:26});
      notices.forEach(([time,message],i) => {
        const later=positions.slice(i+1).reduce((sum,p)=>sum+p,0);
        const active=1-clamp(later);
        const y=mix(55,76,positions[i])+later*67;
        blend(positions[i],() => {
          rect(184,y,272,57,{fill:surface,stroke:edge,r:9});
          blend(active,() => rect(184,y,272,57,{stroke:accent,weight:4,r:9}));
          const color=active>.6?ink:quiet;
          label(time,196,y+29,{size:23,mono:true,align:'left',color});
          label(message,280,y+29,{align:'left',color});
        });
      });
    }
    function checklist(t) {
      ['写稿','配音','发布'].forEach((text,i) => {
        const y=43+i*84, x=201, b=y+29;
        const p=ease(.75+i*1.05,1.12+i*1.05,t);
        rect(176,y,288,61,{fill:surface,r:9});
        rect(194,y+14,31,31,{stroke:p>0?accent:quiet,weight:2.5,r:6});
        if (p>0 && p<.35) line([[x,b],[mix(x,x+7,p/.35),mix(b,b+5,p/.35)]],accent,4);
        if (p>=.35) {
          const advance=(p-.35)/.65;
          line([[x,b],[x+7,b+5],[mix(x+7,x+20,advance),mix(b+5,b-8,advance)]],accent,4);
        }
        label(text,249,y+31,{size:27,align:'left'});
      });
    }
    function tally(t) {
      label('待处理',226,45);
      label('已处理',444,45);
      line([[124,248],[522,248]],edge);
      for (let i=0;i<6;i++) {
        const start=.45+i*.29;
        if (t<start) continue;
        const x=151+(i%3)*51;
        const y=mix(66,212-41*Math.floor(i/3),ease(start,start+.38,t));
        rect(x,y,45,33,{fill:surface,stroke:ink,r:4});
        line([[x+17,y+4],[x+28,y+4]],edge,3);
      }
      blend(ease(2.55,2.73,t),() => {
        rect(422,mix(66,212,ease(2.55,3.02,t)),45,33,{fill:accent,r:4});
      });
      blend(ease(3.05,3.38,t),() => label('6  比  1',320,283,{size:27,mono:true}));
    }
    function tether(t) {
      const start=220;
      const extension=210*(ease(.55,2.18,t)-ease(2.32,3.05,t));
      const rebound=15*(ease(2.98,3.17,t)-ease(3.17,3.54,t));
      const x=start+extension-rebound;
      line([[105,224],[535,224]],edge);
      line([[132,177],[x,202]],t>=2.1&&t<=2.75?accent:quiet,4);
      rect(124,152,14,72,{fill:ink,r:4});
      dot(start,224,5,quiet);
      dot(x,202,21,ink);
      label(t<.55?'起点':t<2.32?'牵引线拉长':'松手，弹回起点',320,268);
    }
    function lens(t) {
      const shift=42*ease(2.05,2.75,t);
      const selectSquares=t>=2.4;
      const drawIcons=filtered => {
        for(let i=0;i<9;i++) {
          const x=80+i*70-shift;
          const square=i%2===0;
          const active=filtered&&square===selectSquares;
          const color=active?accent:edge;
          if (square) rect(x-13,145,26,26,{fill:active?accent:surface,stroke:color,r:4});
          else dot(x,158,active?16:13,color);
        }
      };
      rect(92,114,456,88,{fill:surface,stroke:edge});
      ctx.save();
      ctx.beginPath();ctx.rect(94,114,452,88);ctx.clip();
      drawIcons(false);
      ctx.restore();
      ctx.save();
      ctx.beginPath();ctx.arc(320,158,68,0,Math.PI*2);ctx.clip();
      ctx.fillStyle=surface;ctx.fillRect(250,88,140,140);
      drawIcons(true);
      ctx.restore();
      ctx.beginPath();ctx.arc(320,158,68,0,Math.PI*2);
      ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.stroke();
      label(selectSquares?'寻找方形':'寻找圆形',320,263);
    }
    function copies(t) {
      const stains=[[24,34,4],[67,99,3],[34,115,4],[60,42,5],[83,64,3],[24,78,4]];
      ['原件','第一次复制','第二次复制'].forEach((text,i) => {
        const start=i===0?-.4:.45+i*1.08;
        const p=ease(start,start+.38,t);
        const x=102+i*158,y=mix(86,74,p);
        blend(p,() => {
          rect(x,y,116,146,{fill:surface,stroke:edge,r:6});
          rect(x+40,y+57,36,34,{stroke:ink,weight:3,r:2});
          line([[x+38,y+60],[x+58,y+42],[x+79,y+60]],ink,3);
          for(const [dx,dy,r] of stains.slice(0,i*3)) dot(x+dx,y+dy,r,accent);
          label(text,x+58,253,{size:22});
        });
      });
    }
    function curve(t) {
      const sections=[
        {x:98,w:118,color:accent,text:'停滞',start:.38,y:p=>182+Math.sin(p*14*Math.PI)*4},
        {x:216,w:118,color:quiet,text:'试探',start:1.34,y:p=>182-Math.sin(p*4*Math.PI)*17},
        {x:334,w:177,color:ink,text:'起势',start:2.34,y:p=>182-118*p*p*p},
      ];
      line([[86,220],[540,220]],edge);
      for(const segment of sections) {
        const p=ease(segment.start,segment.start+.8,t);
        if(p<=0) continue;
        const points=Array.from({length:49},(_,i)=>{
          const q=p*i/48;
          return [segment.x+segment.w*q,segment.y(q)];
        });
        line(points,segment.color,5);
        blend(ease(segment.start+.34,segment.start+.8,t),() =>
          label(segment.text,segment.x+segment.w/2,256,{color:ink}));
      }
    }
    function depth(t) {
      ctx.beginPath();
      ctx.moveTo(289,39);ctx.lineTo(351,39);ctx.lineTo(494,264);ctx.lineTo(146,264);
      ctx.closePath();ctx.fillStyle=surface;ctx.fill();
      line([[289,39],[146,264],[494,264],[351,39]],edge);
      line([[320,43],[320,256]],edge);
      blend(ease(.48,1.1,t),() => {
        dot(320,61,10,accent);
        label('一年目标',349,62,{size:22,align:'left'});
      });
      blend(ease(1.55,2.15,t),() => {
        line([[320,139],[320,109],[349,118],[320,126]],accent,4);
        label('本月计划',365,121,{size:23,align:'left'});
      });
      blend(ease(2.59,3.17,t),() => {
        for(let i=0;i<3;i++) rect(262+i*43,201,30,27,{fill:surface,stroke:accent,weight:3,r:4});
        label('明天三件事',320,250);
      });
    }
    return {exhibit, countUp, floors, cause, cutaway, notifications, checklist, tally, tether, lens, copies, curve, depth};
  }

  function drawExample(name) {
    return (ctx, time) => {
      if (!canvases.has(ctx)) canvases.set(ctx, createExamples(ctx));
      ctx.save();
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, 960, 540);
      ctx.translate(0, 30);
      ctx.scale(1.5, 1.5);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      canvases.get(ctx)[name](time);
      ctx.restore();
    };
  }

  Object.assign(window.VISUAL_ATLAS_DEMOS, {
    referenceOutline: drawExample('exhibit'),
    referenceCounter: drawExample('countUp'),
    referenceFocus: drawExample('floors'),
    referenceCause: drawExample('cause'),
    referenceReveal: drawExample('cutaway'),
    referenceNotifications: drawExample('notifications'),
    referenceChecklist: drawExample('checklist'),
    referenceTally: drawExample('tally'),
    referenceTether: drawExample('tether'),
    referenceLens: drawExample('lens'),
    referenceCopies: drawExample('copies'),
    referenceCurve: drawExample('curve'),
    referenceTimeDepth: drawExample('depth'),
  });
})();
