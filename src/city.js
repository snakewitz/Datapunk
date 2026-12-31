// Die Stadt vor dem Fenster: prozedurale Hochhäuser, Werbung, Verkehr, Kanal mit Spiegelung, Dunst und Regen.
// Alles liegt bei x < 0, das Fenster schaut nach -x. Straßenniveau ist y = GY. Marken und Motive sind erfunden.
import { ff, fit } from './wallart.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const GY = -20, WY = -21.4, ZC = 5, font = s => `700 ${s}px "Chakra Petch", sans-serif`;
let seed = 7; export const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, rr = (a, b) => a + (b - a) * R(), pick = a => a[Math.floor(R() * a.length)];

export const HASH = `float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }`;
export const HAZE = `${HASH}
uniform float uT,uFog,uFlash,uRain,uClear,uW; uniform vec3 uWc,uHz,uHh; uniform float uHk,uLit; // uHz, uHh: Tageszeit oben und am Horizont, uHk: Grunddunst, uLit: beleuchtete Zimmer. uW: Radius der Lichtwelle, wenn ein Viertel ans Netz geht
vec3 hazeCol(vec3 w){ float low=exp(-max(0.,w.y+${-GY}.)*.021); vec3 a=mix(vec3(.013,.012,.058),vec3(.040,.030,.118),low); a+=vec3(.17,.012,.125)*low*low*exp(-pow((w.z+18.)/70.,2.))+vec3(.0,.075,.095)*low*exp(-pow((w.z-62.)/38.,2.))+vec3(.11,.040,.016)*low*exp(-pow((w.z-120.)/45.,2.)); a=a*uHk+uHz+uHh*low; return a*(1.+uFog*.45)+vec3(.16,.17,.34)*uFlash*(.35+.65*low); }
vec3 haze(vec3 c,vec3 w){ float d=distance(w.xz,cameraPosition.xz),low=exp(-max(0.,w.y+${-GY}.)*.03),f=1.-exp(-pow(d*.0064*(1.+uFog*1.5),1.55-uFog*.35)); c=mix(c,vec3(dot(c,vec3(.32,.5,.18))),smoothstep(95.,360.,d)*.42); vec3 o=mix(c,hazeCol(w),clamp(f*(.60+.55*low),0.,.96)); return o+uWc*exp(-pow((d-uW)/(5.+uW*.12),2.))*(.05+.9*dot(o,vec3(.4,.4,.3))); }`;

const FACADE_V = `attribute vec4 aS; varying vec3 vW,vL,vN; flat varying vec3 vZ; flat varying vec4 vS;
void main(){ vec3 z=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vL=position*z; vZ=z; vN=normal; vS=aS; vec4 w=instanceMatrix*vec4(position,1.); vL.y=w.y-(${GY.toFixed(1)});
vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
// Nahe Fassaden: jedes Fenster ist ein echtes Zimmer, unten sind Läden, die Wand fängt das Licht der Schilder. Aus der Ferne reicht das einfache Muster.
export const DL = 14; export const NAH = `
uniform vec4 uDp[${DL}]; uniform vec3 uDc[${DL}];
vec3 dlicht(vec3 w,vec3 n){ vec3 s=vec3(0.); for(int i=0;i<${DL};i++){ vec3 d=uDp[i].xyz-w; float q=dot(d,d)/(uDp[i].w*uDp[i].w); if(q<6.) s+=uDc[i]*(max(0.,dot(n,normalize(d)))*.8+.2)*exp(-q*1.3)/(1.+q*2.); } return s/(1.+.5*max(s.r,max(s.g,s.b))); }
vec3 raum(vec2 o,vec2 cs,vec3 d,vec3 L,float k,float k2,float D){ // o: Punkt auf der Scheibe, cs: Raummaß, d: Blick, d.z zeigt hinein
  vec3 t=vec3(((d.x>0.?cs.x:0.)-o.x)/d.x,((d.y>0.?cs.y:0.)-o.y)/d.y,D/d.z); float m=min(t.x,min(t.y,t.z)); vec3 h=vec3(o,0.)+d*m; float q=distance(h,vec3(cs.x*.5,cs.y,D*.45)); vec3 c=L*(.10+.95/(1.+q*q*.55));
  if(m==t.z){ vec2 b=h.xy/cs; c*=.55+.6*h1(floor(b*vec2(4.,5.))+k*31.); if(abs(b.x-.5)<.2&&abs(b.y-.6)<.16) c=mix(c,vec3(.9,.35,.7)*k2+vec3(.05,.3,.5)*(1.-k2),.6); } else if(m==t.y) c*=d.y>0.?1.25:.35;
  vec2 s=o+d.xy*(D*.35/d.z); float mb=step(s.y,cs.y*(.18+.24*h1(vec2(floor(s.x*3.+k*20.),k*9.)))); return c*(1.-.85*mb); }
`;
const NAH_M = `
  float dst=distance(vW,cameraPosition),nah=uDn*(1.-smoothstep(80.,165.,dst));
  if(nah>.01){ vec3 V=normalize(vW-cameraPosition),n=vN; float gr=vn(p*.9+s*7.); vec3 lam=dlicht(vW,n),amb=vec3(.030,.026,.066)+glow*.20*exp(-vL.y*.05)+(uHz+uHh)*.8+vec3(.3,.35,.7)*uFlash*.3; vec3 cn;
    if(abs(vN.y)<.5){
#ifdef CYL
      vec3 T=vec3(-n.z,0.,n.x);
#else
      vec3 T=abs(n.x)>.5?vec3(0.,0.,1.):vec3(1.,0.,0.);
#endif
      vec3 d=vec3(dot(V,T),V.y,max(.03,-dot(V,n))); float ed=hs.x-abs(p.x); vec3 alb=mix(mix(vec3(.24,.21,.33),vec3(.17,.23,.32),fract(s*5.1)),vec3(.34,.20,.22),step(.86,fract(s*11.3))); alb*=(.60+.5*gr)*(.72+.35*vn(vec2(p.x*4.,p.y*.3)+s));
      vec2 cs=vec2(cz.x*2.,cz.y),u=vec2(qz.x*.5,qz.y),ii=floor(u),g=fract(u)*cs; float br=h1(vec2(ii.x,s*17.)); vec4 r4=vec4(.08+.10*step(.6,br),.15,.92-.10*step(.6,br),.86); float lad=0.; if(st>2.5&&st<3.5) r4.xz=vec2(.02,.98); if(vL.y<4.8){ lad=1.; cs=vec2(5.4+fract(s*9.7)*2.,4.8); ii=vec2(floor(p.x/cs.x),-7.); g=vec2(fract(p.x/cs.x)*cs.x,vL.y); r4=vec4(.05,.03,.95,.70); }
      vec2 a=r4.xy*cs,b=r4.zw*cs; vec2 w2=max(a-g,g-b); float e=max(w2.x,w2.y); if(ed<.45) e=max(e,.45-ed); float aa=max(fwz.x*cs.x,.004); float k1=h1(ii*1.7+s*31.),k2=h1(ii+s*9.),an; vec3 L;
      if(lad>.5){ an=step(.16,h1(ii+s*3.)); L=mix(pal(k1),vec3(1.,.74,.48),.35)*1.15; } else { float rr=h1(ii+s*57.); an=step(rr,min(.78,raz*1.25+.16)); L=pal(mix(k1,fract(s*3.7),.45))*(.34+1.2*pow(k2,2.2)); }
      alb*=1.-.45*smoothstep(.05,.015,abs(g.y-.03))-.30*smoothstep(.035,.01,min(g.x,cs.x-g.x)); cn=alb*(amb*1.6+lam*1.25)+alb*L*an*exp(-max(0.,e)*2.6)*.55;
      if(lad>.5&&g.y>b.y+.12&&g.y<4.55&&ed>.45){ float z=smoothstep(.10,.0,abs(abs(g.y-3.98)-.42)); cn+=pal(h1(ii+s*71.))*an*(z*1.5+.10+.25*step(.45,vn(vec2(g.x*5.,s*40.+ii.x)))*step(abs(g.y-3.98),.2)); }
      vec3 fr=alb*(amb+lam)*.55+vec3(.006); cn=mix(cn,fr,smoothstep(.09+aa,.09,e));
      if(e<aa){ vec2 o=g+d.xy/d.z*.12; vec2 w3=max(a-o,o-b); vec3 rm; if(max(w3.x,w3.y)>0.) rm=alb*(amb+lam)*.5+L*an*.12; else {
          if(an>.5){ rm=raum(o,cs,d,L,k1,k2,lad>.5?4.6:2.8); if(lad>.5){ vec2 sh=o+d.xy*(3.6/d.z); vec2 q3=sh*vec2(5.5,2.3),q2=floor(q3); float bl=1.-smoothstep(.02,.055,fwz.x*cz.x); vec3 wa=rm*.35+pal(h1(q2+k1*9.))*.34*step(.3,h1(q2+3.))*step(.12,fract(q3.x))*smoothstep(.95,.7,fract(q3.y)); if(sh.y<3.) rm=mix(rm*.72,wa,.8*bl); } else if(k2>.55&&g.y>cs.y*(.35+.4*fract(k1*7.))) rm=mix(rm,L*.42,.35+.55*step(.4,fract(g.y*7.))*(1.-smoothstep(.02,.06,fwz.y))); }
          else rm=vec3(.004,.005,.014); vec3 rf=reflect(V,n); rm+=hazeCol(vW+rf*70.)*(.20+.8*pow(1.-d.z,4.)); rm+=dlicht(vW+rf*9.,-rf)*.05; float mu=min(abs(g.x-cs.x*.5),lad>.5?abs(g.y-2.6):9.); rm=mix(rm,fr*.5,smoothstep(.035+aa,.025,mu)*(st>2.5&&st<3.5&&lad<.5?0.:1.)); }
        cn=mix(rm,cn,smoothstep(-aa,aa,e)); }
      if(st>.5&&st<1.5&&lad<.5){ float l=abs(fract(p.x/7.5)-.5)*7.5; cn+=mix(vec3(.5,.85,1.),glow,.5)*(smoothstep(.16,.05,l)*1.1+exp(-l*3.)*.10)*(.6+.4*step(.3,h1(vec2(floor(p.x/7.5),s)))); }
      if(st>1.5&&st<2.5) cn+=glow*(2.1*smoothstep(.36,.12,ed)+.25*exp(-ed*1.6));
    } else { // Dach: Kies, Pfützen, Brüstung mit Lichtkante
      vec2 h=vL.xz; vec2 ez=vZ.xz*.5-abs(h);
#ifdef CYL
      float rd=vZ.x*.5-length(h);
#else
      float rd=min(ez.x,ez.y);
#endif
      float pf=smoothstep(.42,.62,vn(h*.4+s*9.)); vec3 alb=vec3(.16,.14,.22)*(.6+.5*vn(h*3.))*(1.-.4*smoothstep(.06,.02,min(abs(fract(h.x/3.)-.5),abs(fract(h.y/3.)-.5))*3.)); alb=mix(alb,vec3(.24,.21,.32),smoothstep(.55,.5,rd)); vec3 rf=reflect(V,normalize(vec3((vn(h*2.6+uT*.35)-.5)*.1,1.,(vn(h*2.6-uT*.3+9.)-.5)*.1)));
      cn=alb*(amb*1.5+lam*1.3)+hazeCol(vW+rf*80.)*pf*(.25+.75*pow(1.-max(0.,-V.y),3.))*.9+step(.35,fract(s*17.))*glow*(1.6*smoothstep(.16,.08,abs(rd-.3))+.16*exp(-rd*1.1)); }
    c=mix(c,cn,nah); }
