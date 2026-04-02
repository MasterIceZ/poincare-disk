const canvas = document.querySelector('#canvas');
const gl = canvas.getContext('webgl', { antialias: true });

if(!gl) {
  console.error('WebGL not supported');
}

function resize() {
  const dispWidth = window.innerWidth;
  const dispHeight = window.innerHeight;
  const dpr = window.devicePixelRatio || 1;

  canvas.width = Math.floor(dispWidth * dpr);
  canvas.height = Math.floor(dispHeight * dpr);

  gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
}

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  const success = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
  if(success) {
    return shader;
  }

  console.error(gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
}

function createShaderProgram(gl, vertexShader, fragmentShader) {
  const shaderProgram = gl.createProgram();
  gl.attachShader(shaderProgram, vertexShader);
  gl.attachShader(shaderProgram, fragmentShader);
  gl.linkProgram(shaderProgram);

  const success = gl.getProgramParameter(shaderProgram, gl.LINK_STATUS);
  if(success) {
    return shaderProgram;
  }

  console.error(gl.getProgramInfoLog(shaderProgram));
  gl.deleteProgram(shaderProgram);
}

async function initShaders() {
  const vertexSource = await loadShaderSource("shaders/vertex.glsl");
  const fragmentSource = await loadShaderSource("shaders/fragment.glsl");

  const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);

  return createShaderProgram(gl, vertexShader, fragmentShader);
}

async function loadShaderSource(url) {
  const res = await fetch(url);
  return res.text();
}

async function main() {
  resize();
  window.addEventListener('resize', resize);

  const shaderProgram = await initShaders();
  gl.useProgram(shaderProgram);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(shaderProgram, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes      = gl.getUniformLocation(shaderProgram, 'u_resolution');
  const uTime     = gl.getUniformLocation(shaderProgram, 'u_time');
  const uGeoCount = gl.getUniformLocation(shaderProgram, 'u_geoCount');
  const uRotation = gl.getUniformLocation(shaderProgram, 'u_rotation');
  gl.uniform1i(uGeoCount, 12);
  gl.uniform1f(uRotation, 0.0);

  function render(t) {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, t / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}

main();