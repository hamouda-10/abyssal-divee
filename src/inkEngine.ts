export interface FrameLayout {
  vw: number;
  vh: number;
  dpr: number;
  portrait: boolean;
  s: number;
  ox: number;
  oy: number;
  n: number;
  sT: number;
  oxT: number;
  oyT: number;
  ring: number;
}

export interface TrailPoint {
  x: number; // frame px
  y: number; // frame px
  t: number; // performance.now() ms
  w: number; // base weight (1.0 first, 0.31 stepped)
}

export interface IntroOffsets {
  b0: [number, number];
  b1: [number, number];
  b2: [number, number];
}

export interface RevealDomRefs {
  hero: HTMLElement;
  l1: HTMLElement;
  l2: HTMLElement;
  tag: HTMLElement;
}

const MAX_POINTS = 1400;

const TRAIL_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aQuad;
layout(location = 1) in vec3 aPoint;

uniform vec2 uViewport;
uniform vec3 uFrame;

out vec2 vLocal;
out float vWeight;

void main() {
  vec2 centerPx = uFrame.xy + aPoint.xy * uFrame.z;
  float radPx = 64.0 * 2.4 * uFrame.z;
  vec2 posPx = centerPx + aQuad * radPx;
  vec2 ndc = vec2(
    (posPx.x / uViewport.x) * 2.0 - 1.0,
    1.0 - (posPx.y / uViewport.y) * 2.0
  );
  gl_Position = vec4(ndc, 0.0, 1.0);
  vLocal = aQuad * 2.4;
  vWeight = aPoint.z;
}
`;

const TRAIL_FS = `#version 300 es
precision highp float;

in vec2 vLocal;
in float vWeight;

uniform float uPack;

out vec4 outColor;

void main() {
  float d2 = dot(vLocal, vLocal);
  if (d2 > 5.76) discard;
  float v = vWeight * exp(-d2) * uPack;
  outColor = vec4(v, 0.0, 0.0, 0.0);
}
`;

const FINAL_VS = `#version 300 es
precision highp float;

