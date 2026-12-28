import * as T from 'three';
import {RoundedBoxGeometry as RB} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const Q=new URLSearchParams(location.search),goal=Q.has('goal'),view=Q.get('v')||'room';
const C={walnut:'#4b2e20',walnutD:'#2f1d16',oak:'#6f4e36',oakL:'#7b583e',oakD:'#62442f',green:'#24483c',greenD:'#1a342c',plaster:'#c8b697',cap:'#ddd0b6',brass:'#b8914a',ivory:'#ece2cd',ox:'#5e2725',ink:'#1d1c20',slate:'#3c4850',steel:'#77808a',glass:'#6f3d1c',navy:'#141d26',teal:'#35d0c4'};
const mc={};const mat=(c,r=.75,m=0)=>mc[c+r+m]??=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const BR=()=>mat(C.brass,.32,.85),scene=new T.Scene(),G=()=>new T.Group();
function M(p,geo,c,x=0,y=0,z=0,o={}){const m=new T.Mesh(geo,c.isMaterial?c:mat(c,o.ro));m.position.set(x,y,z);if(o.r)m.rotation.set(...o.r);if(o.s)m.scale.set(...o.s);m.castShadow=!o.ns;m.receiveShadow=true;p.add(m);return m}
const box=(w,h,d,r=.02)=>new RB(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01)),cyl=(a,b,h,n=36)=>new T.CylinderGeometry(a,b,h,n),sph=r=>new T.SphereGeometry(r,28,20),tor=(r,t,a=Math.PI*2)=>new T.TorusGeometry(r,t,14,48,a);
const V=(...a)=>new T.Vector3(...a);
function limb(p,a,b,r1,r2,c){const A=V(...a),B=V(...b),d=B.clone().sub(A),m=new T.Mesh(cyl(r2,r1,d.length(),16),c.isMaterial?c:mat(c));m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.castShadow=m.receiveShadow=true;p.add(m);M(p,sph(r1),c,...a);M(p,sph(r2),c,...b)}
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const flat=(t,k=1)=>{const m=new T.MeshBasicMaterial({map:t,toneMapped:false});m.color.setScalar(k);return m};
function pint(p,x,y,z){M(p,cyl(.042,.032,.13,20),'#1c0f0a',x,y+.065,z,{ro:.15});M(p,cyl(.043,.042,.025,20),C.ivory,x,y+.14,z)}
const SK=['#b98562','#8a5a3f','#c99a78','#a8714f'];
function person(p,x,z,o={}){const g=G();g.position.set(x,o.y||0,z);g.rotation.y=o.ry??Math.PI/4;p.add(g);
 const sit=o.sit,hy=sit?o.sit+.06:.93,sy=hy+.5,skin=o.skin||SK[0],top=o.top,leg=o.leg||C.ink,L=mat(leg),J=mat(top);
 for(const s of[-1,1]){if(sit){limb(g,[s*.09,hy,0],[s*.12,hy+.02,.4],.085,.065,L);limb(g,[s*.12,hy+.02,.4],[s*.11,hy-.38,.36],.062,.045,L);M(g,box(.09,.07,.23,.03),C.walnutD,s*.11,hy-.43,.41)}
  else{limb(g,[s*.09,hy,0],[s*.105,.5,.02],.088,.062,L);limb(g,[s*.105,.5,.02],[s*.11,.1,-.01],.06,.045,L);M(g,box(.09,.08,.24,.03),C.walnutD,s*.115,.045,.045)}}
 M(g,sph(.155),L,0,hy-.01,0,{s:[1.05,.6,.72]});
 const w=o.wide||1,long=o.coat&&!sit;const pr=(long?[[.255,-.42],[.225,-.2],[.182,.06]]:[[.183,-.075],[.181,.02],[.17,.1]]).concat([[.166,.19],[.19,.33],[.198,.41],[.165,.475],[.09,.52],[.05,.545]]).map(a=>V(a[0]*w,a[1],0));
 const lp=new T.CatmullRomCurve3(pr).getPoints(40).map(v=>new T.Vector2(v.x,v.y));const J2=mat(top).clone();J2.side=T.DoubleSide;M(g,new T.LatheGeometry(lp,40),J2,0,hy,0,{s:[1.08,1,.68]});
 if(!o.apron)M(g,box(.012,long?.74:.44,.012,.004),new T.Color(top).multiplyScalar(.55).getStyle(),-.012,hy+(long?.0:.15),long?.158:.128,{r:[long?-.03:.02,0,0]});
 if(o.apron){const wrap=(r0,y0,r1,y1,a)=>{const m=mat(o.apron).clone();m.side=T.DoubleSide;M(g,new T.LatheGeometry([new T.Vector2(r0,y0),new T.Vector2(r0*.98,(y0+y1)/2),new T.Vector2(r1,y1)],24,-a,a*2),m,0,hy,0,{s:[1.08,1,.72]})};wrap(.225,-.5,.196,.12,1.15);wrap(.196,.1,.21,.36,.62);M(g,box(.13,.09,.012,.004),new T.Color(o.apron).multiplyScalar(.75).getStyle(),0,hy-.12,.158)}
 const S=s=>[s*.187*w,sy-.075,0];const arms=o.arms||[[[-.27,sy-.3,-.02],[-.24,sy-.53,.08]],[[.27,sy-.3,-.02],[.24,sy-.53,.08]]];
 arms.forEach(([e,h],i)=>{const s=i?1:-1;limb(g,S(s),e,.06,.049,J);limb(g,e,h,.048,.036,o.sleeve?mat(o.sleeve):J);M(g,sph(.046),skin,...h,{s:[.85,1.1,.9]})});
 const hyy=sy+.215;limb(g,[0,sy+.02,-.005],[0,sy+.12,.005],.052,.048,skin);
 M(g,sph(.105),skin,0,hyy,.008,{s:[.9,1.2,1.02]});M(g,sph(.05),skin,0,hyy-.075,.045,{s:[1.15,.9,.95]});M(g,new T.ConeGeometry(.018,.05,12),skin,0,hyy-.01,.12,{r:[.35,0,0]});for(const s of[-1,1])M(g,sph(.022),skin,s*.095,hyy-.008,0,{s:[.5,1,.8]});
 if(o.hair)M(g,sph(.112),o.hair,0,hyy+.035,-.018,{s:[.94,1.02,1]});
 if(o.scarf){M(g,tor(.082,.034),o.scarf,0,sy+.045,.01,{r:[Math.PI/2+.12,0,0]});for(let i=0;i<7;i++)M(g,box(.062,.046,.018,.004),i%2?C.ivory:o.scarf,.06,sy-.035-i*.044,.118+Math.min(i,3)*.006)}
 o.x?.(g,{hy,sy,h:hyy,skin});
 if(!sit&&!o.nobase)M(g,cyl(.3,.32,.035,48),o.you?BR():mat(C.walnutD,.35),0,-.018,.02);
 return g}