`;
const FACADE_F = `varying vec3 vW,vL,vN; flat varying vec3 vZ; flat varying vec4 vS; uniform float uDn;
${HAZE}
vec3 pal(float k){ return k<.30?vec3(1.,.52,.20):k<.62?vec3(.25,.66,1.):k<.78?vec3(.75,.88,1.):k<.92?vec3(1.,.16,.58):vec3(.12,1.,.85); }
${NAH}
void main(){
  float s=vS.x,st=vS.y; vec2 p,hs;
#ifdef CYL
  p=vec2(atan(vN.z,vN.x)*vZ.x*.5,vL.y); hs=vec2(99.);
#else
  p=abs(vN.x)>.5?vec2(vL.z,vL.y):vec2(vL.x,vL.y); hs=vec2(abs(vN.x)>.5?vZ.z:vZ.x,0.)*.5;
#endif
  float dim=1.,raz=0.; vec2 cz=vec2(1.),qz=vec2(0.),fwz=vec2(1.);
  vec3 glow=mix(vec3(1.,.10,.45),vec3(.05,.75,1.),vS.w), c=vec3(.0075,.011,.021)*(.7+.6*h1(floor(p*vec2(.35,.09))+s));
  c+=glow*.16*exp(-vL.y*.075)+glow*.010+(uHz*1.6+uHh*max(0.,-vN.x)*.9)*(.5+.5*h1(floor(p*vec2(.35,.09))+s));
  if(abs(vN.y)<.5){
    vec2 cell=vec2(.95+fract(s*7.3)*1.1,st>2.5&&st<3.5?3.2:1.9+fract(s*3.1)*.6),q=p/cell,id=floor(q),f=fract(q),fw=fwidth(p/cell);
    float det=1.-smoothstep(.3,1.05,max(fw.x,fw.y)), row=step(.87,h1(vec2(id.y,s*91.))), blk=h1(floor(id/vec2(5.,4.))+s*13.), ra=vS.z*(.15+1.5*blk*blk)+row*.45, r=h1(id+s*57.);
    vec2 m=smoothstep(vec2(.1,.16)-fw,vec2(.1,.16)+fw,f)*(1.-smoothstep(vec2(.9,.84)-fw,vec2(.9,.84)+fw,f));
    if(st>2.5&&st<3.5) m.x=1.; cz=cell; qz=q; fwz=fw;
    ra*=uLit; raz=ra; float win=m.x*m.y, k=h1(id*1.7+s*31.), b=.10+1.7*pow(h1(id+s*9.),4.);
    float mull=1.-.55*smoothstep(.07,.03,abs(f.x-.5)); // Fensterkreuz und Deckenlicht im Zimmer
    vec3 w=pal(mix(k,fract(s*3.7),.45))*b*(.45+.9*f.y)*mull, lit=w*step(r,ra)+vec3(.006,.012,.026)*(1.+f.y);
    c+=mix(vec3(.42,.56,.80)*ra*.15,lit*win,det);
    if(st>.5&&st<1.5){ float l=abs(fract(p.x/7.5)-.5)*7.5,w2=max(.13,fwidth(p.x)); c+=mix(vec3(.5,.85,1.),glow,.5)*smoothstep(w2*1.6,w2*.4,l)*.9*(.6+.4*step(.3,h1(vec2(floor(p.x/7.5),s)))); }
    if(st>1.5&&st<2.5){ float e=hs.x-abs(p.x),w2=max(.22,fwidth(p.x)*1.2); c+=glow*2.1*smoothstep(w2*1.7,w2*.5,e); }
  } else c+=glow*.01;
${NAH_M}  gl_FragColor=vec4(haze(c*dim,vW),1.);
}`;
// Werbung: Motive aus einem Atlas. aR = x, y, Breite, Höhe im Atlas; aP = Seed, Art, Helligkeit, Wiederholung
const SCREEN_V = `attribute vec4 aR,aP; varying vec2 vU; varying vec4 vR,vP; varying vec3 vW; varying vec2 vZ;
void main(){ vU=uv; vR=aR; vP=aP; vZ=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz)); vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);
vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const SCREEN_F = `uniform sampler2D uA; varying vec2 vU; varying vec4 vR,vP; varying vec3 vW; varying vec2 vZ;
${HAZE}
vec3 ad(vec2 u,float n){ vec2 dx=dFdx(vU)*vR.zw*vec2(vP.w,1.),dy=dFdy(vU)*vR.zw*vec2(vP.w,1.); u=clamp(u,.004,.996); vec2 o=vR.xy; if(vP.y>.5&&vP.y<1.5) o.x=mod(vR.x+vR.z*n*3.,1.); return textureGrad(uA,o+u*vR.zw,dx,dy).rgb; }
void main(){ float s=vP.x,k=vP.z; vec2 u=vec2(fract(vU.x*vP.w+(vP.w>1.?uT*.02:0.)),vU.y);
  float n=floor(uT*.11+s*9.),ph=fract(uT*.11+s*9.),gl=smoothstep(.965,.98,ph);
  if(vP.y>1.5&&vP.y<2.5) u.y=fract(u.y+uT*.025+s);
  u.x+=gl*(h1(vec2(floor(u.y*22.),floor(uT*14.)))-.5)*.35; vec3 c=ad(fract(u),n); c=mix(c,c.gbr,gl*.6);
  vec2 px=vU*vZ*vec2(vP.w>1.?3.:1.,1.)*3.2,fw=fwidth(px); float led=mix(1.,.55+.9*smoothstep(.5,.15,length(fract(px)-.5)),1.-smoothstep(.2,.6,max(fw.x,fw.y)));
  c*=led*(.93+.07*sin(vU.y*vZ.y*5.-uT*7.)); c=c*c*.6+c*.75;
#ifdef ADD
  float a=1.; if(vP.y>2.5&&vP.y<3.5) a=smoothstep(1.,.35,vU.y)*(.75+.25*sin(uT*2.3+vU.y*30.))*.8; else a=(h1(vec2(floor(uT*11.),s))>.985?.35:1.);
  float d=distance(vW.xz,cameraPosition.xz); gl_FragColor=vec4(c*k*a*exp(-pow(d*.0036,1.7)),1.);
#else
  gl_FragColor=vec4(haze(c*k,vW),1.);
#endif
}`;
// Struktur für alles, was nah vor dem Fenster steht: Plattenfugen, Schlieren, Nieten, und Leuchtleisten aus einzelnen Stücken. Ab 75 m bleibt sie aus
export const FEIN = `float fein(vec3 w,vec3 n,float e){ vec3 a=abs(n); vec2 p=a.y>.6?w.zx:a.x>a.z?w.zy:w.xy; float q=(w.x+w.y+w.z)/2.6,fq=fwidth(q),k=1.-smoothstep(30.,75.,distance(w,cameraPosition)); vec2 g=p/vec2(2.6,1.3); vec2 fw=min(fwidth(g),vec2(.3)); if(k<=0.) return 1.; if(e>1.2) return mix(1.,.86+.2*sin(q*21.)*0.-.62*smoothstep(.030+fq,.012,abs(fract(q)-.5)),k);
  g.x+=.5*mod(floor(g.y),2.); vec2 f=abs(fract(g)-.5); float h=h1(floor(g)),s=1.-.6*max(smoothstep(.488-fw.x,.5,f.x),smoothstep(.478-fw.y,.5,f.y)); vec2 r=(.5-f)*vec2(2.6,1.3)-.12; s*=1.-.45*smoothstep(.035,.02,length(r))*(1.-smoothstep(.01,.03,fw.x)); return mix(1.,s*(.70+.42*vn(p*1.4+h*5.)+.22*vn(vec2(p.x*7.,p.y*.6)))*(.78+.42*h),k); }`;
