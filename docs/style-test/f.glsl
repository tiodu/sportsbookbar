#version 300 es
precision highp float;out vec4 O;uniform vec2 R,off;uniform float bar;
uniform vec3 skin,hairC,topC,innerC,scarfC,hatC,headR;uniform vec4 face,brow,misc;uniform vec3 lids;
// face: jowl, chin, noseLen, noseR | brow: yL,yR,tiltL,tiltR | misc: stache, hat, bodyW, scarf | lids: L,R,mouth
float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+1.),f.x),f.y),f.z);}
float sm(float a,float b,float k){float q=max(k-abs(a-b),0.)/k;return min(a,b)-q*q*k*.25;}
float ss(float a,float b,float k){return -sm(-a,b,k);}
float el(vec3 p,vec3 c,vec3 r){p-=c;float k=length(p/r);return k*(k-1.)/length(p/(r*r));}
float ca(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*t)-mix(r,s,t);}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 hd(vec3 p){p.xy=ro(-.07)*p.xy;p.yz=ro(.06)*p.yz;p.xz=ro(.22)*p.xz;return p;}
vec2 head(vec3 p){float J=face.x,sx=abs(p.x);vec3 q=vec3(sx,p.yz);
 float d=el(p,vec3(0,.08,0),headR);d=sm(d,length(q-vec3(headR.x*.52,-.46,.22))-.36*J,.34);d=sm(d,length(p-vec3(.02,-.78*headR.y,.32))-.26*face.y,.3);
 d=sm(d,el(q,vec3(.42,-.16,.6),vec3(.24,.17,.17)),.16);
 d=ss(d,length(q-vec3(.31,.13,.98))-.24,.18);
 d=sm(d,ca(p,vec3(-.52,.33+brow.x*.5,.6),vec3(-.1,.3+brow.x*.3,.77),.1,.11),.13);d=sm(d,ca(p,vec3(.52,.33+brow.y*.5,.6),vec3(.1,.3+brow.y*.3,.77),.1,.11),.13);
 vec3 tip=vec3(.07,-.2,.86+.26*face.z);float N=face.w;d=sm(d,ca(p,vec3(-.02,.24,.74),vec3(.085,.04,.9),.1,.125*N),.1);d=sm(d,ca(p,vec3(.085,.04,.88),tip,.12*N,.2*N),.08);d=sm(d,length(vec3(abs(p.x-.07),p.yz)-vec3(.17*N,-.24,.84+.1*face.z))-.115*N,.07);
 d=sm(d,max(el(q,vec3(headR.x*1.03,-.02,-.05),vec3(.13,.29,.2)),-el(q,vec3(headR.x*1.15,.0,.03),vec3(.09,.17,.1))),.07);
 d=ss(d,ca(q,vec3(.27,-.28,.97),vec3(.47,-.56,.72),.025,.02),.07);
 d=ss(d,abs(p.y-.68+.03*sin(p.x*7.))-.006+max(0.,sx-.4),.04);d=ss(d,abs(p.y-.56+.03*sin(p.x*6.+1.))-.006+max(0.,sx-.44),.04);
 float mo=lids.z,my=-.55-.09*mo*(1.-sx*sx*9.);
 if(misc.x<.5){d=sm(d,ca(q,vec3(0,-.63-.05*mo,.77),vec3(.2,-.6+.04*mo,.7),.075,.04),.07);d=sm(d,ca(q,vec3(0,-.49,.8),vec3(.22,-.52+.04*mo,.7),.055,.03),.06);d=ss(d,ca(q,vec3(0,-.555-.03*mo,.88),vec3(.29,-.56+.07*mo,.73),.02,.012),.03);}
 vec2 r=vec2(d,1);
 for(int i=0;i<2;i++){float s=i==0?-1.:1.,L=i==0?lids.x:lids.y;vec3 c=vec3(s*.3,.13,.62);float e=length(p-c)-.185;r=U(r,vec2(e,6));vec3 l=p-c;float up=max(length(l)-.212,-(l.y-L*.185-.05*l.x*s));float lo=max(length(l)-.205,l.y+.1);r=U(r,vec2(sm(up,sm(lo,d,.05),.035),1));
  float b=i==0?brow.x:brow.y,t=i==0?brow.z:brow.w;vec3 a=vec3(s*.12,.36+b*.7-t*.12,.87),z=vec3(s*.56,.38+b+t*.12,.66);float f=ca(p,a,z,.075,.045)-.03*n(vec3(p.x*30.,p.y*9.,p.z*9.));r=U(r,vec2(f,4));}
 float st=misc.x;if(st>.5&&st<1.5){float f=sm(ca(q,vec3(.04,-.4,1.0),vec3(.36,-.58,.88),.13,.13),ca(q,vec3(.36,-.58,.88),vec3(.62,-.86,.64),.12,.04),.08)-.045*n(vec3(q.x*7.,q.y*22.-q.x*14.,q.z*6.));r=U(r,vec2(f,4));}
 if(st>1.5){float f=max(d-.075-.05*n(p*11.),max(p.y+.3-.12*smoothstep(.3,.7,sx),-p.z+.0));f=max(f,-ca(q,vec3(0,-.56,.95),vec3(.2,-.54,.86),.05,.03));r=U(r,vec2(f,4));}
 float H=misc.y;
 if(H<1.5&&H>.5){vec3 c=p;c.xy=ro(.09)*c.xy;float f=el(c,vec3(.02,.78,-.1),vec3(1.02,.31,1.06));f=sm(f,el(c,vec3(0,.6,-.05),vec3(.86,.24,.9)),.08);f=sm(f,length(c-vec3(.02,1.06,-.1))-.05,.05);r=U(r,vec2(f-.012*n(c*vec3(26,26,26)),5));r=U(r,vec2(max(el(c,vec3(0,.52,.66),vec3(.62,.07,.46)),-c.z+.45),5));r=U(r,vec2(el(q,vec3(.76,.24,-.12),vec3(.15,.3,.42))-.04*n(p*18.),4));}
 if(H>1.5&&H<2.5){float f=max(el(p,vec3(0,.52,-.1),vec3(.86,.86,.93)),-(p.y-.62));f=sm(f,abs(length(vec2(p.x,(p.z+.04)))-.84)-.09+max(0.,abs(p.y-.7)-.12),.04);r=U(r,vec2(f-.018*sin(atan(p.x,p.z)*46.),5));}
 if(H>2.5&&H<3.5){float f=max(el(p,vec3(0,.16,-.16),vec3(headR.x+.12,.95,.93)),-(p.y-.5+.9*p.z*step(.0,p.z)-.42*sx));f=sm(f,length(p-vec3(.08,1.12,-.42))-.33,.08);r=U(r,vec2(f-.03*n(vec3(p.x*20.,p.y*5.,p.z*5.)),4));for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec3 g=p-vec3(s*.33,.06,.93);r=U(r,vec2(length(vec2(length(g.xy*vec2(.88,1.))-.25,g.z+.12*g.x*g.x))-.021,9));}r=U(r,vec2(ca(q,vec3(0,.1,.97),vec3(.08,.1,.94),.018,.018),9));}
 if(H>3.5){float f=max(el(p,vec3(0,.26,-.14),vec3(headR.x+.07,.94,.93)),-(p.y-.74+.5*p.z*step(.0,p.z)-.85*sx*sx+.09*sin(p.x*6.+.8)));f=min(f,el(q,vec3(headR.x*.95,.18,-.1),vec3(.1,.4,.42)));r=U(r,vec2(f-.045*n(vec3(p.x*9.,p.y*9.,p.z*4.)),4));}
 return r;}
