/* 3D-мороженое: рисуется шейдером, без картинок и сторонних библиотек. */
(() => {
  const SHAPES = { pop: 0, cone: 1, cup: 2, sandwich: 3 };

  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

  const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uMelt, uGlazeOn, uNuts, uBite, uView, uLift;
uniform vec3 uRot, uIce, uGlaze, uEnv;

float hash(vec3 p){ p = fract(p*.3183099 + vec3(.1,.17,.13)); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }

float rbox(vec2 p, vec2 b, float rt, float rb){
  float r = p.y>0. ? rt : rb; vec2 q = abs(p)-b+r;
  return min(max(q.x,q.y),0.)+length(max(q,0.))-r;
}
float extr(float d, float z, float h, float r){
  vec2 w = vec2(d+r, abs(z)-h+r);
  return min(max(w.x,w.y),0.)+length(max(w,0.))-r;
}
vec2 pick(vec2 a, vec2 b){ return a.x<b.x ? a : b; }

float dripEdge(vec3 p, float lvl, float amp){
  float x = p.x*1.0 + p.z*.35;
  float e = lvl + .05*sin(x*7.+1.);
  e -= amp*(.55+.9*uMelt)*exp(-pow((x+.40)/.12,4.));
  e -= amp*(1.0+1.5*uMelt)*exp(-pow((x-.02)/.13,4.));
  e -= amp*(.40+1.1*uMelt)*exp(-pow((x-.40)/.11,4.));
  return e;
}

/* материалы: 1 мороженое, 2 глазурь, 3 палочка, 4 вафля, 5 печенье */
vec2 map(vec3 p){
#if SHAPE == 0
  float m = uMelt, yb = -.63;
  vec3 q = p;
  float h = clamp((p.y-yb)/1.96,0.,1.);
  q.y = yb + (p.y-yb)/(1.-.10*m);
  q.x += m*.035*sin(p.y*5.+uTime*.7)*h;
  q.x /= 1.+.12*m*(1.-h);
  float body = extr(rbox(q.xy-vec2(0.,.35), vec2(.62,.98), .56, .16), q.z, .27, .13);
  vec3 g = vec3(abs(q.x)-.21, q.y-clamp(q.y,yb+.36,yb+1.48), abs(q.z)-.35);
  body = smax(body, -(length(g)-.125), .12);
  float glaze = 9.;
  if(uGlazeOn>.5) glaze = smax(body-.035, dripEdge(p,-.02-.10*m,.16)-p.y, .05);
  if(uBite>.5){
    float b = length(q.xy-vec2(.27,1.42))-.205;
    b = min(b, length(q.xy-vec2(.50,1.20))-.20);
    b = min(b, length(q.xy-vec2(.66,.93))-.19);
    b += .02*sin(q.z*16.+q.x*9.);
    body = smax(body,-b,.03); glaze = max(glaze,-b);
  }
  if(m>.02){
    for(int i=0;i<4;i++){
      float fi=float(i), s=hash(vec3(fi,2.,5.));
      float x=-.43+.29*fi, z=.06*sin(fi*2.3);
      float len=m*(.12+.42*s)*(.88+.12*sin(uTime*1.3+fi*2.));
      vec3 c=vec3(p.x-x, p.y-clamp(p.y,yb-len,yb+.16), p.z-z);
      body=smin(body,length(c)-(.045+.025*m),.13);
      float t=fract(uTime*(.32+.1*s)+s*3.);
      float r=.055*smoothstep(.12,.5,m)*(1.-smoothstep(.85,1.,t));
      if(r>.004) body=smin(body,length((p-vec3(x,yb-len-t*t*1.9,z))*vec3(1.,.8,1.))-r,.06);
    }
  }
  float st = extr(rbox(p.xy-vec2(0.,-1.12), vec2(.125,.56), .1, .12), p.z, .045, .03);
  vec2 r = pick(vec2(body,1.), vec2(st,3.));
  return pick(r, vec2(glaze,2.));

#elif SHAPE == 1
  float y0=-1.62, top=.06;
  float rr = .54*clamp((p.y-y0)/(top-y0),0.,1.1)+.01;
  float cone = (length(p.xz)-rr)*.95;
  if(cone<.12){
    float a=atan(p.z,p.x);
    float u=pow(abs(sin(a*4.+p.y*7.)),10.), v=pow(abs(sin(a*4.-p.y*7.)),10.);
    cone -= .020*max(u,v);
  }
  cone = smax(cone, p.y-top, .04);
  cone = max(cone, y0-p.y);
  float a2=atan(p.z,p.x);
  float sc = length(p-vec3(0.,.52,0.))-.61;
  vec2 tq = vec2(length(p.xz)-.50-.03*sin(a2*8.), p.y-.13-.03*sin(a2*5.+1.));
  sc = smin(sc, length(tq)-.13, .12);
  sc += .012*sin(p.x*13.+p.y*7.)*sin(p.y*15.+p.z*11.);
  float glaze=9.;
  if(uGlazeOn>.5) glaze = smax(sc-.03, dripEdge(p,.68,.17)-p.y, .05);
  vec2 r = pick(vec2(sc,1.), vec2(cone,4.));
  return pick(r, vec2(glaze,2.));

#elif SHAPE == 2
  float y0=-1.25, top=.02;
  float k=clamp((p.y-y0)/(top-y0),0.,1.);
  float rr=mix(.40,.55,k)+.055*smoothstep(-.34,-.30,p.y);
  float cup=(length(p.xz)-rr)*.9;
  if(cup<.12){
    float a=atan(p.z,p.x);
    float g=max(pow(abs(sin(a*7.)),12.), pow(abs(sin(p.y*10.5+.4)),12.));
    float upper=smoothstep(-.34,-.30,p.y);
    cup -= mix(.022*g, .010*pow(abs(sin(a*14.)),4.), upper);
  }
  cup = smax(cup,p.y-top,.04);
  cup = smax(cup,y0-p.y,.06);
  float a2=atan(p.z,p.x);
  float t=clamp((p.y-.0)/1.06,0.,1.);
  float R=.60*pow(1.-t,.62)+.015;
  float w=sin(p.y*17.5 - a2 + .6);
  float sw=length(p.xz)-R-.052*w*(1.-.55*t);
  sw=smax(sw, p.y-1.07, .1);
  sw=smax(sw, -.06-p.y, .08);
  return pick(vec2(sw*.62,1.), vec2(cup,4.));

#else
  float bite=9.;
  if(uBite>.5){
    bite = length(p.xy-vec2(.34,1.02))-.22;
    bite = min(bite, length(p.xy-vec2(.60,.80))-.22);
    bite = min(bite, length(p.xy-vec2(.80,.52))-.20);
    bite += .02*sin(p.z*14.+p.x*8.);
  }
  float d2 = rbox(p.xy, vec2(.72,.95), .17, .17);
  float ice = extr(d2+.035, p.z, .25, .06);
  float ck = extr(d2, abs(p.z)-.335, .095, .045);
  if(ck<.1){
    vec2 c = mod(p.xy+vec2(.18,.2375),vec2(.36,.475))-vec2(.18,.2375);
    vec2 cell = abs(p.xy);
    if(cell.x<.56 && cell.y<.8) ck = smax(ck, -(length(vec3(c, abs(p.z)-.44))-.042), .02);
    ck -= .012*pow(abs(sin(atan(p.y,p.x)*26.)),2.)*smoothstep(-.05,.0,d2);
  }
  ice=smax(ice,-bite,.03); ck=max(ck,-bite);
  return pick(vec2(ice,1.), vec2(ck,5.));
#endif
}

vec3 normal(vec3 p){
  vec2 e=vec2(.0022,-.0022);
  return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);
}

/* ближайший кусочек ореха: xyz направление, w расстояние */
vec4 chip(vec3 p){
  vec3 i=floor(p), f=fract(p); vec4 best=vec4(0.,0.,0.,9.);
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){
    vec3 g=vec3(float(x),float(y),float(z)), c=i+g;
    float h=hash(c+3.7); if(h<.45) continue;
    vec3 o=g+.5+.6*(vec3(hash(c),hash(c+11.),hash(c+23.))-.5)-f;
    vec3 s=o*vec3(1.+.5*h,1.,1.4-.5*h);
    float d=length(s); if(d<best.w) best=vec4(-o,d);
  }
  return best;
}

