// A low resolution light field under the glass. CSS supplies the same composition
// when WebGL is unavailable or the user prefers reduced motion.
export function sunrise(canvas) {
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let frame, gl, program, time, previous = -Infinity
  function shader(type, source) {
    const part = gl.createShader(type)
    gl.shaderSource(part, source)
    gl.compileShader(part)
    gl.attachShader(program, part)
    gl.deleteShader(part)
  }
  function setup() {
    gl = canvas.getContext('webgl', {alpha:false, antialias:false, depth:false, powerPreference:'low-power'})
    if (!gl) return false
    program = gl.createProgram()
    shader(gl.VERTEX_SHADER, `attribute vec2 p;
      varying vec2 uv;
      void main() { uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`)
    shader(gl.FRAGMENT_SHADER, `precision mediump float;
      varying vec2 uv;
      uniform float time;
      void main() {
        vec2 q = uv;
        float wave = sin(time*.62+q.y*4.)*.12+cos(time*.41+q.x*4.)*.13;
        float flare = length((q-vec2(.34+.23*sin(time*.5),.68+wave))*vec2(.93,1.24));
        vec3 gold = vec3(1.,.88,.25);
        vec3 amber = vec3(1.,.51,.08);
        vec3 coral = vec3(1.,.22,.16);
        vec3 c = mix(gold, amber, smoothstep(.01,.54,flare));
        c = mix(c,coral,smoothstep(.32,1.,q.x*.8+(1.-q.y)*.44+wave));
        gl_FragColor = vec4(c,1.);
      }`)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false
    gl.useProgram(program)
    const p = gl.getAttribLocation(program, 'p')
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(p)
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
    time = gl.getUniformLocation(program, 'time')
    return true
  }
  function draw(now) {
    if (now - previous >= 1000/24) {
      gl.uniform1f(time, now * .001 % (Math.PI * 200))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      previous = now
      canvas.hidden = false
    }
    frame = requestAnimationFrame(draw)
  }
  function resume() {
    cancelAnimationFrame(frame)
    // An undrawn canvas is black, so the gradient underneath shows until the first frame.
    if (still.matches || !gl) canvas.hidden = true
    if (document.hidden || still.matches) return
    if (!gl || !program) {
      try { if (!setup()) { program = null; canvas.hidden = true; return } }
      catch { program = null; canvas.hidden = true; return }
    }
    frame = requestAnimationFrame(draw)
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    cancelAnimationFrame(frame)
    canvas.hidden = true
  })
  canvas.addEventListener('webglcontextrestored', () => { gl = null; resume() })
  document.addEventListener('visibilitychange', resume)
  still.addEventListener('change', resume)
  resume()
}