float hand(vec3 p){float d=el(p,vec3(0),vec3(.27,.17,.3));for(int i=0;i<4;i++){float x=-.2+.135*float(i);d=sm(d,ca(p,vec3(x,0,.18),vec3(x*1.15,-.07,.47),.085,.07),.05);}return sm(d,ca(p,vec3(.22,.0,.0),vec3(.4,-.05,.25),.09,.075),.06);}
vec2 M(vec3 p){vec2 r=head(hd(p));float W=misc.z,sx=abs(p.x);vec3 q=vec3(sx,p.yz);
 r=U(r,vec2(ca(p,vec3(0,-1.35,-.2),vec3(0,-.5,-.06),.5,.44),1));
 float b=el(p,vec3(0,-2.35,-.2),vec3(1.32*W,1.05,.78));b=sm(b,el(p,vec3(0,-3.35,.12),vec3(1.3*W,1.35,1.08)),.5);b+=.022*sin(p.y*5.+p.x*3.+2.*n(p*2.));r=U(r,vec2(b,2));
 vec3 e=vec3(1.75*W,-2.95,.35);float a=sm(ca(q,vec3(1.18*W,-1.88,-.15),e,.42,.33),b,.25)+.018*sin(p.y*9.+p.x*4.);r=U(r,vec2(a,2));
 if(bar>.5){vec3 w=vec3(1.62,-3.3,1.45);r=U(r,vec2(ca(q,e,w,.27,.19),1));r=U(r,vec2(ca(q,e,mix(e,w,.22),.36,.35)+.02*sin(p.z*22.),2));vec3 f=vec3(sx-1.6,p.y+3.33,p.z-1.65);f.x=-f.x;r=U(r,vec2(hand(f),1));
  vec3 c=p-vec3(0,-3.72,1.9);float t=length(max(abs(c)-vec3(6.,.16,1.05),0.))-.07;r=U(r,vec2(t,8));
  vec3 g=p-vec3(-.55,-3.5,2.15);float gl=max(length(g.xz)-mix(.23,.3,clamp(g.y,0.,1.)),abs(g.y-.5)-.5);r=U(r,vec2(gl-.02,g.y>.84?11.:10.));
  vec3 z=p-vec3(.55,-3.44,1.85);z.xz=ro(.4)*z.xz;r=U(r,vec2(length(max(abs(z-vec3(0,.02*sin(z.x*9.)+.02*sin(z.z*13.),0))-vec3(.4,.03,.28),0.))-.025,12));}
 else{r=U(r,vec2(ca(q,e,vec3(1.35*W,-4.2,.7),.33,.3),2));}
 if(misc.w>.5){vec3 s=p-vec3(0,-1.18,.0);s.yz=ro(-.22)*s.yz;float f=length(vec2(length(s.xz*vec2(1,1.05))-.6,s.y))-.2-.03*n(p*9.);f=sm(f,ca(p,vec3(.3,-1.35,.62),vec3(.42,-2.5,.86),.19,.2),.08);r=U(r,vec2(f,3));}
 else{r=U(r,vec2(ca(q,vec3(.05,-1.52,.52),vec3(.42,-1.05,.3),.1,.13),2));}
 return r;}
