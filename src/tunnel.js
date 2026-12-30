// Der Kanal, der ins Kellergewölbe führt: ein tiefer Ziegeltunnel mit Wasser, Kühlrohren, Glasfasern und Netzschränken bis hinaus zur Stadt.
// Er steht nicht als Modell im Raum. Hinter der Maueröffnung rechnet das Bild für jeden Punkt den Blickstrahl aus, samt Spiegelung auf den Wellen.
import * as THREE from 'three';

const FRAG = `uniform float uT; uniform vec3 uO; varying vec3 vW;
#define R 2.05
#define YS .85
#define WL -.42
#define END 25.
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float bx2(vec2 p,vec2 b){ vec2 d=abs(p)-b; return length(max(d,0.))+min(max(d.x,d.y),0.); }
float bx3(vec3 p,vec3 b){ vec3 d=abs(p)-b; return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.); }
float sec(vec2 p){ vec2 q=p-vec2(0.,YS); return q.y>0.?length(q):abs(q.x); }
const vec2 LP=vec2(-.62,2.52); // Lampen links oben an jedem Bogen
// 1 Ziegel, 2 Bogen, 3 Steg, 4 Rohr, 5 Glasfaser, 6 Schrank, 7 Lampe, 8 Leuchtkante, 9 Kabelbahn
vec2 mn(vec2 a,float d,float m){ return d<a.x?vec2(d,m):a; }
vec2 map(vec3 p){ float zz=mod(p.z,3.)-1.5,s=sec(p.xy); vec2 r=vec2(R-s,1.); r=mn(r,max(R-.15-s,abs(zz)-.21),2.); r=mn(r,bx2(p.xy-vec2(1.75,-.55),vec2(.70,.50))-.02,3.);
  float f=abs(mod(p.z+.4,1.5)-.75); r=mn(r,min(length(p.xy-vec2(-1.78,.42))-.13-.045*step(f,.05),length(p.xy-vec2(-1.86,.80))-.065-.03*step(f,.04)),4.);
  r=mn(r,bx2(p.xy-vec2(1.99,1.16),vec2(.025,.20)),9.); vec2 q=p.xy-vec2(1.90,1.16); q.y-=.09*clamp(floor(q.y/.09+.5),-1.,1.); r=mn(r,length(q)-.024,5.);
  r=mn(r,bx3(vec3(p.x-1.80,p.y-.42,p.z-3.*max(1.,floor(p.z/3.+.5))),vec3(.20,.46,.36))-.015,6.); r=mn(r,length(vec3(p.xy-LP,max(0.,abs(zz)-.09)))-.055,7.); r=mn(r,bx2(p.xy-vec2(1.045,-.10),vec2(.012,.018)),8.); return r; }
vec3 nrm(vec3 p){ vec2 e=vec2(.002,-.002); return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x); }
vec3 fib(float y){ return y<1.12?vec3(1.,.18,.55):y<1.2?vec3(.1,.8,1.):vec3(1.,.62,.2); }
// Draußen am Ende: der Kanal unter Neonhimmel, dahinter Türme
vec3 city(vec3 d){ vec2 u=vec2(d.x,d.y)/max(.05,d.z); vec3 c=mix(vec3(.60,.10,.50),vec3(.12,.06,.36),smoothstep(-.02,.11,u.y)); for(int k=0;k<2;k++){ float w=k==0?.013:.021,x=u.x/w+float(k)*.37+40.,i=floor(x),fx=fract(x),g=.012+(k==0?.075:.045)*h1(vec2(i,3.+float(k)*7.)),in_=smoothstep(g+.002,g-.002,u.y); vec3 b=k==0?vec3(.24,.06,.32):vec3(.085,.035,.17); float s=h1(vec2(i,21.+float(k))); b+=(s>.66?vec3(.1,.7,1.):s>.4?vec3(1.,.2,.6):vec3(1.,.6,.25))*(smoothstep(.16,.05,abs(fx-.5))*(.25+.75*smoothstep(-.02,g,u.y))*step(.25,s))*(k==0?.5:.8); c=mix(c,b,in_*step(.04,fx)); } return c; }
vec3 light(vec3 p,vec3 n,vec3 v,float gl){ vec3 c=vec3(.016,.012,.038)+vec3(.02,.05,.07)*max(0.,-n.y); float k=floor(p.z/3.);
  for(int i=-1;i<=1;i++){ vec3 l=vec3(LP,(k+float(i))*3.+1.5)-p; float d2=dot(l,l); l/=sqrt(d2); float f=.92+.08*sin(uT*3.+(k+float(i))*9.); c+=vec3(1.,.50,.17)*f*(max(0.,dot(n,l)*.85+.15)*1.05/(.22+d2*1.25)+gl*pow(max(0.,dot(n,normalize(l+v))),40.)*2.2/(.4+d2)); }
  vec2 e=vec2(1.045,-.06)-p.xy; float d=length(e); c+=vec3(1.,.10,.46)*(max(0.,dot(n.xy,e/d)*.8+.2)*.36/(.10+d*1.4)); e=vec2(1.78,1.16)-p.xy; d=length(e); c+=vec3(.12,.62,1.)*max(0.,dot(n.xy,e/d))*.26/(.1+d);
  float o=exp(-(END-p.z)*.17); c+=vec3(.95,.22,.85)*o*(.3+.7*max(0.,n.z))*.75; return c; }
vec3 shade(vec3 p,vec3 rd,float m,float t){ vec3 n=nrm(p),al=vec3(.2); float gl=.2,far=smoothstep(4.,15.,t);
  if(m==7.) return vec3(1.,.66,.30)*3.2; if(m==8.) return vec3(1.,.12,.48)*2.2;
  if(m==5.){ float y=floor((p.y-1.115)/.09); float u=fract(p.z*.16+uT*(.32+.13*y)+y*.37),b=exp(-pow((u-.5)*14.,2.)); return fib(p.y)*(.22+2.6*b); }
  if(m<2.5){ vec2 q=p.xy-vec2(0.,YS); float a=q.y>0.?atan(q.x,q.y)*R:sign(q.x)*(R*1.5708-q.y); vec2 u=m==1.?vec2(p.z/.36,a/.125):vec2(p.z/.21,a/.17); float row=floor(u.y); u.x+=mod(row,2.)*.5; vec2 id=vec2(floor(u.x),row),f=abs(fract(u)-.5); float mo=smoothstep(.5,.40,f.y)*smoothstep(.5,.465,f.x),r=h1(id);
    al=mix(vec3(.30,.13,.10),vec3(.42,.23,.17),r); al=mix(al,vec3(.13,.10,.12),step(.82,h1(id+7.))); if(m==2.) al=mix(vec3(.24,.19,.20),vec3(.34,.27,.26),r); al*=.72+.5*vn(vec2(p.z,a)*7.); al=mix(vec3(.045,.036,.045),al,mix(mo,.85,far)); float wet=smoothstep(.95,-.35,p.y+.35*vn(p.zx*1.6)); al=mix(al,al*vec3(.38,.62,.52),wet*.9); al*=1.-.45*smoothstep(.55,.85,vn(vec2(p.z*1.4,a*.25)+3.)); gl=.25+wet*.9; n=normalize(n+(vec3(0.,h1(id+2.)-.5,h1(id+5.)-.5)*.22+(vn(p.zy*23.)-.5)*.35*vec3(0.,1.,1.))*(1.-far)); }
  else if(m==3.){ vec2 u=vec2(p.z/.6,p.x/.5); al=vec3(.20,.17,.20)*(.65+.55*h1(floor(u)))*(.75+.5*vn(p.zx*9.)); al*=mix(.35,1.,smoothstep(.5,.485,abs(fract(u.x)-.5))); gl=.9; }
  else if(m==4.){ al=p.y<.62?vec3(.10,.22,.27):vec3(.40,.21,.13); al*=.7+.5*vn(vec2(p.z*3.,p.y*20.)); gl=1.3; }
  else if(m==9.){ al=vec3(.12,.12,.16); gl=.6; }
  else { al=vec3(.075,.08,.11); gl=.9; if(n.x<-.7){ vec2 u=vec2(mod(p.z+1.5,3.)-1.5,p.y-.42); float un=floor((u.y+.40)/.10),fy=fract((u.y+.40)/.10); al*=mix(.45,1.4,step(.14,fy)); if(abs(u.y)<.39&&abs(u.x)<.31){ float i=floor((u.x+.28)/.045); vec2 g=vec2(fract((u.x+.28)/.045)-.5,(fy-.55)*2.2); float on=step(.35,h1(vec2(i+un*13.+floor(p.z/3.+.5)*31.,floor(uT*(2.+3.*h1(vec2(un,i)))))));
      if(i<4.&&i>=0.) return al*light(p,n,-rd,gl)+smoothstep(.36,.18,length(g))*on*(i<1.?vec3(1.,.55,.15):vec3(.15,.95,.75))*2.; if(un==5.&&u.x>.0) return al*light(p,n,-rd,gl)+vec3(.1,.55,.8)*(.5+.5*step(.5,h1(vec2(floor(u.x*60.),floor(uT*6.)))))*.45; } } }
  float ao=clamp(map(p+n*.12).x/.12,0.,1.)*.6+.4; return al*light(p,n,-rd,gl)*1.35*ao; }
// Dunst: Schein um die Lampen und Abendlicht vom Ende her
vec3 air(vec3 c,vec3 ro,vec3 rd,float t){ vec3 g=vec3(0.); for(int i=0;i<7;i++){ vec3 l=vec3(LP,float(i)*3.+1.5)-ro; float b=dot(l,rd),d=length(l-rd*clamp(b,0.,t)); g+=vec3(1.,.46,.15)*.0075/(.02+d*d)*step(0.,b); } float f=1.-exp(-t*.045); return mix(c,vec3(.17,.045,.20)+vec3(.05,.02,.07)*vn(vec2(rd.x*6.+uT*.05,rd.y*9.)),f*.62)+g; }
float march(vec3 ro,vec3 rd,int N,out float m){ float t=.01; m=0.; for(int i=0;i<N;i++){ vec3 p=ro+rd*t; if(p.z>END) return t; vec2 h=map(p); if(h.x<.0012*(1.+t*.6)){ m=h.y; return t; } t+=h.x*.92; if(t>42.) break; } return t; }
float wav(vec2 p){ return vn(p*vec2(.9,1.3)+vec2(uT*.08,uT*.34))*.50+vn(p*vec2(2.1,3.2)+vec2(-uT*.2,uT*.5))*.15+vn(p*vec2(4.6,8.)+vec2(uT*.4,uT*.8))*.030; }
vec3 see(vec3 ro,vec3 rd,int N,out float t){ float m; t=march(ro,rd,N,m); vec3 p=ro+rd*t; if(m<.5) return p.z>END?city(rd):vec3(.03,.012,.04); return shade(p,rd,m,t); }
void main(){ vec3 O=(cameraPosition-uO).zyx,P=(vW-uO).zyx,rd=normalize(P-O),ro=P; float t,tw=rd.y<0.?(WL-ro.y)/rd.y:1e5; vec3 c=see(ro,rd,84,t); float t0=t;
  if(tw<t&&ro.z+rd.z*tw<END+30.){ vec3 p=ro+rd*tw; float fa=smoothstep(2.,18.,tw),e=.03+tw*.006,h=wav(p.xz); vec2 g=(vec2(wav(p.xz+vec2(e,0.)),wav(p.xz+vec2(0.,e)))-h)/e*mix(.13,.07,fa); vec3 n=normalize(vec3(-g.x,1.,-g.y)),r=reflect(rd,n); r.y=max(r.y,.015); r=normalize(r); float t2; vec3 q=vec3(p.x,WL+.004,p.z),k=p.z>END?city(r):see(q,r,56,t2); k=air(k,q,r,p.z>END?1.:t2);
    float fr=.16+.84*pow(1.-max(0.,dot(-rd,n)),3.2); vec3 b=vec3(.004,.022,.028)+vec3(.02,.10,.10)*smoothstep(.35,.6,h)*.35+vec3(.5,.05,.24)*exp(-abs(p.x-1.05)*5.)*.35; c=b+min(k,vec3(3.5))*fr; t0=tw; }
  c=air(c,ro,rd,t0); gl_FragColor=vec4(clamp(c,0.,6.),1.); }`;

// W: Wand, z: Mitte der Öffnung, y: Unterkante, w und h: Größe
export function tunnel(time, W, y, z, w, h) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(-Math.PI / 2).translate(W + .2, y + h / 2, z), new THREE.ShaderMaterial({ uniforms: { uT: time, uO: { value: new THREE.Vector3(W + .2, y, z) } }, vertexShader: 'varying vec3 vW; void main(){ vec4 p=modelMatrix*vec4(position,1.); vW=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }', fragmentShader: FRAG })); m.name = 'tunnel'; return m;
}