void main() {
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

const FINAL_FS = `#version 300 es
precision highp float;

uniform sampler2D uBlobTex;
uniform sampler2D uTrailTex;
uniform sampler2D uRevealTex;
uniform vec2 uRes;
uniform vec2 uViewport;
uniform float uDpr;
uniform vec3 uFrame;
uniform vec3 uTLFrame;
uniform vec2 uIntro0;
uniform vec2 uIntro1;
uniform vec2 uIntro2;
uniform float uUnpack;

out vec4 outColor;

const vec3 INK = vec3(11.0 / 255.0, 34.0 / 255.0, 56.0 / 255.0);
const vec3 SAND = vec3(232.0 / 255.0, 229.0 / 255.0, 217.0 / 255.0);
const vec2 FRAME_DIM = vec2(1440.0, 968.0);

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

void main() {
  vec2 uvFbo = gl_FragCoord.xy / uRes;
  vec2 uvScreen = vec2(uvFbo.x, 1.0 - uvFbo.y);
  vec2 screenPx = uvScreen * uViewport;

  vec2 framePos = (screenPx - uFrame.xy) / uFrame.z;
  vec2 tlFramePos = (screenPx - uTLFrame.xy) / uTLFrame.z;

  vec2 uv0 = (tlFramePos - uIntro0) / FRAME_DIM;
  vec2 uv1 = (framePos - uIntro1) / FRAME_DIM;
  vec2 uv2 = (framePos - uIntro2) / FRAME_DIM;

  float b0 = texture(uBlobTex, uv0).r;
  float b1 = texture(uBlobTex, uv1).g;
  float b2 = texture(uBlobTex, uv2).b;
  float trail = texture(uTrailTex, uvFbo).r * uUnpack;

  float f = b0 + b1 + b2 + trail;
  float aa = max(fwidth(f) * 0.75, 0.001);
  float a = smoothstep(0.5 - aa, 0.5 + aa, f);

  if (a <= 0.0005) {
    outColor = vec4(0.0);
    return;
  }

  vec3 colour = INK;

  // Stars: 22-frame-px grid cells; hash > 0.8 places one dot in middle 60%
  vec2 cellCoord = framePos / 22.0;
  vec2 cell = floor(cellCoord);
  float h = hash12(cell);
  if (h > 0.8) {
    vec2 rnd = hash22(cell + 17.31);
    vec2 starCenter = 0.2 + 0.6 * rnd;
    vec2 deltaFrame = (fract(cellCoord) - starCenter) * 22.0;
    float distDevPx = length(deltaFrame) * uFrame.z * uDpr;

    float hRad = hash12(cell + 73.17);
    float hBri = hash12(cell + 139.43);
    float radDevPx = mix(0.55, 1.5, hRad) * (uFrame.z * uDpr) + 0.35 * uDpr;
    float edgeDevPx = 0.9 * uDpr;
    float dotMask = 1.0 - smoothstep(radDevPx, radDevPx + edgeDevPx, distDevPx);
    float brightness = mix(0.45, 1.0, hBri);
    colour = mix(colour, SAND, dotMask * brightness);
  }

  // Hidden reveal text
  float textA = texture(uRevealTex, uvScreen).a;
  colour = mix(colour, SAND, textA);

  outColor = vec4(colour * a, a);
}
`;

const REVEAL_HEADING = ['Mystery: What lives', 'below 6,000 m?'];
const REVEAL_BODY_LINES = [
  'Past six kilometres the floor drops into trenches',
  'colder than a fridge and darker than any night.',
  'Snailfish and glass sponges still live there, and',
  'we have mapped less of it than the Moon.',
];

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  src: string,
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Failed to create shader');
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || 'Unknown shader compile error';
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

function linkProgram(
  gl: WebGL2RenderingContext,
  vsSrc: string,
  fsSrc: string,
): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('Failed to create WebGL program');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog) || 'Unknown program link error';
    gl.deleteProgram(prog);
    throw new Error(log);
  }
  return prog;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(test).width > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export class InkEngine {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;

  private trailProg: WebGLProgram;
  private finalProg: WebGLProgram;

  private trailVao: WebGLVertexArrayObject;
  private finalVao: WebGLVertexArrayObject;
  private quadBuf: WebGLBuffer;
  private instBuf: WebGLBuffer;
  private instData = new Float32Array(MAX_POINTS * 3);

  private trailFbo: WebGLFramebuffer;
  private trailTex: WebGLTexture;
  private blobTex: WebGLTexture;
  private revealTex: WebGLTexture;
  private revealCanvas: HTMLCanvasElement;
  private revealCtx: CanvasRenderingContext2D;

  private useFloat: boolean;
  private cw = 1;
  private ch = 1;
  private tw = 1;
  private th = 1;
  private hasBlobs = false;

  // Uniform locations
  private uTrailViewport: WebGLUniformLocation | null;
  private uTrailFrame: WebGLUniformLocation | null;
  private uTrailPack: WebGLUniformLocation | null;

  private uFinalBlobTex: WebGLUniformLocation | null;
  private uFinalTrailTex: WebGLUniformLocation | null;
  private uFinalRevealTex: WebGLUniformLocation | null;
  private uFinalRes: WebGLUniformLocation | null;
  private uFinalViewport: WebGLUniformLocation | null;
  private uFinalDpr: WebGLUniformLocation | null;
  private uFinalFrame: WebGLUniformLocation | null;
  private uFinalTLFrame: WebGLUniformLocation | null;
  private uFinalIntro0: WebGLUniformLocation | null;
  private uFinalIntro1: WebGLUniformLocation | null;
  private uFinalIntro2: WebGLUniformLocation | null;
  private uFinalUnpack: WebGLUniformLocation | null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', {
      premultipliedAlpha: true,
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
    });
    if (!gl) {
      throw new Error('WebGL2 unavailable');
    }
    this.gl = gl;

    this.useFloat = !!gl.getExtension('EXT_color_buffer_float');

    this.trailProg = linkProgram(gl, TRAIL_VS, TRAIL_FS);
    this.finalProg = linkProgram(gl, FINAL_VS, FINAL_FS);

    this.uTrailViewport = gl.getUniformLocation(this.trailProg, 'uViewport');
    this.uTrailFrame = gl.getUniformLocation(this.trailProg, 'uFrame');
    this.uTrailPack = gl.getUniformLocation(this.trailProg, 'uPack');

    this.uFinalBlobTex = gl.getUniformLocation(this.finalProg, 'uBlobTex');
    this.uFinalTrailTex = gl.getUniformLocation(this.finalProg, 'uTrailTex');
    this.uFinalRevealTex = gl.getUniformLocation(this.finalProg, 'uRevealTex');
    this.uFinalRes = gl.getUniformLocation(this.finalProg, 'uRes');
    this.uFinalViewport = gl.getUniformLocation(this.finalProg, 'uViewport');
    this.uFinalDpr = gl.getUniformLocation(this.finalProg, 'uDpr');
    this.uFinalFrame = gl.getUniformLocation(this.finalProg, 'uFrame');
    this.uFinalTLFrame = gl.getUniformLocation(this.finalProg, 'uTLFrame');
    this.uFinalIntro0 = gl.getUniformLocation(this.finalProg, 'uIntro0');
    this.uFinalIntro1 = gl.getUniformLocation(this.finalProg, 'uIntro1');
    this.uFinalIntro2 = gl.getUniformLocation(this.finalProg, 'uIntro2');
    this.uFinalUnpack = gl.getUniformLocation(this.finalProg, 'uUnpack');

    // Trail VAO (instanced quad)
    const trailVao = gl.createVertexArray();
    const quadBuf = gl.createBuffer();
    const instBuf = gl.createBuffer();
    if (!trailVao || !quadBuf || !instBuf) {
      throw new Error('Failed to create trail WebGL buffers');
    }
    this.trailVao = trailVao;
    this.quadBuf = quadBuf;
    this.instBuf = instBuf;

    gl.bindVertexArray(this.trailVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.instBuf);
    gl.bufferData(gl.ARRAY_BUFFER, this.instData.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.bindVertexArray(null);

    // Final VAO (fullscreen triangle)
    const finalVao = gl.createVertexArray();
    if (!finalVao) throw new Error('Failed to create final VAO');
    this.finalVao = finalVao;

    // Trail FBO + texture
    const trailFbo = gl.createFramebuffer();
    const trailTex = gl.createTexture();
    const blobTex = gl.createTexture();
    const revealTex = gl.createTexture();
    if (!trailFbo || !trailTex || !blobTex || !revealTex) {
      throw new Error('Failed to create WebGL textures');
    }
    this.trailFbo = trailFbo;
    this.trailTex = trailTex;
    this.blobTex = blobTex;
    this.revealTex = revealTex;

    this.initTexture(this.blobTex);
    // 1x1 black placeholder until blobs.png uploads
    gl.bindTexture(gl.TEXTURE_2D, this.blobTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGB,
      1,
      1,
      0,
      gl.RGB,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0]),
    );

    this.initTexture(this.revealTex);
    gl.bindTexture(gl.TEXTURE_2D, this.revealTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 0]),
    );

    this.initTexture(this.trailTex);

    // Offscreen 2D canvas for hidden reveal text
    this.revealCanvas = document.createElement('canvas');
    const rCtx = this.revealCanvas.getContext('2d');
    if (!rCtx) throw new Error('2D context unavailable');
    this.revealCtx = rCtx;
  }

  private initTexture(tex: WebGLTexture) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }

  uploadBlobs(img: HTMLImageElement) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.blobTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    this.hasBlobs = true;
  }

  resize(layout: FrameLayout, refs: RevealDomRefs) {
    const gl = this.gl;
    const cw = Math.max(1, Math.round(layout.vw * layout.dpr));
    const ch = Math.max(1, Math.round(layout.vh * layout.dpr));
    const tw = Math.max(1, Math.round(cw / 4));
    const th = Math.max(1, Math.round(ch / 4));

    if (this.cw !== cw || this.ch !== ch) {
      this.cw = cw;
      this.ch = ch;
      this.canvas.width = cw;
      this.canvas.height = ch;
    }

    if (this.tw !== tw || this.th !== th) {
      this.tw = tw;
      this.th = th;
      this.allocateTrailTarget();
    }

    this.redrawRevealText(layout, refs);
  }

  private allocateTrailTarget() {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.trailTex);

    if (this.useFloat) {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA16F,
        this.tw,
        this.th,
        0,
        gl.RGBA,
        gl.HALF_FLOAT,
        null,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.trailFbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        this.trailTex,
        0,
      );
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        this.useFloat = false;
      }
    }

    if (!this.useFloat) {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA8,
        this.tw,
        this.th,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.trailFbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        this.trailTex,
        0,
      );
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  redrawRevealText(layout: FrameLayout, refs: RevealDomRefs) {
    const { cw, ch } = this;
    if (this.revealCanvas.width !== cw || this.revealCanvas.height !== ch) {
      this.revealCanvas.width = cw;
      this.revealCanvas.height = ch;
    }

    const ctx = this.revealCtx;
    ctx.setTransform(layout.dpr, 0, 0, layout.dpr, 0, 0);
    ctx.clearRect(0, 0, layout.vw, layout.vh);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';

    const heroRect = refs.hero.getBoundingClientRect();
    const rawR1 = refs.l1.getBoundingClientRect();
    const rawR2 = refs.l2.getBoundingClientRect();
    const rawTag = refs.tag.getBoundingClientRect();

    const r1 = {
      left: rawR1.left - heroRect.left,
      top: rawR1.top - heroRect.top,
      height: rawR1.height,
    };
    const r2 = {
      bottom: rawR2.bottom - heroRect.top,
    };
    const rTag = {
      left: rawTag.left - heroRect.left,
      top: rawTag.top - heroRect.top,
      width: rawTag.width,
    };

    // Heading: two lines, Rubik 500
    let headSize = 0.56 * r1.height;
    ctx.font = `500 ${headSize}px "Rubik", sans-serif`;

    if (layout.portrait) {
      const w0 = ctx.measureText(REVEAL_HEADING[0]).width;
      const w1 = ctx.measureText(REVEAL_HEADING[1]).width;
      const maxW = Math.max(w0, w1);
      if (maxW > 0) {
        const scale = Math.min(1.25, Math.max(0.2, (layout.vw - 44) / maxW));
        headSize *= scale;
        ctx.font = `500 ${headSize}px "Rubik", sans-serif`;
      }
    }

    const headLH = headSize * 1.12;
    const headLeft = r1.left + 0.02 * r1.height;
    const titleBlockH = r2.bottom - r1.top;
    const centerY = r1.top + 0.32 * titleBlockH;

    ctx.textBaseline = 'middle';
    ctx.fillText(REVEAL_HEADING[0], headLeft, centerY - headLH * 0.5);
    ctx.fillText(REVEAL_HEADING[1], headLeft, centerY + headLH * 0.5);

    // Body: four lines (or word-wrapped in portrait) at tagline's left and top
    const computedTagSize = parseFloat(getComputedStyle(refs.tag).fontSize) || 17.7;
    const onScreenTagSize = layout.portrait
      ? computedTagSize
      : computedTagSize * layout.s;
    const bodySize = 1.04 * onScreenTagSize;
    const bodyLH = bodySize * 1.5;

    ctx.font = `500 ${bodySize}px "Rubik", sans-serif`;
    ctx.textBaseline = 'middle';

    const bodyLines = layout.portrait
      ? wrapText(ctx, REVEAL_BODY_LINES.join(' '), Math.max(80, rTag.width))
      : REVEAL_BODY_LINES;

    for (let i = 0; i < bodyLines.length; i++) {
      ctx.fillText(bodyLines[i], rTag.left, rTag.top + (i + 0.5) * bodyLH);
    }

    // Upload to WebGL texture
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.revealTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      this.revealCanvas,
    );
  }

  render(
    layout: FrameLayout,
    points: TrailPoint[],
    now: number,
    intro: IntroOffsets,
  ): number {
    const gl = this.gl;

    // 1. Pack live trail points & prune expired ones
    let liveCount = 0;
    let writeIdx = 0;
    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      const age = (now - pt.t) / 1000;
      if (age >= 4.6) {
        continue;
      }
      let env = 1.0;
      if (age < 0.35) {
        const k = Math.max(0, age / 0.35);
        const inv = 1 - k;
        env = 1 - inv * inv * inv;
      } else if (age > 4.0) {
        const k = (age - 4.0) / 0.6;
        env = 1 - k * k * (3 - 2 * k);
      }

      points[writeIdx++] = pt;
      if (liveCount < MAX_POINTS) {
        const o = liveCount * 3;
        this.instData[o] = pt.x;
        this.instData[o + 1] = pt.y;
        this.instData[o + 2] = pt.w * env;
        liveCount++;
      }
    }
    points.length = writeIdx;

    // 2. Pass 1: quarter-res additive trail field
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.trailFbo);
    gl.viewport(0, 0, this.tw, this.th);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (liveCount > 0) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(this.trailProg);
      gl.uniform2f(this.uTrailViewport, layout.vw, layout.vh);
      gl.uniform3f(this.uTrailFrame, layout.ox, layout.oy, layout.s);
      gl.uniform1f(this.uTrailPack, this.useFloat ? 1.0 : 0.25);

      gl.bindVertexArray(this.trailVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.instBuf);
      gl.bufferSubData(
        gl.ARRAY_BUFFER,
        0,
        this.instData.subarray(0, liveCount * 3),
      );
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, liveCount);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
    }

    // 3. Pass 2: full-screen metaball + stars + hidden reveal text
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.cw, this.ch);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (!this.hasBlobs && liveCount === 0) {
      return liveCount;
    }

    gl.useProgram(this.finalProg);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.blobTex);
    gl.uniform1i(this.uFinalBlobTex, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.trailTex);
    gl.uniform1i(this.uFinalTrailTex, 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.revealTex);
    gl.uniform1i(this.uFinalRevealTex, 2);

    gl.uniform2f(this.uFinalRes, this.cw, this.ch);
    gl.uniform2f(this.uFinalViewport, layout.vw, layout.vh);
    gl.uniform1f(this.uFinalDpr, layout.dpr);
    gl.uniform3f(this.uFinalFrame, layout.ox, layout.oy, layout.s);
    gl.uniform3f(this.uFinalTLFrame, layout.oxT, layout.oyT, layout.sT);
    gl.uniform2f(this.uFinalIntro0, intro.b0[0], intro.b0[1]);
    gl.uniform2f(this.uFinalIntro1, intro.b1[0], intro.b1[1]);
    gl.uniform2f(this.uFinalIntro2, intro.b2[0], intro.b2[1]);
    gl.uniform1f(this.uFinalUnpack, this.useFloat ? 1.0 : 4.0);

    gl.bindVertexArray(this.finalVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);

    return liveCount;
  }

  destroy() {
    const gl = this.gl;
    gl.deleteProgram(this.trailProg);
    gl.deleteProgram(this.finalProg);
    gl.deleteVertexArray(this.trailVao);
    gl.deleteVertexArray(this.finalVao);
    gl.deleteBuffer(this.quadBuf);
    gl.deleteBuffer(this.instBuf);
    gl.deleteFramebuffer(this.trailFbo);
    gl.deleteTexture(this.trailTex);
    gl.deleteTexture(this.blobTex);
    gl.deleteTexture(this.revealTex);
  }
}