vec3 N(vec3 p){vec2 e=vec2(.004,0);return normalize(vec3(M(p+e.xyy).x-M(p-e.xyy).x,M(p+e.yxy).x-M(p-e.yxy).x,M(p+e.yyx).x-M(p-e.yyx).x));}
float sh(vec3 o,vec3 d){float r=1.,t=.06;for(int i=0;i<34;i++){float k=M(o+d*t).x;r=min(r,9.*k/t);t+=clamp(k,.03,.3);if(r<.01||t>6.)break;}return clamp(r,0.,1.);}
vec3 bg(vec2 u){vec3 c=mix(vec3(.13,.07,.045),vec3(.3,.15,.075),exp(-1.*dot(u-vec2(-1.7,1.),u-vec2(-1.7,1.))*.28));if(bar<.5)return c*1.15+.03*n(vec3(u*3.,1));
 float sy=mod(u.y+.35,1.75),id=floor((u.y+.35)/1.75);float x=u.x+id*.17,k=floor(x/.36),fx=(fract(x/.36)-.5)*.36,R0=h(vec3(k,id,3.)),H0=.72+.35*R0;float w=sy<H0*.68?.125:mix(.125,.045,smoothstep(H0*.66,H0*.8,sy));
 if(sy<.09)c=vec3(.2,.095,.045);else if(abs(fx)<w&&sy<H0+.1&&R0>.08){vec3 b=R0<.3?vec3(.10,.2,.1):R0<.55?vec3(.42,.2,.05):R0<.75?vec3(.3,.07,.05):vec3(.45,.36,.17);c=b*(.45+.9*exp(-pow((fx+.05)/.03,2.))+.25);if(sy>.25&&sy<.5)c=mix(c,vec3(.6,.5,.33),.75);}
 return c*(.42+1.05*exp(-dot(u-vec2(-1.8,.9),u-vec2(-1.8,.9))*.2));}