const cap=(g,h,c)=>{M(g,sph(.125),c,0,h+.075,-.01,{s:[1.02,.5,1.1]});M(g,box(.17,.018,.09,.009),c,0,h+.062,.12,{r:[.16,0,0]})};
const mossy=(g,{h})=>{cap(g,h,'#4c4a47');M(g,sph(.075),'#b9b3a8',0,h-.085,.06,{s:[1.12,.85,.75]});M(g,box(.09,.02,.03,.01),'#c8c2b6',0,h-.045,.112);};
const bridie=(g,{h})=>{M(g,sph(.062),'#a9a39b',0,h+.09,-.12)};
const fitz=(g,{h})=>{M(g,sph(.12),'#3d3763',0,h+.05,-.012,{s:[.96,.9,1.02]});M(g,cyl(.112,.114,.045,32),'#4a4378',0,h+.045,-.008,{s:[.98,1,1.05]})};
const deco=(g,{h})=>{M(g,sph(.076),'#2c1a12',0,h-.075,.05,{s:[1.08,.8,.8]})};
const hold=(s,sy)=>[[s*.29,sy-.27,.04],[s*.16,sy-.24,.28]],up=(s,sy,k=0)=>[[s*.36,sy+.12+k,.03],[s*.31,sy+.4+k,.08]],hang=(s,sy)=>[[s*.27,sy-.3,-.02],[s*.24,sy-.53,.08]],hip=(s,sy)=>[[s*.36,sy-.26,-.06],[s*.2,sy-.43,.06]];
const P={you:{top:'#7b2f2b',leg:'#2a3240',hair:'#2b1a13',skin:SK[1],shirt:C.ivory,scarf:'#c96a1c',you:1},
mossy:{top:'#aaa193',leg:C.ink,skin:SK[2],hair:'#8f8a82',x:mossy,wide:1.1,sleeve:SK[2],apron:C.greenD},
deco:{top:'#31424e',leg:'#22262c',hair:'#2c1a12',skin:SK[3],shirt:'#b9b2a4',scarf:'#c96a1c',x:deco,wide:1.06},
bridie:{top:'#6a4c3a',leg:'#33292a',hair:'#a9a39b',skin:SK[2],scarf:'#8D6E63',x:bridie,coat:1,wide:.95},
fitz:{top:'#4d5a4c',leg:'#2d2a2a',hair:'#5a4030',skin:SK[0],scarf:'#5a4cc0',x:fitz,coat:1}};
function screen(){return tex(1280,720,(g,w,h)=>{for(let i=0;i<10;i++){g.fillStyle=i%2?'#1d5b43':'#216549';g.fillRect(i*128,0,128,h)}g.strokeStyle='#cfe3d6';g.lineWidth=4;g.strokeRect(60,150,1160,520);g.beginPath();g.moveTo(640,150);g.lineTo(640,670);g.stroke();g.beginPath();g.arc(640,410,95,0,7);g.stroke();g.strokeRect(60,280,130,260);g.strokeRect(1090,280,130,260);
 for(const[x,y,k]of[[250,380,0],[370,270,0],[410,560,0],[800,310,0],[925,480,0],[700,520,0],[525,410,1],[725,560,1],[860,370,1],[1040,420,1],[990,250,1],[600,230,1]]){g.fillStyle='#0005';g.beginPath();g.ellipse(x+6,y+12,17,8,.3,0,7);g.fill();g.fillStyle=k?'#7d6ff0':'#e8812a';g.beginPath();g.arc(x,y,14,0,7);g.fill()}g.fillStyle='#fff';g.beginPath();g.arc(957,452,7,0,7);g.fill();
 g.fillStyle='#0f1720';g.fillRect(0,0,w,120);g.fillStyle='#e8812a';g.fillRect(0,112,w/2,8);g.fillStyle='#7d6ff0';g.fillRect(w/2,112,w/2,8);g.textBaseline='middle';g.font="600 84px 'Barlow Condensed'";g.fillStyle='#ece2cd';g.fillText('LEO',60,60);g.textAlign='right';g.fillText('PIS',w-60,60);g.textAlign='center';g.font="600 98px 'Barlow Condensed'";g.fillText(goal?'1  0':'0  0',640,60);g.fillStyle='#35d0c4';g.font="600 56px 'Barlow Condensed'";g.fillText(goal?"51'":"38'",400,62);
 if(goal){g.fillStyle='#0f1720ee';g.fillRect(0,300,w,220);g.fillStyle='#e8812a';g.fillRect(0,300,18,220);g.textAlign='left';g.fillStyle='#ece2cd';g.font="600 150px 'Barlow Condensed'";g.fillText('Goal',80,398);g.font="600 58px 'Barlow Condensed'";g.fillStyle='#d9b46a';g.fillText('Leo United',400,372);g.fillStyle='#35d0c4';g.fillText('To win  1.19',400,442)}})}
