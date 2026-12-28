import { useEffect, useRef, useState, type ReactNode } from 'react';

// 3D 打瞌睡企鹅：原生 WebGL + 距离场（SDF），无第三方依赖
const FRAG = `
precision highp float;
uniform vec2 res; uniform float yaw; uniform float t;
float ell(vec3 p, vec3 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.0)/k1; }
float smin(float a, float b, float k){ float h=clamp(0.5+0.5*(b-a)/k,0.0,1.0); return mix(b,a,h)-k*h*(1.0-h); }
float cap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0))-r; }
vec2 pick(vec2 a, float d, float m){ return d<a.x ? vec2(d,m) : a; }
vec2 map(vec3 p){
  float c=cos(yaw), s=sin(yaw); p.xz=mat2(c,-s,s,c)*p.xz;
  float br=1.0+0.018*sin(t*2.0);
  vec3 q=vec3(p.x, p.y/br, p.z);
  vec3 m=vec3(abs(q.x), q.yz);
  float body=smin(ell(q-vec3(0,-0.22,0), vec3(0.66,0.66,0.56)), ell(q-vec3(0,0.28,0), vec3(0.52,0.5,0.48)), 0.22);
  vec3 w=m-vec3(0.66,-0.2,0.02); w.xy=mat2(0.93,-0.36,0.36,0.93)*w.xy;
  body=smin(body, ell(w, vec3(0.11,0.36,0.2)), 0.06);
  vec2 h=vec2(body,1.0);
  h=pick(h, ell(vec3(m.x-0.27, p.y+0.88, p.z-0.22), vec3(0.22,0.09,0.3)), 3.0);
  h=pick(h, ell(q-vec3(0,0.19,0.5), vec3(0.13,0.075,0.17)), 3.0);
  // 睡帽、帽檐、垂下来的毛球
  float hat=smin(max(ell(q-vec3(0,0.5,-0.02), vec3(0.49,0.42,0.46)), 0.57-q.y+0.1*q.z), cap(q, vec3(0.08,0.86,-0.02), vec3(0.58,0.68,0), 0.11), 0.2);
  h=pick(h, hat, 4.0);
  vec3 k=q-vec3(0,0.58,0); k.y-=0.1*k.z;
  h=pick(h, length(vec2(length(k.xz*vec2(1.0,1.07))-0.45, k.y))-0.065, 5.0);
  h=pick(h, length(q-vec3(0.62,0.6,0.01))-0.14, 5.0);
  return h;
}
vec3 color(float m, vec3 p){
  float c=cos(yaw), s=sin(yaw); p.xz=mat2(c,-s,s,c)*p.xz; p.y/=1.0+0.018*sin(t*2.0);
  if(m>4.5) return vec3(0.93,0.95,0.98);
  if(m>3.5) return vec3(0.34,0.58,0.76);
  if(m>2.5){ float lip=(p.y>0.0 && p.z>0.5) ? 1.0-smoothstep(0.005,0.012,abs(p.y-0.185+0.9*p.x*p.x)) : 0.0; return mix(vec3(0.98,0.62,0.2), vec3(0.62,0.32,0.1), lip); }
  vec3 col=vec3(0.2,0.26,0.39);
  if(p.z>0.0){
    vec2 a=vec2(abs(p.x), p.y);
    float belly=min(length((p.xy-vec2(0,-0.32))/vec2(0.44,0.5)), length((a-vec2(0.16,0.27))/vec2(0.24,0.23)));
    col=mix(vec3(0.95,0.96,0.99), col, smoothstep(0.97,1.03,belly));
    col=mix(col, vec3(0.96,0.58,0.68), 0.6*smoothstep(1.2,0.6,length((a-vec2(0.29,0.18))/vec2(0.09,0.055))));
    vec2 e=a-vec2(0.18,0.33);
    float lid=e.y<-0.02 ? abs(length(e)-0.07) : length(vec2(abs(e.x)-0.067, e.y+0.02));
    col=mix(vec3(0.1,0.13,0.22), col, smoothstep(0.012,0.019,lid));
  }
  return col;
}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.0-res)/res.y;
  vec3 ro=vec3(0,0.15,4.2), rd=normalize(vec3(uv*1.22,-4.2)+vec3(0,-0.16,0));
  if(length(cross(ro,rd))>1.35){ gl_FragColor=vec4(0); return; }
  float px=2.44/(res.y*4.2), d=2.4, best=1.0, bd=0.0; vec2 h=vec2(1.0,0.0);
  for(int i=0;i<110;i++){
    h=map(ro+rd*d);
    float cov=h.x/(d*px);
    if(cov<best){ best=cov; bd=d; }
    if(h.x<0.0004||d>6.5) break;
    d+=h.x*0.8;
  }
  float alpha=1.0;
  if(h.x>=0.002){ if(best>=1.0){ gl_FragColor=vec4(0); return; } d=bd; alpha=1.0-clamp(best,0.0,1.0); h=map(ro+rd*d); }
  vec3 p=ro+rd*d; vec2 e=vec2(0.002,0);
  vec3 n=normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x, map(p+e.yxy).x-map(p-e.yxy).x, map(p+e.yyx).x-map(p-e.yyx).x));
  vec3 l=normalize(vec3(-0.5,0.7,0.6));
  float ao=clamp(0.4+map(p+n*0.15).x/0.25,0.0,1.0);
  float dif=clamp(dot(n,l)*0.5+0.5,0.0,1.0);
  vec3 col=color(h.y,p)*(0.42+0.62*dif*dif)*(0.86+0.14*ao);
  col+=0.16*pow(clamp(dot(reflect(rd,n),l),0.0,1.0),18.0);
  col+=vec3(0.18,0.28,0.42)*pow(1.0-clamp(dot(n,-rd),0.0,1.0),3.0);
  gl_FragColor=vec4(col*alpha,alpha);
}`;

