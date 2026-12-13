import fragment from "./melt.frag?raw";
const vertex = `
attribute vec2 uv;
varying vec2 vUV;
void main(){vUV=uv;gl_Position=vec4(uv,0.,1.);}`;
export function createRenderer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!context || !context.getExtension("OES_standard_derivatives"))
    return null;
  const gl = context;
  const prog = gl.createProgram();
  if (!prog) return null;
  function attach(type: number, source: string) {
    const shader = gl.createShader(type);
    if (!shader) throw Error("WebGL shader allocation failed");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(prog!, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, vertex);
  attach(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(prog));
    gl.deleteProgram(prog);
    return null;
  }
  gl.useProgram(prog);
  const scene = gl.getUniformLocation(prog, "scene"),
    move = gl.getUniformLocation(prog, "move"),
    look = gl.getUniformLocation(prog, "look"),
    info = gl.getUniformLocation(prog, "info");
  const vb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const a = gl.getAttribLocation(prog, "uv");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  return {
    draw({
      time,
      progress,
      width,
      height,
      x,
      y,
      size,
      flow,
      px,
      py,
      mobile,
      pool,
    }: {
      time: number;
      progress: number;
      width: number;
      height: number;
      x: number;
      y: number;
      size: number;
      flow: number;
      px: number;
      py: number;
      mobile: boolean;
      pool: number;
    }) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform4f(scene, time, progress, width, height);
      gl.uniform4f(move, x, y, size, flow);
      gl.uniform4f(
        info,
        mobile ? 0.11 : Math.min(1.09, (width * 0.222) / size),
        width / (size * canvas.width),
        pool,
        0,
      );
      gl.uniform2f(look, px, py);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(vb);
      gl.useProgram(null);
      gl.deleteProgram(prog);
    },
  };
}