vec3 shade(vec3 p, vec3 rd, float mat){
  vec3 n=normal(p), L=normalize(vec3(-.55,.78,.62));
  L.xz=rot(uRot.x)*L.xz; /* свет не вращается вместе с мороженым */
#if SHAPE == 0
  n=normalize(n+vec3(p.x*.62,(p.y-.35)*.30,0.)); /* лёгкая выпуклость, чтобы блик не ложился пятном */
#endif
  vec3 base; float gloss, wrap, spec, sheet=1.;
  if(mat<1.5){
    float f=noise(p*9.), f2=noise(p*34.);
    base=uIce*(.90+.20*f); base=mix(base, uIce*.62, smoothstep(.80,.90,f2)*.35);
    n=normalize(n+.07*(vec3(noise(p*22.),noise(p*22.+9.),noise(p*22.+19.))-.5));
    gloss=mix(24.,70.,uMelt); spec=.20+.45*uMelt; wrap=.45; sheet=.25*uMelt;
  }else if(mat<2.5){
    base=uGlaze; gloss=90.; spec=.75; wrap=.15;
    if(uNuts>.5){
      vec4 c=chip(p*8.5); c.w+=.22*(noise(p*21.)-.5); float k=smoothstep(.38,.31,c.w);
      base=mix(base*(1.-.35*smoothstep(.52,.34,c.w)), mix(vec3(.72,.42,.17),vec3(.90,.66,.36),noise(p*18.)), k);
      n=normalize(n+k*(.42*normalize(c.xyz+1e-4)+.5*(vec3(noise(p*24.),noise(p*24.+9.),noise(p*24.+19.))-.5))); spec=mix(spec,.16,k); gloss=mix(gloss,18.,k);
    }
  }else if(mat<3.5){
    float g=noise(vec3(p.x*42.,p.y*2.2,p.z*20.));
    base=mix(vec3(.92,.64,.34),vec3(.74,.45,.20),g*.6); gloss=14.; spec=.07; wrap=.3;
  }else if(mat<4.5){
    base=mix(vec3(.80,.42,.12),vec3(.60,.25,.05),noise(p*7.)*.8); gloss=18.; spec=.13; wrap=.3;
  }else{
    base=mix(vec3(.105,.040,.020),vec3(.055,.020,.012),noise(p*16.)); gloss=16.; spec=.12; wrap=.25;
    n=normalize(n+.22*(vec3(noise(p*30.),noise(p*30.+9.),noise(p*30.+19.))-.5));
  }
#if SHAPE == 0
  vec3 gv=vec3(abs(p.x)-.21, p.y-clamp(p.y,-.27,.85), abs(p.z)-.35);
  float open=smoothstep(.12,.23,length(gv)); sheet*=open; spec*=mix(.3,1.,open); /* в бороздках блик гаснет */
#endif
  float ao=0., s=1.;
  for(int i=1;i<=4;i++){ float h=.055*float(i); ao+=(h-map(p+n*h).x)*s; s*=.72; }
  ao=clamp(1.-1.9*ao,0.,1.);
  float sh=1., t=.05;
  for(int i=0;i<14;i++){ float d=map(p+L*t).x; sh=min(sh,7.*d/t); t+=clamp(d,.03,.16); if(sh<.02) break; }
  sh=clamp(sh,0.,1.);
  float dif=clamp((dot(n,L)+wrap)/(1.+wrap),0.,1.)*mix(.35,1.,sh);
  vec3 V=-rd, H=normalize(L+V);
  float fre=pow(1.-clamp(dot(n,V),0.,1.),4.);
  vec3 wn=n; wn.xz=rot(-uRot.x)*wn.xz;
  vec3 amb=mix(uEnv*.55, vec3(1.), .5+.5*wn.y);
  vec3 col=base*(amb*.42*ao + vec3(1.,.97,.92)*dif*1.05);
  if(mat<1.5) col+=uIce*uIce*.18*(1.-dif)*ao; /* мягкое просвечивание */
  vec3 r=reflect(rd,n); r.xz=rot(-uRot.x)*r.xz;
  float box=smoothstep(0.,.13,.15-abs(r.x+.52))*smoothstep(0.,.45,.62-abs(r.y-.22))*step(0.,r.z);
  float box2=smoothstep(0.,.08,.07-abs(r.x-.72))*smoothstep(0.,.2,.6-abs(r.y-.1));
  col+=spec*(pow(max(dot(n,H),0.),gloss)*sh*.8 + (box*.42 + box2*.20)*sheet*smoothstep(.62,.97,ao))*mix(.5,1.,ao);
  col+=fre*mix(uEnv,vec3(1.),.35)*(.09+.20*spec)*ao;
  return col;
}

