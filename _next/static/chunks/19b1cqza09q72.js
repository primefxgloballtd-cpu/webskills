(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,99644,a=>{var b=a.i(37442);a.s(["createFallbackRenderer",0,function(a,c){let d=a.getContext("2d");if(!d)return null;let e=a=>{let b=43758.5453*Math.sin(127.1*a+11.7);return b-Math.floor(b)},f=Array.from({length:110},(a,b)=>[e(b),e(b+3.1),e(b+7.7),e(b+13)]),g=0;return{resize(b){a.width=g=Math.max(64,Math.round(b)),a.height=g},draw(a){let e=g/2,h=e/b.REACH;d.setTransform(1,0,0,1,0,0),d.clearRect(0,0,g,g),d.translate(e,e);let i=d.createRadialGradient(0,0,.95*h,0,0,e);i.addColorStop(0,c.css("uv-400",.2*a.breath+.34*a.energy)),i.addColorStop(1,c.css("uv-600",0)),d.fillStyle=i,d.fillRect(-e,-e,g,g),d.save(),d.beginPath(),d.arc(0,0,h,0,2*Math.PI),d.clip(),d.fillStyle=c.css("sphere-glass"),d.fillRect(-h,-h,2*h,2*h),d.globalCompositeOperation="lighter";let j=Math.cos(a.turn),k=Math.sin(a.turn);for(let[b,e,g,i]of f){let f=(Math.floor(11*b)-5)/5*.92,l=(b+e-1)*(1-a.order)+f*a.order,m=0,n=0;for(let f=0;f<=34;f++){let o=f/34,p=2*o-1,q=Math.abs(p),r=.05+.47*q*q*(3-2*q),s=.87*q**.72+l*r*.42,t=(p<0?Math.PI:0)+2.75*q+(g-.5)*(1-a.order)*r*1.15-.55,u=Math.cos(t)*s+.04*q*Math.sin(3*t+.5*a.flow+4*b),v=Math.sin(t)*s+.04*q*Math.sin(2.6*t-.45*a.flow+4*e);if([u,v]=[u*j-v*k,(u*k+v*j)*.94],f){let e=(.5+.5*Math.cos(6.283*(1.5*o-a.flow*(.1+.1*b)+i)))**6,f=Math.min(1,7*o,(1-o)*7);d.strokeStyle=c.css(o<.38?"uv-400":o<.46?"uv-200":o<.56?"sphere-silver":o<.64?"ch-100":"ch-300",Math.min(1,(.1+.5*e)*f*a.breath*(1+.6*a.energy))),d.lineWidth=h/190,d.beginPath(),d.moveTo(m,n),d.lineTo(u*h*.94,-v*h*.94),d.stroke()}m=u*h*.94,n=-v*h*.94}}d.globalCompositeOperation="source-over";let l=d.createRadialGradient(-(.4*h),-(.5*h),0,-(.4*h),-(.5*h),.55*h);l.addColorStop(0,c.css("uv-100",.18)),l.addColorStop(1,c.css("uv-100",0)),d.fillStyle=l,d.fillRect(-h,-h,2*h,2*h);let m=d.createRadialGradient(0,0,.8*h,0,0,h);m.addColorStop(0,c.css("uv-300",0)),m.addColorStop(.82,c.css("uv-300",.07)),m.addColorStop(1,c.css("uv-300",.45)),d.fillStyle=m,d.fillRect(-h,-h,2*h,2*h),d.restore()},dispose(){}}}])},37442,a=>{var b=a.i(51116);let c=`
precision highp float;
uniform float uFlow;    // flow clock
uniform float uTurn;    // slow rotation of the whole body
uniform float uOrder;   // 0 = free stream, 1 = combed into clean parallel lanes
uniform float uOrbits;  // 1 while the orbital lines are being drawn
uniform vec2  uTilt;    // pointer parallax
float h1(float n){ return fract(sin(n * 127.1 + 11.7) * 43758.5453); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

/* One S-shaped river through the centre. s runs 0..1 along it, k identifies the strand. */
vec3 stream(float s, float k){
  float a = h1(k), b = h1(k + 3.1), c = h1(k + 7.7);
  float loose = step(.74, h1(k + 33.));                         // some strands leave the river and follow the glass
  float o = smoothstep(0., 1., clamp(uOrder * 1.4 - h1(k + 40.) * .4, 0., 1.));
  float u = s * 2. - 1.;
  float m = abs(u);
  float side = u < 0. ? 3.14159265 : 0.;
  float spread = mix(.05, .52, smoothstep(.0, .95, m)) * (1. + loose * .9);
  float across = a + b - 1.;                                    // triangular, so the core stays dense
  float lanes = (floor(a * 11.) - 5.) / 5. + (b - .5) * .05;    // eleven clean lanes
  across = mix(across, lanes * .92, o);
  float wander = mix(c - .5, (across) * .12, o);
  float rad = .87 * pow(m, .72) + across * spread * .42;
  float ang = side + m * mix(2.75, 3.3, loose * c) + wander * spread * 1.15 - .55;
  float lift = mix(sin(m * 3.1 + a * 1.4) * .42 * (b - .35) + (c - .5) * .5 * m, sin(m * 3.1) * .16 - across * .1, o);
  lift += loose * (1. - o) * (b - .5) * 1.5 * m;
  vec3 p = vec3(cos(ang) * rad, sin(ang) * rad, lift);
  // slow swell, the part that makes it read as liquid
  float v = 1. - o * .75;
  p += .055 * (1. + loose) * v * vec3(
    sin(p.y * 4.3 + uFlow * .55 + a * 4. * v),
    sin(p.x * 3.7 - uFlow * .47 + b * 4. * v),
    sin(p.x * 3.1 + p.y * 2.9 + uFlow * .4)) * (.35 + m);
  float len = length(p);
  return p * min(1., .945 / max(len, .001));
}

/* Three fine orbits around the river. */
vec3 orbit(float s, float k){
  float ring = mod(floor(k), 3.);
  float a = s * 6.2831853;
  float r = .93 - ring * .035 + (h1(k + 2.) - .5) * .012;
  vec3 p = vec3(cos(a) * r, 0., sin(a) * r);
  float w = uFlow * (.05 + ring * .018);
  p.yz = rot(.5 + ring * .95 + w) * p.yz;
  p.xy = rot(-.5 + ring * 1.25 - w * .6) * p.xy;
  return p;
}

vec3 place(float s, float k){
  vec3 p;
  if (uOrbits > .5) p = orbit(s, k);
  else { p = stream(s, k); p.xy = rot(uTurn) * p.xy; }
  p.yz = rot(.38 + uTilt.y * .35 + sin(uFlow * .13) * .14) * p.yz;
  p.xz = rot(uTilt.x * .4 + sin(uFlow * .1 + 1.) * .34) * p.xz;
  return p;
}
`,d=`
uniform vec3 cA, cB, cSilver;
vec3 dye(float s, float k){
  float away = abs(s * 2. - 1.);
  vec3 c = mix(cA * 1.5, cB * .92, smoothstep(.44, .60, s));
  float silver = step(.70, h1(k + 21.)) * (.62 - .42 * min(1., uEnergy));
  c = mix(c, cSilver, silver);
  return mix(cSilver * 1.05, c, smoothstep(.02, .34, away));
}
`,e=`#version 300 es
${c}
uniform float uSegments;
uniform float uGain;
uniform float uSurge;   // brightness front travelling in from both ends when a signal enters
uniform float uEnergy;
out vec3 vLight;
${d}
void main(){
  float seg = floor(float(gl_VertexID / 2) - floor(float(gl_VertexID / 2) / uSegments) * uSegments) + float(gl_VertexID % 2);
  float k = floor(float(gl_VertexID / 2) / uSegments);
  float s = seg / uSegments;
  vec3 p = place(s, k);
  float persp = 2.9 / (2.9 - p.z);
  gl_Position = vec4(p.xy * persp * .93, 0., 1.);

  float ph = h1(k + 13.);
  float speed = .10 + .12 * h1(k + 17.);
  float run = pow(.5 + .5 * cos(6.2831853 * (s * 1.5 - uFlow * speed + ph)), 9.);
  float depth = .4 + .6 * smoothstep(-.9, .9, p.z);
  if (uOrbits > .5) {
    float ring = mod(floor(k), 3.);
    float lead = fract(s - uFlow * (.05 + ring * .02) + ring * .37);            // one light travels each orbit
    vLight = mix(cA, cSilver, .35 + .5 * pow(lead, 6.)) * (.05 + pow(lead, 14.) * .85) * depth * uGain;
    return;
  }
  float tips = smoothstep(0., .14, s) * smoothstep(1., .86, s);
  float m = abs(s * 2. - 1.);
  float front = exp(-pow((m - (1. - uSurge * 1.15)) * 7., 2.)) * step(.001, uSurge) * step(uSurge, .999);
  float hero = step(.93, h1(k + 29.));                          // a few strands carry most of the light
  float loose = step(.74, h1(k + 33.));
  vec3 tint = dye(s, k);
  float glow = (.06 + run * .5 + hero * (.2 + run * .9)) * (1. - loose * .35);
  vLight = (tint * glow + mix(tint, cSilver, .55) * front * .42) * tips * depth * uGain;
}`,f=`#version 300 es
precision mediump float;
in vec3 vLight;
out vec4 o;
void main(){ o = vec4(vLight, 1.); }`,g=`#version 300 es
${c}
uniform float uScale;
uniform float uGain;
uniform float uEnergy;
out vec3 vLight;
${d}
void main(){
  float k = float(gl_VertexID);
  float s = fract(h1(k + 5.) + uFlow * (.018 + .03 * h1(k + 9.)));
  vec3 p = place(s, k * 1.37 + 300.);
  // sparks drift a little off the strands
  p += (vec3(h1(k + 51.), h1(k + 52.), h1(k + 53.)) - .5) * (.08 + .5 * step(.7, h1(k + 54.))) * (1. - uOrder * .8);
  p *= min(1., .95 / length(p));
  float persp = 2.9 / (2.9 - p.z);
  gl_Position = vec4(p.xy * persp * .93, 0., 1.);
  float big = pow(h1(k + 60.), 14.);
  float twinkle = .55 + .45 * sin(uFlow * (1.2 + 2. * h1(k + 61.)) + k);
  gl_PointSize = (1.3 + 4.6 * big) * uScale * persp;
  float edge = smoothstep(0., .05, s) * smoothstep(1., .95, s);
  vLight = mix(dye(s, k), cSilver, .25 + .6 * big) * (.32 + 1.5 * big) * twinkle * edge * (.4 + .6 * smoothstep(-.9, .9, p.z)) * uGain;
}`,h=`#version 300 es
precision mediump float;
in vec3 vLight;
out vec4 o;
void main(){
  vec2 d = gl_PointCoord - .5;
  float a = smoothstep(.5, .05, length(d));
  o = vec4(vLight * a * a, 1.);
}`,i=`#version 300 es
out vec2 uv;
void main(){
  vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  uv = p * .5 + .5;
  gl_Position = vec4(p, 0., 1.);
}`,j=`#version 300 es
precision mediump float;
in vec2 uv;
uniform sampler2D uTex;
uniform vec2 uStep;
out vec4 o;
void main(){
  vec3 c = texture(uTex, uv).rgb * .227;
  c += (texture(uTex, uv + uStep * 1.385).rgb + texture(uTex, uv - uStep * 1.385).rgb) * .316;
  c += (texture(uTex, uv + uStep * 3.231).rgb + texture(uTex, uv - uStep * 3.231).rgb) * .0703;
  o = vec4(c, 1.);
}`,k=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D uSharp;
uniform sampler2D uSoft;
uniform sampler2D uWide;
uniform float uReach;    // canvas half-size in sphere radii
uniform float uPx;       // one device pixel in sphere radii
uniform float uEnergy;
uniform float uBreath;
uniform vec2  uTilt;
uniform vec3  uHit;      // xy = where a pulse meets the glass, z = strength
uniform vec3  cA, cB, cSilver, cGlass, cHit;   // colours from brand.css; cHit is the colour of the arriving or leaving pulse
out vec4 o;

float box(vec2 p, vec2 b, float soft){
  vec2 d = abs(p) - b;
  return smoothstep(soft, -soft, max(d.x, d.y));
}
/* A lamp in direction L, seen by reflection direction R. */
vec2 lamp(vec3 R, vec3 L, vec3 up){
  vec3 X = normalize(cross(up, L)), Y = cross(L, X);
  float k = dot(R, L);
  return k > .05 ? vec2(dot(R, X), dot(R, Y)) / k : vec2(9.);
}
/* x = key lamp and y = kicker, seen as crisp shapes in the polish; z = light from behind, only visible at grazing angles */
vec3 studio(vec3 R){
  float e = 0.;
  vec3 key = normalize(vec3(-.60 + uTilt.x * .3, .70 + uTilt.y * .25, .40));
  vec2 q = lamp(R, key, vec3(.55, 1., 0.));
  float panel = box(q, vec2(.30, .62), .035);
  e += panel * (.35 + .65 * smoothstep(-.62, .62, q.y));                    // graded like a real softbox
  e += box(q - vec2(.42, .02), vec2(.03, .56), .02) * .7;                   // slim panel beside it
  vec3 kick = normalize(vec3(.86 + uTilt.x * .2, -.34 + uTilt.y * .2, .18));
  q = lamp(R, kick, vec3(0., 1., 0.));
  float kicker = box(q, vec2(.05, .8), .05) * .55;
  float back = smoothstep(-.1, -.8, R.z) * (.06 + 1.15 * smoothstep(-.1, .85, R.y) + .55 * smoothstep(.1, .8, dot(R.xy, normalize(vec2(.8, -.6)))));
  return vec3(e, kicker, back);
}

void main(){
  vec2 p = (uv * 2. - 1.) * uReach;
  float r = length(p);
  float inside = smoothstep(1. + uPx, 1. - uPx, r);
  vec3 col = vec3(0.);
  float alpha = 0.;

  if (r < 1. + uPx) {
    float z = sqrt(max(0., 1. - r * r));
    vec3 n = vec3(p, z);
    vec3 t = refract(vec3(0., 0., -1.), n, 1. / 1.36);
    vec2 q = p + t.xy / max(.05, -t.z) * z * .92;                 // where the bent ray crosses the middle
    vec2 st = q / uReach * .5 + .5;
    vec2 st2 = (p * .86) / uReach * .5 + .5;
    vec3 body = texture(uSharp, st).rgb;
    vec3 soft = texture(uSoft, st).rgb;
    vec3 wide = texture(uWide, st2).rgb;
    vec3 inner = body * .92 + soft * .72 + wide * .55;
    inner *= smoothstep(1.02, .72, r) * .92 + .08;
    // liquid metal: the soft field gets its own specular from its slope
    float e = 5. / 256.;
    const vec3 LUMA = vec3(.34, .33, .33);
    vec2 g = vec2(dot(texture(uWide, st + vec2(e, 0.)).rgb - texture(uWide, st - vec2(e, 0.)).rgb, LUMA),
                  dot(texture(uWide, st + vec2(0., e)).rgb - texture(uWide, st - vec2(0., e)).rgb, LUMA));
    vec3 mn = normalize(vec3(-g * 6., 1.));
    float sheen = pow(max(0., dot(mn, normalize(vec3(-.5, .7, .55)))), 7.);
    inner += cSilver * sheen * smoothstep(.05, .4, dot(soft, LUMA)) * .46;
    inner = inner * uBreath * (1. + uEnergy * .75);

    float F = .03 + .97 * pow(1. - z, 5.6);
    vec3 R = vec3(2. * z * n.xy, 2. * z * z - 1.);
    vec3 env = studio(R);
    float hit = uHit.z * exp(-dot(p - uHit.xy, p - uHit.xy) * 6.);

    // light focused on the far wall, opposite the key lamp
    vec2 dir = normalize(p + 1e-4);
    float caustic = pow(max(0., dot(dir, normalize(vec2(.62, -.72)))), 9.) * smoothstep(.74, .95, r) * smoothstep(1., .965, r);

    vec3 c = cGlass * (.6 + .8 * (1. - r)) + inner * (1. - F)
           + mix(cSilver, cA, .12) * env.x * (F * .8 + .17)                                  // cool window, upper left
           + cB * env.y * (F * .9 + .10)                                                    // warm kicker, lower right
           + mix(cA, cSilver, .28) * env.z * F * 1.7                                        // violet rim from the room behind
           + mix(cA, cB, smoothstep(-.35, .5, dir.x - dir.y * .2)) * caustic * (.5 + .5 * uEnergy) * uBreath
           + cHit * hit * .62;
    c *= mix(1., .55, smoothstep(.965, 1., r) * (1. - smoothstep(.2, .7, env.z)));      // thickness of the wall
    // part of the shoulder keeps its hue, so the dense parts of the flow stay coloured instead of burning out to white
    float peak = max(c.r, max(c.g, c.b));
    col = mix(1. - exp(-c * 1.28), c / max(peak, 1e-4) * (1. - exp(-peak * 1.28)), .32);
    alpha = inside;
    col *= inside;
  }

  // what leaks out: a tight rim glow and a wide breath, brighter where a pulse lands
  float d = max(0., r - 1.);
  float glow = (exp(-d * 15.) * .09 + exp(-d * 4.5) * .045) * (uBreath * .7 + uEnergy * 2.2);
  float ring = uHit.z * exp(-dot(p - uHit.xy, p - uHit.xy) * 14.) * .6;
  float fade = smoothstep(uReach, uReach * .72, r) * (1. - inside);
  vec3 aura = (mix(cA, cSilver, .16 + .2 * min(1., uEnergy)) * glow * 1.7 + cHit * ring) * fade;
  col += aura;
  alpha = max(alpha, max(aura.r, max(aura.g, aura.b)) * .35);
  o = vec4(col, alpha);
}`;a.s(["REACH",0,1.42,"createSphereRenderer",0,function(a,c,d){let l,m,n,o,p=a.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"high-performance",failIfMajorPerformanceCaveat:!0});if(!p||!(0,b.f)(p))return null;let q="high"===c?520:280,r="high"===c?84:60,s="high"===c?3200:1500,t=!!p.getExtension("EXT_color_buffer_float")||!!p.getExtension("EXT_color_buffer_half_float"),u=[],v=(a,b)=>{let c=p.createProgram();for(let[d,e]of[[p.VERTEX_SHADER,a],[p.FRAGMENT_SHADER,b]]){let a=p.createShader(d);p.shaderSource(a,e),p.compileShader(a),p.attachShader(c,a),p.deleteShader(a)}if(p.linkProgram(c),!p.getProgramParameter(c,p.LINK_STATUS))throw Error(p.getProgramInfoLog(c)??"link failed");u.push(c);let d=new Map;return{use:()=>p.useProgram(c),at:a=>(d.has(a)||d.set(a,p.getUniformLocation(c,a)),d.get(a))}};try{l=v(e,f),m=v(g,h),n=v(i,j),o=v(i,k)}catch{return null}let w=p.createVertexArray();p.bindVertexArray(w);let x=null,y=()=>{if(x){for(let a of Object.values(x))p.deleteTexture(a.tex),p.deleteFramebuffer(a.fbo);x=null}},z=a=>{let b=p.createTexture();for(let[c,d]of(p.bindTexture(p.TEXTURE_2D,b),t?p.texImage2D(p.TEXTURE_2D,0,p.RGBA16F,a,a,0,p.RGBA,p.HALF_FLOAT,null):p.texImage2D(p.TEXTURE_2D,0,p.RGBA8,a,a,0,p.RGBA,p.UNSIGNED_BYTE,null),[[p.TEXTURE_MIN_FILTER,p.LINEAR],[p.TEXTURE_MAG_FILTER,p.LINEAR],[p.TEXTURE_WRAP_S,p.CLAMP_TO_EDGE],[p.TEXTURE_WRAP_T,p.CLAMP_TO_EDGE]]))p.texParameteri(p.TEXTURE_2D,c,d);let c=p.createFramebuffer();return(p.bindFramebuffer(p.FRAMEBUFFER,c),p.framebufferTexture2D(p.FRAMEBUFFER,p.COLOR_ATTACHMENT0,p.TEXTURE_2D,b,0),t&&p.checkFramebufferStatus(p.FRAMEBUFFER)!==p.FRAMEBUFFER_COMPLETE)?(t=!1,p.deleteTexture(b),p.deleteFramebuffer(c),z(a)):{tex:b,fbo:c,size:a}},A=0,B=a=>{p.bindFramebuffer(p.FRAMEBUFFER,a?a.fbo:null),p.viewport(0,0,a?a.size:A,a?a.size:A)},C=(a,b)=>{p.activeTexture(p.TEXTURE0+a),p.bindTexture(p.TEXTURE_2D,b.tex)},D=(a,b,c,d)=>{B(b),C(0,a),p.uniform2f(n.at("uStep"),c/b.size,d/b.size),p.drawArrays(p.TRIANGLES,0,3)},E={cA:d.gl("sphere-a"),cB:d.gl("sphere-b"),cSilver:d.gl("sphere-silver"),cGlass:d.gl("sphere-glass")},[F,G]=[d.gl("flow-in"),d.gl("flow-out")];return{resize:b=>{let c=Math.max(64,Math.round(b));c!==A&&(a.width=A=c,a.height=A,y(),x={sharp:z(A),soft:z(A>>2),soft2:z(A>>2),wide:z(A>>3),wide2:z(A>>3)})},draw:a=>{if(!x||p.isContextLost())return;let b=b=>{b.use(),p.uniform1f(b.at("uFlow"),a.flow),p.uniform1f(b.at("uTurn"),a.turn),p.uniform1f(b.at("uOrder"),a.order),p.uniform2f(b.at("uTilt"),a.tilt[0],a.tilt[1]),p.uniform1f(b.at("uOrbits"),0),p.uniform1f(b.at("uEnergy"),a.energy),p.uniform3f(b.at("cA"),...E.cA),p.uniform3f(b.at("cB"),...E.cB),p.uniform3f(b.at("cSilver"),...E.cSilver)};B(x.sharp);let d=Math.round(A*(1-1/1.42)/2);for(let[e,f]of(p.clearColor(0,0,0,1),p.clear(p.COLOR_BUFFER_BIT),p.viewport(d,d,A-2*d,A-2*d),p.enable(p.BLEND),p.blendFunc(p.ONE,p.ONE),b(l),p.uniform1f(l.at("uSegments"),r),p.uniform1f(l.at("uGain"),("high"===c?.62:.86)*(900/Math.max(500,A))**-.35),p.uniform1f(l.at("uSurge"),a.surge),p.drawArrays(p.LINES,0,q*r*2),p.uniform1f(l.at("uOrbits"),1),p.uniform1f(l.at("uSegments"),120),p.uniform1f(l.at("uGain"),.55+.5*a.energy),p.drawArrays(p.LINES,0,2880),b(m),p.uniform1f(m.at("uScale"),A/760),p.uniform1f(m.at("uGain"),1+.5*a.energy),p.drawArrays(p.POINTS,0,s),p.disable(p.BLEND),n.use(),p.uniform1i(n.at("uTex"),0),D(x.sharp,x.soft,1,0),D(x.soft,x.soft2,0,1),D(x.soft2,x.soft,1.6,0),D(x.soft,x.soft2,0,1.6),D(x.soft2,x.wide,1.6,0),D(x.wide,x.wide2,0,1.6),D(x.wide2,x.wide,2.6,0),D(x.wide,x.wide2,0,2.6),B(null),o.use(),C(0,x.sharp),C(1,x.soft2),C(2,x.wide2),p.uniform1i(o.at("uSharp"),0),p.uniform1i(o.at("uSoft"),1),p.uniform1i(o.at("uWide"),2),p.uniform1f(o.at("uReach"),1.42),p.uniform1f(o.at("uPx"),2.84/A),p.uniform1f(o.at("uEnergy"),a.energy),p.uniform1f(o.at("uBreath"),a.breath),p.uniform2f(o.at("uTilt"),a.tilt[0],a.tilt[1]),p.uniform3f(o.at("uHit"),...a.hit),Object.entries(E)))p.uniform3f(o.at(e),...f);p.uniform3f(o.at("cHit"),...a.hit[0]<0?G:F),p.drawArrays(p.TRIANGLES,0,3)},dispose:()=>{y(),u.forEach(a=>p.deleteProgram(a)),p.deleteVertexArray(w),p.getExtension("WEBGL_lose_context")?.loseContext()}}}],37442)}]);})()