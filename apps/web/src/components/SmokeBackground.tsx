import { useEffect, useRef } from 'react';

const VERTEX = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAGMENT = `
precision mediump float;
uniform vec2 size;
uniform float time;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 turn = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 6; i++) {
    sum += amp * noise(p);
    p = turn * p;
    amp *= 0.5;
  }
  return sum;
}
float particles(vec2 px, float cell, float speed, float salt) {
  vec2 q = px / cell + vec2(0.0, -time * speed);
  vec2 id = floor(q);
  vec2 f = fract(q) - 0.5;
  float a = hash(id + salt);
  float b = hash(id + salt + 17.3);
  vec2 drift = 0.14 * vec2(sin(time * 0.6 + a * 6.28), cos(time * 0.45 + b * 6.28));
  vec2 pos = (vec2(a, b) - 0.5) * 0.6 + drift;
  float r = 0.08 + 0.12 * b;
  float on = step(0.45, a);
  float twinkle = 0.55 + 0.45 * sin(time * 1.4 + b * 30.0);
  return on * twinkle * (1.0 - smoothstep(r * 0.35, r, length(f - pos)));
}
void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 p = vec2(uv.x * size.x / size.y, uv.y) * 2.4;
  float t = time * 0.09;
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t * 0.8));
  vec2 r = vec2(fbm(p + 3.8 * q + vec2(1.7, 9.2) + t * 1.4),
                fbm(p + 3.8 * q + vec2(8.3, 2.8) - t));
  float f = fbm(p + 3.6 * r);
  float grain = fbm(p * 7.0 + 2.0 * r + t);
  float cloud = smoothstep(0.42, 0.85, f);
  float ridge = 1.0 - smoothstep(0.0, 0.05, abs(f - 0.6));
  float fine = 1.0 - smoothstep(0.0, 0.025, abs(f - 0.5));
  float strands = 1.0 - smoothstep(0.0, 0.04, abs(grain - 0.5));
  float region = smoothstep(0.15, 0.5, q.x + 0.15 * sin(t * 2.0));
  float wisp = region * (cloud * 0.6 + ridge * ridge * 0.9 + fine * 0.45 + strands * cloud * 0.5);
  wisp *= 0.75 + 0.5 * grain;
  vec2 c = (uv - 0.5) * vec2(size.x / size.y, 1.0);
  float open = smoothstep(0.22, 0.6, length(c * vec2(0.85, 1.25)));
  wisp *= open;
  vec2 px = gl_FragCoord.xy / size.y * 900.0;
  float motes = particles(px, 34.0, 0.35, 3.1) + particles(px, 19.0, 0.55, 9.7) * 0.8;
  motes += particles(px, 11.0, 0.8, 21.4) * 0.6;
  float dust = motes * (0.3 + 0.9 * (cloud + ridge)) * smoothstep(0.12, 0.5, length(c * vec2(0.85, 1.25)));
  vec3 light = vec3(0.333, 0.780, 0.686);
  vec3 deep = vec3(0.06, 0.37, 0.33);
  vec3 color = mix(light, deep, clamp(r.y * 1.3 - 0.25 + fine * 0.3, 0.0, 1.0));
  color = mix(color, deep, clamp(dust, 0.0, 1.0) * 0.5);
  gl_FragColor = vec4(color, clamp(wisp * 0.42 + dust * 0.6, 0.0, 1.0));
}
`;

export default function SmokeBackground({ blur = false }: { blur?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
    });
    if (!canvas || !gl) return;
    const shader = (type: number, source: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const sizeAt = gl.getUniformLocation(program, 'size');
    const timeAt = gl.getUniformLocation(program, 'time');

    const scale = 0.5;
    const resize = () => {
      canvas.width = Math.max(1, Math.round(window.innerWidth * scale));
      canvas.height = Math.max(1, Math.round(window.innerHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(sizeAt, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now() - 40000;
    let frame = 0;
    let last = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - last < 33) return;
      last = now;
      gl.uniform1f(timeAt, (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    if (still) {
      gl.uniform1f(timeAt, 40);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else frame = requestAnimationFrame(draw);
    canvas.classList.add('ready');

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className={`smoke ${blur ? 'blurred' : ''}`} aria-hidden="true" />;
}
