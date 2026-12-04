function drawViolin(canvas){
 const ctx=canvas.getContext('2d'), w=720,h=370;
 canvas.width=w*2;canvas.height=h*2;ctx.scale(2,2);
 let seed=42;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 const gold='#b19d67',paper='#dfcea0';
 function line(path,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(new Path2D(path))}
 ctx.strokeStyle='#718478';ctx.lineWidth=.65;
 for(let i=0;i<5;i++){const y=185+i*12;line('M-60 '+(y+28)+' C100 '+(y-110)+' 239 '+(y+155)+' 420 '+(y+30)+' S630 '+(y-108)+' 790 '+(y-28),'#728679',.8)}
 for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(430,185,128+i*21,0,Math.PI*2);ctx.strokeStyle=i===1?'#887e55':'#536e5f';ctx.stroke()}
 ctx.save();ctx.translate(367,215);ctx.rotate(.65);
 const body=new Path2D('M-15 -72 C-41 -91 -63 -65 -52 -39 Q-47 -26 -55 -23 Q-37 -23 -39 -7 Q-41 5 -55 9 Q-48 16 -57 28 C-87 76 -54 108 -2 111 C51 111 84 82 62 38 Q48 17 54 10 Q39 5 38 -6 Q38 -23 55 -25 Q47 -30 53 -42 C65 -73 36 -89 15 -72 Q0 -63 -15 -72Z');
 ctx.save();ctx.translate(5,3);ctx.fillStyle='#1c322b';ctx.fill(body);ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.stroke(body);ctx.restore();
 ctx.fillStyle=paper;ctx.fill(body);ctx.save();ctx.clip(body);
 for(let i=0;i<460;i++){const x=rand()*156-78,y=rand()*235-100;line('M'+x+' '+y+' q-3 16 1 '+(8+rand()*52),'rgba(70,61,39,'+(.12+rand()*.24)+')',.5+rand()*.7)}
 ctx.restore();ctx.strokeStyle='#292f25';ctx.lineWidth=1.7;ctx.stroke(body);
 ctx.save();ctx.scale(.94,.96);ctx.stroke(body);ctx.restore();
 function shape(path,fill,stroke=gold){const p=new Path2D(path);ctx.fillStyle=fill;ctx.fill(p);ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke(p)}
 shape('M-6 -172 L6 -172 L10 -46 L-10 -46Z',paper);
 shape('M-4 -169 L4 -169 L9 -32 L-9 -32Z','#25362c');
 shape('M-8 45 Q0 40 9 45 L4 94 L0 105 L-4 93Z','#25362c');
 for(const side of [-1,1]){ctx.save();ctx.scale(side,1);line('M20 -22 C29 -31 33 -23 26 -15 C21 -8 26 -2 22 5 S10 12 17 17 Q22 20 23 14','#31382a',3);ctx.restore()}
 shape('M-16 18 Q0 11 16 18 L13 24 Q0 20 -13 24Z','#a28650');
 for(let i=0;i<4;i++){let x=(i-1.5)*2;line('M'+x+' -169 L'+(x*2)+' 19 L'+(x*1.4)+' 48','#f5e9c9',.85)}
 shape('M-5 -164 Q-12 -181 -6 -195 C-15 -207 -8 -215 1 -214 C12 -214 13 -203 6 -199 L8 -168Z',paper);
 for(let i=0;i<4;i++){const s=i%2===0?-1:1;const y=-172-i*7;line('M0 '+y+' l'+(s*14)+' -1',paper,2);ctx.beginPath();ctx.ellipse(s*14,y-1,4,3,.6,0,7);ctx.fillStyle=paper;ctx.fill()}
 line('M2 -201 C10 -202 6 -212 -1 -210 C-7 -210 -6 -202 1 -204 Q4 -205 1 -207','#344236',1.4);
 ctx.restore();
 line('M290 345 L551 44','#dbc991',3);line('M287 340 L544 45','#9d8e61',.9);line('M291 345 L307 326','#26392d',5);line('M291 345 L306 328','#cab989',2);
 for(let i=0;i<9000;i++){ctx.fillStyle='rgba(239,226,180,'+rand()*.15+')';ctx.fillRect(rand()*w,rand()*h,1,1)}
}