// Einfache Bauteile: Farbe je Ecke, aE > 0 leuchtet selbst
const PROP_V = `attribute vec3 color; attribute float aE; varying vec3 vC,vW,vN; varying float vE; void main(){ vC=color; vE=aE; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const PROP_F = `varying vec3 vC,vW,vN; varying float vE; ${HAZE}${FEIN}
void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 l=vec3(.05,.07,.13)+vec3(.95,.10,.5)*pow(max(0.,dot(n,normalize(vec3(-.7,.05,-.7)))),1.5)*.5+vec3(.05,.6,.9)*max(0.,dot(n,normalize(vec3(-.5,.25,.85))))*.45+vec3(.15,.3,.6)*max(0.,n.y)*.22;
  vec3 v=normalize(cameraPosition-vW); l+=vec3(.3,.5,1.)*pow(1.-abs(dot(n,v)),4.)*.35; gl_FragColor=vec4(haze((vE>0.?vC*vE:vC*l)*fein(vW,n,vE),vW),1.); }`;
const GROUND_F = `varying vec3 vW; ${HAZE}
void main(){ vec2 p=vW.xz; vec2 g=vec2(24.,21.),q=p/g,id=floor(q),f=abs(fract(q)-.5)*g; vec2 e=g*.5-f; float rx=smoothstep(4.2,3.6,e.x),rz=smoothstep(4.2,3.6,e.y),road=max(rx,rz);
  vec3 c=vec3(.010,.013,.022)*(.6+vn(p*.6)); float wet=vn(p*.23)*vn(p*1.1+7.); vec3 sh=mix(vec3(1.,.25,.6),vec3(.1,.8,1.),h1(id)); c+=sh*(1.-road)*.10*smoothstep(3.,7.,min(e.x,e.y)<6.?6.:0.); c+=sh*exp(-abs(min(e.x,e.y)-4.6)*1.1)*(.25+wet);
  vec2 l=abs(fract(p/vec2(12.,10.5))-.5); c+=vec3(1.,.72,.38)*road*exp(-dot(l,l)*26.)*.5;
  float a=fract(p.x/9.+uT*.5*(fract(p.y/g.y)>.5?1.:-1.)+h1(vec2(id.y))),b=fract(p.y/9.+uT*.45*(fract(p.x/g.x)>.5?1.:-1.)+h1(vec2(id.x,3.)));
  c+=rz*(1.-rx)*smoothstep(.12,.0,abs(a-.5))*smoothstep(1.1,.4,abs(e.y-1.8))*(fract(p.y/g.y)>.5?vec3(2.4,.25,.12):vec3(2.,1.9,1.5));
  c+=rx*(1.-rz)*smoothstep(.12,.0,abs(b-.5))*smoothstep(1.1,.4,abs(e.x-1.8))*(fract(p.x/g.x)>.5?vec3(2.4,.25,.12):vec3(2.,1.9,1.5));
  c*=mix(.22,1.,smoothstep(28.,85.,distance(vW.xz,cameraPosition.xz)));
  gl_FragColor=vec4(haze(c,vW),1.); }`;
// Kanal: ein echtes Spiegelbild (WaterMirror in light.js), von Wellen gebrochen. Neigt sich die Welle zum Betrachter hin oder weg, wandert das Bild
// weit nach oben und unten, zur Seite kaum. So entstehen die langen Lichtstreifen. uWr: Spiegelbild, uWm: Lage im Bild, uWk: an oder aus, uWz: Zoom
const WATER_V = 'uniform mat4 uWm; varying vec3 vW; varying vec4 vR; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vR=uWm*(uPl*w); gl_Position=projectionMatrix*viewMatrix*w; }';
const WATER_F = `varying vec3 vW; varying vec4 vR; uniform sampler2D uWr; uniform float uWk; uniform vec2 uWz; ${HAZE}
float wave(vec2 p,float far){ return vn(p*vec2(.34,.16)+vec2(uT*.22,uT*.11))*1.5+vn(p*vec2(.95,.52)-vec2(uT*.34,uT*.2)+4.)*.62+(vn(p*vec2(2.5,1.5)+vec2(uT*.7,-uT*.45))*.21+vn(p*vec2(5.7,4.1)-vec2(uT*.9,uT*1.1))*.065)*(1.-far); }
vec2 drops(vec2 p){ vec2 s=vec2(0.); for(int k=0;k<2;k++){ vec2 q=p*(1.1+float(k)*.7)+float(k)*17.3,i=floor(q); float r=h1(i+float(k)*5.),t=uT*(.7+r*.5)+r*9.,a=fract(t),n=floor(t); vec2 o=fract(q)-.5-(vec2(h1(i+n+2.),h1(i+n+8.))-.5)*.4; float l=length(o); s+=o/max(l,.02)*sin((l-a*.42)*46.)*smoothstep(.07,.0,abs(l-a*.42))*(1.-a)*step(.45,h1(i+n)); } return s; }
void main(){ vec2 p=vW.xz; vec3 v=cameraPosition-vW; float d=length(v),el=max(.0,v.y/d),far=smoothstep(14.,70.,d); vec2 e=vec2(.07+d*.004,0.); float h=wave(p,far); vec2 g=(vec2(wave(p+e.xy,far),wave(p+e.yx,far))-h)/e.x; if(uRain>.02) g+=drops(p)*uRain*.55*smoothstep(26.,6.,d);
  vec2 f=v.xz/max(.01,length(v.xz)); float a=dot(g,f),b=dot(g,vec2(-f.y,f.x)); vec2 u=vR.xy/vR.w; float st=mix(.016,.040,far); vec3 r=vec3(0.); float sw=0.;
  if(uWk>0.) for(int i=-5;i<=5;i++){ float x=float(i)*.2,w=exp(-x*x*2.4); vec2 q=u+vec2(b*(.012+.05*el)*(1.+x*.6),a*.042+x*st)*uWz; r+=textureLod(uWr,clamp(q,.002,.998),.6+1.5*far).rgb*w; sw+=w; } r/=max(sw,.001);
  float fr=.20+.80*pow(1.-clamp(el+a*.05,0.,1.),3.2); vec3 c=vec3(.0035,.0075,.019)+vec3(.010,.022,.045)*smoothstep(.9,2.1,h)*(1.-far*.6); c+=hazeCol(vW)*.10; gl_FragColor=vec4(mix(c,haze(c,vW),.7)+min(r,vec3(5.))*fr*.92*uWk,1.); }`;
const SKY_F = `varying vec3 vD; uniform vec4 uSun; uniform vec3 uSunC; ${HAZE}
void main(){ vec3 d=normalize(vD); float y=max(0.,d.y); vec2 p=d.xz/(y+.16); float n=0.,a=.55; vec2 q=p*1.1+vec2(uT*.006,uT*.012); for(int i=0;i<4;i++){ n+=a*vn(q); q=q*2.13+3.7; a*=.5; }
  vec3 w=vec3(d.x,${GY}.+y*230.,d.z*300.+${ZC.toFixed(1)}),c=mix(hazeCol(w),vec3(.010,.008,.046)+uHz,smoothstep(0.,.62,y)); float cl=smoothstep(.42,.95,n);
  c=mix(c,vec3(.040,.026,.085)+uHz*1.2+uHh*(.25+.9*exp(-y*4.))+vec3(.13,.018,.095)*exp(-y*3.5),cl*.75*(1.-.7*uClear)*smoothstep(.02,.2,y)); c+=vec3(.42,.44,.85)*uFlash*(.25+cl);
  if(uSun.w>0.){ float q=max(0.,dot(d,uSun.xyz)); c+=uSunC*(pow(q,5.)*.10+pow(q,60.)*.30+smoothstep(.9975,.9985,q)*2.4*smoothstep(-.02,.03,d.y))*uSun.w*(1.-cl*.7); }
  if(uClear>.01){ vec2 g=vec2(atan(d.z,-d.x),d.y)*90.,i=floor(g); float k=h1(i); vec2 o=fract(g)-.5-(vec2(h1(i+3.),h1(i+9.))-.5)*.6; c+=mix(vec3(.6,.75,1.),vec3(1.,.8,.9),h1(i+5.))*step(.86,k)*smoothstep(.16,.02,length(o))*(.5+.5*sin(uT*(1.+k*3.)+k*50.))*uClear*smoothstep(.12,.5,y)*(1.-cl);
    float m=distance(d,normalize(vec3(-.80,.40,-.17))); c+=(vec3(1.,.86,.92)*smoothstep(.075,.071,m)*(.55+.45*vn(d.zy*34.))*1.3+vec3(.20,.07,.22)*exp(-m*7.))*uClear; }
  gl_FragColor=vec4(c,1.); }`;
// Verkehr: aL = Bahn (x, y), Tempo, Phase. Schwebende Autos fahren gerade, auf der Hochstraße folgen sie der Kurve.
const ROAD = `float roadX(float z){ return -27.+5.*sin(z*.022+.6)+1.5*sin(z*.061); }`, roadX = z => -27 + 5 * Math.sin(z * .022 + .6) + 1.5 * Math.sin(z * .061);
const CAR_V = `attribute vec4 aL; attribute vec3 color; attribute float aE; attribute vec2 aK; varying vec3 vC,vW; varying float vE; uniform float uT; ${ROAD}
void main(){ float L=340.,z=mod(aL.w+uT*aL.z,L)-L*.5+${ZC.toFixed(1)}; vec3 p=position*aK.x; if(aE>.3&&aE<.6) p*=aK.y; float fl=1.-aK.y; if(aE>2.){ p.z*=1.+fl*.12; p.y+=(p.y-.5*aK.x)*fl*1.6; } if(aL.z<0.) p.z=-p.z,p.x=-p.x; vec4 w=vec4(p.x+aL.x,p.y+aL.y,p.z+z,1.); if(aK.y>.5){ w.x+=roadX(w.z); } else { w.y+=sin(uT*.6+aL.w)*.5; } vC=color; vE=aE*(aE>2.?1.+fl:1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const CAR_F = `varying vec3 vC,vW; varying float vE; ${HAZE} void main(){ gl_FragColor=vec4(haze(vC*(vE>.3&&vE<.6?.16:max(.05,vE)),vW),1.); }`;
// Dunst und Dampf: weiche Flächen, die dem Fenster zugewandt sind. aM = Mitte, Größe; aC = Farbe, Tempo
const MIST_V = `attribute vec4 aM,aC; varying vec2 vU; varying vec4 vC; varying float vS; uniform float uT;
void main(){ vU=position.xy; vC=aC; vS=aM.w; float k=fract(uT*aC.w+aM.z*.37); vec3 c=aM.xyz; vec2 z=vec2(aM.w*2.2,aM.w); if(aC.w>0.){ c.y+=k*aM.w*2.2; z=vec2(aM.w*(.5+k)); vC.rgb*=sin(k*3.14); } else c.z+=sin(uT*.03+aM.z)*8.; gl_Position=projectionMatrix*viewMatrix*vec4(c+vec3(0.,position.y*z.y,position.x*z.x),1.); }`;
const MIST_F = `varying vec2 vU; varying vec4 vC; varying float vS; ${HAZE} void main(){ float d=1.-length(vU); if(d<=0.) discard; float n=vn(vU*2.6+vec2(uT*.05,vS))*.6+vn(vU*6.-vec2(uT*.07,0.))*.4; gl_FragColor=vec4(vC.rgb*smoothstep(0.,.8,d)*smoothstep(.2,.9,n),1.); }`;
const RAIN_V = `attribute float aE; varying float vA; uniform float uT; uniform vec4 uRoom; void main(){ vec3 p=position; float in_=1.,s=9.+fract(p.x*7.7)*4.; p.y=mod(p.y-uT*s,16.)-9.+aE*(.32+.02*-p.x); p.z+=aE*.03; float a=exp(p.x*.09); if(uRoom.w>.5&&fract(p.x*13.7)>.5){ p.x=-p.x*1.-.5; if(p.x>-.05&&p.x<uRoom.x+.05&&p.y<uRoom.y+.04&&p.z>-.05&&p.z<uRoom.z+.05) in_=0.; } vA=in_*(1.-aE)*.7*a; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const RAIN_F = `varying float vA; uniform float uRain,uFlash; void main(){ gl_FragColor=vec4((vec3(.42,.40,.74)*.55+vec3(1.,1.1,1.6)*uFlash)*vA*uRain,1.); }`;
const GLASS_F = `uniform samplerCube uC; uniform float uT,uRain,uFlash; varying vec3 vW; ${HASH}
vec3 run(vec2 U,float t){ vec2 a=vec2(5.,1.6),u=U*a; float c=floor(u.x); u.y+=t*(.10+.22*h1(vec2(c,2.)))+h1(vec2(c,5.))*9.; vec2 i=floor(u),f=fract(u)-.5; float n=h1(i); if(n>.5) return vec3(0.); float x=(n-.25)*1.3+sin(U.y*17.+n*40.)*.06,tt=t*(.5+n)+n*40.,y=-sin(tt+sin(tt+sin(tt)*.5))*.38; vec2 p=(f-vec2(x,y))/a; float r=.0085+n*.009,m=smoothstep(r,r*.55,length(p*vec2(1.,.8)));
  float tr=smoothstep(.004,.0015,abs(p.x))*step(0.,f.y-y)*smoothstep(.5,y,f.y)*.28; vec2 q=vec2(p.x,(fract(U.y*26.)-.5)/26.); float b=smoothstep(.0048,.002,length(q))*step(0.,f.y-y)*smoothstep(.5,y,f.y); return vec3(p*m/r+q*b/.005,max(max(m,b),tr)); }
vec3 dots(vec2 U,float s,float t){ vec2 u=U*s,i=floor(u),f=fract(u)-.5; float n=h1(i+s),k=fract(n*31.+t*.045*(.4+n)); vec2 p=f-(vec2(h1(i+3.),h1(i+7.))-.5)*.6; float r=.06+.17*fract(n*91.),m=smoothstep(r,r*.55,length(p))*step(.45,n)*smoothstep(1.,.75,k)*smoothstep(0.,.03,k); return vec3(p*m/r,m); }
void main(){ vec2 U=vW.zy; vec3 d=run(U,uT); if(d.z<.3){ vec3 e=dots(U,24.,uT); if(e.z<.05) e=dots(U+.37,46.,uT); if(e.z>d.z) d=e; }
  vec3 v=normalize(vW-cameraPosition); float g=pow(1.-abs(v.x),4.); vec3 r=normalize(vec3(-max(.25,abs(v.x)),-v.y*.8+d.y*.9+.12,v.z*.6+d.x*.9)); vec3 c=textureCube(uC,vec3(-r.x,r.yz)).rgb*1.15+vec3(.5,.7,1.)*pow(max(0.,d.y*.8-d.x*.3),4.)*.35; float a=d.z*.62*mix(.35,1.,min(1.,uRain)); c=max(c,vec3(.085,.060,.150)*(.5+d.y)); c+=vec3(.5,.55,1.)*uFlash*.5;
  gl_FragColor=vec4(mix(vec3(.10,.16,.28)*.5,c,a),max(a,g*.16+.012)); }`;

// ---------- Werbemotive ----------
function atlas() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 4096; const x = cv.getContext('2d'); x.scale(2, 2); const P = '#ff2f6d', C = '#12dfff', Y = '#ffd92e', K = '#07060f', W = '#f6f2ff', G = '#3dff9e', V = '#8d3bff', O = '#ff7a1f';
  let CW = 236; const cell = (i, land, f) => { CW = land ? 484 : 236; const w = land ? 512 : 256, h = land ? 256 : 512, cx = land ? i % 4 * 512 : i % 8 * 256, cy = land ? 1024 + Math.floor(i / 4) * 256 : Math.floor(i / 8) * 512; x.save(); x.beginPath(); x.rect(cx, cy, w, h); x.clip(); x.translate(cx, cy); f(w, h); x.restore(); };
  const bg = (a, b, w, h, d) => { const g = x.createLinearGradient(0, 0, d ? w : 0, h); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h); }, T = (t, X, Y2, s, c, mw = CW, face = 'jp') => { x.textAlign = 'center'; fit(x, t, face, s, Math.min(mw, CW)); x.fillStyle = c; x.fillText(t, X, Y2); }, disc = (X, Y2, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(X, Y2, r, 0, 7); x.fill(); }, path = (d, c, lw) => { const p = new Path2D(d); if (lw) { x.strokeStyle = c; x.lineWidth = lw; x.lineCap = x.lineJoin = 'round'; x.stroke(p); } else { x.fillStyle = c; x.fill(p); } };
  const dots = (w, h, c, s = 14) => { x.fillStyle = c; for (let i = 0; i < w; i += s) for (let j = 0; j < h; j += s) { x.beginPath(); x.arc(i + (j / s % 2) * s / 2, j, s * .42 * j / h, 0, 7); x.fill(); } }, neon = (t, X, Y2, s, c, mw = CW, face = 'tilt') => { x.textAlign = 'center'; x.lineJoin = 'round'; s = fit(x, t, face, s, mw); const fl = face === 'ink' || face === 'tilt' || face === 'script' || face === 'lines'; x.shadowColor = c; x.shadowBlur = 48; x.strokeStyle = x.fillStyle = c; x.lineWidth = s * .06; if (fl) { x.fillText(t, X, Y2); x.fillText(t, X, Y2); x.shadowBlur = 0; x.globalAlpha = .6; x.fillStyle = '#fff'; x.fillText(t, X, Y2); x.globalAlpha = 1; } else { x.strokeText(t, X, Y2); x.shadowBlur = 0; x.strokeStyle = '#fff'; x.lineWidth = s * .018; x.strokeText(t, X, Y2); } }, vert = (t, w, h, c, s) => [...t].forEach((l, i) => T(l, w / 2, h * (i + .82) / t.length, s, c));
  const waves = (w, h, cols, n = 26) => { for (let i = 0; i < n; i++) { x.strokeStyle = cols[i % cols.length]; x.globalAlpha = .35 + .5 * R(); x.lineWidth = 4 + R() * 16; x.beginPath(); const o = R() * 6, a = h * (.1 + R() * .16), y = R() * h; for (let j = 0; j <= w; j += 12) x.lineTo(j, y + Math.sin(j / w * 5 + o) * a + Math.sin(j / w * 11 + o) * a * .3); x.stroke(); } x.globalAlpha = 1; };
  const face = (X, Y2, s, skin, hair, vis) => { x.save(); x.translate(X, Y2); x.scale(s, s); path('M-70 90C-120 10-96-112 0-112S118 10 74 92L96 170H-96z', hair); path('M-52-20C-52-76 52-76 52-20 52 40 26 84 0 92-26 84-52 40-52-20z', skin); path('M-22 88L-26 150H26L22 88 0 100z', skin); path('M-58-26C-40-92 30-96 58-26 20-58-14-54-58-26z', hair); path('M-50-10H50L44 14H8L0 4-8 14H-44z', vis); path('M-16 56C-8 48-3 53 0 54 3 53 8 48 16 56 8 68-8 68-16 56z', '#e0103f'); path('M-34 26L-40 58M34 26L40 58', vis, 4); x.restore(); };
  // Hochkant
  [[(w, h) => { bg('#ff2f6d', '#3a0f6e', w, h); disc(128, 190, 112, '#ffd92e'); dots(w, h, 'rgba(20,6,50,.45)'); face(128, 260, 1.25, '#ffe3da', '#160a2c', C); T('Kira', 128, 486, 118, W, 230, 'tag'); T('夢', 214, 66, 58, '#ffd92e', 90, 'brush'); }], [(w, h) => { bg(K, '#1a0616', w, h); x.shadowColor = P; x.shadowBlur = 40; for (const [c, l] of [[P, 10], ['#ffc4d6', 3]]) { path('M70 170L62 96 108 130H150L194 96 186 170C196 220 170 244 128 244S60 220 70 170zM82 240C50 300 60 390 92 400H170C200 390 208 300 176 240M60 270C30 250 24 190 40 160M100 175v14M156 175v14M118 208l10 8 10-8', c, l); disc(128, 330, 0, c); path('M98 330a30 30 0 1060 0 30 30 0 10-60 0', Y, l * .8); } x.shadowBlur = 0; neon('幸運', 128, 484, 88, O, 220, 'ink'); }],
    [(w, h) => { bg('#12204e', '#050612', w, h); for (let j = 0; j < 9; j++) for (let i = 0; i < 5; i++) { const X = i * 62 + (j % 2) * 31 - 10, Y2 = j * 54 + 10; x.strokeStyle = R() < .3 ? P : C; x.globalAlpha = .3 + R() * .7; x.lineWidth = 4; x.beginPath(); for (let k = 0; k < 7; k++) x.lineTo(X + 30 * Math.sin(k * 1.047), Y2 + 30 * Math.cos(k * 1.047)); x.stroke(); } x.globalAlpha = 1; x.fillStyle = K; x.fillRect(0, 210, w, 90); T('Helix', 128, 276, 70, W); }],
    [(w, h) => { bg('#0a3a5a', '#2a0a4a', w, h); path('M10 220C70 130 186 130 246 220 186 310 70 310 10 220z', W); disc(128, 220, 62, C); disc(128, 220, 30, K); disc(146, 200, 12, W); for (let i = 0; i < 12; i++) path(`M${20 + i * 20} ${120 - Math.sin(i / 11 * 3.14) * 40}v-34`, P, 6); T('見', 128, 392, 104, Y, 200, 'brush'); T('Wir sehen dich', 128, 456, 60, Y, 236, 'stencil'); }],
    [(w, h) => { bg(O, '#c4123f', w, h); disc(128, 190, 96, '#ffe9b0'); path('M36 230H220C214 320 180 350 128 350S42 320 36 230z', '#1a1030'); for (let i = 0; i < 6; i++) path(`M${60 + i * 26} 232C${40 + i * 30} 190 ${90 + i * 20} 170 ${62 + i * 28} 120`, '#fff3cf', 9); path('M150 60L116 226M190 70L136 226', '#7a1030', 9); T('ラーメン', 128, 424, 62, W, 230); T('24 Stunden', 128, 476, 44, Y, 220, 'script'); }], [(w, h) => { bg('#d4102e', '#7a0820', w, h); T('黒', 128, 190, 190, W); T('鋼', 128, 388, 190, W); T('Kurogane', 128, 468, 42, Y, 220, 'stencil'); }],
    [(w, h) => { bg('#062a24', K, w, h); path('M128 80C60 80 40 130 44 190 46 230 70 236 72 270H184C186 236 210 230 212 190 216 130 196 80 128 80zM76 170a26 26 0 1052 0 26 26 0 10-52 0M140 170a26 26 0 1052 0 26 26 0 10-52 0M118 226l10-24 10 24z', G); x.fillStyle = K; disc(100, 172, 24, K); disc(160, 172, 24, K); for (let i = 0; i < 5; i++) x.fillRect(80 + i * 22, 254, 8, 34); disc(100, 172, 8, P); disc(160, 172, 8, P); T('幽霊線', 128, 378, 74, G, 230); T('Ghost Line', 128, 452, 66, W, 230, 'script'); }],
    [(w, h) => { bg('#1b0a4a', '#0a1a5a', w, h); for (let i = 0; i < 60; i++) disc(R() * w, R() * h, R() * 2.4, W); disc(128, 210, 78, O); for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#ffb02e' : '#d4305a'; x.save(); x.beginPath(); x.arc(128, 210, 78, 0, 7); x.clip(); x.fillRect(0, 150 + i * 24, w, 10); x.restore(); } x.save(); x.translate(128, 210); x.rotate(-.35); x.scale(1, .26); x.strokeStyle = C; x.lineWidth = 14; x.beginPath(); x.arc(0, 0, 122, -.3, 3.45); x.stroke(); x.restore(); T('Orbital', 128, 408, 62, W, 236, 'lines'); T('Erster Klasse weg', 128, 452, 40, C, 230, 'script'); }],
    [(w, h) => { bg('#ff4fa8', '#ff8a3d', w, h); dots(w, h, 'rgba(255,255,255,.35)', 18); path('M20 230C70 160 100 170 128 196 156 170 186 160 236 230 190 320 66 320 20 230z', '#c40a3c'); path('M40 232C90 214 166 214 216 232 170 268 86 268 40 232z', '#2a0420'); path('M70 226H186L176 240H80z', W); T('Puls', 128, 440, 150, W, 236, 'tag'); }], [(w, h) => { bg(K, '#14062c', w, h); for (let i = 9; i > 0; i--) disc(128, 256, i * 26, [P, K, C, K][i % 4]); disc(128, 256, 20, Y); }],
    [(w, h) => { bg('#0a4a6a', '#06122e', w, h); path('M96 60H160V130L186 190V430H70V190L96 130z', C); path('M78 230H178V424H78z', P); path('M98 240V410', '#ffb8d0', 8); T('Cola', 128, 330, 66, W, 100, 'script'); neon('Neon', 128, 492, 72, Y, 220, 'lines'); }], [(w, h) => { bg('#e8ecf6', '#8f9ab8', w, h); x.fillStyle = K; x.font = font(150); path('M40 80H216V120H80V300H216V340H40z', K); T('未来', 128, 420, 88, K, 220); T('Chrom macht mehr', 128, 474, 34, '#c4103c', 226, 'stencil'); }],
    [(w, h) => { bg('#c8f6ff', '#1aa8e0', w, h); for (let i = 0; i < 40; i++) { x.fillStyle = pick(['#fff', '#7fe6ff', '#0a86c8', '#dffaff']); x.globalAlpha = .6; x.fillRect(R() * w, R() * h * .7, 2 + R() * 14, 60 + R() * 300); } x.globalAlpha = 1; }], [(w, h) => { bg('#3a0a5a', '#ff2f8d', w, h); waves(w, h, [P, V, '#ff9ad0', '#5a10a0']); }],
    [(w, h) => { x.fillStyle = K; x.fillRect(0, 0, w, h); [[P, '蓮'], [C, '七'], [Y, '酒'], [G, '薬'], [O, '麺'], [V, '夜'], ['#e8ecf6', '寿'], ['#d4102e', '火']].forEach(([c, t], i) => { const X = i % 2 * 126 + 5, Y2 = Math.floor(i / 2) * 127 + 5; x.fillStyle = c; x.fillRect(X, Y2, 120, 118); T(t, X + 60, Y2 + 92, 96, K); }); }], [(w, h) => { bg('#120a02', '#0a0410', w, h); [...'ホテル'].forEach((l, i) => neon(l, 128, 142 + i * 142, 140, Y, 230, 'jp')); }]].forEach(([f], i) => cell(i, false, f));
  // Quer
  [(w, h) => { bg('#010503', K, w, h); neon('蓮', 82, 178, 144, '#ff5ab0', 150, 'ink'); neon('Lotus', 320, 150, 130, '#3dffd0', 300, 'script'); neon('24 Stunden', 320, 206, 38, '#3dffd0', 300); }, (w, h) => { bg('#060300', K, w, h); neon('Hotel', 312, 150, 120, O, 340, 'lines'); neon('ホテル', 312, 218, 56, P, 300, 'jp'); x.shadowColor = G; x.shadowBlur = 32; path('M70 210C76 160 78 130 82 100M82 100C60 70 36 76 24 96M82 100C80 64 56 46 40 48M82 100C100 66 124 66 138 90M82 100C92 58 116 44 130 50', G, 9); x.shadowBlur = 0; }, (w, h) => { bg('#050008', K, w, h); neon('夜市', 132, 172, 134, P, 244, 'ink'); neon('Nacht', 372, 124, 96, C, 240, 'script'); neon('markt', 372, 210, 96, C, 240, 'script'); }, (w, h) => { bg('#d4102e', '#4a0620', w, h, 1); T('黒鋼重工', 256, 150, 112, W, 470); T('Kurogane Schwerindustrie', 256, 206, 38, Y, 460, 'stencil'); },
    (w, h) => { bg('#ff2f6d', '#4a0a8a', w, h, 1); waves(w, h, ['#ff9ac0', P, V, '#ffd0e0'], 34); }, (w, h) => { bg('#04182c', '#1a0636', w, h); for (const X of [150, 362]) { path(`M${X - 90} 128C${X - 40} 60 ${X + 40} 60 ${X + 90} 128 ${X + 40} 190 ${X - 40} 190 ${X - 90} 128z`, W); disc(X, 126, 44, P); disc(X, 126, 20, K); } }, (w, h) => { bg('#070200', K, w, h); neon('ラーメン', 256, 150, 124, '#ff6a1f', 470, 'jp'); neon('heiß und nass', 256, 216, 56, Y, 400, 'script'); }, (w, h) => { bg('#0a1240', '#06303e', w, h); for (let i = 0; i < 3; i++) T('電脳街', 256 + (i - 1) * 10, 176, 150, [P, C, W][i]); },
    (w, h) => { bg('#1b0a4a', '#ff5a3d', w, h); disc(256, 220, 110, Y); for (let i = 0; i < 6; i++) { x.fillStyle = '#4a1050'; x.fillRect(0, 150 + i * 20, w, 4 + i * 2); } T('Orbital', 256, 114, 96, W, 470, 'lines'); }, (w, h) => { bg('#dfe6f6', '#7f8cb0', w, h); T('Chrom', 256, 170, 190, K, 480, 'tag'); }, (w, h) => { bg('#02000a', K, w, h); neon('Bar', 176, 176, 170, C, 270, 'script'); x.shadowColor = P; x.shadowBlur = 32; path('M340 70H470L405 146V214M370 214H440', P, 9); x.shadowBlur = 0; }, (w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); T('07', 256, 214, 250, '#dff4ff', 480, 'stencil'); },
    (w, h) => { bg('#0a2a6a', '#12dfff', w, h, 1); face(150, 150, .95, '#ffe3da', '#0a0620', Y); T('Kira', 366, 140, 120, W, 250, 'tag'); T('愛 live', 366, 208, 54, P, 240); }, (w, h) => { bg(K, '#0c0a22', w, h); ['Kredit 0 % 無料', 'Helix +12 新発売', 'Regen 98 % 雨'].forEach((t, i) => T(t, 256, 72 + i * 76, 62, [Y, G, C][i], 480, 'dot')); }, (w, h) => { bg('#040008', K, w, h); neon('Arcade', 256, 140, 122, '#c45aff', 470, 'lines'); neon('ゲーム', 256, 216, 62, C, 300, 'jp'); }, (w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); T('04', 256, 214, 250, '#dff4ff', 480, 'stencil'); }].forEach((f, i) => cell(i, true, f));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
export const PR = i => [i % 8 / 8, 1 - (Math.floor(i / 8) + 1) / 4, 1 / 8, 1 / 4], LR = i => [i % 4 / 4, .5 - (Math.floor(i / 4) + 1) / 8, 1 / 4, 1 / 8], NEON = [0, 1, 2, 6, 10, 14], LAND = [3, 4, 5, 7, 8, 9, 12, 13];

// ---------- Geometrie-Helfer ----------
export const paint = (g, c, e = 0) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, q = new THREE.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([q.r, q.g, q.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(n).fill(e), 1)); return g; };
export const bx = (w, h, d, x, y, z, c = '#5a6480', e = 0) => paint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c, e), cy = (r0, r1, h, x, y, z, c = '#5a6480', e = 0, s = 10) => paint(new THREE.CylinderGeometry(r0, r1, h, s).translate(x, y, z), c, e);
export const rod = (a, b, r, c, e = 0) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), 5).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); return paint(g.translate(...a.clone().add(b).multiplyScalar(.5).toArray()), c, e); }, V = (x, y, z) => new THREE.Vector3(x, y, z);
export function palm(x, y, z, h, s = 1) {
  const L = [], lean = rr(-.6, .6), top = V(x + lean * .4, y + h, z + lean), c = new THREE.QuadraticBezierCurve3(V(x, y, z), V(x, y + h * .6, z), top); L.push(paint(new THREE.TubeGeometry(c, 14, .13 * s, 7), '#6a5a58'));
  const p = []; for (let i = 0; i < 17; i++) { const a = i / 17 * 6.283 + rr(-.15, .15), len = rr(2.1, 2.9) * s, up = i % 3 ? rr(.5, 1.1) : 1.7, d = V(Math.cos(a), 0, Math.sin(a)), n = V(-d.z, 0, d.x), at = t => top.clone().addScaledVector(d, len * t).add(V(0, (up * t - (up + 1.15) * t * t) * s, 0)); for (let k = 1; k <= 20; k++) { const t = k / 20, A = at(t - .05), B = at(t), l = .62 * s * Math.sin(Math.min(1, t * 1.6 + .12) * 2.6); for (const q of [-1, 1]) { const E = B.clone().addScaledVector(n, q * l).addScaledVector(d, l * .55).add(V(0, -l * .55, 0)); p.push(...A.toArray(), ...B.toArray(), ...E.toArray()); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); L.push(paint(g, '#3f7a6a')); return L;
}

// Schnee: weiche Flocken in drei Tiefen, vom Neonlicht der Straße gefärbt. Nah am Glas groß und unscharf
const SNOW_V = `attribute vec4 aS; varying float vA,vB; varying vec3 vC; uniform float uT,uPx,uSnow; uniform vec4 uRoom; void main(){ vec3 p=position; float in_=1.; float w=uT*(.35+aS.z*.5)+aS.w; p.y=mod(p.y-uT*aS.x,17.)-8.; p.z=mod(p.z+uT*(.22+aS.z*.3)+sin(w)*.35+20.,46.)-14.; p.x+=cos(w*.8)*.22; p.x=min(p.x,-.4); if(uRoom.w>.5&&aS.z>.45){ p.x=-p.x*1.15-.5; if(p.x>-.05&&p.x<uRoom.x+.05&&p.y<uRoom.y+.04&&p.z>-.05&&p.z<uRoom.z+.05) in_=0.; } vec4 q=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; float d=max(.4,-q.z),s=aS.y*uPx/d; gl_PointSize=clamp(s,2.2,34.); vB=smoothstep(7.,24.,s); vA=in_*min(1.,s/2.2)*exp(-abs(p.x)*.028)*step(aS.w*.159,uSnow)*mix(.95,.34,vB); float h=clamp((p.y+8.)/15.,0.,1.); vC=mix(vec3(1.,.62,.86),vec3(.66,.78,1.),h)*mix(1.,.8,vB); }`;
const SNOW_F = `varying float vA,vB; varying vec3 vC; uniform float uFlash; void main(){ float d=1.-length(gl_PointCoord-.5)*2.; if(d<=0.) discard; gl_FragColor=vec4(vC*(1.05+uFlash),vA*smoothstep(0.,mix(.75,.35,vB),d)); }`;
const WETTER = { regen: { regen: 1, wind: .35, nebel: .08, klar: 0, dauer: 210 }, gewitter: { regen: 1.5, wind: 1, nebel: .3, klar: 0, blitz: 1, dauer: 110 }, nieseln: { regen: .45, wind: .2, nebel: .2, klar: 0, dauer: 80 }, nebel: { regen: .12, wind: .12, nebel: 1, klar: 0, dauer: 150 }, klar: { regen: 0, wind: .22, nebel: -.2, klar: 1, dauer: 170 }, schnee: { regen: 0, schnee: 1, wind: .1, nebel: .3, klar: 0, dauer: 230 } };
const Z3 = [0, 0, 0], DAY = { // Zuschlag auf Himmel oben und unten, Anteil heller Zimmer, Dunst, Nebel
  nacht: { hz: [0, 0, 0], hh: [0, 0, 0], lit: 1, hk: 1, fog: 0, sun: 0 }, tief: { hz: [-.002, -.002, .004], hh: [0, 0, .012], lit: .42, hk: .82, fog: 0, sun: 0 },
  morgen: { hz: [.018, .024, .058], hh: [.085, .075, .13], lit: .62, hk: 1.35, fog: .32, sun: 0 }, abend: { hz: [.034, .010, .046], hh: [.26, .085, .085], lit: 1.12, hk: 1.05, fog: 0, sun: 1 },
};
export class City {
  constructor() {
    this.g = new THREE.Group(); this.u = { uT: { value: 0 }, uA: { value: atlas() }, uFlash: { value: 0 }, uFog: { value: 0 }, uRain: { value: 1 }, uSnow: { value: 0 }, uPx: { value: 800 }, uWhite: { value: 0 }, uRoom: { value: new THREE.Vector4(0, 3, 0, 0) }, uClear: { value: 0 }, uW: { value: -99 }, uWc: { value: new THREE.Vector3() }, uC: { value: null }, uPl: { value: new THREE.Matrix4() }, uPli: { value: new THREE.Matrix4() }, uCut: { value: new THREE.Vector3() }, uHz: { value: new THREE.Vector3() }, uHh: { value: new THREE.Vector3() }, uHk: { value: 1 }, uLit: { value: 1 }, uSun: { value: new THREE.Vector4(-1, .1, 0, 0) }, uSunC: { value: new THREE.Vector3(1, .5, .3) }, uDn: { value: 1 }, uDp: { value: Array.from({ length: DL }, () => new THREE.Vector4(0, -999, 0, 1)) }, uDc: { value: Array.from({ length: DL }, () => new THREE.Color(0, 0, 0)) } }; seed = 7; this.boxes = []; this.cyls = []; this.scr = []; this.add = []; this.ring = []; this.holo = []; this.blink = [];
    this.layout(); this.umland(); this.altstadt(); this.build();
  }
  sm(v, f, o = {}) { return new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: v, fragmentShader: f, ...o }); }
  // Fassadenkörper: Mitte x/z, Unterkante, Maße; Art 0 Fenster, 1 Lichtstreifen, 2 Neonkanten, 3 Fensterbänder
  bld(x, z, y, w, h, d, o = {}) { (o.cyl ? this.cyls : this.boxes).push([x, y + h / 2, z, w, h, d, o.s ?? R(), o.st ?? 0, o.lit ?? rr(.12, .42), o.hue ?? R()]); }
  panel(x, y, z, w, h, r, k = 1.5, mode = 1, add = false) { (add ? this.add : this.scr).push([x, y, z, w, h, r, R(), mode, k]); }
  tower(x, z, w, d, h, near) {
    if (x < -130 && x > -215 && Math.abs(z + 8) < 34) h = Math.min(h, 62); // freie Sicht aus dem Hotel in der Brücke
    const o = { s: R(), st: pick([0, 0, 0, 1, 2, 3]), lit: rr(.1, .45), hue: R() }, k = R(), F = (yb, ww, hh, dx) => { // Werbung an der Fensterseite
      if (R() > (near ? .72 : .3)) return; const n = R(); if (n < .55) { const sw = Math.min(ww * .8, hh * .42) * rr(.75, 1); this.panel(x + dx + .5, yb + hh * rr(.5, .72), z + rr(-.1, .1) * ww, sw, sw * 2, PR(pick([0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14])), rr(1.1, 1.9), n < .4 ? 1 : 2); } else if (n < .85) { const sw = ww * .86; this.panel(x + dx + .5, yb + hh * rr(.55, .85), z, sw, sw / 2, LR(pick(LAND)), rr(1.1, 1.8), 0); } else this.panel(x + dx + .5, yb + hh * .5, z + ww * .3, ww * .14, hh * .8, PR(12), 1.5, 2); };
    if (k < .24) { this.bld(x, z, GY, d, h, w, o); F(GY, w, h, d / 2); this.bld(x, z, GY, d + 4, rr(7, 12), w + 3, { ...o, st: 3, lit: .6 }); this.bld(x, z, GY + h, d * .6, 4, w * .6, { ...o, lit: .1 }); }
    else if (k < .5) { let y = GY, q = 1; for (const f of [.5, .3, .2]) { this.bld(x, z, y, d * q, h * f, w * q, o); if (f > .25) F(y, w * q, h * f, d * q / 2); y += h * f; q *= .76; } }
    else if (k < .66) { for (const s of [-1, 1]) this.bld(x, z + s * w * .29, GY, d, h * (s < 0 ? 1 : .86), w * .42, o); this.bld(x, z, GY, d * .7, h * .92, w * .2, { ...o, st: 1, lit: .8 }); F(GY, w * .5, h * .8, d / 2); }
    else if (k < .82) { this.bld(x, z, GY, d * .86, h, w * .8, o); this.bld(x + 1, z, GY + h * .84, d * 1.25, h * .1, w * 1.25, { ...o, st: 3, lit: .5 }); F(GY, w * .8, h * .8, d * .43); }
    else { const r = Math.min(w, d); this.bld(x, z, GY, r, h, r, { ...o, cyl: 1, st: 0 }); if (R() < .75) for (let i = 0; i < 3; i++) { const m = pick([0, 3, 4, 5, 8, 7]); this.ring.push([x, GY + h * (.5 + i * .16), z, r + 1.4, h * .11, r + 1.4, LR(m), R(), 0, rr(1.2, 1.8), 3]); } }
    if (R() < .55) { const a = rr(5, 16); this.props.push(cy(.12, .22, a, x, GY + h + a / 2 + (k < .24 ? 4 : 0), z, '#3a4460', 0, 5)); this.blink.push(x, GY + h + a + (k < .24 ? 4 : 0), z, R()); }
  }
  layout() {
    this.props = []; this.near = []; const P = this.props, N = this.near, Q = this.wheel = [];
    // Gegenüber am Wasser: Prachtzeile, dahinter immer dichter und höher werdende Blöcke
    for (let z = -165; z < 180; z += rr(16, 23)) { if (Math.abs(z + 42) < 17 || R() < .16) continue; const h = Math.abs(z - 14) < 30 ? rr(9, 18) : rr(14, 40); this.tower(-rr(88, 96), z, rr(12, 17), rr(11, 15), h, true); }
    for (let r = 0; r < 12; r++) for (let z = -200 - r * 14; z < 210 + r * 14; z += rr(19, 27)) { const c = Math.exp(-(((z + 20) / 90) ** 2)), h = rr(16, 40) + c * rr(6, 78) + r * 4.5; if (R() < .2) continue; this.tower(-(116 + r * 27 + rr(-4, 4)), z, rr(13, 19), rr(12, 18), h, r < 3); }
    // Wahrzeichen: Zwillingsturm mit Brückendach, Ringnadel, Neonmonolith
    for (const s of [-1, 1]) this.bld(-122, -8 + s * 13, GY, 15, s < 0 ? 118 : 106, 13, { st: 0, lit: .4, hue: .9, s: .31 }); this.bld(-122, -8, GY + 98, 22, 9, 52, { st: 3, lit: .7, hue: .9 }); this.panel(-114, GY + 54, -21, 11, 44, PR(0), 1.7, 1); this.panel(-114, GY + 40, 5, 11, 22, PR(4), 1.6, 1); this.panel(-114, GY + 68, 5, 11, 22, PR(9), 1.5, 1); this.panel(-110.6, GY + 102.5, -8, 40, 7, LR(3), 1.3, 0);
    this.bld(-104, 38, GY, 13, 124, 13, { st: 2, lit: .06, hue: .75, s: .77 }); this.panel(-97, GY + 84, 38, 9.5, 38, PR(12), 1.7, 2);
    this.bld(-110, 74, GY, 5, 132, 5, { st: 2, lit: .05, hue: 1, s: .13 }); for (const [y, r] of [[GY + 92, 6.5], [GY + 56, 4.2]]) P.push(paint(new THREE.TorusGeometry(r, .42, 6, 6).rotateY(Math.PI / 2).translate(-106.5, y, 74), '#e8f4ff', 2.6)); P.push(bx(.3, 122, .5, -107.2, GY + 62, 74, '#dff0ff', 2.2));
    for (const [x, z, h, r, a] of [[-176, -62, 125, 4.2, 14], [-205, -4, 140, 4.6, 1], [-168, 66, 118, 4, 6], [-250, 120, 130, 4.6, 7]]) { this.bld(x, z, GY, 18, 62, 18, { lit: .3, st: 0 }); this.holo.push([x, GY + 62 + h / 2, z, r * 2, h, r * 2, PR(a), R(), 3, 1.15, 1]); }
    // Kanalufer mit Promenade
    for (const [x, c] of [[-79, '#12dfff'], [-38, '#ff2f6d']]) { P.push(bx(1.2, 3, 420, x, GY - .6, 5, '#48506a'), bx(.16, .16, 420, x + (x < -50 ? .7 : -.7), GY + .3, 5, c, 1.7)); for (let z = -150; z < 160; z += 9) P.push(cy(.06, .08, 4.4, x, GY + 3, z, '#3a4258', 0, 5), bx(.5, .14, .5, x, GY + 5.2, z, x < -50 ? '#ffd9a0' : '#bfe8ff', 2.6)); }
    // Hängebrücke
    const bz = 58; P.push(bx(62, 1, 8, -58, -11, bz, '#4a5470'), bx(62, .14, .14, -58, -10.2, bz - 4, '#ffb02e', 2), bx(62, .14, .14, -58, -10.2, bz + 4, '#ffb02e', 2)); for (const x of [-46, -72]) { for (const s of [-3.4, 3.4]) P.push(bx(1.6, 39, 1.4, x, -2, bz + s, '#8a94b4')); P.push(bx(1.4, 1.6, 8, x, 16, bz, '#8a94b4'), bx(1.8, .3, 8.2, x, 17, bz, '#ff2f6d', 2.4)); this.blink.push(x, 18.6, bz, R()); for (const s of [-4, 4]) for (let i = 1; i < 9; i++) for (const q of [-1, 1]) if (x + q * i * 1.6 * 2 < -28 && x + q * i * 3.2 > -90) P.push(rod(V(x, 16.6, bz + s * .85), V(x + q * i * 3.2, -10.4, bz + s), .05, '#aab8dc')); }
    // Riesenrad
    Q.push(paint(new THREE.TorusGeometry(13, .22, 6, 64), '#ff2f8d', 2.4), paint(new THREE.TorusGeometry(11.4, .1, 6, 64), '#12dfff', 1.8), paint(new THREE.TorusGeometry(3, .16, 6, 32), '#ffd92e', 2)); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; Q.push(rod(V(0, 0, 0), V(Math.cos(a) * 13, Math.sin(a) * 13, 0), .06, i % 2 ? '#ff2f8d' : '#8d6bff', 1.1), bx(1.3, 1.3, 1.3, Math.cos(a) * 14, Math.sin(a) * 14, 0, ['#ffd92e', '#12dfff', '#ff2f6d'][i % 3], 1.5)); }
    for (const s of [-1, 1]) for (const q of [-7, 7]) P.push(rod(V(-86 + s * 1.6, -3.5, -42), V(-86 + s * 2.4, GY, -42 + q), .35, '#7a86a8'));
    // Hochstraße vor dem Fenster
    const rd = (a, b, y, h, c, e = 0) => { const g = new THREE.BoxGeometry(b - a, h, 340, 1, 1, 90).translate((a + b) / 2, y, ZC), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + roadX(p.getZ(i))); return paint(g, c, e); }; P.push(rd(-5.4, 5.4, -10.4, .9, '#3a4058'), rd(-5.5, -5.2, -9.4, 1.1, '#7a86a8'), rd(5.2, 5.5, -9.4, 1.1, '#7a86a8'), rd(5.5, 5.56, -9.3, .13, '#12dfff', 2.2), rd(-5.56, -5.5, -9.3, .13, '#ff2f6d', 2.2), rd(-.07, .07, -9.9, .06, '#ffd92e', .9));
    for (let z = -150; z < 165; z += 15) { const x = roadX(z); P.push(cy(.7, .9, 10, x, -15.6, z, '#48506a', 0, 8)); if (z / 15 % 2) continue; P.push(cy(.07, .1, 6.4, x - 5.35, -6.6, z, '#5a6480', 0, 6), bx(3, .1, .16, x - 3.9, -3.5, z, '#5a6480'), bx(1.3, .08, .3, x - 3, -3.58, z, '#d8ecff', 3)); }
    // Dächer direkt unter uns: Klimageräte, Rohre, Leuchtreklame, Palmenterrasse
     
    N.push(bx(13.4, .7, .3, -13.5, -6.7, -.5), bx(.3, .7, 17.2, -7, -6.7, -9), bx(13.4, .7, .3, -13.5, -6.7, -17.4)); for (const [x, z, w] of [[-10.5, -4, 1.7], [-10.5, -6.6, 1.7], [-16, -5, 2]]) { N.push(bx(w, 1.2, w, x, -6.3, z, '#8a94b4'), cy(w * .38, w * .38, .14, x, -5.65, z, '#1a2030', 0, 16)); for (let i = 0; i < 4; i++) N.push(bx(w * .8, .05, .05, x, -5.55 + i * .001, z - w * .3 + i * w * .2, '#aab4d4')); } N.push(cy(1.5, 1.5, 2.8, -17.4, -4, -11.2, '#7a5a50', 0, 14), paint(new THREE.ConeGeometry(1.7, 1, 14).translate(-17.4, -2.1, -11.2), '#5a4a50')); for (const a of [-1, 1]) for (const b of [-1, 1]) N.push(bx(.14, 1.6, .14, -17.4 + a, -6.1, -11.2 + b, '#3a4058'));
    for (const [z, h] of [[-2, 5.5]]) { N.push(cy(.05, .08, h, -9, -6.9 + h / 2, z, '#7a86a8', 0, 5)); for (let i = 1; i < 4; i++) N.push(bx(.05, .05, 1.6 - i * .3, -9, -7.6 + h * (.55 + i * .12), z, '#7a86a8')); this.blink.push(-9, -6.8 + h, z, R()); }
    for (const z of [-12, -6.5]) N.push(bx(.16, 4.4, .16, -14.2, -4.8, z, '#48506a')); this.panel(-6.9, -12.5, -9, 5, 10, PR(1), 1.2, 4, true);
    N.push(bx(11, .4, 14, -12, -5.45, 18.5, '#4a4458'), bx(.12, .9, 14, -6.6, -4.8, 18.5, '#5a86a8'), bx(.1, .06, 14, -6.6, -4.3, 18.5, '#ff2f8d', 1.7)); for (const [x, z, h] of [[-8.2, 13.2, 7], [-16.6, 22.6, 6.4]]) N.push(cy(.7, .55, .9, x, -4.8, z, '#6a6078', 0, 10), ...palm(x, -4.6, z, h, 1.15)); N.push(...palm(-8, -7, -12.6, 5.6, .9));
    // Kleine Häuser zwischen uns und der Hochstraße, dazu die Uferzeile am Kanal
    for (let z = -130; z < 150; z += rr(11, 16)) { if (z > -37 && z < 49) continue; const h = rr(4, 11); this.bld(-rr(9, 15), z, GY, rr(9, 12), h, rr(9, 12), { lit: .45 }); if (R() < .6) this.panel(-3.4, GY + h * .8, z, 6, 3, LR(pick(NEON)), 1.2, 4, true); }
    for (let i = 0; i < 26; i++) { const z = rr(-120, 140); this.panel(-rr(80.6, 81.6), GY + rr(3, 9), z, rr(5, 9), rr(2.6, 4.2), LR(pick(NEON)), rr(1.3, 1.9), 4, true); } for (const [x, y, z, n] of [[-109, 26, 104, 11], [-88, 8, -88, 15]]) { this.bld(x - 8, z, GY, 15, y + 42, 17, { lit: .16, st: 0 }); this.panel(x, y, z, 9, 4.5, LR(n), 1.7, 4, true); }
  }
  // Viertel hinter und neben dem eigenen Haus: vom ersten Fenster aus unsichtbar, von den anderen Orten aus der Horizont
  umland() { const s0 = seed; for (let i = 0; i < 230; i++) { const a = R(), z = rr(-330, 330), x = a < .3 ? rr(-34, 36) : rr(44, 330); if (a < .3 && Math.abs(z) < 150) { i--; continue; } const h = rr(16, 48) + 60 * Math.exp(-(((x - 120) / 70) ** 2) - (((z + 60) / 90) ** 2)) * R(); this.tower(x, z, rr(13, 20), rr(12, 18), h, false); } seed = s0; }
  dark() { for (const l of this.u.uDp.value) l.set(0, -999, 0, 1); for (const c of this.u.uDc.value) c.setRGB(0, 0, 0); } // ohne Schilderlicht
  // Was vom ersten Fenster aus hinter dem Rücken liegt: die Zeile unter der Garage, das Viertel bis zum Umland und Türme über den Wolken. Nur an den anderen Orten
  altstadt() {
    const s0 = seed, n = [this.boxes.length, this.cyls.length]; seed = 4711; const T = (x, z, h, w = rr(12, 17), d = rr(11, 15)) => { const o = { s: R(), st: pick([0, 0, 0, 1, 2, 3]), lit: rr(.2, .5), hue: R() }, k = R(); if (k < .35) { this.bld(x, z, GY, d, h, w, o); this.bld(x, z, GY, d + 3, rr(7, 12), w + 3, { ...o, st: 3, lit: .6 }); } else if (k < .7) { this.bld(x, z, GY, d, h * .62, w, o); this.bld(x, z, GY + h * .62, d * .72, h * .38, w * .74, o); } else if (k < .88) { this.bld(x, z, GY, d * .86, h, w * .84, o); this.bld(x, z, GY + h * .82, d * 1.15, h * .12, w * 1.15, { ...o, st: 3, lit: .5 }); } else this.bld(x, z, GY, d, h, d, { ...o, cyl: 1 }); };
    for (let z = -34; z < 48; z += rr(13, 17)) T(-rr(11, 14), z, rr(9, 22), rr(10, 13), rr(10, 13)); for (const x of [14, 34]) for (let z = -165; z < 175; z += rr(18, 25)) if (R() > .12) T(x + rr(-3, 3), z, rr(24, 46) + 34 * R() ** 3);
    this.alt = this.boxes.slice(n[0]).map(q => (q.alt = 1, q)); this.cyls.slice(n[1]).forEach(q => { q.alt = 1; });
    const m = [this.boxes.length, this.cyls.length]; for (let i = 0; i < 46; i++) { const a = -2.5 + i / 46 * 5, r = rr(70, 330), x = -20 - Math.cos(a) * r, z = 14 + Math.sin(a) * r; if (Math.abs(x + 113) < 24 && z > -40 && z < 90) continue; T(x, z, rr(74, 118) + r * .05, rr(13, 20), rr(12, 18)); } for (const q of [...this.boxes.slice(m[0]), ...this.cyls.slice(m[1])]) q.hoch = 1; seed = s0;
  }
  // Je Ort nur zeichnen, was das Fenster sehen kann, das Nächste zuerst: was dahinter liegt, kostet dann fast nichts mehr. M: Raum in Stadt, W und D: Raum, rund: Glasdach mit Blick nach allen Seiten
  stand(k, M, W, H, D, rund) {
    const I = M.clone().invert(), p = V(0, 0, 0), e = V(-.3, 1.7, D / 2).applyMatrix4(M), o = new THREE.Object3D(); this.ground2.userData.on = k !== 'garage'; this.eye = e; this.seen = 0;
    for (const { m, list, put, at, box } of this.sets) { const L = []; for (const q of list) { if (q.alt && k === 'garage' || q.hoch && k !== 'wolken') continue; const rx = box ? q[3] / 2 : 1, ry = q[4] / 2, rz = box ? q[5] / 2 : q[3] / 2; let a = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (const s of [-1, 1]) for (const t of [-1, 1]) { p.set(q[0] + s * rx, q[1] + t * ry, q[2] + rz).applyMatrix4(I); for (let i = 0; i < 2; i++) { a = Math.min(a, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); p.set(q[0] + s * rx, q[1] + t * ry, q[2] - rz).applyMatrix4(I); } }
        if (!rund && a > -.4 || box && k !== 'garage' && x1 > -1 && a < W + 1 && y1 > -.5 && y0 < H + 1 && z1 > -1 && z0 < D + 1) continue; L.push([Math.hypot(q[0] - e.x, q[2] - e.z), q]); } L.sort((a, b) => a[0] - b[0]);
      L.forEach(([, q], i) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); put(o, q); o.updateMatrix(); m.setMatrixAt(i, o.matrix); for (const n in at) m.geometry.attributes[n].set(at[n](q), i * m.geometry.attributes[n].itemSize); }); m.count = L.length; m.instanceMatrix.needsUpdate = true; for (const n in at) m.geometry.attributes[n].needsUpdate = true; if (box) this.seen += L.length; m.userData.L = L.map(q => q[1]); }
  }
  inst(geo, mat, list, mats, at) { const m = new THREE.InstancedMesh(geo.clone(), mat, list.length), o = new THREE.Object3D(); list.forEach((q, i) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); mats(o, q); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); for (const k in at) { const a = list.map(at[k]); m.geometry.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a.flat()), a[0].length)); } m.frustumCulled = false; this.g.add(m); return m; }
  build() {
    const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(.5, .5, 1, 40), tube = new THREE.CylinderGeometry(.5, .5, 1, 40, 1, true), pl = new THREE.PlaneGeometry(1, 1), ADD = { blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }, FV = (m, d) => this.sm(FACADE_V, FACADE_F, { ...m, defines: { ...m.defines, ...d } }), SV = (m, d) => this.sm(SCREEN_V, SCREEN_F, { ...m, defines: { ...m.defines, ...d } });
    const put = (o, q) => { o.position.set(q[0], q[1], q[2]); o.scale.set(q[3], q[4], q[5]); }, aS = { aS: q => q.slice(6, 10) }; this.sets = []; const set = (g, mt, list, put, at, bx) => { const m = this.inst(g, mt, list, put, at); this.sets.push({ m, list, put, at, box: bx }); return m; }; set(box, FV({}, {}), this.boxes, put, aS, 1); set(cyl, FV({}, { CYL: 1 }), this.cyls, put, aS, 1);
    const flat = (o, q) => { o.position.set(q[0], q[1], q[2]); o.rotation.y = Math.PI / 2; o.scale.set(q[3], q[4], 1); }, sa = { aR: q => q[5], aP: q => [q[6], q[7], q[8], 1] }, ra = { aR: q => q[6], aP: q => q.slice(7, 11) };
    set(pl, SV({}, {}), this.scr, flat, sa); set(tube, SV({}, {}), this.ring, put, ra); set(pl, SV(ADD, { ADD: 1 }), this.add, flat, sa); set(tube, SV({ ...ADD, side: THREE.DoubleSide }, { ADD: 1 }), this.holo, put, ra);
    this.screens = L => { const m = this.inst(pl, SV({}, {}), L, (o, q) => { flat(o, q); o.rotation.y = q[9]; }, sa); return m; }; // zusätzliche Bildwände mit eigener Richtung
    const PM = this.sm(PROP_V, PROP_F, { side: THREE.DoubleSide }), CM = this.sm(CAR_V, CAR_F, { side: THREE.DoubleSide }); PM.userData.cut = CM.userData.cut = 1; const mesh = (g, m, o = 0) => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = o; this.g.add(q); return q; }; mesh(mergeGeometries(this.props), PM); this.wh = mesh(mergeGeometries(this.wheel), PM); this.wh.position.set(-86, -3.5, -42); this.wh.rotation.y = Math.PI / 2; this.props = this.wheel = null;
    const WV = 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', gr = (x0, x1, y, m, o) => mesh(new THREE.PlaneGeometry(x1 - x0, 900).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, ZC), m, o), GM = this.sm(WV, GROUND_F); gr(-38, 0, GY, GM); this.ground2 = gr(0, 360, GY, GM); gr(-520, -79, GY, GM); this.sea = gr(-80, -37, WY, this.sm(WATER_V, WATER_F));
    this.sky = mesh(new THREE.SphereGeometry(540, 32, 20), this.sm('varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); }', SKY_F, { side: THREE.BackSide, depthWrite: false }), 0); this.sky.renderOrder = -5;
    // Autos: dunkler Rumpf, Scheinwerfer, Rücklichter, Lichtspur auf nassem Asphalt
    const car = mergeGeometries([bx(1.7, .5, 4, 0, .45, 0, '#8a9ac8'), bx(1.45, .45, 2, 0, .9, -.2, '#3a4a78'), ...[-.6, .6].flatMap(x => [bx(.42, .14, .1, x, .5, 2.03, '#e8f4ff', 5), bx(.46, .12, .1, x, .55, -2.03, '#ff1a2e', 4)]), bx(1.2, .02, 5, 0, .02, 4.6, '#7a9ad0', .4), bx(1.2, .02, 3.4, 0, .02, -3.9, '#8a0a1c', .4)]), cars = [];
    for (let i = 0; i < 120; i++) { const l = i % 4; cars.push([[-3.9, -1.7, 1.7, 3.9][l], -9.95, (l < 2 ? 1 : -1) * (11 + l % 2 * 5 + rr(0, 1.5)), rr(0, 340), 1, 1]); }
    for (let i = 0; i < 160; i++) { const l = i % 11; cars.push([-[46, 52, 60, 68, 76, 100, 104, 107, 128, 132, 156][l] + rr(-1, 1), [5, -3, 12, 20, -6, 16, 30, 6, 42, 24, 56][l] + rr(-1, 1), (l % 2 ? 1 : -1) * (7 + l * 1.2), rr(0, 340), l > 5 ? 1.5 : 1, 0]); }
    const cm = this.inst(car, CM, cars, () => {}, { aL: q => q.slice(0, 4), aK: q => q.slice(4) }); cm.renderOrder = 0;
    // Luftschiff mit Bildwand
    const A = this.ship = new THREE.Group(); this.g.add(A); const hull = mergeGeometries([paint(new THREE.SphereGeometry(1, 28, 16).scale(4, 4.2, 15), '#6a74a0'), bx(1.8, 1.5, 6, 0, -4.4, 1, '#4a5478'), bx(1.84, .3, 5, 0, -4.3, 1, '#ffd9a0', 2), bx(.3, 5, 4, 0, 1.5, -14, '#ff2f6d', .5), bx(6, .3, 4, 0, 0, -14, '#6a74a0'), ...[-1, 1].map(s => bx(.12, .12, 22, s * 3.6, -2, 0, '#12dfff', 2.4))]); A.add(new THREE.Mesh(hull, PM)); const sc = new THREE.InstancedMesh(pl.clone(), SV({}, {}), 1), o = new THREE.Object3D(); o.position.set(4.3, .4, 0); o.rotation.y = Math.PI / 2; o.scale.set(13, 5, 1); o.updateMatrix(); sc.setMatrixAt(0, o.matrix); sc.geometry.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(LR(12)), 4)); sc.geometry.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array([.4, 0, 1.6, 1]), 4)); A.add(sc); A.traverse(q => { q.frustumCulled = false; });
    // Blinklichter, Suchscheinwerfer, Dunst, Regen
    const bg = new THREE.BufferGeometry(), bn = this.blink.length / 4; bg.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: bn }, (_, i) => this.blink.slice(i * 4, i * 4 + 3)).flat(), 3)); bg.setAttribute('aE', new THREE.Float32BufferAttribute(Array.from({ length: bn }, (_, i) => this.blink[i * 4 + 3]), 1)); const bp = new THREE.Points(bg, this.sm('attribute float aE; varying float vA; uniform float uT; void main(){ vA=.25+smoothstep(.5,.6,fract(uT*.45+aE))*smoothstep(1.,.8,fract(uT*.45+aE)); vec4 p=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=clamp(900./-p.z,3.,26.); }', 'varying float vA; void main(){ float d=1.-length(gl_PointCoord-.5)*2.; if(d<0.) discard; gl_FragColor=vec4(vec3(1.,.07,.06)*pow(d,2.2)*vA*4.,1.); }', ADD)); bp.frustumCulled = false; this.g.add(bp);
    this.beams = [[-150, 20, -80], [-190, 30, 96]].map(([x, y, z]) => { const m = mesh(new THREE.CylinderGeometry(9, .8, 170, 20, 1, true).translate(0, 85, 0), this.sm('varying vec2 vU; varying float vF; void main(){ vU=uv; vec4 p=modelViewMatrix*vec4(position,1.); vF=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz))); gl_Position=projectionMatrix*p; }', 'varying vec2 vU; varying float vF; void main(){ gl_FragColor=vec4(vec3(.25,.55,.9)*pow(clamp(vF,0.,1.),2.5)*pow(clamp(1.-vU.y,0.,1.),1.6)*.16,1.); }', { ...ADD, side: THREE.DoubleSide }), 2); m.position.set(x, y, z); return m; });
    const mist = []; for (const [x, n, s, k] of [[-84, 7, 24, .05], [-112, 8, 34, .06], [-160, 8, 48, .065], [-230, 8, 70, .075]]) for (let i = 0; i < n; i++) { const c = new THREE.Color(pick(['#ff2f8d', '#12a8ff', '#1ad8d0', '#7a3bff', '#2a6aff'])).multiplyScalar(k * rr(.35, .8)); mist.push([[x, GY + s * rr(.1, .45), -170 + 350 * (i + R()) / n, s], [c.r, c.g, c.b, 0]]); } for (const [x, y, z] of [[-10.5, -5.4, -4], [-20, -16, 5], [-18, -15, -26], [-8, -18, 33], [-16, -5, -5]]) mist.push([[x, y, z, 2.6], [.06, .085, .13, .11]]);
    const mm = this.inst(new THREE.PlaneGeometry(2, 2), this.sm(MIST_V, MIST_F, { ...ADD, side: THREE.DoubleSide }), mist, () => {}, { aM: q => q[0], aC: q => q[1] }); mm.renderOrder = 2; this.mist = mm;
    const rp = [], re = []; for (let i = 0; i < 3200; i++) { const x = -.35 - (i / 3200) ** 1.6 * 22, y = Math.random() * 16, z = -12 + Math.random() * 36; rp.push(x, y, z, x, y, z); re.push(0, 1); } const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rg.setAttribute('aE', new THREE.Float32BufferAttribute(re, 1)); this.rain = new THREE.LineSegments(rg, this.sm(RAIN_V, RAIN_F, ADD)); this.rain.frustumCulled = false; this.rain.renderOrder = 3; this.g.add(this.rain);
    { const p = [], s = [], n = 7200; for (let i = 0; i < n; i++) { p.push(-.45 - (i / n) ** 1.7 * 30, Math.random() * 17, Math.random() * 46); s.push(rr(.55, 1.15), rr(.024, .055), Math.random(), Math.random() * 6.28); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 4)); const o = this.snow = new THREE.Points(g, this.sm(SNOW_V, SNOW_F, { transparent: true, depthWrite: false })); o.frustumCulled = false; o.renderOrder = 4; o.visible = false; o.onBeforeRender = r => { const t = r.getRenderTarget(); this.u.uPx.value = t ? t.height : r.domElement.height; }; this.g.add(o); }
    this.glassM = this.sm(WV, GLASS_F, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
  }
  low(on) { this.slim = on; for (const m of [this.mist, ...this.beams]) m.visible = !on && !this.space; } // sparsame Grafik
  // Tageszeit legt sich über den Himmel des Ortes, langsam genug, dass man es erst merkt, wenn es schon da ist
  day(k, quick) { this.dayK = k; this.dayS = quick ? .6 : 16; } // Sekunden bis zum Wechsel
  dayStep(dt) { const b = this.base, D = DAY[this.dayK] || DAY.nacht, c = this.dayC ||= structuredClone(DAY.nacht), k = 1 - Math.exp(-dt * 3 / (this.dayS || 16)); if (!b || this.space) return; for (const q of ['hz', 'hh']) for (let i = 0; i < 3; i++) c[q][i] += (D[q][i] - c[q][i]) * k; for (const q of ['lit', 'hk', 'fog', 'sun']) c[q] += (D[q] - c[q]) * k; const u = this.u, z = b.hz || Z3, h = b.hh || Z3; u.uHz.value.set(z[0] + c.hz[0], z[1] + c.hz[1], z[2] + c.hz[2]); u.uHh.value.set(h[0] + c.hh[0], h[1] + c.hh[1], h[2] + c.hh[2]); u.uHk.value = (b.hk ?? 1) * c.hk; u.uLit.value = (b.lit ?? 1) * c.lit; }
  setSky(s) { const u = this.u, v = (q, a) => q.value.set(...(a || [0, 0, 0])); v(u.uHz, s.hz); v(u.uHh, s.hh); u.uHk.value = s.hk ?? 1; u.uSun.value.set(...(s.sun || [-1, .1, 0]), s.sunK || 0); u.uSun.value.w = s.sunK || 0; const l = Math.hypot(...(s.sun || [-1, .1, 0])); u.uSun.value.x /= l; u.uSun.value.y /= l; u.uSun.value.z /= l; v(u.uSunC, s.sunC || [1, .5, .3]); this.base = s; }
  // Wetter: zieht von selbst weiter. k = Name aus WETTER, quick beim Auslösen von Hand
  weather(k, quick) { this.wx = k; this.wxT = WETTER[k].dauer; this.wxS = quick ? 1.1 : 9; this.nextFlash = quick ? 1.5 : 6; }
  strike() { this.fl = 0; this.fk = rr(.6, 1); this.bolt?.(); this.onStrike?.(); this.boom = [rr(.3, .8) + (1 - this.fk) * 8, this.fk]; /* fern: später und dumpfer */ }
  wave(col) { this.wv = 0; this.wc = new THREE.Color(col); } // eine Lichtwelle läuft vom eigenen Haus durch die Stadt
  show(k) { if (k === 'blitz') this.strike(); else if (WETTER[k]) this.weather(k, true); else this.life?.[k]?.(); }
  update(t) {
    const dt = Math.max(0, Math.min(.1, t - (this.lt ?? t))), u = this.u, w = WETTER[this.wx ||= 'regen'], k = 1 - Math.exp(-dt / (this.wxS || 9)); this.lt = t; u.uT.value = t; if (this.wv != null) { this.wv += dt; const a = Math.max(0, 1 - this.wv / 4.5), q = Math.min(1, this.wv * 3) * a * Math.max(.35, this.flashK ?? 1) * 1.6; u.uW.value = this.wv * 62; u.uWc.value.set(this.wc.r * q, this.wc.g * q, this.wc.b * q); if (!a) { this.wv = null; u.uW.value = -99; } }
    if (!this.fest && (this.wxT = (this.wxT ?? w.dauer) - dt) <= 0) { const L = Object.keys(WETTER); this.weather(L[(L.indexOf(this.wx) + 1) % L.length]); }
    u.uRain.value += ((this.dry ? 0 : w.regen * (this.kRain ?? 1)) - u.uRain.value) * k; if (this.dry) u.uRain.value = 0; u.uFog.value += ((w.nebel < 0 ? w.nebel : w.nebel * (this.kFog ?? 1) + Math.max(0, (this.kFog ?? 1) - 1) * .35) - u.uFog.value) * k; u.uClear.value += (Math.max(w.klar, this.base?.clear || 0) - u.uClear.value) * k; if (this.base?.fog) u.uFog.value = Math.max(u.uFog.value, this.base.fog); if (this.base?.leer) u.uFog.value = -.66; this.dayStep(dt); if (this.dayC && !this.space && this.dayC.fog > .01) u.uFog.value = Math.max(u.uFog.value, this.dayC.fog); this.rain.visible = u.uRain.value > .03; { const s = this.dry ? 0 : w.schnee || 0, v = u.uSnow; v.value += (s - v.value) * k; if (this.dry) v.value = 0; this.snow.visible = v.value > .02; this.white = Math.max(0, Math.min(1, (this.white || 0) + dt * (s ? .02 * (this.wxS < 2 ? 6 : 1) : -.012))); if (this.dry) this.white = 0; u.uWhite.value = this.white; } if ((this.sT = (this.sT || 0) - dt) <= 0) { this.sT = 1; this.sound?.('rain', this.space ? -1 : u.uRain.value, w.wind); } // white: Schneedecke, wächst und taut langsam
    if (w.blitz && !this.space && (this.nextFlash -= dt) <= 0) { this.nextFlash = rr(6, 14); this.strike(); } if (this.boom && (this.boom[0] -= dt) <= 0) { this.sound?.('thunder', this.boom[1]); this.boom = null; }
    // Blitz: ein weicher Doppelpuls, danach klingt er aus. Mit flashK = 0 bleibt es bei leisem Wetterleuchten.
    const a = this.fl = (this.fl ?? 9) + dt, f = Math.min(1, a / .06) * Math.exp(-a * 5) + (a > .32 ? Math.min(1, (a - .32) / .08) * Math.exp(-(a - .32) * 3.2) * .7 : 0); this.flash = f * (this.fk || 0) * (this.flashK ?? 1); u.uFlash.value = this.flash;
    this.wh.rotation.z = t * .05; const z = ((t * 2.2 + 150) % 340) - 170; this.ship.position.set(-74 - Math.sin(z * .012) * 10, 27 + Math.sin(t * .2) * 1.2, z); this.beams.forEach((b, i) => { b.rotation.set(Math.sin(t * .11 + i * 2) * .5, 0, .1 + Math.sin(t * .07 + i) * .18); }); if (!this.space) this.life?.update(t, dt); this.near2?.update(t, dt); this.fern?.update(t, dt); this.giants?.update(t, dt); this.show2?.update(t, dt);
  }
}