export function Penguin3D({ fallback, still = false }: { fallback: ReactNode; still?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext('webgl', { antialias: true });
    if (!canvas || !gl) return setFailed(true);
    const prog = gl.createProgram()!;
    for (const [type, src] of [
      [gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      gl.attachShader(prog, shader);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return setFailed(true);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    canvas.width = canvas.height = Math.round(160 * Math.min(window.devicePixelRatio || 1, 3));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(gl.getUniformLocation(prog, 'res'), canvas.width, canvas.height);
    const uYaw = gl.getUniformLocation(prog, 'yaw');
    const uT = gl.getUniformLocation(prog, 't');

    let drag = 0;
    let lastX: number | null = null;
    let raf = 0;
    let last = -100;
    const draw = (ms: number) => {
      if (!still && ms - last < 32) {
        raf = requestAnimationFrame(draw);
        return;
      }
      last = ms;
      const t = still ? 0 : ms / 1000;
      gl.uniform1f(uYaw, drag + (still ? 0.25 : Math.sin(t * 0.6) * 0.3));
      gl.uniform1f(uT, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still) raf = requestAnimationFrame(draw);
    };
    const down = (e: PointerEvent) => {
      lastX = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (lastX === null) return;
      drag -= (e.clientX - lastX) * 0.02;
      lastX = e.clientX;
      if (still) draw(0);
    };
    const up = () => (lastX = null);
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      gl.deleteProgram(prog);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
    };
  }, [still]);
  if (failed) return <>{fallback}</>;
  return (
    <div className="relative mx-auto h-40 w-40">
      <span
        aria-hidden="true"
        className="z-float pointer-events-none absolute right-0 top-0 font-mono t-body font-bold text-[var(--dim)]"
      >
        z
      </span>
      <span
        aria-hidden="true"
        className="z-float pointer-events-none absolute right-3 top-3 font-mono t-sub font-bold text-[var(--dim)]"
        style={{ animationDelay: '1.8s' }}
      >
        z
      </span>
      <canvas
        ref={ref}
        role="img"
        aria-label="打瞌睡的小企鹅，可左右拖动旋转"
        className="h-40 w-40 cursor-grab touch-pan-y"
      />
    </div>
  );
}
