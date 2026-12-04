/* UZCASA room designer: 14 rooms, every surface and the furniture.
   Ported from the first UZCASA site. Needs three.js r149 as window.THREE (three-r149.min.js).
   Started by components/designer/room-designer.tsx with UZDesigner.start(api). */
(function(){
'use strict';
window.UZDesigner={start:function(api){
let dead=false;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LOGO_MARK=new Image();LOGO_MARK.src='/brand/logo-round-sm.png';
function stamped(src,max){const sw=src.naturalWidth||src.width,sh=src.naturalHeight||src.height,s=Math.min(1,(max||1600)/Math.max(sw,sh)),c=document.createElement('canvas');c.width=Math.round(sw*s);c.height=Math.round(sh*s);const g=c.getContext('2d');g.drawImage(src,0,0,c.width,c.height);
 if(LOGO_MARK.complete&&LOGO_MARK.naturalWidth){const lw=Math.round(Math.min(c.width,c.height)*.17),lh=Math.round(lw*LOGO_MARK.naturalHeight/LOGO_MARK.naturalWidth),pad=Math.round(lw*.08),x=c.width-lw-pad*3,y=c.height-lh-pad*3;
  g.drawImage(LOGO_MARK,x,y,lw,lh)}
 return c}
const jpeg=(c,max)=>{const s=Math.min(1,max/Math.max(c.width,c.height)),o=document.createElement('canvas');o.width=Math.round(c.width*s);o.height=Math.round(c.height*s);o.getContext('2d').drawImage(c,0,0,o.width,o.height);return o.toDataURL('image/jpeg',.86)};
const dl=null,inClaude=false;
let pending=null;
function setAttach(list){pending=list&&list[0]?{label:list[0].label,dataUrl:list[0].data}:null}
function toQuote(text){api.toQuote(text,pending);pending=null}
/* ===== 3D room designer: catalog ===== */
const PAINTS=[
 ['Whites',[['Bright white','#fbfaf5'],['Pure white','#ffffff'],['Chalk white','#f2efe6'],['Ivory','#ece6da'],['Cream','#f1e8d0'],['Alabaster','#efeae0'],['Linen white','#ece4d6'],['Cotton','#f5f3ee']]],
 ['Neutrals',[['Warm linen','#e9e1d1'],['Greige','#c9bfb0'],['Agreeable gray','#d1cbc1'],['Mushroom','#b5a99a'],['Sand','#d8c7a8'],['Oatmeal','#d8ccb8'],['Latte','#b89c7d'],['Clay','#a67b5b'],['Taupe','#8c7f72'],['Mocha','#7b6250']]],
 ['Grays',[['Soft gray','#d9d9d4'],['Repose gray','#c2c0ba'],['Pebble gray','#a7a9a4'],['Stone','#9d978d'],['Slate','#6c7075'],['Charcoal','#3f4346'],['Graphite','#2f3235'],['Soft black','#232425']]],
 ['Greens',[['Mint','#cfe0d3'],['Seafoam','#b8d4c8'],['Sage','#a9b49a'],['Eucalyptus','#8fa596'],['Olive','#6f7356'],['Moss','#5f6b47'],['Forest','#2f4a3a'],['Hunter','#1f3a2e'],['Teal','#2f6b6b']]],
 ['Blues',[['Sky blue','#c9dbe8'],['Powder blue','#b3c1cc'],['Smoky blue','#8a9aa8'],['Slate blue','#7d8fa3'],['Harbor blue','#4f6a86'],['Denim','#3f5874'],['Navy','#24344d'],['Midnight','#1b2536'],['Lavender','#c9c2d6']]],
 ['Warm & bold',[['Butter yellow','#ecd58c'],['Mustard','#c79a3a'],['Peach','#efc7a8'],['Blush','#e2c3b6'],['Dusty rose','#c9a19a'],['Coral','#e08f74'],['Terracotta','#b8694a'],['Rust','#9a4e32'],['Barn red','#8e3b2f'],['Burgundy','#6e2a2a'],['Plum','#5e3a4e']]]
].map(([g,l])=>[g,l.map(([n,h])=>({n,h}))]);
const PAINT_ALL=PAINTS.flatMap(g=>g[1]);
const FABRICS=[['Oatmeal','#d8ccb8'],['Ivory bouclé','#ece6da'],['Light gray','#c9c9c4'],['Stone','#a8a296'],['Charcoal','#4a4c4f'],['Slate blue','#6f8197'],['Navy velvet','#24344d'],['Sage','#a9b49a'],['Olive','#6f7356'],['Forest velvet','#2f4a3a'],['Teal','#2f6b6b'],['Terracotta','#b8694a'],['Rust','#9a4e32'],['Mustard','#c79a3a'],['Blush','#e2c3b6'],['Dusty rose','#c9a19a'],['Plum','#5e3a4e'],['Camel','#b08a5e'],['Cognac leather','#8a5432'],['Black leather','#2a2a2b'],['White','#f7f5ef'],['Linen','#d9ccb4'],['Soft beige','#cfc6b6'],['Mid gray','#8e918c'],['Sky blue','#9eb1c4'],['Dusty blue','#7d8fa3'],['Denim','#4f6a86'],['Butter yellow','#ecd58c']].map(([n,h])=>({n,h}));
const WOODS=[['Natural oak','#c49a6c'],['White oak','#dcc8a6'],['Walnut','#6b4a33'],['Cherry','#8e4b32'],['Pine','#d9b57f'],['Ash gray','#a8a196'],['Ebony','#2e2621'],['White lacquer','#f3f1ec'],['Black matte','#232425'],['Sage lacquer','#a9b49a'],['Navy lacquer','#24344d'],['Yellow lacquer','#ecd58c'],['Blue lacquer','#7d8fa3']].map(([n,h])=>({n,h,wood:!/lacquer|matte/i.test(n)}));
const METALS=[['Brushed brass','#c9a45a',.75,.32],['Matte black','#1f2022',.3,.5],['Chrome','#d6d9dc',1,.12],['Bronze','#6e5338',.7,.4],['Brushed nickel','#a9adb0',.85,.3]].map(([n,h,m,r])=>({n,h,m,r}));
const FRAMES=[['White','#fbfaf5'],['Ivory','#ece6da'],['Black','#232425'],['Charcoal','#3f4346'],['Oak','#b48a5e'],['Walnut','#5e4130'],['Pebble gray','#a7a9a4'],['Navy','#24344d']].map(([n,h])=>({n,h}));
/* pattern painters: seamless 512 px tiles */
const dRnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const dRGB=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const dTone=(h,f,a=1)=>{const c=dRGB(h).map(v=>Math.round(Math.max(0,Math.min(255,f<1?v*f:v+(255-v)*(f-1)))));return`rgba(${c[0]},${c[1]},${c[2]},${a})`};
const dWrap=(S,fn)=>{for(const dx of[-S,0,S])for(const dy of[-S,0,S])fn(dx,dy)};
function dGrain(g,S,amt,seed){const r=dRnd(seed),im=g.getImageData(0,0,S,S),d=im.data;for(let i=0;i<d.length;i+=4){const n=(r()-.5)*amt;d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(im,0,0)}
function dPix(g,S,fn){const im=g.createImageData(S,S),d=im.data;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const c=fn(x,y),i=(y*S+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}g.putImageData(im,0,0)}
const dHash=(a,b)=>{let h=(a*374761393+b*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295};
const S5=512;
const P={
 linen(g,b){g.fillStyle=b;g.fillRect(0,0,S5,S5);const r=dRnd(5);for(let i=0;i<S5;i+=2){g.fillStyle=`rgba(0,0,0,${.02+r()*.05})`;g.fillRect(0,i,S5,1);g.fillStyle=`rgba(255,255,255,${.02+r()*.05})`;g.fillRect(i,0,1,S5)}dGrain(g,S5,10,7)},
 grass(g,b){g.fillStyle=b;g.fillRect(0,0,S5,S5);const r=dRnd(8);for(let y=0;y<S5;y+=3){g.fillStyle=`rgba(${r()>.5?'0,0,0':'255,255,255'},${.04+r()*.09})`;g.fillRect(0,y,S5,2)}for(let x=0;x<S5;x+=64){g.fillStyle='rgba(0,0,0,.07)';g.fillRect(x,0,2,S5)}dGrain(g,S5,16,3)},
 pin(g,b,c){P.linen(g,b);g.fillStyle=c;for(let x=0;x<S5;x+=32)g.fillRect(x,0,3,S5)},
 stripe(g,b,c){g.fillStyle=b;g.fillRect(0,0,S5,S5);g.fillStyle=c;for(let x=0;x<S5;x+=128)g.fillRect(x,0,64,S5);g.fillStyle='rgba(255,255,255,.4)';for(let x=0;x<S5;x+=64)g.fillRect(x+30,0,3,S5);dGrain(g,S5,8,3)},
 damask(g,b,c){g.fillStyle=b;g.fillRect(0,0,S5,S5);g.fillStyle=c;g.strokeStyle=c;g.lineWidth=5;
  const motif=(x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);
   for(let k=0;k<4;k++){g.save();g.rotate(k*Math.PI/2);g.beginPath();g.moveTo(0,-12);g.bezierCurveTo(30,-40,60,-30,44,-78);g.bezierCurveTo(30,-50,10,-50,0,-96);g.bezierCurveTo(-10,-50,-30,-50,-44,-78);g.bezierCurveTo(-60,-30,-30,-40,0,-12);g.fill();
    g.beginPath();g.arc(52,-52,10,0,7);g.fill();g.beginPath();g.moveTo(14,-100);g.quadraticCurveTo(40,-120,58,-104);g.stroke();g.restore()}
   g.beginPath();g.arc(0,0,16,0,7);g.fill();g.restore()};
  dWrap(S5,(dx,dy)=>{motif(128+dx,128+dy,1);motif(384+dx,384+dy,1);motif(384+dx,128+dy,.42);motif(128+dx,384+dy,.42)});dGrain(g,S5,8,9)},
 botanical(g,b,c,f){g.fillStyle=b;g.fillRect(0,0,S5,S5);const r=dRnd(21);
  for(let i=0;i<16;i++){const x=r()*S5,y=r()*S5,a=r()*6.28,l=60+r()*70;dWrap(S5,(dx,dy)=>{g.save();g.translate(x+dx,y+dy);g.rotate(a);g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.5,-14,l,0);g.stroke();
   for(let k=1;k<6;k++){const t=k/6;g.fillStyle=c;g.save();g.translate(l*t,-7*Math.sin(t*3.1));g.rotate(k%2?-.9:.9);g.beginPath();g.ellipse(0,k%2?-11:11,6,13,0,0,7);g.fill();g.restore()}
   if(i%3===0){g.fillStyle=f;for(let p=0;p<5;p++){g.beginPath();g.ellipse(l+8*Math.cos(p*1.26),8*Math.sin(p*1.26),7,5,p*1.26,0,7);g.fill()}g.fillStyle=c;g.beginPath();g.arc(l,0,4,0,7);g.fill()}g.restore()})}dGrain(g,S5,8,4)},
 palms(g,b,c){g.fillStyle=b;g.fillRect(0,0,S5,S5);const r=dRnd(33);for(let i=0;i<9;i++){const x=r()*S5,y=r()*S5,a=r()*6.28;dWrap(S5,(dx,dy)=>{g.save();g.translate(x+dx,y+dy);g.rotate(a);g.fillStyle=c;for(let k=-6;k<=6;k++){g.save();g.rotate(k*.16);g.beginPath();g.ellipse(0,-70,9,62,0,0,7);g.fill();g.restore()}g.strokeStyle=dTone(b,.8);g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(0,60);g.stroke();g.restore()})}dGrain(g,S5,10,6)},
 lines(g,b,c){P.linen(g,b);g.strokeStyle=c;g.lineWidth=2.2;for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(0,k*256);g.lineTo(S5,k*256+256);g.stroke();g.beginPath();g.moveTo(0,k*256+256);g.lineTo(S5,k*256);g.stroke()}g.beginPath();g.moveTo(256,0);g.lineTo(256,S5);g.stroke()},
 trellis(g,b,c){P.linen(g,b);g.strokeStyle=c;g.lineWidth=2;const s=128;for(let k=-8;k<=8;k++){g.beginPath();g.moveTo(k*s,0);g.lineTo(k*s+S5,S5);g.stroke();g.beginPath();g.moveTo(k*s,S5);g.lineTo(k*s+S5,0);g.stroke()}g.fillStyle=c;for(let x=0;x<=S5;x+=s)for(let y=0;y<=S5;y+=s){g.beginPath();g.arc(x,y,4,0,7);g.fill()}},
 deco(g,b,c){g.fillStyle=b;g.fillRect(0,0,S5,S5);g.strokeStyle=c;g.lineWidth=2.4;for(let row=-1;row<=8;row++)for(let col=-1;col<=4;col++){const x=col*128+(row%2?64:0),y=row*64;for(const rr of[64,48,32,16]){g.beginPath();g.arc(x,y+64,rr,Math.PI,0);g.stroke()}}dGrain(g,S5,8,6)},
 soft(g){const r=dRnd(17);for(let i=0;i<90;i++){const x=r()*S5,y=r()*S5,rad=40+r()*90;dWrap(S5,(dx,dy)=>{const gr=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,rad);gr.addColorStop(0,'rgba(120,120,120,.03)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x+dx-rad,y+dy-rad,rad*2,rad*2)})}},
 plaster(g,b){g.fillStyle=b;g.fillRect(0,0,S5,S5);const r=dRnd(13);for(let i=0;i<220;i++){const x=r()*S5,y=r()*S5,rad=20+r()*70,a=.03+r()*.05,lt=r()>.5;dWrap(S5,(dx,dy)=>{const gr=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,rad);gr.addColorStop(0,lt?`rgba(255,255,255,${a})`:`rgba(0,0,0,${a})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x+dx-rad,y+dy-rad,rad*2,rad*2)})}dGrain(g,S5,14,8)},
 marble(g,b,c,seed=31){g.fillStyle=b;g.fillRect(0,0,S5,S5);P.soft(g);P.soft(g);const r=dRnd(seed);g.strokeStyle=c;g.lineCap='round';for(let i=0;i<14;i++){const x=r()*S5,y=r()*S5,a=r()*6.28,l=200+r()*300,main=i<5;g.filter=main?'blur(.8px)':'blur(2.5px)';g.lineWidth=main?1+r()*1.6:4+r()*8;g.globalAlpha=main?.35+r()*.3:.06+r()*.08;dWrap(S5,(dx,dy)=>{g.beginPath();g.moveTo(x+dx,y+dy);let px=x+dx,py=y+dy;for(let s=0;s<14;s++){px+=Math.cos(a+Math.sin(s*.9+i)*.8)*l/14;py+=Math.sin(a+Math.sin(s*.9+i)*.8)*l/14;g.lineTo(px,py)}g.stroke()})}g.globalAlpha=1;g.filter='none';dGrain(g,S5,6,2)},
 arcs(g,b,c){g.fillStyle=b;g.fillRect(0,0,S5,S5);dGrain(g,S5,10,5);const r=dRnd(41);g.strokeStyle=c;g.lineWidth=1.6;for(let i=0;i<9;i++){const x=r()*S5,y=r()*S5,rr=40+r()*110,a0=r()*6.28,sp=2.2+r()*2;dWrap(S5,(dx,dy)=>{g.beginPath();g.arc(x+dx,y+dy,rr,a0,a0+sp);g.stroke()})}},
 brick(g,b,m){g.fillStyle=m||'#cfcac2';g.fillRect(0,0,S5,S5);const r=dRnd(3);for(let row=0;row<16;row++){const y=row*32,off=row%2?64:0;for(let x=-128;x<S5;x+=128){const t=.93+r()*.12;g.fillStyle=dTone(b,t);g.fillRect(x+off+2,y+2,124,28)}}dGrain(g,S5,14,12)},
 slats(g,base,gap,sw,gw,bamboo){g.fillStyle=gap;g.fillRect(0,0,S5,S5);const r=dRnd(9),per=sw+gw;
  for(let x=0;x<S5;x+=per){const t=.9+r()*.18,gr=g.createLinearGradient(x,0,x+sw,0);gr.addColorStop(0,dTone(base,t*1.1));gr.addColorStop(.5,dTone(base,t));gr.addColorStop(1,dTone(base,t*.78));g.fillStyle=gr;g.fillRect(x,0,sw,S5);
   g.strokeStyle='rgba(60,35,15,.16)';g.lineWidth=1;for(let k=0;k<4;k++){const gx=x+3+r()*(sw-6);g.beginPath();g.moveTo(gx,0);for(let y=0;y<=S5;y+=32)g.lineTo(gx+Math.sin(y/S5*12.566+k)*1.5,y);g.stroke()}
   if(bamboo){for(let k=0;k<3;k++){const y=r()*S5;g.fillStyle='rgba(70,45,20,.35)';g.fillRect(x,y,sw,5);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x,y+5,sw,3)}}}},
 pvc(g,base,wood){g.fillStyle=base;g.fillRect(0,0,S5,S5);if(wood)P.grainLines(g,0,S5,4,1);
  for(let x=0;x<S5;x+=256){const gr=g.createLinearGradient(x,0,x+256,0);gr.addColorStop(0,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(0,0,0,.08)');g.fillStyle=gr;g.fillRect(x,0,256,S5);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,0,4,S5);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x+4,0,2,S5);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(x+128,0,2,S5)}},
 wains(g,base){g.fillStyle=base;g.fillRect(0,0,S5,S5);for(let x=0;x<S5;x+=128){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x+16,40,4,430);g.fillRect(x+16,40,96,4);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+108,40,4,430);g.fillRect(x+16,468,96,4)}dGrain(g,S5,6,3)},
 waves(g,base){const c=dRGB(base);dPix(g,S5,(x,y)=>{const s=.8+.2*(.5+.5*Math.sin(6.2832*(y/64+.35*Math.sin(6.2832*x/S5*2))));return c.map(v=>v*s)})},
 flutes(g,base){const c=dRGB(base);dPix(g,S5,(x,y)=>{const s=.78+.22*Math.sin(Math.PI*((x%32)/32));return c.map(v=>v*s)})},
 stone(g,base){g.fillStyle='#2b2b2b';g.fillRect(0,0,S5,S5);const r=dRnd(77);for(let row=0;row<8;row++){const y=row*64;let x=-r()*120;while(x<S5){const w=70+r()*130,t=.75+r()*.45;g.fillStyle=dTone(base,t);g.fillRect(x+3,y+3,w-6,58);if(x+w>S5)g.fillRect(x+3-S5,y+3,w-6,58);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+3,y+3,w-6,6);x+=w}}dGrain(g,S5,22,4)},
 /* tiles */
 subway(g,base,grout,rows=16,cols=4,var_=.04,glaze){g.fillStyle=grout;g.fillRect(0,0,S5,S5);const r=dRnd(rows*cols),th=S5/rows,tw=S5/cols;for(let i=0;i<rows;i++){const off=i%2?tw/2:0;for(let x=-tw;x<S5+tw;x+=tw){const t=1-var_+r()*var_*2;g.fillStyle=dTone(base,t);g.fillRect(x+off+2,i*th+2,tw-4,th-4);if(glaze){const gr=g.createLinearGradient(0,i*th,0,i*th+th);gr.addColorStop(0,'rgba(255,255,255,.25)');gr.addColorStop(.5,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.06)');g.fillStyle=gr;g.fillRect(x+off+2,i*th+2,tw-4,th-4)}}}},
 grid(g,base,grout,n,var_=.03,marble){g.fillStyle=grout;g.fillRect(0,0,S5,S5);if(marble){const c=document.createElement('canvas');c.width=c.height=S5;P.marble(c.getContext('2d'),base,marble,57);g.drawImage(c,0,0)}const r=dRnd(n),s=S5/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(!marble){g.fillStyle=dTone(base,1-var_+r()*var_*2);g.fillRect(i*s+2,j*s+2,s-4,s-4)}else{g.strokeStyle=grout;g.lineWidth=3;g.strokeRect(i*s,j*s,s,s)}}},
 hex(g,base,grout,alt){g.fillStyle=grout;g.fillRect(0,0,S5,S5);const r=dRnd(4),R=32,cols=9,rows=5,w=Math.sqrt(3)*R;g.save();g.scale(S5/(cols*w),S5/(rows*3*R));
  for(let row=-1;row<=rows*2+1;row++)for(let col=-1;col<=cols+1;col++){const cx=col*w+(row%2?w/2:0),cy=row*1.5*R;g.fillStyle=alt&&r()>.75?alt:dTone(base,.95+r()*.1);g.beginPath();for(let k=0;k<6;k++){const a=Math.PI/6+k*Math.PI/3;g.lineTo(cx+Math.cos(a)*(R-2.5),cy+Math.sin(a)*(R-2.5))}g.fill()}g.restore()},
 check(g,a,b,n=4){const s=S5/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){g.fillStyle=(i+j)%2?a:b;g.fillRect(i*s,j*s,s,s)}P.soft(g);dGrain(g,S5,8,2)},
 terrazzo(g,base,chips){g.fillStyle=base;g.fillRect(0,0,S5,S5);const r=dRnd(91);for(let i=0;i<420;i++){const x=r()*S5,y=r()*S5,rr=2+r()*7,col=chips[Math.floor(r()*chips.length)],a0=r()*6;dWrap(S5,(dx,dy)=>{g.fillStyle=col;g.beginPath();for(let k=0;k<5;k++){const a=a0+k*1.2566,q=rr*(.6+.4*Math.sin(k*2.3+i));g.lineTo(x+dx+Math.cos(a)*q,y+dy+Math.sin(a)*q)}g.fill()})}dGrain(g,S5,8,3)},
 zellige(g,base){g.fillStyle='#e8e2d6';g.fillRect(0,0,S5,S5);const r=dRnd(12),s=64;for(let i=0;i<8;i++)for(let j=0;j<8;j++){const t=.82+r()*.3,x=i*s,y=j*s,gr=g.createRadialGradient(x+s*(.3+r()*.4),y+s*(.3+r()*.4),2,x+s/2,y+s/2,s*.75);gr.addColorStop(0,dTone(base,t*1.18));gr.addColorStop(1,dTone(base,t*.86));g.fillStyle=gr;g.fillRect(x+2,y+2,s-4,s-4)}},
 /* wood and floors */
 grainLines(g,y0,h,n,seed=3){const r=dRnd(Math.round(y0)+seed);for(let i=0;i<n*6;i++){const y=y0+r()*h,k=1+Math.floor(r()*3),ph=r()*6.28,amp=1+r()*3;g.strokeStyle=r()>.5?'rgba(70,40,15,.10)':'rgba(255,240,220,.08)';g.lineWidth=.6+r()*1.4;g.beginPath();for(let x=0;x<=S5;x+=16)g.lineTo(x,y+amp*Math.sin(6.2832*k*x/S5+ph));g.stroke()}},
 planks(g,base,rows=6,gloss){const r=dRnd(rows*7+base.charCodeAt(2)),rh=S5/rows;for(let i=0;i<rows;i++){const y=i*rh,off=r()*S5,t=.88+r()*.22;g.fillStyle=dTone(base,t);g.fillRect(0,y,S5,rh);P.grainLines(g,y,rh,7);g.fillStyle='rgba(40,22,10,.45)';g.fillRect(0,y,S5,1.5);g.fillRect(off,y,2,rh);if(gloss){g.fillStyle='rgba(255,255,255,.05)';g.fillRect(0,y,S5,rh*.4)}}},
 wood(g,base){g.fillStyle=base;g.fillRect(0,0,S5,S5);P.grainLines(g,0,S5,14,base.charCodeAt(3));dGrain(g,S5,6,4)},
 strip3(g,base){const r=dRnd(5),bh=S5/6,sh=bh/3;for(let i=0;i<6;i++)for(let s=0;s<3;s++){const y=i*bh+s*sh;let x=r()*S5;const end=x+S5;while(x<end){const l=Math.min(60+r()*110,end-x),t=.84+r()*.3;g.fillStyle=dTone(base,t);g.fillRect(x,y,l,sh);if(x+l>S5)g.fillRect(x-S5,y,l,sh);g.fillStyle='rgba(40,22,10,.35)';g.fillRect(x%S5,y,1.5,sh);x+=l}
  g.fillStyle='rgba(40,22,10,'+(s?'.25':'.55')+')';g.fillRect(0,y,S5,s?1:2)}P.grainLines(g,0,S5,14)},
 chevron(g,base){const c=dRGB(base),C=64,w=32;dPix(g,S5,(x,y)=>{const col=Math.floor(x/C),sg=col%2?-1:1,lx=x-col*C,t=y+sg*(sg>0?lx:lx-C)+S5*4,band=Math.floor(t/w)%(S5/w),f=.84+dHash(col,band)*.3,edge=(t%w)<1.4||lx<1.2?.6:1,gr=1+.05*Math.sin((t+x*.3)*.9);return c.map(v=>Math.min(255,v*f*edge*gr))})},
 basket(g,base){const c=dRGB(base),Q=128,s=32;dPix(g,S5,(x,y)=>{const qx=Math.floor(x/Q),qy=Math.floor(y/Q),hor=(qx+qy)%2===0,l=hor?y%Q:x%Q,strip=Math.floor(l/s),f=.84+dHash(qx*7+strip,qy*5)*.3,edge=(l%s)<1.2||(x%Q)<1.5||(y%Q)<1.5?.62:1,gr=1+.05*Math.sin((hor?x:y)*.7+strip);return c.map(v=>Math.min(255,v*f*edge*gr))})},
 lino(g,base,dots){g.fillStyle=base;g.fillRect(0,0,S5,S5);P.soft(g);const r=dRnd(55);for(let i=0;i<900;i++){const x=r()*S5,y=r()*S5,rr=.8+r()*2.2;g.fillStyle=dots[Math.floor(r()*dots.length)];g.globalAlpha=.35+r()*.4;g.beginPath();g.arc(x,y,rr,0,7);g.fill()}g.globalAlpha=1;dGrain(g,S5,6,1)},
 carpet(g,base){g.fillStyle=base;g.fillRect(0,0,S5,S5);dGrain(g,S5,34,11);P.soft(g);const r=dRnd(2);for(let i=0;i<3000;i++){g.fillStyle=r()>.5?'rgba(255,255,255,.06)':'rgba(0,0,0,.06)';g.fillRect(r()*S5,r()*S5,2,2)}},
 speck(g,base,dots,n=1800){g.fillStyle=base;g.fillRect(0,0,S5,S5);const r=dRnd(66);for(let i=0;i<n;i++){g.fillStyle=dots[Math.floor(r()*dots.length)];g.globalAlpha=.4+r()*.5;g.beginPath();g.arc(r()*S5,r()*S5,.6+r()*1.8,0,7);g.fill()}g.globalAlpha=1;dGrain(g,S5,6,9)},
 fabric(g){g.fillStyle='#f0f0f0';g.fillRect(0,0,S5,S5);const r=dRnd(4);for(let y=0;y<S5;y+=4)for(let x=0;x<S5;x+=4){const v=225+((x/4+y/4)%2?14:-6)+r()*14;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,4,4)}dGrain(g,S5,16,7)}
};
const IT=[];const addI=(k,m,list)=>list.forEach(([id,n,f])=>IT.push({id,n,k,m,f}));
addI('wp',.53,[
 ['W101','Linen, warm beige',g=>P.linen(g,'#e6dccb')],['W102','Linen, pearl gray',g=>P.linen(g,'#d9d8d3')],['W103','Linen, soft sage',g=>P.linen(g,'#cfd5c4')],
 ['W104','Grasscloth, natural',g=>P.grass(g,'#cdb894')],['W105','Grasscloth, gray',g=>P.grass(g,'#a8a49b')],['W106','Grasscloth, navy',g=>P.grass(g,'#2f3f58')],
 ['W107','Pinstripe sage',g=>P.pin(g,'#eef0e8','#a9b49a')],['W108','Pinstripe navy',g=>P.pin(g,'#f1efe9','#4f6a86')],['W109','Pinstripe blush',g=>P.pin(g,'#f6efea','#d9a99a')],
 ['W110','Wide stripe greige',g=>P.stripe(g,'#ece6da','#d6cbb8')],['W111','Wide stripe blue',g=>P.stripe(g,'#eef1f3','#b3c1cc')],['W112','Wide stripe sage',g=>P.stripe(g,'#eef0e8','#c3cbb6')],
 ['W113','Damask ivory',g=>P.damask(g,'#efe9dc','#d8cbad')],['W114','Damask navy',g=>P.damask(g,'#24344d','#3d5578')],['W115','Damask charcoal',g=>P.damask(g,'#3f4346','#5a5f63')],
 ['W116','Botanical gray',g=>P.botanical(g,'#8f9393','#e9e6de','#e2c3b6')],['W117','Botanical cream',g=>P.botanical(g,'#f1ece1','#7f9a74','#d98c5f')],['W118','Botanical green',g=>P.botanical(g,'#2f4a3a','#a9b49a','#ecd58c')],
 ['W119','Palm leaves, white',g=>P.palms(g,'#f3f1ec','#7f9a74')],['W120','Palm leaves, jungle',g=>P.palms(g,'#1f3a2e','#4f7a5a')],
 ['W121','Gold lines',g=>P.lines(g,'#e9e8e4','#b59a5b')],['W122','Gold lines on black',g=>P.lines(g,'#26272a','#b59a5b')],['W123','Trellis gray',g=>P.trellis(g,'#eceae4','#b7b3a8')],
 ['W124','Trellis sage',g=>P.trellis(g,'#eef0e8','#8fa596')],['W125','Art deco green',g=>P.deco(g,'#2f4a3a','#c9a45a')],['W126','Art deco navy',g=>P.deco(g,'#24344d','#c9a45a')],
 ['W127','Art deco blush',g=>P.deco(g,'#ecd3c8','#ffffff')],['W128','Arcs on navy',g=>P.arcs(g,'#2b3346','#9aa7bd')],['W129','Arcs on cream',g=>P.arcs(g,'#efe9dc','#b59a5b')],
 ['W130','Concrete plaster',g=>P.plaster(g,'#bdbab3')],['W131','Venetian plaster, warm',g=>P.plaster(g,'#d9c9b0')],['W132','Venetian plaster, terracotta',g=>P.plaster(g,'#c48a6a')],
 ['W133','White marble',g=>P.marble(g,'#f1f0ec','#8d8f92')],['W134','Painted brick, white',g=>P.brick(g,'#efede8')],['W135','Red brick',g=>P.brick(g,'#9a5a44','#bfb6aa')],['W136','Gray brick',g=>P.brick(g,'#7f7f7c','#b8b6b0')]]);
addI('panel',.6,[
 ['P201','Bamboo, natural',g=>P.slats(g,'#d4b483','#8a6a40',56,8,1)],['P202','Bamboo, carbonized',g=>P.slats(g,'#93613a','#4a2f1a',56,8,1)],['P203','Bamboo, wide light',g=>P.slats(g,'#e2c995','#a5824f',120,8,1)],
 ['P204','Oak slats on black',g=>P.slats(g,'#c49a6c','#1c1c1c',24,8)],['P205','Walnut slats',g=>P.slats(g,'#6b4a33','#1c1c1c',24,8)],['P206','White oak slats',g=>P.slats(g,'#ddc7a3','#3a3a38',24,8)],
 ['P207','Black slats',g=>P.slats(g,'#2e2b29','#111111',24,8)],['P208','Oak slats on gray felt',g=>P.slats(g,'#c49a6c','#8a8986',24,8)],
 ['P209','PVC panel, white',g=>P.pvc(g,'#f3f2ee')],['P210','PVC panel, light gray',g=>P.pvc(g,'#cfd0cd')],['P211','PVC panel, beige',g=>P.pvc(g,'#ddd2bf')],['P212','PVC panel, wood look',g=>P.pvc(g,'#b8946a',1)],['P213','PVC panel, dark wood',g=>P.pvc(g,'#6b4a33',1)],
 ['P214','Wainscoting, white',g=>P.wains(g,'#f3f2ee')],['P215','Wainscoting, sage',g=>P.wains(g,'#a9b49a')],['P216','Wainscoting, navy',g=>P.wains(g,'#24344d')],
 ['P217','3D gypsum waves',g=>P.waves(g,'#f4f3ef')],['P218','Fluted gypsum',g=>P.flutes(g,'#f1efe9')],['P219','Fluted, greige',g=>P.flutes(g,'#cfc5b6')],
 ['P220','Stacked stone, gray',g=>P.stone(g,'#9d978d')],['P221','Stacked stone, sand',g=>P.stone(g,'#c9b590')]]);
addI('tile',.6,[
 ['T301','Subway, white gloss',g=>P.subway(g,'#f6f5f1','#d9d6cf',16,4,.03,1)],['T302','Subway, sage',g=>P.subway(g,'#a9b49a','#e4e1d9',16,4,.05,1)],['T303','Subway, navy',g=>P.subway(g,'#2f3f58','#cfcac2',16,4,.06,1)],
 ['T304','Subway, black matte',g=>P.subway(g,'#2b2c2e','#8a8986',16,4,.04)],['T305','Long subway, greige',g=>P.subway(g,'#cfc5b6','#ebe7df',20,2,.05,1)],['T306','Stacked, white',g=>P.grid(g,'#f4f3ef','#d6d3cc',8,.02)],
 ['T307','Zellige, white',g=>P.zellige(g,'#efeae0')],['T308','Zellige, green',g=>P.zellige(g,'#3f7a62')],['T309','Zellige, blue',g=>P.zellige(g,'#3f6f9a')],['T310','Zellige, blush',g=>P.zellige(g,'#d9a99a')],
 ['T311','Hexagon, white',g=>P.hex(g,'#f4f3ef','#cfcac2')],['T312','Hexagon, gray mix',g=>P.hex(g,'#d9d9d4','#b8b6b0','#8a8b88')],['T313','Large marble slab',g=>P.grid(g,'#f1f0ec','#d6d3cc',2,0,'#8d8f92')],
 ['T314','Calacatta gold',g=>P.grid(g,'#f4f1ea','#e0dbd0',2,0,'#b59a5b')],['T315','Terrazzo',g=>P.terrazzo(g,'#e6e1d6',['#b8694a','#7d8fa3','#a9b49a','#4a4c4f','#d6c3a0'])],['T316','Concrete look',g=>P.grid(g,'#a9a7a1','#8f8d88',2,.04)]]);
addI('lam',1.2,[['L301','Natural oak','#c9a679'],['L302','White oak','#dcc8a6'],['L303','Gray oak','#a8a196'],['L304','Honey oak','#b07f4f'],['L305','Smoked oak','#7a5a3e'],['L306','Walnut','#5e4130'],['L307','Whitewashed oak','#e3dccf'],['L308','Wenge','#3b2e27'],['L309','Hickory','#b88a5a'],['L310','Ash','#d4c3a3'],['L311','Driftwood gray','#8f8a82'],['L312','Cherry','#8e4b32']].map(([id,n,h])=>[id,n,g=>P.planks(g,h)]));
addI('parq',1.2,[['Q401','3-strip board, oak',g=>P.strip3(g,'#c49a6c')],['Q402','3-strip board, ash',g=>P.strip3(g,'#dcc8a6')],['Q403','3-strip board, walnut',g=>P.strip3(g,'#6b4a33')],
 ['Q404','Chevron, white oak',g=>P.chevron(g,'#dcc8a6')],['Q405','Chevron, walnut',g=>P.chevron(g,'#6b4a33')],['Q406','Chevron, gray oak',g=>P.chevron(g,'#a8a196')],
 ['Q407','Chevron, oak',g=>P.chevron(g,'#c49a6c')],['Q408','Chevron, smoked',g=>P.chevron(g,'#7a5a3e')],['Q409','Basket weave, oak',g=>P.basket(g,'#c49a6c')],['Q410','Basket weave, walnut',g=>P.basket(g,'#6b4a33')]]);
addI('lino',1.2,[['N501','Warm beige',g=>P.lino(g,'#d8ccb8',['#a8987e','#f5efe3','#8c7f72'])],['N502','Stone gray',g=>P.lino(g,'#b9b8b3',['#8a8985','#e6e5e1','#6c6b68'])],['N503','Sage',g=>P.lino(g,'#b9c2aa',['#8fa596','#e6eadd'])],
 ['N504','Beige marble',g=>P.marble(g,'#e8dfcf','#a89478')],['N505','Gray marble',g=>P.marble(g,'#d9d9d4','#6c7075')],['N506','Check tiles',g=>P.check(g,'#e9e4d8','#b9a98d')],['N507','Black & white check',g=>P.check(g,'#f1efe9','#2b2c2e')],
 ['N508','Terrazzo',g=>P.terrazzo(g,'#e6e1d6',['#b8694a','#7d8fa3','#a9b49a','#4a4c4f','#d6c3a0'])],['N509','Wood print, light',g=>P.planks(g,'#c4a37c',8,1)],['N510','Wood print, dark',g=>P.planks(g,'#7a5a3e',8,1)]]);
addI('ftile',1.2,[['F601','Porcelain, warm white',g=>P.grid(g,'#ece6da','#d6cfc2',2,.03)],['F602','Porcelain, concrete',g=>P.grid(g,'#a9a7a1','#8f8d88',2,.04)],['F603','Porcelain, charcoal',g=>P.grid(g,'#4a4c4f','#3a3b3d',2,.04)],
 ['F604','Marble, Carrara',g=>P.grid(g,'#f1f0ec','#d6d3cc',2,0,'#8d8f92')],['F605','Marble, Calacatta',g=>P.grid(g,'#f4f1ea','#e0dbd0',2,0,'#b59a5b')],['F606','Hexagon mosaic',g=>P.hex(g,'#f4f3ef','#cfcac2','#2b2c2e')],
 ['F607','Checkerboard',g=>P.check(g,'#f1efe9','#2b2c2e',8)],['F608','Terracotta squares',g=>P.grid(g,'#b8694a','#d9cbb8',4,.08)],['F609','Wood-look tile',g=>P.planks(g,'#b8946a',6)],
 ['F610','Slate',g=>P.grid(g,'#5f6366','#3f4245',4,.1)],['F611','Travertine',g=>P.grid(g,'#d9c9ab','#cbbb9c',4,.05)],['F612','Terrazzo, white',g=>P.terrazzo(g,'#f1efe9',['#c9c9c4','#a8a296','#e2c3b6'])]]);
addI('carpet',1.0,[['C701','Carpet, oatmeal',g=>P.carpet(g,'#d0c3ad')],['C702','Carpet, light gray',g=>P.carpet(g,'#c3c3be')],['C703','Carpet, charcoal',g=>P.carpet(g,'#56585a')],['C704','Carpet, sage',g=>P.carpet(g,'#a9b49a')],['C705','Carpet, soft blue',g=>P.carpet(g,'#9eb1c4')],['C706','Carpet, blush',g=>P.carpet(g,'#dcbcb0')]]);
addI('counter',1.0,[['K801','Quartz, white',g=>P.speck(g,'#f2f0ea',['#d6d3cc','#bdb9b0'])],['K802','Carrara marble',g=>P.marble(g,'#f1f0ec','#8d8f92',71)],['K803','Calacatta gold',g=>P.marble(g,'#f4f1ea','#b59a5b',73)],
 ['K804','Black granite',g=>P.speck(g,'#1f2022',['#5a5b5e','#8a8b8e','#3a3b3d'],3200)],['K805','Butcher block oak',g=>P.strip3(g,'#c49a6c')],['K806','Concrete',g=>P.plaster(g,'#a9a7a1')],['K807','Soapstone',g=>P.marble(g,'#4a4c4f','#9aa0a3',75)],['K808','Terrazzo',g=>P.terrazzo(g,'#ece8df',['#b8694a','#7d8fa3','#a9b49a','#4a4c4f'])]]);
const itemOf=id=>IT.find(x=>x.id===id);
const KLABEL={wp:'Wallpaper',panel:'Panels',tile:'Wall tile',lam:'Laminate',parq:'Parquet',lino:'Linoleum',ftile:'Floor tile',carpet:'Carpet',counter:'Countertop'};

/* ===== 3D room designer: furniture (front faces +z, origin on the floor) ===== */
const POTS=[['Terracotta','#b8694a'],['White ceramic','#f2f0ea'],['Black','#2a2a2b'],['Concrete','#a9a7a1'],['Sage ceramic','#a9b49a'],['Woven basket','#c4a274']].map(([n,h])=>({n,h}));
const CABS=[...WOODS,...PAINT_ALL.filter(c=>!WOODS.some(w=>w.h===c.h))];
const MATSETS={fab:['Fabric',FABRICS],wood:['Wood & finish',WOODS],metal:['Metal',METALS],linen:['Bedding',FABRICS],pot:['Planter',POTS],cab:['Cabinet color',CABS],counter:['Countertop','counter'],shade:['Lamp shade',FABRICS]};
const FURN={
 sofa:{n:'Sofa',mats:['fab','wood'],v:[['modern','Modern 3-seat'],['sectional','L-shaped sectional'],['classic','Classic rolled arm'],['loveseat','Loveseat'],['curved','Curved bouclé']]},
 armchair:{n:'Armchair',mats:['fab','wood'],v:[['lounge','Lounge chair'],['wing','Wingback'],['barrel','Barrel chair'],['sling','Wood frame chair']]},
 coffee:{n:'Coffee table',mats:['wood','metal'],v:[['rect','Rectangular'],['round','Round pedestal'],['nest','Nesting pair'],['ottoman','Upholstered ottoman']]},
 tv:{n:'TV & media unit',mats:['wood','metal'],v:[['low','Low console'],['float','Floating unit'],['wall','Built-in wall unit']]},
 rug:{n:'Rug',mats:['fab'],v:[['rect','Rectangle'],['round','Round'],['large','Large'],['runner','Runner']]},
 lamp:{n:'Floor lamp',mats:['metal','shade'],v:[['drum','Drum shade'],['arc','Arc lamp'],['tripod','Tripod']]},
 plant:{n:'Plant',mats:['pot'],v:[['fiddle','Fiddle-leaf fig'],['snake','Snake plant'],['olive','Olive tree'],['palm','Palm']]},
 bed:{n:'Bed',mats:['fab','wood','linen'],v:[['uphol','Upholstered headboard'],['platform','Wood platform'],['canopy','Canopy frame'],['panel','Wall panel headboard']]},
 kbed:{n:'Kids bed',mats:['wood','linen'],v:[['house','House frame'],['simple','Simple single'],['bunk','Bunk bed']]},
 night:{n:'Nightstand',mats:['wood','metal'],v:[['drawer','Two drawers'],['round','Round pedestal'],['open','Open shelf']]},
 dresser:{n:'Dresser',mats:['wood','metal'],v:[['wide','Six drawers'],['tall','Tall chest'],['cane','Cane front']]},
 wardrobe:{n:'Wardrobe',mats:['wood','metal'],v:[['open','Open closet system'],['hinged','Hinged doors'],['sliding','Sliding with mirror'],['glass','Glass doors']]},
 island:{n:'Closet island',mats:['wood','counter'],v:[['drawers','Drawer island'],['bench','Bench island']]},
 desk:{n:'Desk',mats:['wood','metal'],v:[['simple','Simple desk'],['pedestal','Desk with drawers'],['kids','Kids desk & shelf']]},
 chair:{n:'Desk chair',mats:['fab','metal'],v:[['task','Office chair'],['wood','Wood chair'],['kid','Kids chair']]},
 shelf:{n:'Bookshelf',mats:['wood'],v:[['open','Open shelves'],['cube','Cube storage'],['ladder','Ladder shelf']]},
 dining:{n:'Dining set',mats:['wood','fab','metal'],v:[['rect6','Table for 6'],['round4','Round table for 4'],['bench','Table with benches']]},
 sideboard:{n:'Sideboard',mats:['wood','metal'],v:[['low','Three doors'],['fluted','Fluted front']]},
 pendant:{n:'Pendant lights',mats:['metal'],v:[['dome','Dome'],['globe','Glass globe'],['cone','Cone'],['linear','Linear bar']]},
 kcab:{n:'Kitchen cabinets',mats:['cab','counter','metal'],v:[['shaker','Shaker'],['slab','Flat slab'],['glass','Glass uppers'],['open','Open shelves']]},
 kisland:{n:'Kitchen island',mats:['cab','counter','metal'],v:[['overhang','With overhang'],['waterfall','Waterfall top'],['legs','Table-style legs']]},
 stools:{n:'Bar stools',mats:['fab','metal'],v:[['uphol','Upholstered'],['wood','Wood'],['metal','Metal']]},
 fridge:{n:'Refrigerator',mats:[],v:[['steel','Stainless steel'],['black','Black steel'],['white','White']]},
 vanity:{n:'Vanity',mats:['cab','counter','metal'],v:[['double','Double vanity'],['single','Single vanity'],['floating','Floating vanity'],['vessel','Vessel sink']]},
 mirror:{n:'Mirror',mats:['metal'],v:[['round','Round'],['rect','Rectangle'],['arch','Arched'],['pill','Pill shape']]},
 toilet:{n:'Toilet',mats:['metal'],v:[['classic','Classic'],['wallhung','Wall-hung']]},
 tub:{n:'Bathtub',mats:['metal'],v:[['free','Freestanding'],['alcove','Built-in'],['clawfoot','Clawfoot']]},
 shower:{n:'Shower',mats:['metal'],v:[['walkin','Walk-in glass'],['box','Glass enclosure'],['curtain','Curtain & rod']]},
 laundry:{n:'Washer & dryer',mats:['metal'],v:[['side','Side by side'],['stacked','Stacked']]},
 lcab:{n:'Laundry cabinets',mats:['cab','counter','metal'],v:[['uppers','Uppers & counter'],['open','Open shelves & counter']]},
 console:{n:'Console & mirror',mats:['wood','metal'],v:[['slim','Slim console'],['drawers','Console with drawers'],['float','Floating shelf']]},
 bench:{n:'Bench',mats:['wood','fab'],v:[['uphol','Cushioned bench'],['wood','Wood bench'],['storage','Storage bench']]},
 hooks:{n:'Coat hooks',mats:['wood','metal'],v:[['rail','Hook rail'],['tree','Coat stand']]},
 toybox:{n:'Toy chest',mats:['wood'],v:[['chest','Toy chest'],['bins','Toy bins']]},
 teepee:{n:'Play tent',mats:['fab','wood'],v:[['teepee','Teepee'],['house','Play house']]},
 beanbag:{n:'Bean bag',mats:['fab'],v:[['round','Round'],['lounger','Lounger']]},
 ottoman:{n:'Ottoman',mats:['fab'],v:[['round','Round'],['square','Square']]},
 stool:{n:'Step stool',mats:['wood'],v:[['stool','Step stool'],['two','Two steps']]},
 art:{n:'Wall art',mats:['metal'],v:[['abstract','Abstract'],['landscape','Landscape'],['trio','Set of three']]}
};
/* room plans: walls n (back), e (right), s (front), w (left); u is meters from the wall's left end seen from inside */
const RF=(t,x,z,r,v,m={},o={})=>({t,x,z,r,v,m,...o});
const PI=Math.PI,HP=PI/2;
const D_ROOMS=[
 {id:'hall',n:'Entry hall',fl:1,W:3.2,D:4.2,win:[{w:'e',u:2.1,ww:1.0}],door:{w:'s',u:1.6,front:1},f:[RF('console',-1.42,-.5,HP,'slim',{wood:'#6b4a33',metal:'#c9a45a'}),RF('bench',1.36,.75,-HP,'uphol',{wood:'#c49a6c',fab:'#a8a296'}),RF('hooks',0,-2.08,0,'rail',{wood:'#f3f1ec',metal:'#1f2022'}),RF('rug',0,.4,HP,'runner',{fab:'#b8694a'}),RF('plant',1.25,-1.75,0,'olive',{pot:'#f2f0ea'})],
  def:{w:{n:{k:'paint',c:'#e9e1d1'},e:{k:'paint',c:'#e9e1d1'},s:{k:'paint',c:'#e9e1d1'},w:{k:'wp',id:'W113'}},floor:'Q401',ceil:{c:'#fbfaf5',s:'flat'},door:{c:'#24344d',s:'classic'}}},
 {id:'living',n:'Living room',fl:1,W:5.2,D:4.4,win:[{w:'n',u:1.6,ww:1.3},{w:'n',u:3.6,ww:1.3}],door:{w:'e',u:3.5},f:[RF('sofa',-2.12,.25,HP,'modern',{fab:'#8e918c',wood:'#6b4a33'}),RF('coffee',-.85,.25,HP,'rect',{wood:'#c49a6c',metal:'#1f2022'}),RF('armchair',.55,-.85,-2.1,'lounge',{fab:'#b8694a',wood:'#c49a6c'}),RF('tv',2.33,-.3,-HP,'low',{wood:'#c49a6c',metal:'#1f2022'}),RF('rug',-.75,.25,HP,'large',{fab:'#cfc6b6'}),RF('lamp',-2.2,-1.75,0,'arc',{metal:'#c9a45a',shade:'#ece6da'}),RF('plant',2.15,-1.75,0,'fiddle',{pot:'#b8694a'}),RF('art',-2.58,.25,HP,'abstract',{metal:'#1f2022'},{y:1.55})],
  def:{w:{n:{k:'paint',c:'#f2efe6'},e:{k:'paint',c:'#f2efe6'},s:{k:'paint',c:'#f2efe6'},w:{k:'paint',c:'#a9b49a'}},floor:'L301',ceil:{c:'#fbfaf5',s:'tray'},curt:{s:'linen',c:'#d9ccb4'}}},
 {id:'kitchen',n:'Kitchen',fl:1,W:4.4,D:3.8,win:[{w:'n',u:1.75,ww:1.1,v0:1.15}],door:{w:'s',u:3.2},splash:1,f:[RF('kcab',0,0,0,'shaker',{cab:'#f3f1ec',counter:'K801',metal:'#c9a45a'}),RF('fridge',1.73,-1.53,0,'steel'),RF('kisland',.15,.35,0,'overhang',{cab:'#24344d',counter:'K801',metal:'#c9a45a'}),RF('stools',.15,1.02,PI,'uphol',{fab:'#a8a296',metal:'#1f2022'}),RF('pendant',.15,.35,0,'dome',{metal:'#1f2022'}),RF('plant',-1.9,1.55,0,'snake',{pot:'#f2f0ea'})],
  def:{w:{n:{k:'paint',c:'#f2efe6'},e:{k:'paint',c:'#f2efe6'},s:{k:'paint',c:'#f2efe6'},w:{k:'paint',c:'#f2efe6'}},floor:'L302',splash:'T301',ceil:{c:'#fbfaf5',s:'flat'},curt:{s:'roman',c:'#ece4d2'}}},
 {id:'dining',n:'Dining room',fl:1,W:4.2,D:3.8,win:[{w:'n',u:2.1,ww:1.6}],door:{w:'e',u:2.9},f:[RF('dining',0,.1,0,'rect6',{wood:'#c49a6c',fab:'#d8ccb8',metal:'#1f2022'}),RF('sideboard',-1.88,.1,HP,'low',{wood:'#6b4a33',metal:'#c9a45a'}),RF('pendant',0,.1,0,'globe',{metal:'#c9a45a'}),RF('rug',0,.1,0,'large',{fab:'#a8a296'}),RF('plant',1.75,-1.55,0,'palm',{pot:'#c4a274'}),RF('art',-2.08,.1,HP,'trio',{metal:'#c9a45a'},{y:1.6})],
  def:{w:{n:{k:'paint',c:'#e9e1d1'},e:{k:'paint',c:'#e9e1d1'},s:{k:'paint',c:'#e9e1d1'},w:{k:'panel',id:'P214'}},floor:'Q404',ceil:{c:'#fbfaf5',s:'coffer'},curt:{s:'linen',c:'#a9b49a'}}},
 {id:'primary',n:'Primary bedroom',fl:1,W:4.8,D:4.4,win:[{w:'e',u:2.2,ww:1.4}],door:{w:'s',u:3.9},f:[RF('bed',-.2,-1.12,0,'uphol',{fab:'#c9c9c4',wood:'#6b4a33',linen:'#f7f5ef'}),RF('night',-1.38,-1.95,0,'drawer',{wood:'#6b4a33',metal:'#c9a45a'}),RF('night',.98,-1.95,0,'drawer',{wood:'#6b4a33',metal:'#c9a45a'},{id:'night2'}),RF('dresser',-2.15,.9,HP,'wide',{wood:'#6b4a33',metal:'#c9a45a'}),RF('armchair',1.7,1.3,-2.4,'barrel',{fab:'#ece6da',wood:'#c49a6c'}),RF('rug',-.2,-.4,0,'large',{fab:'#d8ccb8'}),RF('plant',1.95,-1.85,0,'fiddle',{pot:'#f2f0ea'}),RF('art',-.2,-2.18,0,'landscape',{metal:'#c9a45a'},{y:1.75})],
  def:{w:{n:{k:'panel',id:'P219'},e:{k:'paint',c:'#e9e1d1'},s:{k:'paint',c:'#e9e1d1'},w:{k:'paint',c:'#e9e1d1'}},floor:'C701',ceil:{c:'#fbfaf5',s:'round'},curt:{s:'blackout',c:'#6f8197'}}},
 {id:'pcloset',n:'Primary closet',fl:1,W:3.0,D:2.8,win:[],door:{w:'s',u:1.5},f:[RF('wardrobe',0,-1.1,0,'open',{wood:'#f3f1ec',metal:'#c9a45a'},{len:2.9}),RF('wardrobe',-1.2,.35,HP,'hinged',{wood:'#f3f1ec',metal:'#c9a45a'},{id:'wardrobe2',len:1.5}),RF('island',.3,.35,0,'drawers',{wood:'#f3f1ec',counter:'K802'}),RF('mirror',1.47,.4,-HP,'rect',{metal:'#c9a45a'},{y:.15,tall:1}),RF('ottoman',1.0,1.0,0,'round',{fab:'#e2c3b6'})],
  def:{w:{n:{k:'paint',c:'#ece6da'},e:{k:'paint',c:'#ece6da'},s:{k:'paint',c:'#ece6da'},w:{k:'paint',c:'#ece6da'}},floor:'C702',ceil:{c:'#fbfaf5',s:'island'}}},
 {id:'pbath',n:'Primary bathroom',fl:1,W:3.4,D:3.0,wet:1,win:[{w:'n',u:1.7,ww:.9,v0:1.45,v1:2.25}],door:{w:'s',u:2.7},f:[RF('vanity',-1.43,.15,HP,'double',{cab:'#6b4a33',counter:'K802',metal:'#c9a45a'}),RF('mirror',-1.68,.15,HP,'round',{metal:'#c9a45a'},{y:1.55,count:2}),RF('tub',0,-1.05,0,'free',{metal:'#c9a45a'}),RF('shower',1.15,-.95,0,'walkin',{metal:'#c9a45a'}),RF('toilet',1.45,.75,-HP,'classic',{metal:'#c9a45a'}),RF('plant',-1.4,-1.2,0,'snake',{pot:'#f2f0ea'})],
  def:{w:{n:{k:'tile',id:'T313'},e:{k:'tile',id:'T301'},s:{k:'paint',c:'#f2efe6'},w:{k:'paint',c:'#f2efe6'}},floor:'F604',ceil:{c:'#fbfaf5',s:'flat'},curt:{s:'roman',c:'#f7f5ef'}}},
 {id:'laundry',n:'Laundry room',fl:1,W:2.6,D:2.4,wet:1,win:[],door:{w:'s',u:1.9},splash:1,f:[RF('laundry',-.35,-.86,0,'side',{metal:'#a9adb0'}),RF('lcab',-.35,-.86,0,'uppers',{cab:'#a9b49a',counter:'K805',metal:'#c9a45a'}),RF('plant',1.0,-.85,0,'snake',{pot:'#c4a274'}),RF('rug',0,.3,0,'runner',{fab:'#7d8fa3'})],
  def:{w:{n:{k:'paint',c:'#f2efe6'},e:{k:'paint',c:'#f2efe6'},s:{k:'paint',c:'#f2efe6'},w:{k:'paint',c:'#f2efe6'}},floor:'F607',splash:'T311',ceil:{c:'#fbfaf5',s:'flat'}}},
 {id:'office',n:'Home office',fl:1,W:3.4,D:3.2,win:[{w:'n',u:1.7,ww:1.3}],door:{w:'e',u:2.5},f:[RF('desk',0,-1.25,0,'pedestal',{wood:'#6b4a33',metal:'#1f2022'}),RF('chair',0,-.62,PI,'task',{fab:'#4a4c4f',metal:'#1f2022'}),RF('shelf',-1.52,.1,HP,'open',{wood:'#6b4a33'}),RF('armchair',1.05,.85,-2.4,'wing',{fab:'#2f4a3a',wood:'#6b4a33'}),RF('rug',0,0,0,'rect',{fab:'#a8a296'}),RF('lamp',1.4,1.3,0,'tripod',{metal:'#1f2022',shade:'#ece6da'}),RF('plant',1.35,-1.25,0,'fiddle',{pot:'#2a2a2b'})],
  def:{w:{n:{k:'paint',c:'#2f4a3a'},e:{k:'paint',c:'#e9e1d1'},s:{k:'paint',c:'#e9e1d1'},w:{k:'panel',id:'P205'}},floor:'Q403',ceil:{c:'#fbfaf5',s:'flat'},curt:{s:'linen',c:'#d9ccb4'}}},
 {id:'hall2',n:'Upstairs hall',fl:2,W:2.6,D:5.2,win:[{w:'n',u:1.3,ww:1.0}],door:{w:'e',u:3.6},f:[RF('rug',0,.3,HP,'runner',{fab:'#4f6a86'},{len:3.2}),RF('console',-1.12,-.2,HP,'float',{wood:'#c49a6c',metal:'#c9a45a'}),RF('bench',-1.07,1.55,HP,'wood',{wood:'#c49a6c',fab:'#a8a296'}),RF('plant',.95,-2.2,0,'palm',{pot:'#f2f0ea'}),RF('art',1.28,-.6,-HP,'landscape',{metal:'#1f2022'},{y:1.55})],
  def:{w:{n:{k:'paint',c:'#f2efe6'},e:{k:'paint',c:'#f2efe6'},s:{k:'paint',c:'#f2efe6'},w:{k:'wp',id:'W123'}},floor:'L301',ceil:{c:'#fbfaf5',s:'flat'},curt:{s:'sheer',c:'#f7f5ef'}}},
 {id:'kids',n:"Kids' bedroom",fl:2,W:3.8,D:3.6,win:[{w:'n',u:2.3,ww:1.2}],door:{w:'s',u:3.1},f:[RF('kbed',-1.38,-.45,HP,'house',{wood:'#f3f1ec',linen:'#7d8fa3'}),RF('night',-1.6,-1.55,HP,'round',{wood:'#f3f1ec',metal:'#c9a45a'}),RF('desk',1.58,.2,-HP,'kids',{wood:'#f3f1ec',metal:'#c9a45a'}),RF('chair',1.05,.2,HP,'kid',{fab:'#ecd58c',metal:'#1f2022'}),RF('toybox',.2,1.45,PI,'chest',{wood:'#a9b49a'}),RF('rug',0,0,0,'round',{fab:'#ecd58c'}),RF('shelf',.9,-1.6,0,'cube',{wood:'#f3f1ec'})],
  def:{w:{n:{k:'paint',c:'#b3c1cc'},e:{k:'paint',c:'#f2efe6'},s:{k:'paint',c:'#f2efe6'},w:{k:'wp',id:'W111'}},floor:'C705',ceil:{c:'#fbfaf5',s:'round'},curt:{s:'linen',c:'#f7f5ef'}}},
 {id:'play',n:"Kids' study & play",fl:2,W:4.0,D:3.6,win:[{w:'n',u:1.4,ww:1.2}],door:{w:'s',u:3.2},f:[RF('desk',-.6,-1.45,0,'kids',{wood:'#f3f1ec',metal:'#c9a45a'}),RF('chair',-.6,-.85,PI,'kid',{fab:'#b8694a',metal:'#1f2022'}),RF('shelf',-1.78,.3,HP,'cube',{wood:'#f3f1ec'}),RF('teepee',1.35,-1.1,0,'teepee',{fab:'#ece6da',wood:'#d9b57f'}),RF('beanbag',1.2,.6,-.6,'round',{fab:'#ecd58c'}),RF('rug',.2,.2,0,'round',{fab:'#a9b49a'}),RF('toybox',-.5,1.4,PI,'bins',{wood:'#f3f1ec'})],
  def:{w:{n:{k:'paint',c:'#ecd58c'},e:{k:'paint',c:'#f2efe6'},s:{k:'paint',c:'#f2efe6'},w:{k:'paint',c:'#f2efe6'}},floor:'N503',ceil:{c:'#fbfaf5',s:'island'},curt:{s:'roman',c:'#a9b49a'}}},
 {id:'kbath',n:"Kids' bathroom",fl:2,W:2.8,D:2.4,wet:1,win:[{w:'n',u:.65,ww:.7,v0:1.5,v1:2.2}],door:{w:'s',u:2.1},f:[RF('shower',-.8,-.6,0,'box',{metal:'#d6d9dc'}),RF('toilet',1.18,.5,-HP,'classic',{metal:'#d6d9dc'}),RF('vanity',.55,-.94,0,'single',{cab:'#f3f1ec',counter:'K801',metal:'#d6d9dc'}),RF('mirror',.55,-1.18,0,'pill',{metal:'#d6d9dc'},{y:1.5}),RF('stool',.55,-.5,0,'stool',{wood:'#ecd58c'})],
  def:{w:{n:{k:'tile',id:'T307'},e:{k:'paint',c:'#cfe0d3'},s:{k:'paint',c:'#cfe0d3'},w:{k:'tile',id:'T307'}},floor:'F606',ceil:{c:'#fbfaf5',s:'flat'},curt:{s:'roman',c:'#f7f5ef'}}},
 {id:'kcloset',n:"Kids' closet",fl:2,W:2.4,D:2.0,win:[],door:{w:'s',u:1.2},f:[RF('wardrobe',0,-.7,0,'open',{wood:'#f3f1ec',metal:'#c9a45a'},{len:2.3}),RF('dresser',-.92,.45,HP,'tall',{wood:'#f3f1ec',metal:'#c9a45a'}),RF('ottoman',.6,.4,0,'square',{fab:'#9eb1c4'})],
  def:{w:{n:{k:'paint',c:'#cfe0d3'},e:{k:'paint',c:'#f2efe6'},s:{k:'paint',c:'#f2efe6'},w:{k:'paint',c:'#f2efe6'}},floor:'C705',ceil:{c:'#fbfaf5',s:'flat'}}}
];
/* builders: B gives box(w,h,d,mat,x,y,z), rb(w,h,d,r,mat,x,y,z), cyl(rt,rb,h,mat,x,y,z,seg), sph(r,mat,x,y,z,sy) */
const BUILD={
 sofa(B,v){const W=v==='loveseat'?1.6:v==='sectional'?2.5:2.2,D=.92,seat=.44;
  if(v==='curved'){const seg=7;for(let i=0;i<seg;i++){const a=(i-(seg-1)/2)*.16,x=Math.sin(a)*2.4,z=2.4-Math.cos(a)*2.4;B.rb(.36,.4,D,.08,'fab',x,.22,z,-a);B.rb(.36,.42,.24,.1,'fab',x-Math.sin(a)*.34,.6,z-Math.cos(a)*.34-.0,-a)}return}
  const leg=v==='classic'?.0:.08;
  if(v==='classic'){B.rb(W,.36,D,.04,'fab',0,.2,0);for(const s of[-1,1]){B.rb(.22,.36,D,.05,'fab',s*(W/2-.11),.46,0);B.cyl(.13,.13,D,'fab',s*(W/2-.11),.66,0,20,HP,'x')}B.rb(W-.2,.5,.22,.06,'fab',0,.66,-D/2+.11);for(let i=0;i<3;i++)B.rb((W-.5)/3,.14,D-.25,.06,'fab',(i-1)*(W-.5)/3,.45,.07);for(const s of[-1,1])for(const t of[-1,1])B.cyl(.03,.022,.08,'wood',s*(W/2-.08),.04,t*(D/2-.08));return}
  B.rb(W,.32,D,.04,'fab',0,leg+.16,0);B.rb(W,.42,.2,.05,'fab',0,leg+.5,-D/2+.1);for(const s of[-1,1])B.rb(.18,.5,D,.05,'fab',s*(W/2-.09),leg+.25,0);
  const n=v==='loveseat'?2:3,cw=(W-.36)/n;for(let i=0;i<n;i++){B.rb(cw-.02,.15,D-.24,.06,'fab',-W/2+.18+cw*(i+.5),leg+.4,.06);B.rb(cw-.04,.38,.17,.07,'fab',-W/2+.18+cw*(i+.5),leg+.62,-D/2+.27)}
  if(v==='sectional'){B.rb(.9,.32,1.55,.04,'fab',W/2-.45,leg+.16,D/2+.55);B.rb(.86,.15,1.45,.06,'fab',W/2-.45,leg+.4,D/2+.5);for(const t of[-1,1])B.cyl(.02,.02,leg,'wood',W/2-.1,leg/2,D/2+1.25)}
  for(const s of[-1,1])for(const t of[-1,1])B.cyl(.022,.016,leg,'wood',s*(W/2-.1),leg/2,t*(D/2-.1))},
 armchair(B,v){if(v==='wing'){B.rb(.8,.4,.8,.04,'fab',0,.3,0);B.rb(.8,.75,.16,.05,'fab',0,.75,-.32);for(const s of[-1,1]){B.rb(.12,.45,.7,.04,'fab',s*.36,.62,-.02);B.rb(.12,.38,.3,.06,'fab',s*.34,.98,-.24)}B.rb(.6,.14,.62,.05,'fab',0,.56,.04);for(const s of[-1,1])for(const t of[-1,1])B.cyl(.025,.018,.1,'wood',s*.34,.05,t*.34);return}
  if(v==='barrel'){B.cyl(.4,.4,.42,'fab',0,.21,0,32);B.tube(.42,.06,.68,'fab',0,.34,0,PI*1.15);B.cyl(.36,.36,.14,'fab',0,.48,.02,32);return}
  if(v==='sling'){for(const s of[-1,1]){B.box(.04,.6,.8,'wood',s*.36,.35,0);B.box(.04,.04,.8,'wood',s*.36,.64,0)}B.rb(.66,.12,.7,.05,'fab',0,.4,.04);B.rb(.66,.5,.12,.05,'fab',0,.7,-.32,0,-.25);B.box(.7,.04,.04,'wood',0,.12,.36);B.box(.7,.04,.04,'wood',0,.12,-.36);return}
  B.rb(.86,.4,.86,.06,'fab',0,.28,0);B.rb(.86,.42,.2,.07,'fab',0,.62,-.33);for(const s of[-1,1])B.rb(.16,.48,.86,.06,'fab',s*.35,.38,0);B.rb(.56,.14,.62,.06,'fab',0,.54,.06);for(const s of[-1,1])for(const t of[-1,1])B.cyl(.022,.016,.08,'wood',s*.36,.04,t*.36)},
 coffee(B,v){if(v==='round'){B.cyl(.48,.48,.04,'wood',0,.42,0,40);B.cyl(.09,.16,.4,'metal',0,.2,0,24)}else if(v==='nest'){B.cyl(.36,.36,.03,'wood',-.15,.42,0,36);B.cyl(.3,.3,.03,'wood',.3,.34,.18,36);for(const [x,z,h] of[[-.15,0,.42],[.3,.18,.34]])for(let k=0;k<3;k++){const a=k*2.094;B.cyl(.012,.012,h,'metal',x+Math.cos(a)*.24,h/2,z+Math.sin(a)*.24,8)}}
  else if(v==='ottoman'){B.rb(.9,.38,.62,.08,'fab',0,.24,0);for(const s of[-1,1])for(const t of[-1,1])B.cyl(.02,.015,.05,'wood',s*.38,.025,t*.25)}
  else{B.rb(1.15,.045,.62,.01,'wood',0,.4,0);B.rb(1.05,.02,.52,.005,'wood',0,.16,0);for(const s of[-1,1])for(const t of[-1,1])B.box(.03,.38,.03,'metal',s*.52,.19,t*.27)}},
 tv(B,v){const y=v==='float'?.35:0;if(v==='wall'){B.box(2.4,2.3,.4,'wood',0,1.15,-.05);B.box(1.5,.95,.42,'dark',0,1.2,-.05);B.box(1.3,.76,.04,'screen',0,1.25,.15)}else{B.rb(1.9,.48,.44,.01,'wood',0,y+.26,0);for(let i=0;i<3;i++)B.box(.6,.4,.01,'woodD',(i-1)*.62,y+.27,.225);if(v==='low')for(const s of[-1,1])B.box(.03,.04,.3,'metal',s*.85,.02,0);B.box(1.32,.78,.04,'screen',0,y+.98,0);B.box(.3,.02,.18,'metal',0,y+.51,0);B.box(.04,.1,.04,'metal',0,y+.57,0)}},
 rug(B,v,o){if(v==='round')B.cyl(1.0,1.0,.012,'fab',0,.006,0,48);else{const [w,d]=v==='runner'?[.85,o.len||2.6]:v==='large'?[2.8,2.0]:[2.0,1.4];B.rug(w,d)}},
 lamp(B,v){if(v==='arc'){B.cyl(.17,.17,.03,'marble',0,.015,0,28);const pts=[];for(let i=0;i<=24;i++){const t=i/24,a=t*PI*.8;pts.push([-Math.sin(a)*.9*t,.05+Math.sin(a)*1.9*(1-t*.25)+t*.1])}B.curve(pts,.012,'metal');B.lshade(-.82,1.55,0,'dome')}
  else if(v==='tripod'){for(let k=0;k<3;k++){const a=k*2.094;B.leg(Math.cos(a)*.25,0,Math.sin(a)*.25,0,1.3,.012,'metal',0)}B.lshade(0,1.4,0,'drum')}
  else{B.cyl(.14,.16,.03,'metal',0,.015,0,24);B.cyl(.012,.012,1.4,'metal',0,.7,0,8);B.lshade(0,1.45,0,'drum')}},
 plant(B,v){if(v==='snake'){B.cyl(.16,.13,.34,'pot',0,.17,0,24);for(let k=0;k<9;k++){const a=k*.7,r=.05+k%3*.03;B.leaf(Math.cos(a)*r,.34,Math.sin(a)*r,.05,.6+(k%4)*.12,a,.15)}return}
  if(v==='olive'){B.cyl(.2,.16,.4,'pot',0,.2,0,24);B.cyl(.025,.03,1.0,'bark',0,.85,0,8);for(const [x,y,z,r] of[[0,1.45,0,.32],[.18,1.3,.1,.22],[-.16,1.33,-.08,.24],[.05,1.62,-.05,.2]])B.sph(r,'leafL',x,y,z,.85);return}
  if(v==='palm'){B.cyl(.2,.16,.38,'pot',0,.19,0,24);for(let k=0;k<7;k++){const a=k*.9;B.frond(a,.38)}return}
  B.cyl(.18,.14,.36,'pot',0,.18,0,24);B.cyl(.022,.028,1.1,'bark',0,.9,0,8);for(let k=0;k<16;k++){const a=k*2.4,h=.7+k*.06;B.leaf(Math.cos(a)*.16,h,Math.sin(a)*.16,.1,.13,a,.7)}},
 bed(B,v){const W=1.7,L=2.1;
  if(v==='canopy'){for(const s of[-1,1])for(const t of[-1,1])B.box(.06,2.1,.06,'wood',s*W/2,1.05,t*L/2);for(const s of[-1,1]){B.box(.04,.04,L,'wood',s*W/2,2.08,0);}for(const t of[-1,1])B.box(W,.04,.04,'wood',0,2.08,t*L/2);B.box(W,.3,L,'wood',0,.2,0);B.box(W,.8,.05,'wood',0,.75,-L/2+.03)}
  else if(v==='platform'){B.box(W+.3,.18,L+.15,'wood',0,.12,.05);B.box(W+.5,.9,.06,'wood',0,.5,-L/2-.02)}
  else if(v==='panel'){B.box(W+1.6,1.1,.06,'wood',0,.95,-L/2-.03);B.box(W+1.6,.03,.03,'metal',0,1.5,-L/2);B.rb(W+.1,.3,L,.03,'fab',0,.17,.02)}
  else{B.rb(W+.12,.3,L+.05,.04,'fab',0,.17,.02);B.rb(W+.2,1.15,.14,.06,'fab',0,.62,-L/2-.05);for(let i=0;i<4;i++)B.rb((W+.1)/4-.02,.5,.06,.04,'fab',(i-1.5)*(W+.1)/4,.88,-L/2+.04)}
  B.bedding(W,L,.32)},
 kbed(B,v){const W=1.0,L=2.0;if(v==='bunk'){for(const s of[-1,1])for(const t of[-1,1])B.box(.06,1.75,.06,'wood',s*W/2,.875,t*L/2);for(const y of[.25,1.25]){B.box(W,.08,L,'wood',0,y,0);B.box(.04,.15,L,'wood',W/2,y+.12,0);B.box(.04,.15,L,'wood',-W/2,y+.12,0)}B.bedding(W-.06,L-.04,.32,1);B.bedding(W-.06,L-.04,1.32,1);for(let i=0;i<5;i++)B.box(.3,.03,.04,'wood',W/2,.4+i*.25,L/2-.2);return}
  B.box(W+.06,.25,L+.06,'wood',0,.15,0);if(v==='house'){for(const s of[-1,1])for(const t of[-1,1])B.box(.05,1.45,.05,'wood',s*W/2,.72,t*L/2);for(const t of[-1,1]){B.leg(-W/2,1.45,t*L/2,0,1.85,.025,'wood',t*L/2);B.leg(W/2,1.45,t*L/2,0,1.85,.025,'wood',t*L/2)}B.box(.05,.05,L,'wood',0,1.88,0)}else B.box(W+.06,.7,.05,'wood',0,.5,-L/2);B.bedding(W-.04,L-.04,.3,1)},
 night(B,v){if(v==='round'){B.cyl(.22,.22,.03,'wood',0,.56,0,28);B.cyl(.05,.12,.55,'wood',0,.27,0,16)}else if(v==='open'){B.rb(.5,.04,.4,.01,'wood',0,.55,0);B.rb(.5,.04,.4,.01,'wood',0,.25,0);for(const s of[-1,1])B.box(.03,.55,.03,'metal',s*.23,.28,.18),B.box(.03,.55,.03,'metal',s*.23,.28,-.18)}
  else{B.rb(.5,.52,.4,.01,'wood',0,.3,0);for(const y of[.2,.42]){B.box(.46,.2,.01,'woodD',0,y,.201);B.box(.1,.015,.02,'metal',0,y,.215)}for(const s of[-1,1])for(const t of[-1,1])B.cyl(.015,.012,.05,'metal',s*.2,.025,t*.15)}
  B.tlamp(.08,.58,-.05)},
 dresser(B,v){const tall=v==='tall',W=tall?.8:1.4,Hh=tall?1.15:.8;B.rb(W,Hh,.48,.01,'wood',0,Hh/2+.08,0);const rows=tall?5:3,cols=tall?1:2;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const dw=W/cols-.04,dh=Hh/rows-.03,x=-W/2+(c+.5)*W/cols,y=.08+(r+.5)*Hh/rows;B.box(dw,dh,.01,v==='cane'&&r>0?'cane':'woodD',x,y,.241);B.box(.14,.015,.02,'metal',x,y,.255)}for(const s of[-1,1])for(const t of[-1,1])B.cyl(.018,.014,.08,'wood',s*(W/2-.05),.04,t*.19)},
 wardrobe(B,v,o){const L=o.len||2.0,Hh=2.3,D=.6;
  if(v==='open'){const n=Math.max(2,Math.round(L/.8)),cw=L/n;for(let i=0;i<=n;i++)B.box(.025,Hh,D,'wood',-L/2+i*cw,Hh/2,0);B.box(L,.03,D,'wood',0,Hh-.25,0);B.box(L,.03,D,'wood',0,.05,0);B.box(L,Hh,.02,'woodD',0,Hh/2,-D/2+.01);
   const cols=['#24344d','#ece6da','#8c7f72','#b8694a','#6f7356','#fbfaf5','#4f6a86','#c9a19a','#3f4346'];let k=0;
   for(let i=0;i<n;i++){const x0=-L/2+i*cw;if(i%2===0){B.cyl(.012,.012,cw-.04,'metal',x0+cw/2,1.95,.0,8,HP,'z');const m=Math.floor((cw-.1)/.09);for(let j=0;j<m;j++)B.cloth(x0+.07+j*.09,1.93,0,cols[(k++)%cols.length],.55+((j*7)%3)*.12)}else{for(let s=0;s<5;s++)B.box(cw-.03,.025,D-.04,'wood',x0+cw/2,.45+s*.33,0);for(let s=0;s<4;s++)B.box(cw-.12,.12,.38,'fold'+(s%3),x0+cw/2,.53+s*.33,.02)}
    B.box(cw-.03,.36,D-.04,'woodD',x0+cw/2,.25,.01);B.box(.12,.015,.02,'metal',x0+cw/2,.3,D/2-.01)}return}
  B.box(L,Hh,D,'wood',0,Hh/2,0);const n=Math.max(2,Math.round(L/.5)),dw=L/n;
  for(let i=0;i<n;i++){const x=-L/2+(i+.5)*dw;if(v==='sliding'&&i%2===1){B.box(dw-.02,Hh-.1,.01,'mirror',x,Hh/2,D/2+.006);continue}if(v==='glass'){B.box(dw-.06,Hh-.3,.01,'glassT',x,Hh/2+.05,D/2+.006);B.box(dw-.02,Hh-.1,.005,'woodD',x,Hh/2,D/2-.02)}else B.box(dw-.015,Hh-.06,.012,'woodD',x,Hh/2,D/2+.006);if(v!=='sliding')B.box(.015,.4,.025,'metal',x+(i%2?-1:1)*(dw/2-.06),1.1,D/2+.03)}},
 island(B,v){if(v==='bench'){B.rb(1.3,.45,.5,.05,'wood',0,.25,0);B.rb(1.25,.1,.46,.04,'fabS',0,.5,0);return}B.box(1.4,.88,.7,'wood',0,.44,0);for(const s of[-1,1])for(let r=0;r<3;r++){B.box(.66,.26,.01,'woodD',s*.35,.15+r*.29,.351);B.box(.18,.015,.02,'metal',s*.35,.2+r*.29,.36)}B.rb(1.46,.04,.76,.005,'counter',0,.9,0)},
 desk(B,v){if(v==='kids'){B.rb(1.1,.03,.55,.005,'wood',0,.62,0);for(const s of[-1,1])B.box(.03,.62,.52,'wood',s*.53,.31,0);B.box(1.1,.6,.22,'wood',0,1.2,-.16);for(let i=0;i<3;i++)B.box(.25,.2,.04,'book'+i,-.3+i*.28,1.0,-.12);B.tlamp(.4,.635,-.1)}
  else{B.rb(1.4,.04,.65,.008,'wood',0,.74,0);if(v==='pedestal'){B.box(.42,.72,.6,'wood',.47,.36,0);for(let r=0;r<3;r++){B.box(.38,.2,.01,'woodD',.47,.14+r*.23,.301);B.box(.12,.015,.02,'metal',.47,.16+r*.23,.31)}B.box(.03,.72,.6,'metal',-.67,.36,0)}else for(const s of[-1,1])for(const t of[-1,1])B.box(.03,.72,.03,'metal',s*.66,.36,t*.29);
   B.box(.55,.34,.025,'screen',0,1.08,-.2);B.box(.08,.2,.08,'metal',0,.86,-.2);B.box(.42,.015,.14,'dark',0,.765,.05);B.tlamp(-.55,.76,-.15)}},
 chair(B,v){if(v==='task'){B.rb(.5,.08,.48,.03,'fab',0,.48,0);B.rb(.46,.55,.06,.03,'fab',0,.85,-.24);B.cyl(.025,.025,.35,'metal',0,.28,0,10);for(let k=0;k<5;k++){const a=k*1.2566;B.box(.32,.03,.04,'metal',Math.cos(a)*.15,.06,Math.sin(a)*.15,-a);B.sph(.03,'dark',Math.cos(a)*.3,.03,Math.sin(a)*.3)}return}
  const s=v==='kid'?.72:1;B.rb(.44*s,.05,.42*s,.015,v==='kid'?'fab':'wood',0,.45*s,0);for(const x of[-1,1])for(const z of[-1,1])B.box(.03,.45*s,.03,v==='kid'?'metal':'wood',x*.19*s,.225*s,z*.18*s);B.rb(.44*s,.3*s,.03,.01,v==='kid'?'fab':'wood',0,.75*s,-.2*s);for(const x of[-1,1])B.box(.03,.35*s,.03,v==='kid'?'metal':'wood',x*.19*s,.62*s,-.2*s)},
 shelf(B,v){if(v==='cube'){const bins=['#ecd58c','#7d8fa3','#b8694a','#a9b49a','#e2c3b6','#4f6a86'];for(let i=0;i<=3;i++){B.box(.025,1.22,.38,'wood',-.6+i*.4,.61,0);B.box(1.225,.025,.38,'wood',0,.0125+i*.4,0)}B.box(1.2,1.2,.01,'woodD',0,.61,-.185);for(let i=0;i<3;i++)for(let j=0;j<3;j++){if((i+j)%2===0)B.box(.32,.3,.3,'c'+bins[(i*3+j)%6],-.4+i*.4,.18+j*.4,.03);else if(j<2)for(let b=0;b<4;b++)B.box(.04,.25,.2,'book'+((b+i)%5),-.52+i*.4+b*.06,.15+j*.4,-.05)}return}
  if(v==='ladder'){for(const s of[-1,1])B.leg(s*.4,0,.15,s*.4,1.8,.02,'wood',-.15);for(let k=0;k<5;k++){const y=.25+k*.36,z=.13-k*.07;B.box(.8,.025,.3-k*.03,'wood',0,y,z);for(let b=0;b<6;b++)if((b+k)%3)B.box(.035,.22,.17,'book'+((b+k)%5),-.3+b*.11,y+.12,z-.03)}return}
  for(const s of[-1,1])B.box(.025,2.0,.36,'wood',s*.4875,1.0,0);B.box(1.0,.025,.36,'wood',0,1.99,0);B.box(.96,1.98,.01,'woodD',0,1.0,-.175);for(let k=0;k<5;k++){const y=.05+k*.4;B.box(.96,.025,.34,'wood',0,y,0);let x=-.45;for(let b=0;b<10&&x<.4;b++){const w=.03+((b*7+k)%4)*.012,h=.22+((b*3+k)%4)*.03;if((b+k)%7===3){x+=.08;continue}B.box(w,h,.2,'book'+((b+k)%5),x+w/2,y+.01+h/2,-.03);x+=w+.004}}},
 dining(B,v){if(v==='round4'){B.cyl(.62,.62,.04,'wood',0,.75,0,40);B.cyl(.08,.22,.72,'wood',0,.36,0,20);for(let k=0;k<4;k++){const a=k*HP+PI/4;B.dchair(Math.sin(a)*.82,Math.cos(a)*.82,a,'wood')}return}
  B.rb(1.9,.045,.95,.01,'wood',0,.75,0);for(const s of[-1,1])for(const t of[-1,1])B.box(.07,.73,.07,'wood',s*.85,.365,t*.4);
  if(v==='bench'){for(const t of[-1,1]){B.rb(1.6,.05,.36,.01,'wood',0,.45,t*.75);for(const s of[-1,1])B.box(.05,.43,.3,'wood',s*.7,.215,t*.75)}return}
  for(const x of[-.6,0,.6])for(const t of[-1,1])B.dchair(x,t*.72,t>0?0:PI,'fab');for(const s of[-1,1])B.dchair(s*1.2,0,s>0?HP:-HP,'fab')},
 sideboard(B,v){B.rb(1.7,.72,.45,.01,'wood',0,.48,0);for(let i=0;i<3;i++){B.box(.54,.6,.01,v==='fluted'?'flute':'woodD',(i-1)*.56,.48,.226);B.box(.015,.14,.02,'metal',(i-1)*.56+.2,.5,.24)}for(const s of[-1,1])for(const t of[-1,1])B.box(.03,.12,.03,'metal',s*.8,.06,t*.2);B.vase(-.5,.84,0);B.tlamp(.55,.84,0)},
 pendant(B,v,o){const n=o.count||(v==='linear'?1:2);if(v==='linear'){B.box(1.2,.05,.07,'metal',0,1.95,0);B.box(1.15,.012,.05,'bulb',0,1.92,0);for(const s of[-1,1])B.cyl(.003,.003,.6,'metal',s*.5,2.25,0,4);return}
  for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.75;B.cyl(.004,.004,.7,'metal',x,2.25,0,4);if(v==='globe'){B.sph(.16,'glass',x,1.75,0);B.sph(.04,'bulb',x,1.75,0)}else if(v==='cone'){B.cyl(.03,.17,.28,'metal',x,1.8,0,24,0,0,1);B.cyl(.12,.12,.01,'bulb',x,1.67,0,20)}else{B.dome(x,1.82,.22,'metal');B.cyl(.17,.17,.01,'bulb',x,1.75,0,24)}}},
 kcab(B,v,o,R){const D=.62,Hb=.9,y0=.1,n0=-R.D/2,w0=-R.W/2,nLen=R.W-.95,wLen=R.D-.62-.15;
  const run=(x0,z0,len,rot,uppers,sinkAt,cookAt,winGap)=>{const g=B.group(x0,z0,rot);
   g.box(len,Hb-y0,D-.06,'cab',len/2,y0+(Hb-y0)/2,D/2+.03);g.box(len,y0,D-.12,'dark',len/2,y0/2,D/2);g.rb(len+.02,.04,D+.02,.004,'counter',len/2,Hb+.02,D/2+.01);
   const nd=Math.round(len/.6);for(let i=0;i<nd;i++){const x=(i+.5)*len/nd,w=len/nd-.01;g.door(x,y0+.02,D+.005,w,Hb-y0-.05,v,'low');}
   if(sinkAt){g.box(.7,.02,.42,'steel',sinkAt,Hb+.042,D/2);g.faucet(sinkAt,Hb+.04,.12)}if(cookAt){g.box(.6,.012,.5,'dark',cookAt,Hb+.046,D/2);for(const dx of[-.14,.14])for(const dz of[-.11,.11])g.cyl(.07,.07,.004,'ring',cookAt+dx,Hb+.054,D/2+dz,20)}
   if(uppers){const ud=.34;for(const [a,b] of uppers){const l=b-a,nu=Math.max(1,Math.round(l/.6));if(v==='open'){for(const y of[1.55,1.95])g.box(l,.04,.26,'cab',(a+b)/2,y,.13);for(let k=0;k<Math.floor(l/.16);k++)g.box(.1,.16,.1,'c'+['#f2f0ea','#a9b49a','#c4a274','#4f6a86'][k%4],a+.1+k*.16,1.65+(k%2)*.4,.12);continue}
    g.box(l,.8,ud,'cab',(a+b)/2,1.85,ud/2);for(let i=0;i<nu;i++){const x=a+(i+.5)*l/nu;g.door(x,1.46,ud+.005,l/nu-.01,.78,v,'up')}}}
   if(cookAt){g.box(.7,.4,.5,'steel',cookAt,1.88,.26);g.box(.3,.5,.25,'steel',cookAt,2.35,.12)}};
  const winU=R.win&&R.win[0]&&R.win[0].w==='n'?R.win[0].u:null;
  const up=winU!=null?[[0,winU-R.win[0].ww/2-.1],[winU+R.win[0].ww/2+.1,nLen]]:[[0,nLen]];
  run(w0,n0,nLen,0,up.filter(([a,b])=>b-a>.3),winU!=null?winU:nLen*.4,null);
  run(w0,n0+D+wLen,wLen,HP,[[0,wLen*.45-.45],[wLen*.45+.45,wLen]].filter(([a,b])=>b-a>.3),null,wLen*.45)},
 kisland(B,v){const L=2.0,D=.9;B.box(L,.88,D-.25,'cab',0,.44,-.12);for(let i=0;i<3;i++)B.door(-L/2+(i+.5)*L/3,.06,-.12+(D-.25)/2+.005,L/3-.01,.78,'shaker','low');B.box(L,.88,.01,'cab',0,.44,-.12-(D-.25)/2);
  B.rb(L+.06,.04,D,.004,'counter',0,.9,0);if(v==='waterfall')for(const s of[-1,1])B.box(.04,.88,D,'counter',s*(L/2+.03),.44,0);if(v==='legs')for(const s of[-1,1])B.box(.08,.88,.08,'cab',s*(L/2-.04),.44,.38)},
 stools(B,v){for(const x of[-.6,0,.6]){const y=.66;if(v==='metal'){B.cyl(.17,.17,.03,'metal',x,y,0,20);for(let k=0;k<4;k++){const a=k*HP+PI/4;B.leg(x+Math.cos(a)*.11,y,Math.sin(a)*.11,x+Math.cos(a)*.2,0,.01,'metal',Math.sin(a)*.2)}B.tube(.18,.012,.2,'metal',x,y+.12,0,PI*.9,PI)}
  else{B.rb(.4,.07,.38,.03,v==='wood'?'wood':'fab',x,y,0);B.rb(.4,.22,.05,.02,v==='wood'?'wood':'fab',x,y+.2,-.17);for(const s of[-1,1])for(const t of[-1,1])B.leg(x+s*.15,y-.03,t*.14,x+s*.18,0,.012,'metal',t*.17);B.box(.36,.015,.015,'metal',x,.25,.16)}}},
 fridge(B,v){const m=v==='black'?'blackSteel':v==='white'?'enamel':'steel';B.box(.9,1.92,.72,m,0,.96,0);B.box(.89,.005,.01,'dark',0,1.15,.361);B.box(.005,.77,.01,'dark',0,1.53,.361);for(const s of[-1,1])B.box(.02,.6,.03,'chrome',s*.05,1.45,.39);B.box(.5,.02,.03,'chrome',0,1.0,.39)},
 vanity(B,v,o){const L=v==='double'?1.6:.9,fl=v==='floating';const y0=fl?.3:0;B.box(L,.85-y0,.55,'cab',0,y0+(.85-y0)/2,0);const nd=Math.round(L/.45);for(let i=0;i<nd;i++)B.door(-L/2+(i+.5)*L/nd,y0+.04,.28,L/nd-.01,.85-y0-.08,'shaker','low');
  B.rb(L+.04,.035,.58,.004,'counter',0,.87,0);const sinks=v==='double'?[-.42,.42]:[0];for(const x of sinks){if(v==='vessel')B.cyl(.2,.15,.14,'porcelain',x,.96,.02,28);else B.box(.42,.01,.32,'porcelain',x,.89,.03);B.faucet(x,.88,-.2)}if(!fl)B.box(L,.06,.5,'dark',0,.03,-.01)},
 mirror(B,v,o){const n=o.count||1,y=o.y||1.5,tall=o.tall;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.84;if(tall){B.box(.62,1.7,.03,'metal',x,y+.85,0);B.box(.56,1.64,.01,'mirror',x,y+.85,.016)}else if(v==='round'){B.cyl(.33,.33,.025,'metal',x,y,0,40,HP,'x');B.cyl(.31,.31,.01,'mirror',x,y,.012,40,HP,'x')}else if(v==='pill'){B.pill(x,y,.5,.85,'metal')}else if(v==='arch'){B.arch(x,y,.6,.95,'metal')}else{B.box(.66,.86,.025,'metal',x,y,0);B.box(.62,.82,.01,'mirror',x,y,.014)}}},
 toilet(B,v){const y0=v==='wallhung'?.18:0;if(!y0)B.cyl(.11,.14,.32,'porcelain',0,.16,.1,20);else B.box(.5,1.1,.08,'porcelain',0,.85,-.32);B.rb(.38,.2,.52,.08,'porcelain',0,y0+.3,.05);B.rb(.38,.03,.46,.08,'porcelain',0,y0+.415,.08);if(!y0){B.rb(.42,.38,.18,.03,'porcelain',0,.58,-.2);B.box(.06,.015,.02,'metal',.12,.72,-.11)}else B.box(.16,.1,.01,'metal',0,1.05,-.27)},
 tub(B,v){if(v==='alcove'){B.box(1.7,.55,.78,'porcelain',0,.275,0);B.box(1.5,.02,.6,'water',0,.52,0);B.faucet(-.72,.55,0,HP)}else{B.rb(1.68,.56,.78,.2,'porcelain',0,.3+(v==='clawfoot'?.12:0),0);B.box(1.45,.02,.58,'water',0,.52+(v==='clawfoot'?.12:0),0);if(v==='clawfoot')for(const s of[-1,1])for(const t of[-1,1])B.sph(.05,'metal',s*.7,.06,t*.28);B.cyl(.012,.012,.95,'metal',-.95,.47,0,8);B.cyl(.012,.012,.25,'metal',-.85,.95,0,8,HP,'z')}},
 shower(B,v){const w=1.0,d=1.0;B.box(w,.04,d,'tray',0,.02,0);B.box(.03,.25,.03,'metal',0,2.0,-d/2+.08);B.cyl(.12,.12,.012,'metal',0,1.95,-d/2+.2,24);B.box(.03,.04,.25,'metal',0,2.0,-d/2+.12);
  if(v==='curtain'){B.cyl(.01,.01,w,'metal',0,2.0,d/2-.02,8,HP,'z');B.curtainPanel(w,1.8,0,1.1,d/2-.02);return}
  B.box(.012,1.95,d*(v==='box'?1:.8),'glass',-w/2+.006,1.0,v==='box'?0:-.1);B.box(.02,1.95,.02,'metal',-w/2,1.0,d/2-(v==='box'?0:.2));if(v==='box'){B.box(w*.55,1.95,.012,'glass',-w*.2,1.0,d/2);B.box(.015,.4,.03,'metal',w*.1,1.05,d/2+.02)}},
 laundry(B,v){const unit=(x,y,dry)=>{B.box(.6,.85,.62,'enamel',x,y+.425,0);B.cyl(.22,.22,.02,'chrome',x,y+.4,.31,32,HP,'x');B.cyl(.17,.17,.02,dry?'enamel':'glassD',x,y+.4,.32,32,HP,'x');B.box(.5,.08,.01,'dark',x,y+.76,.311)};if(v==='stacked'){unit(-.3,0,0);unit(-.3,.86,1)}else{unit(-.32,0,0);unit(.32,0,1)}},
 lcab(B,v){B.rb(1.32,.04,.65,.004,'counter',0,.95,0);if(v==='open'){for(const y of[1.55,1.95])B.box(1.3,.04,.3,'cab',0,y,-.17);for(let k=0;k<6;k++)B.box(.14,.18,.14,'c'+['#f2f0ea','#c4a274','#a9b49a'][k%3],-.5+k*.2,1.66+(k%2)*.4,-.17);return}B.box(1.3,.75,.34,'cab',0,1.85,-.15);for(const s of[-1,1])B.door(s*.33,1.48,.025,.64,.73,'shaker','up')},
 console(B,v){if(v==='float'){B.rb(1.2,.18,.32,.01,'wood',0,.85,0)}else{B.rb(1.2,.04,.36,.006,'wood',0,.8,0);if(v==='drawers'){B.box(1.16,.16,.34,'wood',0,.7,0);for(const s of[-1,1])B.box(.08,.015,.02,'metal',s*.3,.7,.18)}for(const s of[-1,1])for(const t of[-1,1])B.box(.025,.78,.025,'metal',s*.57,.39,t*.15)}
  B.arch(0,1.55,.7,1.0,'metal',-.15);B.vase(-.4,v==='float'?.94:.82,0);B.tlamp(.38,v==='float'?.94:.82,0)},
 bench(B,v){if(v==='storage'){B.box(1.1,.42,.4,'wood',0,.21,0);B.rb(1.1,.08,.4,.03,'fab',0,.46,0);for(let i=0;i<3;i++)B.box(.3,.28,.3,'c'+['#c4a274','#a8a296','#c4a274'][i],(i-1)*.35,.2,.06);return}if(v==='uphol')B.rb(1.2,.14,.42,.05,'fab',0,.44,0);else B.rb(1.2,.05,.38,.01,'wood',0,.44,0);for(const s of[-1,1])for(const t of[-1,1])B.box(.04,.4,.04,'wood',s*.55,.2,t*.15)},
 hooks(B,v){if(v==='tree'){B.cyl(.18,.2,.03,'metal',0,.015,0,24);B.cyl(.018,.018,1.8,'wood',0,.9,0,10);for(let k=0;k<4;k++){const a=k*HP;B.leg(0,1.65,0,Math.cos(a)*.15,1.8,.01,'metal',Math.sin(a)*.15)}B.cloth(.12,1.72,.05,'#8a5432',.9,1);B.cloth(-.1,1.72,-.06,'#4f6a86',.8,1);return}
  B.box(1.4,.12,.03,'wood',0,1.75,.015);for(let i=0;i<5;i++)B.box(.02,.06,.07,'metal',-.56+i*.28,1.72,.05);B.cloth(-.56,1.7,.08,'#4a4c4f',.95,1);B.cloth(-.28,1.7,.08,'#b8694a',.8,1);B.cloth(.28,1.7,.08,'#a8a296',.9,1);B.box(.3,.35,.18,'fabS',.58,1.45,.11)},
 toybox(B,v){if(v==='stool'){B.box(.36,.2,.26,'c#ecd58c',0,.1,0);return}if(v==='bins'){B.box(1.2,.5,.4,'wood',0,.25,0);const c=['#ecd58c','#7d8fa3','#b8694a'];for(let i=0;i<3;i++)B.box(.36,.36,.36,'c'+c[i],(i-1)*.39,.22,.03);return}B.rb(.9,.45,.48,.02,'wood',0,.24,0);B.rb(.92,.05,.5,.02,'wood',0,.48,0);B.box(.14,.04,.02,'c#ecd58c',0,.38,.25);B.sph(.09,'c#b8694a',.3,.6,0);B.box(.16,.16,.16,'c#7d8fa3',-.25,.58,0)},
 teepee(B,v){if(v==='house'){B.box(1.2,1.0,1.1,'fab',0,.5,0);B.box(.5,.7,.01,'dark',0,.35,.56);B.roof(1.3,1.1,.6,'wood',1.0);return}for(let k=0;k<4;k++){const a=k*HP+PI/4;B.leg(Math.cos(a)*.6,0,Math.sin(a)*.6,-Math.cos(a)*.08,1.75,.015,'wood',-Math.sin(a)*.08)}B.cone(.62,1.45,'fab');B.cyl(.6,.6,.04,'c#ecd58c',0,.03,0,32);B.sph(.14,'c#e2c3b6',.15,.15,-.1,.7)},
 beanbag(B,v){if(v==='lounger'){B.rb(.8,.25,1.2,.12,'fab',0,.14,0);B.rb(.8,.45,.35,.15,'fab',0,.4,-.45,0,-.4);return}B.sph(.42,'fab',0,.32,0,.75);B.sph(.25,'fab',0,.55,-.18,.8)},
 ottoman(B,v){if(v==='square')B.rb(.55,.42,.55,.08,'fab',0,.21,0);else{B.cyl(.32,.32,.4,'fab',0,.2,0,32);B.tube(.32,.03,.0,'fab',0,.4,0,PI*2)}},
 stool(B,v){B.rb(.4,.2,.28,.02,'wood',0,.1,0);if(v==='two')B.rb(.4,.18,.14,.02,'wood',0,.29,-.07)},
 art(B,v,o){const y=o.y||1.5;if(v==='trio'){for(let i=0;i<3;i++)B.frame((i-1)*.5,y,.4,.5,'metal',i+3);return}const w=v==='landscape'?1.2:.8,h=v==='landscape'?.7:1.0;B.frame(0,y,w,h,'metal',v==='landscape'?1:0)}
};

/* ===== 3D room designer: engine ===== */
const CEIL_SHAPES=[{id:'flat',n:'Flat ceiling',d:'Smooth, painted'},{id:'tray',n:'Tray with LED',d:'Lowered frame, hidden light'},{id:'island',n:'Floating panel',d:'Center panel, spotlights'},{id:'coffer',n:'Coffered',d:'Square beam grid'},{id:'round',n:'Round with LED',d:'Circle cutout, light ring'},{id:'beams',n:'Wood beams',d:'Exposed beams'},{id:'linear',n:'Linear LED lines',d:'Recessed light lines'}];
const DOOR_STYLES=[{id:'classic',n:'Classic 6-panel'},{id:'shaker',n:'Shaker'},{id:'flat',n:'Modern flat'},{id:'glass',n:'Frosted glass'},{id:'french',n:'French glass'},{id:'barn',n:'Sliding barn door'}];
const CURTAINS=[{id:'none',n:'No curtains'},{id:'sheer',n:'Sheer'},{id:'linen',n:'Linen drapes'},{id:'blackout',n:'Blackout drapes'},{id:'double',n:'Sheer + drapes'},{id:'roman',n:'Roman shade'},{id:'roller',n:'Roller blind'},{id:'blinds',n:'Wood blinds'}];
const WALL_NAME={n:'Back wall',e:'Right wall',s:'Front wall',w:'Left wall'};
const D_BASE={w:{n:{k:'paint',c:'#f2efe6'},e:{k:'paint',c:'#f2efe6'},s:{k:'paint',c:'#f2efe6'},w:{k:'paint',c:'#f2efe6'}},floor:'L301',ceil:{c:'#fbfaf5',s:'flat'},door:{c:'#fbfaf5',s:'shaker'},win:{c:'#fbfaf5'},curt:{s:'linen',c:'#d9ccb4'},trim:{c:'#fbfaf5',crown:true},splash:'T301'};
const clone=o=>JSON.parse(JSON.stringify(o));
const ST={};for(const R of D_ROOMS){const s=clone(D_BASE),d=R.def||{};Object.assign(s,clone({...d,w:{...D_BASE.w,...(d.w||{})}}));if(!R.win.length)s.curt.s='none';s.f={};for(const p of R.f){const id=p.id||p.t;s.f[id]={v:p.v,m:{...p.m},off:false}}ST[R.id]=s}
const START=clone(ST);
let dRoom='living',dSel='ww',dTab='paint',dScope='one';
const roomDef=()=>D_ROOMS.find(r=>r.id===dRoom),st=()=>ST[dRoom];
const pieceOf=(R,id)=>R.f.find(p=>(p.id||p.t)===id);
const selKind=s=>s[0]==='f'&&s[1]===':'?'furn':/^w[nesw]$/.test(s)?'wall':s;
const LOOKS=[
 {n:'Modern minimal',walls:{k:'paint',c:'#ece6da'},accent:{k:'panel',id:'P204'},floor:'L302',wet:{walls:{k:'tile',id:'T306'},floor:'F601'},ceil:'island',door:['#ece6da','flat'],win:'#232425',curt:['sheer','#f7f5ef'],trim:['#ece6da',false],fab:'#ece6da',wood:'#c49a6c',metal:'#1f2022'},
 {n:'Classic New England',walls:{k:'paint',c:'#e9e1d1'},accent:{k:'panel',id:'P214'},floor:'L301',wet:{walls:{k:'tile',id:'T301'},floor:'F607'},ceil:'coffer',door:['#fbfaf5','classic'],win:'#fbfaf5',curt:['linen','#a9b49a'],trim:['#fbfaf5',true],fab:'#a9b49a',wood:'#6b4a33',metal:'#c9a45a'},
 {n:'Warm Japandi',walls:{k:'paint',c:'#e9e1d1'},accent:{k:'panel',id:'P201'},floor:'Q402',wet:{walls:{k:'tile',id:'T307'},floor:'F611'},ceil:'beams',door:['#c9bfb0','flat'],win:'#b48a5e',curt:['linen','#d9ccb4'],trim:['#e9e1d1',false],fab:'#d8ccb8',wood:'#c49a6c',metal:'#1f2022'},
 {n:'Bold accent',walls:{k:'paint',c:'#e9e1d1'},accent:{k:'wp',id:'W125'},floor:'L306',wet:{walls:{k:'tile',id:'T308'},floor:'F606'},ceil:'tray',door:['#24344d','classic'],win:'#fbfaf5',curt:['blackout','#24344d'],trim:['#fbfaf5',true],fab:'#2f4a3a',wood:'#6b4a33',metal:'#c9a45a'},
 {n:'Coastal light',walls:{k:'paint',c:'#f2efe6'},accent:{k:'wp',id:'W111'},floor:'L307',wet:{walls:{k:'tile',id:'T311'},floor:'F612'},ceil:'flat',door:['#fbfaf5','shaker'],win:'#fbfaf5',curt:['double','#9eb1c4'],trim:['#fbfaf5',true],fab:'#c9dbe8',wood:'#dcc8a6',metal:'#d6d9dc'},
 {n:'Dark & moody',walls:{k:'paint',c:'#2f3235'},accent:{k:'panel',id:'P205'},floor:'Q403',wet:{walls:{k:'tile',id:'T304'},floor:'F603'},ceil:'linear',door:['#232425','flat'],win:'#232425',curt:['linen','#6e5338'],trim:['#2f3235',false],fab:'#9a4e32',wood:'#6b4a33',metal:'#c9a45a'}];
const designer=initDesigner();
function initDesigner(){
 const T=window.THREE,cv=$('#dCanvas');if(!T||!cv){$('#dStage')&&$('#dStage').classList.add('no3d');return null}
 let R3;try{R3=new T.WebGLRenderer({canvas:cv,antialias:true})}catch(e){$('#dStage').classList.add('no3d');return null}
 R3.setPixelRatio(Math.min(devicePixelRatio||1,2));R3.shadowMap.enabled=true;R3.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(72,1,.05,80);
 const H=2.6;let envTex=null;
 /* soft reflections from a simple studio environment */
 {const pm=new T.PMREMGenerator(R3),es=new T.Scene(),bx=new T.Mesh(new T.BoxGeometry(10,6,10),new T.MeshBasicMaterial({color:0x8d8780,side:T.BackSide}));es.add(bx);
  for(const [x,y,z,w,h,c] of[[0,2.9,0,5,4,0xfff4e4],[-4.9,1.5,0,.1,2.4,0xe8f0ff],[4.9,1.6,1,.1,1.6,0xfff0dc],[0,-2.9,0,8,8,0x5a4b3c]]){const m=new T.Mesh(new T.BoxGeometry(w||.1,y===2.9||y===-2.9?.1:h,y===2.9||y===-2.9?h:w),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);es.add(m)}
  envTex=pm.fromScene(es,.03).texture;scene.environment=envTex}
 const hemi=new T.HemisphereLight(0xf4f6f8,0xd8cfc0,.32);scene.add(hemi);
 const sun=new T.DirectionalLight(0xfff1dc,.7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:25});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
 const bulb=new T.PointLight(0xfff0d8,.25,0,1);bulb.position.set(0,2.3,0);scene.add(bulb);
 const lampLights=[];
 /* sky box seen through windows */
 const skyM=new T.MeshBasicMaterial({side:T.BackSide});{const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#8fbbe0');gr.addColorStop(.5,'#dcebf4');gr.addColorStop(.52,'#7d9a6a');gr.addColorStop(1,'#4d6a40');g.fillStyle=gr;g.fillRect(0,0,64,256);g.fillStyle='#4f6e45';for(let i=0;i<6;i++){g.beginPath();g.arc(i*12+4,128,8,0,7);g.fill()}skyM.map=new T.CanvasTexture(c)}
 const sky=new T.Mesh(new T.BoxGeometry(40,20,40),skyM);sky.position.y=2;scene.add(sky);
 const std=o=>{const m=new T.MeshStandardMaterial({envMapIntensity:.5,...o});m.shadowSide=T.DoubleSide;return m},Z0C=new T.Color(0,0,0);
 const FIX={white:std({color:0xfbfaf5,roughness:.5}),dark:std({color:0x1d1e20,roughness:.5}),screen:std({color:0x0d0f12,roughness:.15,metalness:.4}),marble:std({color:0xf1f0ec,roughness:.2}),bark:std({color:0x6b4f3a,roughness:1}),
  leafL:std({color:0x6f8a5a,roughness:.85,flatShading:true}),leaf:std({color:0x3f6e3a,roughness:.7,side:T.DoubleSide}),porcelain:std({color:0xfbfbf9,roughness:.12}),glass:std({color:0xdfeaf0,roughness:.05,metalness:.1,transparent:true,opacity:.28}),
  glassT:std({color:0xcfdbe2,roughness:.1,transparent:true,opacity:.45}),glassD:std({color:0x2a3238,roughness:.1,metalness:.3}),mirror:std({color:0xdfe6ea,metalness:.9,roughness:.06,envMapIntensity:1.6}),steel:std({color:0xd4d7da,metalness:.8,roughness:.3,envMapIntensity:1.3}),
  blackSteel:std({color:0x2e3033,metalness:.7,roughness:.35}),enamel:std({color:0xf4f4f2,roughness:.3}),chrome:std({color:0xe2e5e8,metalness:1,roughness:.1,envMapIntensity:1.4}),water:std({color:0xcfe3ee,roughness:.05,metalness:.2,transparent:true,opacity:.7}),
  tray:std({color:0xf2f2f0,roughness:.3}),bulb:new T.MeshBasicMaterial({color:0xfff3d6}),ring:std({color:0x3a3b3d,roughness:.4}),led:new T.MeshBasicMaterial({color:0xfff1c8}),frost:std({color:0xe8eef2,roughness:.25,transparent:true,opacity:.75})};
 ['#24344d','#b8694a','#a9b49a','#c79a3a','#4f6a86'].forEach((c,i)=>FIX['book'+i]=std({color:c,roughness:.8}));['#ece6da','#a8a296','#6f8197'].forEach((c,i)=>FIX['fold'+i]=std({color:c,roughness:1}));
 const CM={};const colorMat=h=>CM[h]||(CM[h]=std({color:h,roughness:.75}));
 /* textures */
 const TX={},aniso=Math.min(8,R3.capabilities.getMaxAnisotropy());
 const canvasOf=(id)=>{const c=document.createElement('canvas');c.width=c.height=512;itemOf(id).f(c.getContext('2d'));return c};
 const texItem=id=>{if(!TX[id]){const it=itemOf(id),t=new T.CanvasTexture(canvasOf(id));t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/it.m,1/it.m);t.anisotropy=aniso;TX[id]=t}return TX[id]};
 const texSimple=(k,draw,rep)=>{if(!TX[k]){const c=document.createElement('canvas');c.width=c.height=512;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=aniso;TX[k]=t}return TX[k]};
 const fabTex=()=>texSimple('fab',g=>P.fabric(g),4),woodTex=()=>texSimple('wood',g=>P.wood(g,'#e2e2e2'),1.2);
 const caneTex=()=>texSimple('cane',g=>{g.fillStyle='#e0c89a';g.fillRect(0,0,512,512);g.strokeStyle='#9a7a48';g.lineWidth=3;for(let i=-512;i<1024;i+=24){g.beginPath();g.moveTo(i,0);g.lineTo(i+512,512);g.stroke();g.beginPath();g.moveTo(i,512);g.lineTo(i+512,0);g.stroke()}for(let i=0;i<512;i+=24){g.beginPath();g.moveTo(i,0);g.lineTo(i,512);g.stroke()}},6);
 const fluteTex=()=>texSimple('flute',g=>P.flutes(g,'#d8d8d8'),5);
 /* rounded-box and box geometry with meter UVs (cached) */
 const GC={};const shared=new Set();
 const boxUV=(g,w,h,d)=>{const uv=g.attributes.uv,dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*dims[f][0],uv.getY(i)*dims[f][1])}uv.needsUpdate=true;return g};
 const gBox=(w,h,d)=>{const k='b'+w.toFixed(3)+h.toFixed(3)+d.toFixed(3);if(!GC[k]){GC[k]=boxUV(new T.BoxGeometry(w,h,d),w,h,d);shared.add(GC[k])}return GC[k]};
 const gRB=(w,h,d,r)=>{const k='r'+[w,h,d,r].map(v=>v.toFixed(3)).join();if(GC[k])return GC[k];r=Math.max(.002,Math.min(r,w/2-.002,h/2-.002,d/2-.002));
  const iw=w-2*r,ih=h-2*r,cr=Math.min(r*.8,iw/2-.001,ih/2-.001),s=new T.Shape(),x=-iw/2,y=-ih/2;
  if(cr>.003){s.moveTo(x+cr,y);s.lineTo(x+iw-cr,y);s.quadraticCurveTo(x+iw,y,x+iw,y+cr);s.lineTo(x+iw,y+ih-cr);s.quadraticCurveTo(x+iw,y+ih,x+iw-cr,y+ih);s.lineTo(x+cr,y+ih);s.quadraticCurveTo(x,y+ih,x,y+ih-cr);s.lineTo(x,y+cr);s.quadraticCurveTo(x,y,x+cr,y)}else{s.moveTo(x,y);s.lineTo(x+iw,y);s.lineTo(x+iw,y+ih);s.lineTo(x,y+ih)}
  const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3,curveSegments:5});g.translate(0,0,-(d-2*r)/2);g.computeVertexNormals();GC[k]=g;shared.add(g);return g};
 /* scene graph for the current room */
 let room=null,parts={},wallM={},trimM,floorM,ceilM,doorM,doorS,winM,curtM,splashM,ledParts=[],shades=[],doorLeaf=null,doorOpen=0,doorT=0,pops=[],evening=false,furnVisible=true;
 const add=(p,geo,m,x,y,z,sid)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;if(sid)o.userData.sid=sid;p.add(o);return o};
 const box=(w,h,d,m,x,y,z,p,sid)=>add(p,gBox(w,h,d),m,x,y,z,sid);
 const meterUV=geo=>{const p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i),p.getY(i));uv.needsUpdate=true;return geo};
 function dispose(o){o.traverse(c=>{if(c.isMesh&&c.geometry&&!shared.has(c.geometry))c.geometry.dispose()})}
 /* furniture material sets */
 function pieceMats(pid,t,m){const M={},def=FURN[t];
  for(const k of def.mats){const v=m[k];if(k==='fab'||k==='linen'||k==='shade'){const mm=std({color:v||'#d8ccb8',roughness:1,map:fabTex(),bumpMap:fabTex(),bumpScale:.002,side:T.DoubleSide});if(k==='shade'){mm.emissive=new T.Color(v||'#ece6da');mm.emissiveIntensity=evening?.6:.08;shades.push(mm)}M[k]=mm}
   else if(k==='wood'||k==='cab'){const w=WOODS.find(x=>x.h===v);M[k]=w&&w.wood?std({color:v,map:woodTex(),roughness:.55}):std({color:v||'#f3f1ec',roughness:.38})}
   else if(k==='metal'){const me=METALS.find(x=>x.h===v)||METALS[1];M[k]=std({color:me.h,metalness:me.m,roughness:me.r,envMapIntensity:1.3})}
   else if(k==='counter'){M[k]=std({map:texItem(v||'K801'),roughness:.22})}
   else if(k==='pot'){M[k]=std({color:v,roughness:.6,map:v==='#c4a274'?caneTex():null})}}
  const base=M.wood||M.cab;if(base){M.woodD=base.clone();M.woodD.color.multiplyScalar(.94)}
  if(!M.metal)M.metal=std({color:0xa9adb0,metalness:.85,roughness:.3});M.fabS=M.fab||colorMat('#a8a296');
  M.cane=std({map:caneTex(),roughness:.8});M.flute=(base||colorMat('#c49a6c')).clone();M.flute.map=fluteTex();M.flute.color.multiplyScalar(.95);
  return M}
 function builder(grp,M,R,pid){
  const mat=k=>M[k]||(k.startsWith('c#')?colorMat(k.slice(1)):FIX[k])||FIX.white;
  const B={
   box:(w,h,d,k,x,y,z,ry=0)=>{const o=add(grp,gBox(w,h,d),mat(k),x,y,z);o.rotation.y=ry;return o},
   rb:(w,h,d,r,k,x,y,z,ry=0,rx=0)=>{const o=add(grp,gRB(w,h,d,r),mat(k),x,y,z);o.rotation.set(rx,ry,0,'YXZ');return o},
   cyl:(rt,rbm,h,k,x,y,z,seg=16,rot=0,ax='x',open=0)=>{const o=add(grp,new T.CylinderGeometry(rt,rbm,h,seg,1,!!open),mat(k),x,y,z);if(rot){if(ax==='x')o.rotation.x=rot;else o.rotation.z=rot}return o},
   sph:(r,k,x,y,z,sy=1)=>{const o=add(grp,new T.SphereGeometry(r,20,14),mat(k),x,y,z);o.scale.y=sy;return o},
   tube:(R0,r,h,k,x,y,z,arc)=>{let o;if(h>.05){o=add(grp,new T.CylinderGeometry(R0,R0,h,28,1,true,PI-arc/2,arc),mat(k),x,y,z);o.material=mat(k);if(!o.material.side)o.material.side=T.DoubleSide}else{o=add(grp,new T.TorusGeometry(R0,r,8,40,arc),mat(k),x,y,z);o.rotation.order='YXZ';o.rotation.set(-HP,HP-arc/2,0)}return o},
   leg:(x1,y1,z1,x2,y2,r,k,z2)=>{const a=new T.Vector3(x1,y1,z1),b=new T.Vector3(x2,y2,z2),len=a.distanceTo(b),o=add(grp,new T.CylinderGeometry(r,r,len,8),mat(k),(x1+x2)/2,(y1+y2)/2,(z1+z2)/2);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());return o},
   curve:(pts,r,k)=>add(grp,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x,y])=>new T.Vector3(x,y,0))),40,r,8),mat(k),0,0,0),
   lshade:(x,y,z,type)=>{if(type==='dome'){B.dome(x,y,.2,'metal');B.sph(.05,'bulb',x,y-.08,z)}else{const o=add(grp,new T.CylinderGeometry(.2,.22,.3,28,1,true),mat('shade'),x,y,z);o.castShadow=false;B.sph(.04,'bulb',x,y-.05,z)}lampLights.push([grp,x,y-.1,z])},
   dome:(x,y,r,k)=>{const o=add(grp,new T.SphereGeometry(r,24,12,0,PI*2,0,HP),mat(k),x,y,0);o.material.side=T.DoubleSide;return o},
   leaf:(x,y,z,w,l,a,tilt)=>{const o=add(grp,new T.SphereGeometry(1,8,6),FIX.leaf,x,y+l/2*Math.cos(tilt),z);o.scale.set(w,l/2,.012);o.rotation.set(0,a,tilt,'YXZ');return o},
   frond:(a,y0)=>{const pts=[];for(let i=0;i<=10;i++){const t=i/10;pts.push(new T.Vector3(Math.cos(a)*t*.7,y0+t*1.0-t*t*.55,Math.sin(a)*t*.7))}add(grp,new T.TubeGeometry(new T.CatmullRomCurve3(pts),12,.008,5),FIX.bark,0,0,0);for(let i=2;i<10;i++){const p=pts[i];for(const s of[-1,1]){const o=add(grp,new T.SphereGeometry(1,6,4),FIX.leaf,p.x,p.y,p.z);o.scale.set(.025,.012,.16);o.rotation.set(0,-a+s*.9,-.4,'YXZ')}}},
   bedding:(W,L,y,single)=>{B.rb(W-.04,.24,L-.08,.06,'white',0,y+.12,.02);B.rb(W+.04,.08,L*.72,.05,'linen',0,y+.27,L*.13);B.rb(W+.02,.04,.42,.03,'fabS',0,y+.32,L/2-.32);const n=single?1:2;for(let i=0;i<n;i++){const x=n===1?0:(i-.5)*(W*.48);B.rb(W/n-.12,.14,.4,.06,'white',x,y+.33,-L/2+.3,0,-.35);if(!single)B.rb(W/n-.2,.12,.32,.05,'linen',x,y+.34,-L/2+.5,0,-.25)}},
   tlamp:(x,y,z)=>{B.cyl(.06,.08,.22,'c#d9cbb8',x,y+.11,z,16);const o=add(grp,new T.CylinderGeometry(.11,.14,.18,20,1,true),M.shadeT||(M.shadeT=(()=>{const m=std({color:'#f3ece0',roughness:1,side:T.DoubleSide,emissive:new T.Color('#f3e2c0'),emissiveIntensity:evening?.7:.06});shades.push(m);return m})()),x,y+.32,z);o.castShadow=false;lampLights.push([grp,x,y+.3,z,.4])},
   cloth:(x,y,z,col,len,coat)=>{const m=colorMat(col);B.box(.02,.02,.36,'metal',x,y+.02,z);B.rb(coat?.12:.035,len,coat?.42:.38,.015,'c'+col,x,y-len/2,z)},
   door:(x,y,z,w,h,style,pos)=>{if(style==='open')return;const glass=style==='glass'&&pos==='up';B.box(w,h,.02,glass?'glassT':'cab',x,y+h/2,z);if(style==='shaker'||glass){const t=.06;for(const [bw,bh,bx,by] of[[w,t,x,y+t/2],[w,t,x,y+h-t/2],[t,h,x-w/2+t/2,y+h/2],[t,h,x+w/2-t/2,y+h/2]])B.box(bw,bh,.012,'cab',bx,by,z+.012)}
    if(pos==='low')B.box(.16,.012,.02,'metal',x,y+h-.07,z+.025);else B.box(.012,.16,.02,'metal',x+w/2-.06,y+.1,z+.025)},
   faucet:(x,y,z,ry=0)=>{B.cyl(.018,.022,.25,'metal',x,y+.125,z,12);const o=B.cyl(.014,.014,.16,'metal',x,y+.24,z+.07,10,HP,'x');o.rotation.y=ry},
   dchair:(x,z,rot,k)=>{const g=B.group(x,z,rot);g.rb(.46,.06,.46,.02,k,0,.47,0);for(const s of[-1,1])for(const t of[-1,1])g.box(.035,.45,.035,'wood',s*.19,.225,t*.19);g.rb(.46,.42,.05,.02,k,0,.78,.21,0,.08)},
   rug:(w,d)=>{B.box(w,.012,d,'fab',0,.006,0);B.box(w-.12,.013,d-.12,'c'+'#ffffff',0,.0062,0).material=(()=>{const m=mat('fab').clone();m.color.multiplyScalar(.9);return m})()},
   vase:(x,y,z)=>{B.cyl(.06,.05,.22,'c#2f4a3a',x,y+.11,z,16);for(let k=0;k<3;k++)B.leg(x,y+.2,z,x+(k-1)*.08,y+.55,.004,'bark',z+.02*k)},
   pill:(x,y,w,h,k)=>{const sh=new T.Shape(),r=w/2;sh.absarc(0,h/2-r,r,0,PI,false);sh.absarc(0,-h/2+r,r,PI,PI*2,false);const g=new T.ExtrudeGeometry(sh,{depth:.025,bevelEnabled:false,curveSegments:24});add(grp,g,mat(k),x,y,-.012);const s2=new T.Shape(),r2=r-.03;s2.absarc(0,h/2-r,r2,0,PI,false);s2.absarc(0,-h/2+r,r2,PI,PI*2,false);add(grp,new T.ShapeGeometry(s2,24),FIX.mirror,x,y,.0135)},
   arch:(x,y,w,h,k,zo=0)=>{const sh=new T.Shape(),r=w/2;sh.moveTo(-r,-h/2);sh.lineTo(r,-h/2);sh.lineTo(r,h/2-r);sh.absarc(0,h/2-r,r,0,PI,false);sh.lineTo(-r,-h/2);add(grp,new T.ExtrudeGeometry(sh,{depth:.025,bevelEnabled:false,curveSegments:24}),mat(k),x,y,zo-.012);const s2=new T.Shape(),r2=r-.03;s2.moveTo(-r2,-h/2+.03);s2.lineTo(r2,-h/2+.03);s2.lineTo(r2,h/2-r);s2.absarc(0,h/2-r,r2,0,PI,false);add(grp,new T.ShapeGeometry(s2,24),FIX.mirror,x,y,zo+.0135)},
   frame:(x,y,w,h,k,idx)=>{B.box(w,h,.03,'metal',x,y,0);const m=artMat(idx);add(grp,new T.PlaneGeometry(w-.08,h-.08),m,x,y,.016)},
   roof:(w,d,h,k,y)=>{const sh=new T.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(0,h);sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);add(grp,g,mat(k),0,y,0)},
   cone:(r,h,k)=>{const o=add(grp,new T.ConeGeometry(r,h,28,1,true,.5,PI*2-1),mat(k),0,h/2,0);o.material.side=T.DoubleSide},
   curtainPanel:(w,h,x,y,z)=>{const geo=new T.PlaneGeometry(w,h,24,1),p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.03*Math.sin(p.getX(i)*30));geo.computeVertexNormals();const o=add(grp,geo,std({color:0xf6f6f4,roughness:1,side:T.DoubleSide}),x,y,z);o.rotation.y=HP},
   group:(x,z,rot)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;grp.add(g);return builder(g,M,R,pid)}};
  return B}
 const artCache={};function artMat(i){if(artCache[i])return artCache[i];const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d'),r=dRnd(i*13+5),pal=[['#e9e1d1','#b8694a','#2f4a3a','#c79a3a'],['#9cc4e4','#dcebf4','#7d9a6a','#4d6a40'],['#ece6da','#24344d','#c9a19a','#a9b49a'],['#f2efe6','#3f4346','#c79a3a'],['#efe9dc','#7d8fa3','#b8694a'],['#e2c3b6','#2f4a3a','#ecd58c']][i%6];
  g.fillStyle=pal[0];g.fillRect(0,0,256,256);if(i===1){const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,pal[0]);gr.addColorStop(.55,pal[1]);gr.addColorStop(.56,pal[2]);gr.addColorStop(1,pal[3]);g.fillStyle=gr;g.fillRect(0,0,256,256);g.fillStyle='#4f6e45';for(let k=0;k<6;k++){g.beginPath();g.ellipse(k*50,150,40,22,0,0,7);g.fill()}}
  else for(let k=0;k<6;k++){g.fillStyle=pal[1+k%(pal.length-1)];g.globalAlpha=.85;g.beginPath();if(k%2)g.arc(r()*256,r()*256,30+r()*60,0,7);else g.fillRect(r()*200,r()*200,40+r()*90,30+r()*80);g.fill()}
  const m=std({map:new T.CanvasTexture(c),roughness:.8});artCache[i]=m;return m}
 /* build a room */
 let sunDir=null;
 function wallFrame(R,w){const W=R.W,D=R.D;return{n:{len:W,pos:[-W/2,0,-D/2],ry:0},e:{len:D,pos:[W/2,0,-D/2],ry:-HP},s:{len:W,pos:[W/2,0,D/2],ry:PI},w:{len:D,pos:[-W/2,0,D/2],ry:HP}}[w]}
 function build(){
  if(room){scene.remove(room);dispose(room)}room=new T.Group();scene.add(room);parts={};wallM={};ledParts=[];shades=[];lampLights.length=0;pops=[];doorLeaf=null;doorOpen=0;doorT=0;
  const R=roomDef(),S=st(),W=R.W,D=R.D;
  trimM=std({roughness:.45});floorM=std({roughness:.55});ceilM=std({roughness:.95,side:T.DoubleSide});doorM=std({roughness:.4});doorS=std({roughness:.45});winM=std({roughness:.4});curtM=std({roughness:1,side:T.DoubleSide,map:fabTex(),bumpMap:fabTex(),bumpScale:.002});splashM=std({roughness:.2});
  const WG={};
  for(const w of['n','e','s','w']){const fr=wallFrame(R,w),g=new T.Group();g.position.set(...fr.pos);g.rotation.y=fr.ry;room.add(g);WG[w]=g;const m=std({roughness:.92});wallM[w]=m;const sid='w'+w;
   const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(fr.len,0);sh.lineTo(fr.len,H);sh.lineTo(0,H);sh.closePath();
   const hole=(u0,u1,v0,v1)=>{const p=new T.Path();p.moveTo(u0,v0);p.lineTo(u0,v1);p.lineTo(u1,v1);p.lineTo(u1,v0);p.closePath();sh.holes.push(p);const dp=.16;
    for(const [pw,ph,x,y,rx,ry] of[[dp,v1-v0,u0,(v0+v1)/2,0,HP],[dp,v1-v0,u1,(v0+v1)/2,0,-HP],[u1-u0,dp,(u0+u1)/2,v1,HP,0],...(v0>0?[[u1-u0,dp,(u0+u1)/2,v0,-HP,0]]:[])]){const pl=new T.Mesh(new T.PlaneGeometry(pw,ph),m);pl.position.set(x,y,-dp/2);pl.rotation.set(rx,ry,0);pl.userData.sid=sid;pl.receiveShadow=pl.castShadow=true;g.add(pl)}};
   for(const wi of R.win.filter(x=>x.w===w))hole(wi.u-wi.ww/2,wi.u+wi.ww/2,wi.v0||.85,wi.v1||2.3);
   if(R.door.w===w)hole(R.door.u-.45,R.door.u+.45,0,2.05);
   const mesh=new T.Mesh(new T.ShapeGeometry(sh),m);mesh.userData.sid=sid;mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);
   const segs=R.door.w===w?[[0,R.door.u-.53],[R.door.u+.53,fr.len]]:[[0,fr.len]];for(const [a,b] of segs)if(b-a>.02)box(b-a,.11,.018,trimM,(a+b)/2,.055,.009,g,'trim');
   const cr=box(fr.len,.09,.09,trimM,fr.len/2,H-.045,.045,g,'trim');cr.userData.crown=1;
   ao(g,fr.len)}
  /* windows */
  sunDir=null;
  for(const wi of R.win){const g=WG[wi.w],u=wi.u,y0=wi.v0||.85,y1=wi.v1||2.3,w=wi.ww;
   for(const [bw,bh,x,y] of[[w+.12,.07,u,y1+.035],[.07,y1-y0,u-w/2-.035,(y0+y1)/2],[.07,y1-y0,u+w/2+.035,(y0+y1)/2],[.045,y1-y0,u,(y0+y1)/2],[w,.045,u,y0+(y1-y0)*.55]])box(bw,bh,.05,winM,x,y,-.05,g,'win');
   box(w,.04,.04,winM,u,y0+.02,-.1,g,'win');box(w+.2,.04,.2,winM,u,y0-.02,.02,g,'win');
   const glass=new T.Mesh(new T.PlaneGeometry(w,y1-y0),FIX.glass);glass.position.set(u,(y0+y1)/2,-.08);glass.userData.sid='win';g.add(glass);
   if(!sunDir){const n=new T.Vector3(0,0,1).applyQuaternion(g.quaternion);sunDir=n.clone().negate()}
   curtains(g,wi,S.curt.s)}
  if(sunDir){sun.position.copy(sunDir.clone().multiplyScalar(-8).add(new T.Vector3(-1.2,4.5,0)));sun.target.position.set(0,0,0);sun.intensity=evening?0:.75}else sun.intensity=0;
  /* door */
  {const g=WG[R.door.w],dg=new T.Group();dg.position.set(R.door.u,0,-.04);g.add(dg);buildDoor(dg,S.door.s,R)}
  /* floor and ceiling */
  const fl=new T.Mesh(meterUV(new T.PlaneGeometry(W,D)),floorM);fl.rotation.x=-HP;fl.userData.sid='floor';fl.receiveShadow=true;room.add(fl);
  const gC=new T.Group();room.add(gC);buildCeil(gC,S.ceil.s,R);
  /* backsplash */
  if(R.splash){const g=WG.n;const segs=[];if(R.id==='kitchen'){const wi=R.win[0],L=W-.95;segs.push([0,wi.u-wi.ww/2,.92,1.46],[wi.u+wi.ww/2,L,.92,1.46],[wi.u-wi.ww/2,wi.u+wi.ww/2,.92,wi.v0||1.15])}else{const p=pieceOf(R,'lcab');segs.push([p.x+W/2-.66,p.x+W/2+.66,.97,1.47])}
   for(const [a,b,v0,v1] of segs){const pl=new T.Mesh(meterUV(new T.PlaneGeometry(b-a,v1-v0)),splashM);pl.geometry.translate(0,0,0);pl.position.set((a+b)/2,(v0+v1)/2,.004);pl.userData.sid='splash';pl.receiveShadow=true;g.add(pl)}}
  /* furniture */
  for(const p of R.f){const id=p.id||p.t;if(S.f[id].off)continue;room.add(buildPiece(R,p,S.f[id]))}
  applyAll();setLights()}
 function ao(g,len){const tex=texSimple('ao',gg=>{const gr=gg.createLinearGradient(0,0,0,512);gr.addColorStop(0,'rgba(0,0,0,.42)');gr.addColorStop(1,'rgba(0,0,0,0)');gg.fillStyle=gr;gg.fillRect(0,0,512,512)},1);
  const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  const strip=(w,h,x,y,z,rx,rz)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.renderOrder=2;g.add(o)};
  strip(len,.32,len/2,.27,.019,0,PI);strip(len,.3,len/2,H-.15,.003,0,0);
  const fs=new T.Mesh(new T.PlaneGeometry(len,.35),m);fs.rotation.x=-HP;fs.position.set(len/2,.002,.175);fs.renderOrder=2;g.add(fs)}
 function contact(grp,box3){const w=box3.max.x-box3.min.x,d=box3.max.z-box3.min.z;if(w<.05||d<.05)return;const tex=texSimple('contact',g=>{const gr=g.createRadialGradient(256,256,30,256,256,256);gr.addColorStop(0,'rgba(0,0,0,.5)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,512,512)},1);
  const o=new T.Mesh(new T.PlaneGeometry(w*1.25,d*1.25),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));o.rotation.x=-HP;o.position.set((box3.min.x+box3.max.x)/2,.003,(box3.min.z+box3.max.z)/2);o.renderOrder=1;return o}
 function buildPiece(R,p,s){const id=p.id||p.t,g=new T.Group();g.userData.sid='f:'+id;const M=pieceMats(id,p.t,s.m);const inner=new T.Group();g.add(inner);
  BUILD[p.t](builder(inner,M,R,id),s.v,p,R);g.position.set(p.x,0,p.z);g.rotation.y=p.r||0;
  g.updateMatrixWorld(true);if(!['rug','art','pendant','mirror','kcab','lcab'].includes(p.t)){const b3=new T.Box3().setFromObject(inner);const local=new T.Box3().setFromObject(inner).applyMatrix4(new T.Matrix4().copy(g.matrixWorld).invert());const c=contact(g,local);if(c)g.add(c)}
  g.traverse(c=>{if(c.isMesh&&!c.userData.sid)c.userData.sid='f:'+id});if(['pendant'].includes(p.t))g.traverse(c=>{if(c.isMesh)c.castShadow=false});
  parts['f:'+id]=g;return g}
 function buildDoor(dg,style,R){dg.clear();const L=.86,Hh=2.02;for(const [w,h,x,y] of[[.08,2.09,-.49,1.045],[.08,2.09,.49,1.045],[1.06,.09,0,2.09]])box(w,h,.025,trimM,x,y,.05,dg,'trim');
  if(style==='barn'){const rail=box(2.0,.05,.03,FIX.dark,.55,2.25,.12,dg,'door');const leaf=new T.Group();leaf.position.set(0,0,.1);dg.add(leaf);doorLeaf={g:leaf,type:'slide'};box(1.0,2.1,.04,doorM,0,1.06,0,leaf,'door');for(let i=0;i<5;i++)box(.012,2.1,.045,doorS,-.4+i*.2,1.06,0,leaf,'door');box(1.0,.12,.05,doorS,0,1.06,0,leaf,'door');box(.025,.35,.03,FIX.dark,.42,1.05,.04,leaf,'door');return}
  const hinge=new T.Group();hinge.position.set(-L/2,0,0);dg.add(hinge);const leaf=new T.Group();leaf.position.set(L/2,0,0);hinge.add(leaf);doorLeaf={g:hinge,type:'swing'};
  box(L,Hh,.045,doorM,0,Hh/2,0,leaf,'door');const pan=(w,h,x,y)=>box(w,h,.016,doorM,x,y,.028,leaf,'door'),rail=(w,h,x,y)=>box(w,h,.012,doorM,x,y,.026,leaf,'door');
  const mold=(w,h,x,y)=>{const t=.022;for(const [bw,bh,bx,by] of[[w,t,x,y+h/2],[w,t,x,y-h/2],[t,h,x-w/2,y],[t,h,x+w/2,y]])box(bw,bh,.02,doorS,bx,by,.03,leaf,'door')};
  if(style==='classic')for(const [y,h] of[[1.62,.5],[1.0,.6],[.36,.5]])for(const x of[-.2,.2]){pan(.26,h-.05,x,y);mold(.3,h,x,y)}
  if(style==='shaker'){rail(.12,Hh,-.37,Hh/2);rail(.12,Hh,.37,Hh/2);rail(L,.12,0,Hh-.06);rail(L,.2,0,.1);rail(L,.12,0,1.0);mold(.62,.8,0,1.5);mold(.62,.78,0,.6)}
  if(style==='glass'||style==='french'){for(const [w,h,x,y] of[[.12,Hh,-.37,Hh/2],[.12,Hh,.37,Hh/2],[L,.12,0,Hh-.06],[L,.24,0,.12]])rail(w,h,x,y);box(.62,1.62,.02,style==='glass'?FIX.frost:FIX.glassT,0,1.04,.02,leaf,'door');if(style==='french'){for(const y of[.6,1.0,1.4])rail(.62,.03,0,y);rail(.03,1.62,0,1.04)}}
  const hw=style==='flat'||style==='glass'?FIX.dark:std({color:0xc9a45a,metalness:.75,roughness:.3});
  if(style==='flat')box(.025,.42,.03,hw,.32,1.02,.06,leaf,'door');else{box(.13,.022,.022,hw,.3,1.0,.07,leaf,'door');box(.06,.06,.02,hw,.34,1.0,.035,leaf,'door')}}
 function buildCeil(gC,s,R){const W=R.W,D=R.D;const main=new T.Mesh(meterUV(new T.PlaneGeometry(W,D)),ceilM);main.rotation.x=HP;main.position.y=H;main.userData.sid='ceil';main.castShadow=true;gC.add(main);
  const cb=(w,h,d,x,y,z,m=ceilM)=>box(w,h,d,m,x,y,z,gC,'ceil'),led=(w,h,d,x,y,z)=>{const o=box(w,h,d,FIX.led,x,y,z,gC,'ceil');o.castShadow=false;ledParts.push(o)};
  const spot=(x,z,y)=>{const o=new T.Mesh(new T.CylinderGeometry(.04,.04,.012,16),FIX.led);o.position.set(x,y,z);o.userData.sid='ceil';gC.add(o);ledParts.push(o)};
  if(s==='tray'){const w=Math.min(.48,W*.12),d=.15,y=H-d/2;cb(W,d,w,0,y,-D/2+w/2);cb(W,d,w,0,y,D/2-w/2);cb(w,d,D-2*w,-W/2+w/2,y,0);cb(w,d,D-2*w,W/2-w/2,y,0);const t=.02;led(W-2*w,t,t,0,H-d+.03,-D/2+w-.01);led(W-2*w,t,t,0,H-d+.03,D/2-w+.01);led(t,t,D-2*w,-W/2+w-.01,H-d+.03,0);led(t,t,D-2*w,W/2-w+.01,H-d+.03,0)}
  if(s==='island'){const iw=W*.55,id=D*.5,d=.12;cb(iw,d,id,0,H-.16-d/2,0);for(const x of[-iw*.35,0,iw*.35])for(const z of[-id*.3,id*.3])spot(x,z,H-.16-d-.007);const t=.02,y=H-.16+.012;led(iw,t,t,0,y,-id/2);led(iw,t,t,0,y,id/2);led(t,t,id,-iw/2,y,0);led(t,t,id,iw/2,y,0)}
  if(s==='coffer'){const nx=Math.max(2,Math.round(W/1.2)),nz=Math.max(2,Math.round(D/1.2));for(let i=1;i<nz;i++)cb(W,.16,.14,0,H-.08,-D/2+i*D/nz);for(let i=1;i<nx;i++)cb(.14,.16,D,-W/2+i*W/nx,H-.08,0)}
  if(s==='beams'){const wm=std({color:'#8a6a48',map:woodTex(),roughness:.7});const n=Math.max(2,Math.round(W/.9));for(let i=1;i<n;i++)cb(.12,.18,D,-W/2+i*W/n,H-.09,0,wm)}
  if(s==='linear'){for(const z of[-D*.25,D*.25]){cb(W*.7,.02,.06,0,H-.005,z,FIX.dark);led(W*.68,.012,.035,0,H-.014,z)}}
  if(s==='round'){const r=Math.min(W,D)*.32,sh=new T.Shape();sh.moveTo(-W/2,-D/2);sh.lineTo(W/2,-D/2);sh.lineTo(W/2,D/2);sh.lineTo(-W/2,D/2);sh.closePath();const hp=new T.Path();hp.absarc(0,0,r,0,PI*2,true);sh.holes.push(hp);
   const low=new T.Mesh(new T.ShapeGeometry(sh,48),ceilM);low.rotation.x=HP;low.position.y=H-.14;low.userData.sid='ceil';low.castShadow=true;gC.add(low);const cyl=new T.Mesh(new T.CylinderGeometry(r,r,.14,64,1,true),ceilM);cyl.position.y=H-.07;cyl.userData.sid='ceil';gC.add(cyl);
   const ring=new T.Mesh(new T.TorusGeometry(r-.02,.012,8,96),FIX.led);ring.rotation.x=HP;ring.position.y=H-.12;ring.userData.sid='ceil';gC.add(ring);ledParts.push(ring)}
  if(!['island','linear'].includes(s)&&!R.f.some(p=>p.t==='pendant')){const f=new T.Mesh(new T.CylinderGeometry(.2,.24,.06,32),std({color:0xf7f3ea,emissive:0xfff1d0,emissiveIntensity:.3,roughness:.6}));f.position.set(0,H-(s==='round'?.03:s==='coffer'||s==='beams'?.2:.03),0);f.userData.sid='ceil';gC.add(f);ledParts.push(f)}}
 function curtains(g,wi,s){if(s==='none')return;const u=wi.u,y0=wi.v0||.85,y1=wi.v1||2.3,w=wi.ww,gk=new T.Group();gk.position.set(u,0,.13);g.add(gk);
  const rodY=Math.min(H-.08,y1+.2),ch=rodY-.03,folds=(pw,ph,amp,n)=>{const geo=new T.PlaneGeometry(pw,ph,Math.max(8,n*8),1),p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,amp*Math.sin((p.getX(i)/pw+.5)*n*PI*2));geo.computeVertexNormals();return geo};
  const panel=(pw,x,amp,n,m,len=ch)=>{const o=new T.Mesh(folds(pw,len,amp,n),m);o.position.set(x,rodY-.02-len/2,0);o.userData.sid='curt';o.castShadow=true;o.receiveShadow=true;gk.add(o)};
  curtM.transparent=s==='sheer';curtM.opacity=s==='sheer'?.55:1;curtM.needsUpdate=true;const sheerM=std({color:0xf7f6f2,roughness:1,transparent:true,opacity:.5,side:T.DoubleSide});
  if(['sheer','linen','blackout','double'].includes(s)){const rod=new T.Mesh(new T.CylinderGeometry(.013,.013,w+1.3,10),FIX.dark);rod.rotation.z=HP;rod.position.set(0,rodY,0);rod.userData.sid='curt';gk.add(rod)}
  const full=y1>2.25&&y0<1.0;const len=full?ch:Math.min(ch,y1-y0+.45);
  if(s==='sheer')panel(w+1.1,0,.025,13,curtM,len);
  if(s==='double'){panel(w+1.0,0,.02,13,sheerM,len)}
  if(s==='linen'||s==='double')for(const sg of[-1,1])panel(.6,sg*(w/2+.25),.04,5,curtM,len);
  if(s==='blackout')for(const sg of[-1,1])panel(.68,sg*(w/2+.28),.055,5,curtM,len);
  if(s==='roman'){const hh=(y1-y0)*.4;box(w-.04,hh,.025,curtM,0,y1-.01-hh/2,-.16,gk,'curt');for(let i=0;i<3;i++){const f=new T.Mesh(new T.CylinderGeometry(.03,.03,w-.04,12),curtM);f.rotation.z=HP;f.position.set(0,y1-hh+.03+i*hh/3.2,-.13);f.userData.sid='curt';gk.add(f)}}
  if(s==='roller'){const hh=(y1-y0)*.55;box(w-.02,hh,.006,curtM,0,y1-.01-hh/2,-.15,gk,'curt');const c=new T.Mesh(new T.CylinderGeometry(.03,.03,w,12),curtM);c.rotation.z=HP;c.position.set(0,y1-.01,-.15);c.userData.sid='curt';gk.add(c)}
  if(s==='blinds'){const n=Math.round((y1-y0)/.05);for(let i=0;i<n*.7;i++){const o=box(w-.03,.004,.05,curtM,0,y1-.03-i*.05,-.15,gk,'curt');o.rotation.x=.5}}}
 /* materials */
 function setWallMat(m,f){if(f.k==='paint'){m.map=null;m.bumpMap=null;m.color.set(f.c);m.roughness=.92;m.metalness=0}else{const it=itemOf(f.id),t=texItem(f.id);m.map=t;m.color.set('#ffffff');m.bumpMap=it.k==='panel'||it.k==='tile'?t:null;m.bumpScale=it.k==='tile'?.012:.03;m.roughness=it.k==='tile'?.25:it.k==='panel'?.7:.85}m.needsUpdate=true}
 function applyAll(){const S=st();for(const w of['n','e','s','w'])setWallMat(wallM[w],S.w[w]);
  {const it=itemOf(S.floor);floorM.map=texItem(S.floor);floorM.color.set('#ffffff');floorM.roughness=it.k==='ftile'?.22:it.k==='lino'?.4:it.k==='carpet'?1:.5;floorM.needsUpdate=true}
  ceilM.color.set(S.ceil.c);ceilM.userData.e0=new T.Color(S.ceil.c).multiplyScalar(.12);ceilM.emissive.copy(ceilM.userData.e0);
  doorM.color.set(S.door.c);doorS.color.set(S.door.c).multiplyScalar(.72);winM.color.set(S.win.c);curtM.color.set(S.curt.c);trimM.color.set(S.trim.c);
  if(splashM&&S.splash){splashM.map=texItem(S.splash);splashM.bumpMap=splashM.map;splashM.bumpScale=.01;splashM.needsUpdate=true}
  room.traverse(o=>{if(o.userData.crown)o.visible=S.trim.crown});dirty=true}
 function setLights(){hemi.intensity=evening?.12:.32;sun.intensity=evening||!sunDir?0:.75;bulb.intensity=evening?.45:(sunDir?.22:.42);skyM.color.set(evening?'#2e3a52':'#ffffff');FIX.led.color.set(evening?'#ffe2a8':'#f6f1e6');
  for(const m of shades)m.emissiveIntensity=evening?.7:.06;
  for(const l of lampLights){if(!l.pl){l.pl=new T.PointLight(0xffd9a0,0,4,1.6);l.pl.position.set(l[1],l[2],l[3]);l[0].add(l.pl)}l.pl.intensity=evening?(l[4]||.7):0}
  scene.environment=evening?null:envTex;dirty=true}
 /* camera */
 const pos=new T.Vector3(),tpos=new T.Vector3();let yaw=0,pitch=0,tyaw=0,tpitch=0,fov=72,dirty=true,vis=true,w=0,h=0,pulse=0,spin=false,full=false;
 const freeSpots=()=>{const R=roomDef(),boxes=Object.entries(parts).filter(([k,g])=>k.startsWith('f:')&&g.visible).map(([k,g])=>new T.Box3().setFromObject(g)).filter(b=>b.max.y>.3);
  const out=[];for(const a of[1,-1,.55,-.55,0])for(const b of[1,-1,.55,-.55,0]){const c=new T.Vector3(a*(R.W/2-.45),1.55,b*(R.D/2-.45)),f=new T.Vector3(c.x,.8,c.z);let d=9;for(const bx of boxes)d=Math.min(d,bx.distanceToPoint(f));out.push({c,ok:d>.3,d})}return out};
 const aim=(P,from)=>{const R=roomDef();let c=from;if(!c){const sp=freeSpots();const ok=sp.filter(s=>s.ok);c=(ok.length?ok:sp).sort((p,q)=>q.c.distanceTo(P)-p.c.distanceTo(P))[0].c}tpos.copy(c);const d=P.clone().sub(c);let ny=Math.atan2(d.x,-d.z),dd=ny-tyaw;dd=Math.atan2(Math.sin(dd),Math.cos(dd));tyaw+=dd;tpitch=Math.max(-.95,Math.min(.95,Math.atan2(d.y,Math.hypot(d.x,d.z))));dirty=true};
 const home=()=>{const R=roomDef(),sp=freeSpots().filter(s=>s.ok&&Math.abs(s.c.x)>R.W*.2&&Math.abs(s.c.z)>R.D*.2).sort((p,q)=>(q.c.z-p.c.z)*.6+(q.c.x-p.c.x)*.4);const c=sp.length?sp[0].c:new T.Vector3(R.W/2-.45,1.55,R.D/2-.45);aim(new T.Vector3(-Math.sign(c.x)*R.W*.18,1.0,-Math.sign(c.z)*R.D*.22),c)};
 function goSel(sid){const R=roomDef();if(sid==='floor')return aim(new T.Vector3(0,0,0));if(sid==='ceil')return aim(new T.Vector3(0,H,0));
  const wallP=w=>({n:[0,1.3,-R.D/2],e:[R.W/2,1.3,0],s:[0,1.3,R.D/2],w:[-R.W/2,1.3,0]})[w];
  if(sid[0]==='w'&&sid.length===2)return aim(new T.Vector3(...wallP(sid[1])));
  if(sid==='door'){const fr=wallFrame(R,R.door.w),v=new T.Vector3(R.door.u,1.1,0).applyEuler(new T.Euler(0,fr.ry,0)).add(new T.Vector3(...fr.pos));return aim(v)}
  if(sid==='win'||sid==='curt'){const wi=R.win[0];if(!wi)return;const fr=wallFrame(R,wi.w),v=new T.Vector3(wi.u,1.5,0).applyEuler(new T.Euler(0,fr.ry,0)).add(new T.Vector3(...fr.pos));return aim(v)}
  if(sid==='splash')return aim(new T.Vector3(-R.W*.15,1.1,-R.D/2));
  if(sid==='trim')return aim(new T.Vector3(0,.3,-R.D/2));
  const g=parts[sid];if(g){const b=new T.Box3().setFromObject(g),c=b.getCenter(new T.Vector3());aim(c)}}
 const size=()=>{w=cv.clientWidth;h=cv.clientHeight;if(!w||!h)return;R3.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h*1.1?82:fov;cam.updateProjectionMatrix();dirty=true};
 new ResizeObserver(size).observe(cv);size();new IntersectionObserver(es=>{vis=es[0].isIntersecting||full;if(vis)dirty=true}).observe(cv);
 let drag=null;const ray=new T.Raycaster(),ndc=new T.Vector2();
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw:tyaw,pitch:tpitch,moved:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
 cv.addEventListener('pointermove',e=>{if(!drag){if(e.pointerType==='mouse')cv.style.cursor=pick(e)?'pointer':'grab';return}const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved=Math.max(drag.moved,Math.hypot(dx,dy));if(drag.moved>4)spin=false;
  tyaw=drag.yaw-dx*.006;if(e.pointerType==='mouse'||full)tpitch=Math.max(-.95,Math.min(.95,drag.pitch-dy*.004));yaw=tyaw;pitch=tpitch;dirty=true});
 cv.addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;if(d.moved<6){const sid=pick(e);if(sid)dSelect(sid,false)}});cv.addEventListener('pointercancel',()=>{drag=null});
 cv.addEventListener('wheel',e=>{if(!full&&!e.ctrlKey)return;e.preventDefault();fov=Math.max(45,Math.min(85,fov+e.deltaY*.03));size()},{passive:false});
 function pick(e){const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,cam);
  for(const h of ray.intersectObjects(room.children,true)){let o=h.object,sid=null,hid=false;while(o&&o!==room){if(!o.visible)hid=true;if(o.userData.sid&&!sid)sid=o.userData.sid;if(o.userData.sid&&o.userData.sid.startsWith('f:'))sid=o.userData.sid;o=o.parent}if(hid||!sid)continue;return sid}return null}
 let last=performance.now();
 const loop=()=>{if(dead)return;requestAnimationFrame(loop);const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;if(!vis||!w)return;
  if(spin){tyaw+=dt*.32;dirty=true}
  const f=reduce?1:1-Math.pow(.86,dt*60),before=yaw+pitch+pos.x+pos.z+pos.y;yaw+=(tyaw-yaw)*f;pitch+=(tpitch-pitch)*f;pos.lerp(tpos,f);if(Math.abs(yaw+pitch+pos.x+pos.z+pos.y-before)>1e-5)dirty=true;
  if(doorLeaf&&Math.abs(doorT-doorOpen)>.001){doorT+=(doorOpen-doorT)*Math.min(1,dt*4);if(doorLeaf.type==='slide')doorLeaf.g.position.x=doorT*1.0;else doorLeaf.g.rotation.y=-doorT*1.35;dirty=true}
  for(const p of pops){const t=Math.min(1,(now-p.t0)/380),k=t<1?.88+.12*(1-Math.pow(1-t,3))+Math.sin(t*PI)*.04:1;p.g.scale.setScalar(k);if(t>=1)p.done=1;dirty=true}pops=pops.filter(p=>!p.done);
  if(pulse){const t=(now-pulse)/900,k=t<1?Math.sin(t*PI)*.25:0;for(const m of selMats()){m.emissive.copy(m.userData.e0||Z0C);m.emissive.r+=k;m.emissive.g+=k*.8}if(t>=1)pulse=0;dirty=true}
  if(!dirty)return;dirty=false;cam.position.copy(pos);cam.lookAt(pos.x+Math.sin(yaw)*Math.cos(pitch),pos.y+Math.sin(pitch),pos.z-Math.cos(yaw)*Math.cos(pitch));R3.render(scene,cam)};
 function selMats(){const k=selKind(dSel),out=[];if(k==='wall')return dScope==='all'?Object.values(wallM):[wallM[dSel[1]]];if(k==='furn'){const g=parts[dSel];if(g)g.traverse(c=>{if(c.isMesh&&c.material&&c.material.emissive&&!out.includes(c.material)&&c.material!==FIX.bulb&&c.material!==FIX.led)out.push(c.material)});return out}
  return({floor:[floorM],ceil:[ceilM],door:[doorM,doorS],win:[winM],curt:[curtM],trim:[trimM],splash:[splashM]})[k]||[]}
 build();home();pos.copy(tpos);yaw=tyaw;pitch=tpitch;loop();
 const stage=$('#dStage');
 const setFull=v=>{full=v;stage.classList.toggle('dfull',v);document.body.classList.toggle('dlock',v);if(v){const R=roomDef();tpos.set(0,1.5,0);tpitch=-.04;spin=true;if(stage.requestFullscreen&&!document.fullscreenElement)stage.requestFullscreen().catch(()=>{})}else{spin=false;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});home()}setTimeout(size,60);dirty=true};
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&full)setFull(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&full)setFull(false)});
 return{dispose:()=>{try{R3.dispose();R3.forceContextLoss()}catch(_){}},rebuild:()=>{build();dirty=true},room:()=>{const fade=$('#dFade');fade.classList.add('on');setTimeout(()=>{build();home();const R=roomDef();pos.copy(tpos).add(new T.Vector3(.0,.15,.0));yaw=tyaw-.35;pitch=tpitch;fade.classList.remove('on');dirty=true},reduce?0:180)},
  apply:()=>applyAll(),goSel,home,flash:()=>{for(const ms of[...Object.values(wallM),floorM,ceilM,doorM,doorS,winM,curtM,trimM,splashM])if(ms&&ms.emissive)ms.emissive.copy(ms.userData.e0||Z0C);pulse=performance.now();dirty=true},
  pieceRebuild:id=>{const R=roomDef(),p=pieceOf(R,id),old=parts['f:'+id];if(old){room.remove(old);dispose(old)}delete parts['f:'+id];if(!st().f[id].off){const g=buildPiece(R,p,st().f[id]);room.add(g);pops.push({g,t0:performance.now()})}setLights();dirty=true},
  turn:d=>{tyaw+=d;dirty=true},look:d=>{tpitch=Math.max(-.95,Math.min(.95,tpitch+d));dirty=true},setEvening:v=>{evening=v;setLights()},
  setFurniture:v=>{furnVisible=v;for(const [k,g] of Object.entries(parts))if(k.startsWith('f:'))g.visible=v;dirty=true},
  toggleDoor:()=>{doorOpen=doorOpen?0:1;dirty=true;return doorOpen},full:setFull,isFull:()=>full,spin:v=>{spin=v},
  shot:()=>{cam.position.copy(pos);R3.render(scene,cam);return cv}};
}

/* ===== designer UI ===== */
const D_TABS={wall:[['paint','Paint'],['wp','Wallpaper'],['panel','Panels'],['tile','Tile']],floor:[['lam','Laminate'],['parq','Parquet'],['ftile','Tile'],['lino','Linoleum'],['carpet','Carpet']],ceil:[['paint','Paint'],['shape','Drywall design']],
 door:[['paint','Color'],['style','Style']],win:[['frame','Frame color']],curt:[['cstyle','Style'],['ccolor','Fabric']],trim:[['paint','Color'],['crown','Crown molding']],splash:[['tile','Tile']]};
function dSurfaces(R){const o=[];for(const w of['n','e','s','w'])o.push(['w'+w,WALL_NAME[w]+(R.win.some(x=>x.w===w)?' · window':'')+(R.door.w===w?' · door':'')]);o.push(['floor','Floor'],['ceil','Ceiling'],['door','Door']);if(R.win.length)o.push(['win','Window frame'],['curt','Curtains']);o.push(['trim','Baseboards & trim']);if(R.splash)o.push(['splash','Backsplash']);return o}
function dFurnList(R){const seen={};return R.f.map(p=>{const id=p.id||p.t,n=FURN[p.t].n;seen[n]=(seen[n]||0)+1;return['f:'+id,seen[n]>1?`${n} ${seen[n]}`:n]})}
const dLabel=s=>{const R=roomDef();return([...dSurfaces(R),...dFurnList(R)].find(x=>x[0]===s)||[s,s])[1]};
const nm=(list,h)=>(list.find(c=>c.h===h)||{n:h}).n;
function dTabs(){const k=selKind(dSel);if(k!=='furn')return D_TABS[k];const p=pieceOf(roomDef(),dSel.slice(2));return[['style','Style'],...FURN[p.t].mats.map(m=>[m,MATSETS[m][0]])]}
function dCur(s){const S=st(),k=selKind(s);
 if(k==='wall'){const f=S.w[s[1]];return f.k==='paint'?`${nm(PAINT_ALL,f.c)} paint`:`${KLABEL[f.k]} ${f.id} · ${itemOf(f.id).n}`}
 if(k==='floor'){const it=itemOf(S.floor);return`${KLABEL[it.k]} ${it.id} · ${it.n}`}
 if(k==='ceil')return`${CEIL_SHAPES.find(x=>x.id===S.ceil.s).n}, ${nm(PAINT_ALL,S.ceil.c)}`;
 if(k==='door')return`${DOOR_STYLES.find(x=>x.id===S.door.s).n}, ${nm(PAINT_ALL,S.door.c)}`;
 if(k==='win')return`${nm(FRAMES,S.win.c)} frame`;
 if(k==='curt')return S.curt.s==='none'?'No curtains':`${CURTAINS.find(x=>x.id===S.curt.s).n}, ${nm(FABRICS,S.curt.c)}`;
 if(k==='trim')return`${nm(PAINT_ALL,S.trim.c)}${S.trim.crown?', with crown molding':', no crown molding'}`;
 if(k==='splash'){const it=itemOf(S.splash);return`Tile ${it.id} · ${it.n}`}
 const id=s.slice(2),p=pieceOf(roomDef(),id),f=S.f[id];if(f.off)return'Removed';const v=FURN[p.t].v.find(x=>x[0]===f.v);
 return[(v?v[1]:f.v),...FURN[p.t].mats.map(m=>{const val=f.m[m];if(!val)return null;const set=MATSETS[m][1];return set==='counter'?itemOf(val).n:nm(set,val)}).filter(Boolean)].join(', ')}
/* thumbnails are drawn a few at a time so the page never stalls */
const TH={},thQ=[];let thBusy=false;
function thumb(id){if(TH[id])return TH[id];if(!thQ.includes(id))thQ.push(id);if(!thBusy){thBusy=true;setTimeout(thWork,0)}return''}
function thWork(){const id=thQ.shift();if(!id){thBusy=false;return}const c=document.createElement('canvas');c.width=c.height=512;itemOf(id).f(c.getContext('2d'));const t=document.createElement('canvas');t.width=132;t.height=99;const g=t.getContext('2d');g.drawImage(c,0,0,512,384,0,0,132,99);
 const gr=g.createLinearGradient(0,0,132,99);gr.addColorStop(0,'rgba(255,255,255,.14)');gr.addColorStop(1,'rgba(0,0,0,.12)');g.fillStyle=gr;g.fillRect(0,0,132,99);TH[id]=t.toDataURL('image/jpeg',.8);
 $$(`img[data-th="${id}"]`).forEach(i=>i.src=TH[id]);setTimeout(thWork,0)}
function dIcon(kind,id){const c=document.createElement('canvas');c.width=132;c.height=99;const g=c.getContext('2d');g.fillStyle='#e9e5dc';g.fillRect(0,0,132,99);g.strokeStyle='#1d4f45';g.fillStyle='#1d4f45';g.lineWidth=3;
 if(kind==='shape'){g.fillStyle='#f6f3ec';g.fillRect(12,12,108,75);g.strokeRect(12,12,108,75);g.fillStyle='#f5c62f';
  if(id==='tray'){g.strokeRect(28,26,76,47);g.fillRect(30,24,72,3)}if(id==='island'){g.fillStyle='#d9d4c8';g.fillRect(34,28,64,42);g.strokeRect(34,28,64,42);g.fillStyle='#f5c62f';for(const x of[46,66,86])for(const y of[40,58]){g.beginPath();g.arc(x,y,3.5,0,7);g.fill()}}
  if(id==='coffer'){for(const x of[48,84]){g.beginPath();g.moveTo(x,12);g.lineTo(x,87);g.stroke()}for(const y of[37,62]){g.beginPath();g.moveTo(12,y);g.lineTo(120,y);g.stroke()}}
  if(id==='beams'){g.fillStyle='#8a6a48';for(let x=30;x<110;x+=22)g.fillRect(x,12,8,75)}if(id==='linear'){g.fillStyle='#f5c62f';g.fillRect(26,32,80,4);g.fillRect(26,62,80,4)}
  if(id==='round'){g.beginPath();g.arc(66,49,26,0,7);g.stroke();g.strokeStyle='#f5c62f';g.beginPath();g.arc(66,49,21,0,7);g.stroke()}if(id==='flat'){g.beginPath();g.arc(66,49,6,0,7);g.fill()}}
 if(kind==='style'){g.fillStyle='#fbfaf5';g.fillRect(44,8,44,82);g.strokeRect(44,8,44,82);
  if(id==='classic')for(const [y,hh] of[[14,22],[40,26],[70,14]])for(const x of[49,68])g.strokeRect(x,y,15,hh);
  if(id==='shaker'){g.strokeRect(52,16,28,28);g.strokeRect(52,50,28,30)}if(id==='glass'||id==='french'){g.fillStyle='#cfdbe2';g.fillRect(52,14,28,62);g.strokeRect(52,14,28,62);if(id==='french'){g.beginPath();g.moveTo(66,14);g.lineTo(66,76);for(const y of[30,46,62]){g.moveTo(52,y);g.lineTo(80,y)}g.stroke()}}
  if(id==='flat')g.fillRect(80,38,3,22);if(id==='barn'){g.fillStyle='#c49a6c';g.fillRect(44,8,44,82);g.strokeRect(44,8,44,82);g.beginPath();g.moveTo(44,8);g.lineTo(88,90);g.stroke();g.fillStyle='#1d1e20';g.fillRect(30,4,72,4)}}
 if(kind==='cstyle'){g.fillStyle='#cfe0ec';g.fillRect(38,16,56,60);g.strokeStyle='#8a8a86';g.strokeRect(38,16,56,60);g.fillStyle='#c2ab88';const rod=()=>{g.fillStyle='#1f2022';g.fillRect(14,9,104,3)};
  if(id==='linen'||id==='blackout'||id==='double'){if(id==='double'){g.fillStyle='rgba(255,255,255,.7)';g.fillRect(30,11,72,78)}g.fillStyle=id==='blackout'?'#4a4c4f':'#c2ab88';for(const x of[20,96])g.fillRect(x,11,16,78);rod()}
  if(id==='sheer'){g.fillStyle='rgba(255,255,255,.75)';g.fillRect(24,11,84,78);rod()}if(id==='roman'){g.fillRect(38,16,56,26);g.fillStyle='rgba(0,0,0,.15)';for(const y of[24,32,40])g.fillRect(38,y,56,2)}
  if(id==='roller'){g.fillStyle='#d9ccb4';g.fillRect(38,16,56,34);g.fillStyle='#8a8a86';g.fillRect(36,14,60,4)}if(id==='blinds'){g.fillStyle='#b48a5e';for(let y=18;y<60;y+=5)g.fillRect(38,y,56,3)}}
 if(kind==='crown'){g.fillStyle='#f6f3ec';g.fillRect(22,22,88,62);g.fillStyle='#fbfaf5';g.strokeStyle='#8a8a86';if(id==='on'){g.fillRect(16,14,100,12);g.strokeRect(16,14,100,12)}g.fillRect(16,76,100,10);g.strokeRect(16,76,100,10)}
 return c.toDataURL()}
const DICON={};const ic=(k,id)=>DICON[k+id]||(DICON[k+id]=dIcon(k,id));
const sw=(list,cur)=>`<div class="dsw">${list.map(c=>`<button type="button" data-h="${c.h}" style="background:${c.h}" title="${esc(c.n)}" aria-label="${esc(c.n)}" aria-pressed="${c.h===cur}"></button>`).join('')}</div>`;
const swGroups=(groups,cur)=>groups.map(([g,l])=>`<p class="dgrp">${g}</p>${sw(l,cur)}`).join('');
const tiles=(list,cur,img,attr='i')=>`<div class="dtiles">${list.map(it=>`<button type="button" class="dtile" data-${attr}="${it.id}" aria-pressed="${it.id===cur}">${img?`<img ${img(it)} alt="">`:''}<b>${esc(it.n)}</b>${it.code?`<small>${it.code}</small>`:it.d?`<small>${esc(it.d)}</small>`:''}</button>`).join('')}</div>`;
const itemTiles=(k,cur)=>tiles(IT.filter(x=>x.k===k).map(x=>({...x,code:x.id})),cur,it=>`data-th="${it.id}" src="${thumb(it.id)||'data:image/gif;base64,R0lGODlhAQABAAAAACw='}"`);
function dRender(){
 const R=roomDef(),S=st(),k=selKind(dSel),tabs=dTabs();if(!tabs.some(t=>t[0]===dTab))dTab=tabs[0][0];
 $('#dRooms').innerHTML=[1,2].map(fl=>`<div><b>${fl===1?'First floor':'Second floor'}</b>${D_ROOMS.filter(r=>r.fl===fl).map(r=>`<button type="button" data-room="${r.id}" aria-pressed="${r.id===dRoom}">${r.n}</button>`).join('')}</div>`).join('');
 $('#dRoomName').textContent=R.n;
 $('#dParts').innerHTML=dSurfaces(R).map(([s,n])=>`<button type="button" data-s="${s}" aria-pressed="${s===dSel||(dScope==='all'&&k==='wall'&&selKind(s)==='wall')}">${n}</button>`).join('');
 $('#dFurnParts').innerHTML=dFurnList(R).map(([s,n])=>`<button type="button" data-s="${s}" aria-pressed="${s===dSel}"${S.f[s.slice(2)].off?' class="off"':''}>${n}</button>`).join('');
 $('#dTitle').textContent=k==='wall'&&dScope==='all'?'All 4 walls':dLabel(dSel);
 $('#dScope').hidden=k!=='wall';$$('#dScope button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sc===dScope)));
 $('#dTabs').innerHTML=tabs.map(([t,n])=>`<button type="button" role="tab" data-t="${t}" aria-selected="${t===dTab}">${n}</button>`).join('');
 let html='';
 if(k==='wall'){const f=S.w[dSel[1]];html=dTab==='paint'?swGroups(PAINTS,f.k==='paint'?f.c:null):itemTiles(dTab,f.k===dTab?f.id:null)}
 else if(k==='floor')html=itemTiles(dTab,S.floor);
 else if(k==='ceil')html=dTab==='paint'?swGroups(PAINTS,S.ceil.c):tiles(CEIL_SHAPES,S.ceil.s,it=>`src="${ic('shape',it.id)}"`);
 else if(k==='door')html=dTab==='paint'?swGroups(PAINTS,S.door.c):tiles(DOOR_STYLES,S.door.s,it=>`src="${ic('style',it.id)}"`);
 else if(k==='win')html=sw(FRAMES,S.win.c);
 else if(k==='curt')html=dTab==='cstyle'?tiles(CURTAINS,S.curt.s,it=>`src="${ic('cstyle',it.id)}"`):sw(FABRICS,S.curt.c);
 else if(k==='trim')html=dTab==='paint'?swGroups(PAINTS,S.trim.c):tiles([{id:'on',n:'With crown molding'},{id:'off',n:'No crown molding'}],S.trim.crown?'on':'off',it=>`src="${ic('crown',it.id)}"`);
 else if(k==='splash')html=itemTiles('tile',S.splash);
 else{const id=dSel.slice(2),p=pieceOf(R,id),f=S.f[id];
  if(dTab==='style')html=`<div class="dtiles">${FURN[p.t].v.map(([v,n])=>`<button type="button" class="dtile dtxt" data-v="${v}" aria-pressed="${!f.off&&v===f.v}"><b>${esc(n)}</b><small>${esc(FURN[p.t].n)}</small></button>`).join('')}<button type="button" class="dtile dtxt doff" data-v="${f.off?'on':'off'}"><b>${f.off?'Put it back':'Remove from room'}</b><small>${f.off?'Show this piece again':'Leave this space empty'}</small></button></div>`;
  else{const set=MATSETS[dTab][1],cur=f.m[dTab];html=set==='counter'?itemTiles('counter',cur):dTab==='cab'?`<p class="dgrp">Wood</p>${sw(WOODS,cur)}${swGroups(PAINTS,cur)}`:sw(set,cur)}}
 $('#dItems').innerHTML=html;
 $('#dNow').innerHTML=`<b>Now:</b> ${esc(dCur(dSel))}`;
 $('#dSumTitle').textContent=`Your design: ${R.n}`;
 if($('#dSum'))$('#dSum').innerHTML=[...dSurfaces(R),...dFurnList(R)].map(([s,n])=>`<li><button type="button" data-s="${s}"><span>${esc(n)}</span><b>${esc(dCur(s))}</b></button></li>`).join('');
 $('#dDoor').textContent=doorOpenLbl?'Close the door':'Open the door';
}
let doorOpenLbl=0;
function dSelect(sid,turn=true){if(selKind(sid)!=='wall'||selKind(dSel)!=='wall')dScope='one';dSel=sid;if(designer){if(turn)designer.goSel(sid);designer.flash()}dRender();
 const t=$('#dSelTag');t.textContent=dLabel(sid);t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop')}
function dSet(val){const S=st(),k=selKind(dSel);let rebuild=false,piece=null;
 if(k==='wall'){for(const w of dScope==='all'?['n','e','s','w']:[dSel[1]])S.w[w]=dTab==='paint'?{k:'paint',c:val}:{k:dTab,id:val}}
 else if(k==='floor')S.floor=val;
 else if(k==='ceil'){if(dTab==='paint')S.ceil.c=val;else{S.ceil.s=val;rebuild=true}}
 else if(k==='door'){if(dTab==='paint')S.door.c=val;else{S.door.s=val;rebuild=true;doorOpenLbl=0}}
 else if(k==='win')S.win.c=val;
 else if(k==='curt'){if(dTab==='cstyle'){S.curt.s=val;rebuild=true}else{S.curt.c=val;if(S.curt.s==='none'){S.curt.s='linen';rebuild=true}}}
 else if(k==='trim'){if(dTab==='paint')S.trim.c=val;else S.trim.crown=val==='on'}
 else if(k==='splash')S.splash=val;
 else{const id=dSel.slice(2),f=S.f[id];piece=id;if(dTab==='style'){if(val==='off')f.off=true;else if(val==='on')f.off=false;else{f.v=val;f.off=false}}else{f.m[dTab]=val;f.off=false}}
 if(designer){if(piece)designer.pieceRebuild(piece);else if(rebuild)designer.rebuild();else designer.apply()}dRender()}
function applyLook(L,R){const S=ST[R.id];const ws=['n','e','s','w'];const accent=ws.find(w=>!R.win.some(x=>x.w===w)&&R.door.w!==w)||'w';
 for(const w of ws)S.w[w]=clone(R.wet?(w===accent||w==='n'?L.wet.walls:L.walls):(w===accent?L.accent:L.walls));
 S.floor=R.wet?L.wet.floor:(/C7/.test(S.floor)&&!/minimal|Japandi/.test(L.n)?S.floor:L.floor);S.ceil.s=L.ceil;S.ceil.c=L.trim[0]==='#2f3235'?'#3f4346':'#fbfaf5';S.door={c:L.door[0],s:L.door[1]};S.win.c=L.win;if(R.win.length)S.curt={s:R.wet?'roman':L.curt[0],c:L.curt[1]};S.trim={c:L.trim[0],crown:L.trim[1]};
 for(const p of R.f){const f=S.f[p.id||p.t],ms=FURN[p.t].mats;if(ms.includes('fab')&&!['rug'].includes(p.t))f.m.fab=L.fab;if(ms.includes('wood')&&!['kbed','toybox','stool'].includes(p.t))f.m.wood=L.wood;if(ms.includes('metal'))f.m.metal=L.metal}}
/* events */
$('#dRooms').addEventListener('click',e=>{const b=e.target.closest('button[data-room]');if(!b||b.dataset.room===dRoom)return;dRoom=b.dataset.room;dSel='w'+(['n','e','s','w'].find(w=>!roomDef().win.some(x=>x.w===w)&&roomDef().door.w!==w)||'w');dScope='one';doorOpenLbl=0;if(designer)designer.room();dRender();const t=$('#dSelTag');t.textContent=roomDef().n});
$('#dParts').addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(b)dSelect(b.dataset.s)});
$('#dFurnParts').addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(b)dSelect(b.dataset.s)});
$('#dSum')&&$('#dSum').addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(b){dSelect(b.dataset.s);$('#dStage').scrollIntoView({behavior:reduce?'auto':'smooth',block:'nearest'})}});
$('#dTabs').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(b){dTab=b.dataset.t;dRender()}});
$('#dScope').addEventListener('click',e=>{const b=e.target.closest('button[data-sc]');if(!b)return;dScope=b.dataset.sc;if(designer)designer.flash();dRender()});
$('#dItems').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.h||b.dataset.i||b.dataset.v;if(v)dSet(v)});
$('#dLooks').innerHTML=LOOKS.map((l,i)=>`<button type="button" data-l="${i}"><span class="dots">${[l.walls.c||'#ece6da',l.fab,l.wood,l.metal].map(c=>`<i style="background:${c}"></i>`).join('')}</span>${l.n}</button>`).join('')+'<label class="dchk dall"><input type="checkbox" id="dLookAll"> Apply to every room</label>';
$('#dLooks').addEventListener('click',e=>{const b=e.target.closest('button[data-l]');if(!b)return;const L=LOOKS[+b.dataset.l];for(const R of $('#dLookAll').checked?D_ROOMS:[roomDef()])applyLook(L,R);if(designer){designer.rebuild();designer.home()}dRender()});
$('#dView').addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b||!designer)return;const v=b.dataset.v;if(v==='l')designer.turn(HP);if(v==='r')designer.turn(-HP);if(v==='u')designer.look(.5);if(v==='d')designer.look(-.5);if(v==='h')designer.home();if(v==='f')designer.full(!designer.isFull())});
$('#dExit').addEventListener('click',()=>designer&&designer.full(false));
$('#d360').addEventListener('click',()=>designer&&designer.full(true));
$('#dLight').addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(!b)return;$$('#dLight button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));if(designer)designer.setEvening(b.dataset.m==='eve')});
$('#dFurn').addEventListener('change',e=>{if(designer)designer.setFurniture(e.target.checked)});
$('#dDoor').addEventListener('click',()=>{if(!designer)return;doorOpenLbl=designer.toggleDoor();designer.goSel('door');dRender()});
$('#dReset').addEventListener('click',()=>{ST[dRoom]=clone(START[dRoom]);if(designer){designer.rebuild();designer.home()}dRender()});
const roomSummary=R=>`${R.n}:\n`+[...dSurfaces(R),...dFurnList(R)].map(([s,n])=>{const keep=[dRoom];dRoom=R.id;const t=`• ${n}: ${dCur(s)}`;dRoom=keep[0];return t}).join('\n');
$('#dSend').addEventListener('click',()=>{const changed=D_ROOMS.filter(R=>JSON.stringify(ST[R.id])!==JSON.stringify(START[R.id]));const list=changed.length?changed:[roomDef()];
 if(designer){const c=designer.shot();setAttach([{filename:`my-${dRoom}-design.jpg`,label:`my ${roomDef().n.toLowerCase()} design`,data:jpeg(stamped(c),1400)}])}
 toQuote(`I designed ${list.length>1?`${list.length} rooms`:'my room'} in the UZCASA 3D designer:\n\n${list.map(roomSummary).join('\n\n')}\n\nPlease give me a free estimate for this.`,'Interior painting')});
$('#dSave').addEventListener('click',()=>{if(!designer)return;stamped(designer.shot()).toBlob(async b=>{if(!b)return;const fn=`uzcasa-${dRoom}-design.png`;
 if(dl){try{await dl.save({filename:fn,data:b})}catch(e){}return}if(inClaude){$('#dNow').innerHTML='<b>Tip:</b> take a screenshot to keep your design.';return}
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fn;document.body.appendChild(a);a.click();a.remove()},'image/png')});
$('#dCount').textContent=`${IT.length+PAINT_ALL.length+FABRICS.length+WOODS.length+METALS.length+CEIL_SHAPES.length+DOOR_STYLES.length+CURTAINS.length+Object.values(FURN).reduce((a,f)=>a+f.v.length,0)}+ finishes and furniture options`;
dRender();



return{dispose(){dead=true;if(designer&&designer.dispose)designer.dispose()}};
}};
})();