void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y*uView;
  uv.y-=uLift;
  uv=rot(uRot.z)*uv;
#if SHAPE == 0
  float lim=.86;
#elif SHAPE == 3
  float lim=1.0;
#else
  float lim=.80;
#endif
  if(abs(uv.x)>lim){ gl_FragColor=vec4(0.); return; }
  vec3 ro=vec3(0.,0.,7.), rd=normalize(vec3(uv,0.)*.93-vec3(0.,0.,7.)+vec3(0.,0.,.0));
  ro.yz=rot(uRot.y)*ro.yz; rd.yz=rot(uRot.y)*rd.yz;
  ro.xz=rot(uRot.x)*ro.xz; rd.xz=rot(uRot.x)*rd.xz;
  float px=uView/uRes.y*1.3, t=5.4, best=9., tb=t, mb=1.; bool hit=false;
  for(int i=0;i<90;i++){
    vec2 d=map(ro+rd*t);
    if(d.x<best){ best=d.x; tb=t; mb=d.y; }
    if(d.x<.0012){ hit=true; break; }
    t+=d.x*.72; if(t>8.8) break;
  }
  if(t<=8.8) hit=true; /* луч завяз у самой поверхности */
  float al = hit ? 1. : 1.-smoothstep(0.,px,best);
  if(al<=.003){ gl_FragColor=vec4(0.); return; }
  vec3 c=shade(ro+rd*tb, rd, mb);
  c=c/(1.+.18*c); c=pow(clamp(c*1.10,0.,1.),vec3(1./2.2));
  gl_FragColor=vec4(c*al,al);
}`;

  const lin = hex => {
    const n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.pow(v / 255, 2.2));
  };

  class Ice {
    constructor(canvas) {
      this.canvas = canvas;
      const gl = this.gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
      if (!gl) throw new Error('WebGL недоступен');
      this.programs = {};
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    }
    program(shape) {
      if (this.programs[shape]) return this.programs[shape];
      const gl = this.gl, p = gl.createProgram();
      const add = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
        gl.attachShader(p, s);
      };
      add(gl.VERTEX_SHADER, VERT);
      add(gl.FRAGMENT_SHADER, `#define SHAPE ${SHAPES[shape]}\n${FRAG}`);
      gl.bindAttribLocation(p, 0, 'a');
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
      const u = {};
      for (const n of ['uRes', 'uTime', 'uMelt', 'uGlazeOn', 'uNuts', 'uBite', 'uView', 'uLift', 'uRot', 'uIce', 'uGlaze', 'uEnv']) u[n] = gl.getUniformLocation(p, n);
      return this.programs[shape] = { p, u };
    }
    size(w, h) {
      w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h));
      if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    }
    /* o: shape, ice, glaze, env (линейный rgb), glazeOn, nuts, bite, melt, time, yaw, pitch, roll, view, lift */
    draw(o) {
      const gl = this.gl, { p, u } = this.program(o.shape || 'pop');
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.useProgram(p);
      gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
      gl.uniform1f(u.uTime, o.time || 0);
      gl.uniform1f(u.uMelt, o.melt || 0);
      gl.uniform1f(u.uGlazeOn, o.glazeOn ? 1 : 0);
      gl.uniform1f(u.uNuts, o.nuts ? 1 : 0);
      gl.uniform1f(u.uBite, o.bite ? 1 : 0);
      gl.uniform1f(u.uView, o.view || 3.5);
      gl.uniform1f(u.uLift, o.lift || 0);
      gl.uniform3f(u.uRot, o.yaw || 0, o.pitch || 0, o.roll || 0);
      gl.uniform3fv(u.uIce, o.ice);
      gl.uniform3fv(u.uGlaze, o.glaze || [0, 0, 0]);
      gl.uniform3fv(u.uEnv, o.env);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }

  /* Простая картинка на случай, если WebGL выключен. */
  const flat = f => `<svg viewBox="0 0 200 330" aria-hidden="true"><rect x="86" y="215" width="28" height="110" rx="14" fill="#d9a566"/><path d="M30 105a70 70 0 0 1 140 0v112a16 16 0 0 1-16 16H46a16 16 0 0 1-16-16z" fill="${f.ice}"/>${f.glaze ? `<path d="M26 105a74 74 0 0 1 148 0v48c0 22-22 22-24 0-2-16-22-16-24 6-2 34-30 34-32 2-2-20-22-18-24-2-3 22-44 20-44-8z" fill="${f.glaze}"/>` : ''}<rect x="66" y="70" width="14" height="70" rx="7" fill="#fff" opacity=".35"/></svg>`;

  window.IceKit = { Ice, lin, flat };
})();