void main(){vec2 u=(gl_FragCoord.xy+off-.5*R)/R.y;float z=bar>.5?5.7:4.55;vec3 ct=bar>.5?vec3(0,-1.42,0):vec3(0,-.66,0),o=ct+vec3(-.5,.75,12.);vec3 f=normalize(ct-o),r=normalize(cross(f,vec3(0,1,0))),v=cross(r,f);vec3 d=normalize(f*12.+(r*u.x+v*u.y)*z);
 float t=8.;vec2 m=vec2(1,0);for(int i=0;i<110;i++){m=M(o+d*t);if(m.x<.0015||t>16.)break;t+=m.x*.72;}
 vec3 c;vec2 bu=u*z+ct.xy;if(t>16.)c=bg(bu);else{vec3 p=o+d*t,g=N(p);float id=m.y;vec3 a=skin,hp=hd(p);float gl=.12,pw=18.;
 if(id<1.5){a=skin;float rd=exp(-7.*dot(hp-vec3(.08,-.2,1.1),hp-vec3(.08,-.2,1.1)))+.75*exp(-9.*pow(length(vec2(abs(hp.x)-.5,hp.y+.17)),2.))*step(.2,hp.z)+.5*step(headR.x*.95,abs(hp.x));a=mix(a,a*vec3(1.18,.55,.45),clamp(rd,0.,1.)*.75);a*=.86+.28*n(hp*7.);a=mix(a,a*vec3(.72,.62,.62),exp(-60.*pow(length(vec2(abs(hp.x)-.3,hp.y+.06))-.03,2.))*.55);if(misc.x<.5)a=mix(a,vec3(.5,.2,.17),smoothstep(.13,.05,length((vec2(hp.x,hp.y+.57))*vec2(.42,1.)))*step(.5,hp.z)*.5);gl=.3;pw=22.;}
 else if(id<2.5){a=topC;if(bar>.5){float ap=step(abs(p.x),.98+.1*sin(p.y*2.))*step(p.y,-2.3)*step(0.,p.z);ap=max(ap,step(abs(abs(p.x)-.72+.16*(p.y+1.7)),.1)*step(0.,p.z));a=mix(a*(.93+.07*step(.5,fract(p.x*4.5))),innerC,ap);}else{float L=smoothstep(.2+.42*(-1.25-p.y)*.35,.24+.42*(-1.25-p.y)*.35,abs(p.x));if(p.z>.1&&p.y<-1.3)a=mix(innerC,topC,L);if(p.z>.1&&abs(abs(p.x)-.3-.12*(-1.25-p.y))<.03)a*=.55;}a*=.82+.34*n(p*4.);}
 else if(id<3.5){float s=p.y>-1.5?atan(p.x,p.z)*2.6:p.y*3.4;a=mix(scarfC,vec3(.78,.68,.5),step(.5,fract(s)))*(.66+.55*n(p*11.))*(.9+.1*sin(p.x*60.+p.y*60.));}
 else if(id<4.5){a=hairC*(.62+.75*n(vec3(hp.x*24.,hp.y*7.,hp.z*7.)));}
 else if(id<5.5){a=hatC*(.72+.5*n(hp*17.))*(.86+.14*step(.5,fract(hp.x*5.))+.0);if(misc.y>1.5&&hp.y<.84)a=vec3(.68,.6,.46)*(.8+.3*n(hp*15.));}
 else if(id<6.5){vec3 s=vec3(sign(hp.x)*.3,.13,.62),l=normalize(hp-s);vec2 k=l.xy-vec2(-.12,-.06);float q=length(k);a=vec3(.8,.72,.6);a=mix(a,vec3(.75,.45,.38),smoothstep(.55,1.,length(l.xy)));a=mix(a,vec3(.2,.3,.32),smoothstep(.42,.38,q));a=mix(a,vec3(.02),smoothstep(.21,.17,q));gl=1.1;pw=90.;}
 else if(id<8.5){float w=n(vec3(p.x*1.2,p.y*9.,p.z*13.));a=mix(vec3(.2,.075,.035),vec3(.36,.15,.06),w);for(int i=0;i<4;i++){vec2 rc=vec2(-2.3+float(i)*1.27,1.9+.4*sin(float(i)*4.));a*=1.-.5*smoothstep(.03,.0,abs(length(p.xz-rc)-.29))*step(.3,n(p*3.+float(i)));}gl=.75;pw=34.;}
 else if(id<9.5){a=vec3(.6,.4,.15);gl=1.2;pw=40.;}else if(id<10.5){a=vec3(.035,.014,.01);gl=1.2;pw=60.;}else if(id<11.5)a=vec3(.8,.67,.46);else a=mix(vec3(.66,.6,.48),vec3(.4,.13,.1),step(.82,fract(p.x*2.6)));
 vec3 l=normalize(vec3(-.62,.75,.62)),l2=normalize(vec3(.95,.12,-.12));vec3 wn=normalize(g+.22*(vec3(n(p*6.),n(p*6.+9.),n(p*6.+17.))-.5));float k=dot(wn,l)*.5+.5,S=sh(p+g*.03,l),df=smoothstep(.42,.95,k)*mix(.32,1.,S);float ao=clamp(M(p+g*.22).x/.22,0.,1.)*.6+.4;
 c=a*(vec3(1.9,1.28,.74)*df+vec3(.2,.17,.24)*(.6+.4*g.y)*ao+vec3(.34,.15,.07)*max(0.,-g.y)*.7);float fr=pow(1.-max(0.,dot(g,-d)),2.5);c+=vec3(.1,.55,.52)*(.5*smoothstep(.1,.85,dot(wn,l2)))*(a+.12)+vec3(.1,.4,.38)*fr*step(0.,dot(g,l2))*.4;c+=gl*pow(max(0.,dot(reflect(-l,g),-d)),pw)*vec3(1.,.8,.52)*S;c*=.6+.4*ao;}
 c+=vec3(.16,.085,.03)*exp(-dot(bu-vec2(-2.4,1.9),bu-vec2(-2.4,1.9))*.22);c*=1.-.32*dot(u,u);c=c*1.22/(1.+c*.36);c=pow(max(c,0.),vec3(1./1.95));c=mix(c,c*c*(3.-2.*c),.62);float lu=dot(c,vec3(.3,.59,.11));c=mix(vec3(lu),c,1.1);O=vec4(clamp(c,0.,1.),1);}