function room(){const r=G();scene.add(r);
 M(r,box(11.1,.42,9.1,.04),mat(C.walnutD,.35),0,-.35,0);M(r,box(10.6,.16,8.6,.03),C.walnut,0,-.1,0);
 const pl=tex(512,128,(g,w,h)=>{g.fillStyle='#d8b897';g.fillRect(0,0,w,h);g.fillStyle='#1d1c20';g.font='400 46px Bevan';g.textAlign='center';g.textBaseline='middle';g.fillText('The Rising Sign',w/2,h/2)});
 const np=new T.Mesh(new T.PlaneGeometry(1.7,.3),new T.MeshStandardMaterial({map:pl,color:'#c9a35c',roughness:.5,metalness:.15}));np.position.set(-1.2,-.35,4.565);r.add(np);
 let n=0;for(let i=0;i<30;i++){let z=-4;const w=10/30;let f=.7+(i*37%13)/8;while(z<4){const l=Math.min(f,4-z);M(r,box(w-.008,.04,l-.008,.004),mat([C.oak,C.oakL,C.oakD][(i*5+n*7)%3],.5+((n*13)%5)*.04),-5+w*(i+.5),0,z+l/2,{ns:1});n++;z+=l;f=1.7+(n*31%9)/8}}
 const wh=3.35;M(r,box(10.3,wh,.16,.02),C.plaster,0,wh/2,-4.09,{ro:.95});M(r,box(.16,wh,8.3,.02),C.plaster,-5.09,wh/2,0,{ro:.95});M(r,box(10.4,.06,.2,.01),mat(C.walnut,.4),0,wh+.03,-4.09);M(r,box(.2,.06,8.4,.01),mat(C.walnut,.4),-5.09,wh+.03,0);
 M(r,box(10,1.1,.05,.01),C.greenD,0,.57,-3.99);M(r,box(.05,1.1,8,.01),C.greenD,-4.99,.57,0);for(let i=0;i<14;i++)M(r,box(.6,.78,.03,.012),C.green,-4.62+i*.71,.6,-3.955);for(let i=0;i<11;i++)M(r,box(.03,.78,.6,.012),C.green,-4.955,.6,-3.6+i*.71);
 for(const[a,y,h]of[[0,1.14,.05],[1,.08,.13]]){M(r,box(10,h,.09,.01),mat(C.walnut,.45),0,y,-3.96);M(r,box(.09,h,8,.01),mat(C.walnut,.45),-4.96,y,0)}
 M(r,box(10,.09,.08,.015),C.cap,0,wh-.06,-3.98);M(r,box(.08,.09,8,.015),C.cap,-4.98,wh-.06,0);
 // rug
 [[3.7,2.9,C.ox],[3.5,2.7,'#b99a6a'],[3.42,2.62,C.ox],[2.9,2.1,C.greenD],[2.84,2.04,'#67302b']].forEach(([w,d,c],i)=>M(r,box(w,.012,d,.004),mat(c,.98),2.1,.026+i*.003,1.2,{ns:1}));
 // back bar
 M(r,box(.45,.95,4.9,.015),mat(C.walnut,.4),-4.72,.5,-.3);M(r,box(.5,.05,5,.01),mat(C.walnutD,.25),-4.7,1,-.3);M(r,box(.03,1.75,4.7,.01),mat(C.walnutD,.4),-4.94,2,-.3);M(r,box(.02,1.4,1.5,.01),mat('#8fa3a3',.08,.9),-4.915,2,-.3);
 for(const y of[1.45,1.95,2.45])for(const z of[-1.85,1.25])M(r,box(.26,.035,1.45,.006),mat(C.walnut,.4),-4.8,y,z);for(const z of[-2.62,-1.08,.48,2.02])M(r,box(.3,1.85,.07,.01),mat(C.walnut,.4),-4.8,1.98,z);M(r,box(.38,.12,4.95,.02),mat(C.walnut,.4),-4.78,2.94,-.3);
 const bc=['#3c5a33','#8a4e1d','#a87a2a','#4a2018','#2d4a4a','#c9b991'];for(let s=0;s<3;s++)for(const zz of[-1.85,1.25])for(let i=0;i<10;i++){const z=zz-.6+i*.133,y=[1.47,1.97,2.47][s],k=(i*5+s*2+(zz>0?3:0))%6,h=.2+((i*7+s)%4)*.022,b=mat(bc[k],.12);M(r,cyl(.038,.04,h,16),b,-4.8,y+h/2,z);M(r,cyl(.013,.018,.09,10),b,-4.8,y+h+.04,z);M(r,cyl(.0405,.0405,.07,16),C.ivory,-4.8,y+h*.42,z)}
 const sg=tex(1024,200,(g,w,h)=>{g.fillStyle='#1a342c';g.fillRect(0,0,w,h);g.strokeStyle='#c39b50';g.lineWidth=5;g.strokeRect(14,14,w-28,h-28);g.fillStyle='#cfa75a';g.font='400 96px Bevan';g.textAlign='center';g.textBaseline='middle';g.fillText('The Rising Sign',w/2,h/2+4)});
 // sign goes over the counter end wall
 M(r,box(.05,.52,2.5,.01),mat(C.walnut,.4),-4.75,3.2,-.3);const sp=new T.Mesh(new T.PlaneGeometry(2.4,.46),flat(sg,.8));sp.rotation.y=Math.PI/2;sp.position.set(-4.72,3.2,-.3);r.add(sp);
 // counter
 M(r,box(.6,1.02,5,.02),mat(C.walnut,.45),-3.2,.53,-.3);for(let i=0;i<7;i++)M(r,box(.025,.7,.58,.01),mat('#58382a',.45),-2.89,.56,-2.43+i*.71);M(r,box(.8,.06,5.2,.02),mat('#5d3826',.16),-3.18,1.08,-.3);M(r,cyl(.022,.022,5,16),BR(),-2.72,.2,-.3,{r:[Math.PI/2,0,0]});for(let i=0;i<5;i++)M(r,cyl(.014,.014,.18,10),BR(),-2.8,.2,-2.5+i*1.1,{r:[0,0,Math.PI/2]});
 M(r,box(.09,.07,.62,.02),BR(),-3.28,1.46,.7);for(const z of[.5,.9])M(r,cyl(.025,.03,.36,16),BR(),-3.28,1.27,z);for(let i=0;i<4;i++){M(r,cyl(.018,.013,.2,14),[C.ox,C.ink,C.green,C.ivory][i],-3.27,1.6,.47+i*.153);M(r,cyl(.01,.01,.07,8),BR(),-3.21,1.41,.47+i*.153)}
 for(const[x,z]of[[-3.02,-.62],[-3,1.52],[-3.1,1.66],[-2.96,-1.9]])pint(r,x,1.11,z);M(r,box(.24,.006,.62,.002),mat(C.ox,.95),-3.02,1.114,.7);
 const stool=(x,z)=>{M(r,cyl(.185,.185,.07,36),mat(C.ox,.45),x,.74,z);M(r,cyl(.188,.188,.018,36),BR(),x,.705,z);M(r,cyl(.026,.026,.68,16),BR(),x,.36,z);M(r,tor(.14,.011),BR(),x,.3,z,{r:[Math.PI/2,0,0]});M(r,cyl(.17,.2,.03,36),BR(),x,.035,z)};
 for(const z of[-2.1,-1.1,-.1,.9])stool(-2.35,z);
 // telly
 M(r,box(3.5,2.06,.09,.02),mat('#101216',.35),1,2.18,-3.93);const tv=new T.Mesh(new T.PlaneGeometry(3.36,1.89),flat(screen(),1.12));tv.position.set(1,2.18,-3.878);r.add(tv);
 // window
 const wt=tex(256,384,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#27395a');q.addColorStop(.6,'#8a7a86');q.addColorStop(1,'#e0a872');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#22242f';g.beginPath();g.moveTo(0,h);for(const[x,y]of[[0,280],[40,250],[80,280],[80,230],[96,230],[96,270],[150,240],[200,275],[200,215],[214,215],[214,265],[256,250]])g.lineTo(x,y);g.lineTo(256,h);g.fill();g.fillStyle='#f0c27a';for(const[x,y]of[[24,300],[58,312],[118,296],[160,310],[226,300],[180,340],[40,350]])g.fillRect(x,y,9,14)});
 M(r,box(1.32,1.9,.08,.01),mat(C.walnut,.4),-2.6,2.2,-3.98);const wi=new T.Mesh(new T.PlaneGeometry(1.16,1.74),flat(wt,.95));wi.position.set(-2.6,2.2,-3.932);r.add(wi);M(r,box(.03,1.74,.03,.004),C.walnut,-2.6,2.2,-3.92);for(const y of[1.75,2.5])M(r,box(1.16,.03,.03,.004),C.walnut,-2.6,y,-3.92);M(r,box(1.45,.05,.2,.01),mat(C.walnut,.4),-2.6,1.25,-3.9);
 // pictures
 const pic=(x,y,w,h,f)=>{M(r,box(w,h,.035,.006),mat(C.walnutD,.35),x,y,-3.985);const m=new T.Mesh(new T.PlaneGeometry(w-.07,h-.07),new T.MeshStandardMaterial({map:tex(128,Math.round(128*h/w),f),roughness:.8}));m.position.set(x,y,-3.965);r.add(m)};
 pic(3.25,2.7,.5,.62,(g,w,h)=>{g.fillStyle='#d8c8a4';g.fillRect(0,0,w,h);g.fillStyle='#6f2a28';g.beginPath();g.arc(w/2,h*.42,30,0,7);g.fill();g.fillStyle='#1a342c';g.fillRect(0,h*.62,w,h*.4)});pic(3.85,2.62,.46,.4,(g,w,h)=>{g.fillStyle='#8d7c62';g.fillRect(0,0,w,h);g.fillStyle='#3a3028';for(let i=0;i<7;i++){g.fillRect(16+i*14,h*.45,9,h*.4);g.beginPath();g.arc(20.5+i*14,h*.38,5,0,7);g.fill()}});pic(3.3,1.98,.62,.42,(g,w,h)=>{g.fillStyle='#2d4a4a';g.fillRect(0,0,w,h);g.fillStyle='#ece2cd';g.beginPath();g.moveTo(30,h*.7);g.lineTo(64,h*.2);g.lineTo(70,h*.7);g.fill();g.fillRect(24,h*.74,70,5)});
 M(r,cyl(.24,.24,.04,48),C.ink,-4.96,2.05,3.1,{r:[0,0,Math.PI/2]});for(const[q,c]of[[.2,C.ivory],[.15,C.greenD],[.09,C.ox],[.03,C.ivory]])M(r,cyl(q,q,.045+.006*(1-q),48),c,-4.955,2.05,3.1,{r:[0,0,Math.PI/2]});
 // machine, understated
 M(r,box(.62,1.75,.55,.03),mat(C.walnutD,.35),4.45,.9,-3.55);const cs=new T.Mesh(new T.PlaneGeometry(.46,.62),flat(tex(256,344,(g,w,h)=>{g.fillStyle='#1c1424';g.fillRect(0,0,w,h);g.strokeStyle='#8f6bb0';g.lineWidth=3;g.strokeRect(14,14,w-28,h-28);g.fillStyle='#c3a6dc';g.font="600 46px 'Barlow Condensed'";g.textAlign='center';g.fillText('Coming',w/2,160);g.fillText('soon',w/2,206)})));cs.position.set(4.45,1.3,-3.27);r.add(cs);M(r,box(.5,.03,.16,.01),BR(),4.45,.92,-3.22);
 // bench under telly
 M(r,box(2.9,.42,.5,.02),mat(C.walnut,.45),1.4,.24,-3.62);M(r,box(2.86,.12,.52,.05),mat(C.green,.5),1.4,.5,-3.6);M(r,box(2.86,.5,.12,.05),mat(C.green,.5),1.4,.82,-3.86);
 const table=(x,z,q=.46)=>{M(r,cyl(q,q,.045,56),mat('#5d3826',.22),x,.76,z);M(r,cyl(q+.004,q+.004,.014,56),BR(),x,.742,z);M(r,cyl(.032,.04,.68,20),mat(C.ink,.45,.3),x,.4,z);M(r,cyl(.05,.24,.05,40),mat(C.ink,.45,.3),x,.055,z)};
 const chair=(x,z,a)=>{const c=G();c.position.set(x,0,z);c.rotation.y=a;M(c,box(.4,.045,.4,.015),mat(C.walnut,.45),0,.46,0);M(c,box(.36,.035,.36,.015),mat(C.green,.6),0,.49,0);for(const[i,k]of[[-1,-1],[1,-1],[-1,1],[1,1]])limb(c,[i*.17,.45,k*.17],[i*.18,.03,k*.18],.016,.012,mat(C.walnut,.45));for(const i of[-1,1])limb(c,[i*.17,.47,-.18],[i*.17,.92,-.22],.016,.014,mat(C.walnut,.45));M(c,box(.4,.13,.025,.01),mat(C.walnut,.45),0,.86,-.215);r.add(c)};
 table(1.35,.75);table(3.05,1.75);table(1.4,-2.55,.4);table(-.55,3.05,.42);chair(-1.15,2.75,1.1);chair(.05,3.3,-1.95);
 chair(.75,.2,.85);chair(1.95,1.25,-2.3);chair(2.55,2.35,2.4);chair(3.75,1.6,-1.45);chair(3.1,.95,0);
 for(const[x,z]of[[1.25,.88],[1.5,.6],[2.92,1.85],[1.32,-2.5],[-.45,2.95]])pint(r,x,.785,z);M(r,box(.2,.008,.28,.002),C.ivory,3.2,.79,1.6,{r:[0,.5,0]});
 // lamps
 for(const[x,z,y]of[[-3.18,-1.6,2.45],[-3.18,-.3,2.45],[-3.18,1,2.45],[1.35,.75,2.3],[3.05,1.75,2.3]]){M(r,cyl(.006,.006,3.35-y,8),C.ink,x,y+(3.35-y)/2+.1,z,{ns:1});const sh=new T.Mesh(new T.SphereGeometry(.21,40,18,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:C.brass,roughness:.35,metalness:.85,side:T.DoubleSide}));sh.position.set(x,y,z);sh.scale.y=.75;r.add(sh);M(r,sph(.055),new T.MeshBasicMaterial({color:'#ffe2ae',toneMapped:false}),x,y+.03,z,{ns:1});
  const l=new T.PointLight('#ffc48a',goal?12:8.5,6,1.9);l.position.set(x,y-.12,z);r.add(l)}
 const S=1.43,q=(o,e)=>({...o,...e});
 person(r,-3.95,-.3,q(P.mossy,{ry:Math.PI/2.5,y:.12,arms:[[[-.36,S-.24,.12],[-.22,S-.4,.34]],[[.36,S-.24,.12],[.22,S-.4,.34]]]}));
 person(r,-1.35,1.75,q(P.you,{ry:goal?.8:1.5,y:.06,arms:goal?[up(-1,S),up(1,S,.05)]:[hang(-1,S),hold(1,S)],x:g=>{if(!goal)pint(g,.16,S-.28,.33)}}));
 person(r,.35,-1.75,q(P.deco,{ry:goal?.75:1.2,y:.06,arms:goal?[up(-1,S,.04),hip(1,S)]:[hip(-1,S),hold(1,S)],x:(g,o)=>{deco(g,o);if(!goal)pint(g,.16,S-.28,.33)}}));
 const ss=.78+.06+.5;person(r,-2.35,-1.1,q({top:'#3f4a3e',leg:C.ink,hair:'#3b2a20',skin:SK[0]},{sit:.78,ry:goal?1.9:-1.35,arms:[[[-.3,ss-.26,.1],[-.17,ss-.24,.34]],[[.3,ss-.26,.1],[.17,ss-.24,.34]]]}));
 const cs2=.5+.06+.5;person(r,.75,.2,q(P.bridie,{coat:0,sit:.5,ry:.85,arms:[[[-.27,cs2-.27,.08],[-.1,cs2-.27,.3]],[[.27,cs2-.27,.08],[.1,cs2-.27,.3]]]}));
 person(r,3.1,.95,q(P.fitz,{coat:0,sit:.5,ry:0,arms:goal?[[[-.28,cs2-.2,.12],[-.09,cs2+.1,.13]],[[.28,cs2-.2,.12],[.09,cs2+.1,.13]]]:[[[-.27,cs2-.27,.08],[-.13,cs2-.25,.34]],[[.27,cs2-.27,.08],[.13,cs2-.25,.34]]]}));
 if(goal){let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<90;i++)M(r,box(.055,.03,.004,.001),mat(['#c96a1c',C.ivory,C.brass][i%3],.6),-1.8+R()*5,.3+R()*2.7,-3+R()*4.6,{r:[R()*6,R()*6,R()*6],ns:1})}
}
const W=innerWidth,H=innerHeight,R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(devicePixelRatio);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.VSMShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.1;document.body.append(R.domElement);
const pm=new T.PMREMGenerator(R);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=view==='cast'?.55:.3;
const cam=new T.OrthographicCamera();
(async()=>{await Promise.all(["400 40px Bevan","600 40px 'Barlow Condensed'"].map(f=>document.fonts.load(f)));
 const k=new T.DirectionalLight('#ffe3c0',view==='cast'?2.4:1.75);k.position.set(5.5,10,6.5);k.castShadow=true;k.shadow.mapSize.set(4096,4096);const s=k.shadow.camera;s.left=s.bottom=-8;s.right=s.top=8;k.shadow.radius=6;k.shadow.blurSamples=20;k.shadow.bias=-.0004;k.shadow.normalBias=.02;scene.add(k);scene.add(new T.HemisphereLight('#a9bfd8','#4a3a34',.8));
 let half;if(view==='cast'){const f=G();scene.add(f);const S=1.43;const L=[[P.you,[hang(-1,S),hold(1,S)],1],[P.mossy,[hip(-1,S),hang(1,S)]],[P.deco,[hip(-1,S),hold(1,S)],1],[P.bridie,[[[-.27,S-.27,.04],[-.08,S-.33,.17]],[[.27,S-.27,.04],[.08,S-.33,.17]]]],[P.fitz,[hang(-1,S),hang(1,S)]]];L.forEach(([o,a,pt],i)=>{const x0=o.x;person(f,(i-2)*1.15,0,{...o,arms:a,ry:.38,y:.035,x:(g,q)=>{x0?.(g,q);if(pt)pint(g,.16,S-.28,.33)}})});const g=new T.Mesh(new T.PlaneGeometry(20,20),new T.ShadowMaterial({opacity:.28}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;scene.add(g);cam.position.set(0,3.6,10);cam.lookAt(0,.86,0);half=[2.85,1.1]}
 else{room();const t=view==='bar'?V(-3,1.35,-.2):view==='table'?V(2,1,.9):V(-.1,1.1,0);cam.position.copy(t).add(V(10,9.2,10));cam.lookAt(t);half=view==='room'?[7.5,5.8]:[2.6,1.75];scene.background=new T.Color('#25323a')}
 const t2=new T.PointLight(C.teal,view==='room'?2.2:2.2,3,1.8);if(view!=='cast'){t2.position.set(1,1.9,-3.2);scene.add(t2)}
 const a=W/H,h=Math.max(half[1],half[0]/a);cam.left=-h*a;cam.right=h*a;cam.top=h;cam.bottom=-h;cam.near=-20;cam.far=60;cam.updateProjectionMatrix();R.render(scene,cam);document.title='ok '+R.info.render.calls})();
