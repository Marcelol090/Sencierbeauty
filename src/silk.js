import { reduced } from './motion.js'

// Um triângulo cobre o visor inteiro. O fundo e os frascos continuam no DOM.
const vertex = `#version 300 es
void main() {
  const vec2 corners[3] = vec2[3](vec2(-1., -1.), vec2(3., -1.), vec2(-1., 3.));
  gl_Position = vec4(corners[gl_VertexID], 0., 1.);
}`

const fragment = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 u_size;
uniform float u_progress;
uniform float u_scroll;
out vec4 color;

// Uma dobra larga com um reflexo estreito, como luz sobre cetim.
float fold(float d) {
  float spread = mix(5., 28., smoothstep(-.05, .05, d));
  float edge = 1. / (1. + spread * spread * d * d);
  return .60 * edge + .4 * edge * edge * edge;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_size;
  float aspect = u_size.x / u_size.y;
  float landscape = smoothstep(.75, 1.4, aspect);
  vec2 p = uv - vec2(.5 + .15 * landscape, .52);
  float mask = 1. - smoothstep(.22, .62, length(p * vec2(1.22, .89)));
  p.x *= clamp(aspect, .8, 2.2);
  p.y -= .36 * u_scroll;
  float phase = 6.2831853 * u_progress;
  vec2 wave = vec2(sin(phase), cos(phase));
  float bias = p.y - .34 * p.x + .09 * wave.x;
  float warp = .15 * sin(5. * p.x + 2. * bias + .7 * wave.y)
             + .06 * cos(8. * bias - 3. * p.x + wave.x);
  float silk = bias + warp;
  float shine = fold(silk - .16) + .65 * fold(silk + .32 + warp * .45)
              + .42 * fold(p.x * .86 + .45 * p.y - warp + .08 * wave.y - .32);

  // Ruído no alfa disfarça as faixas sem cobrir a textura de fundo.
  uvec2 pixel = uvec2(gl_FragCoord.xy);
  uint h = pixel.x * 1597334677u ^ pixel.y * 3812015801u;
  h = (h ^ (h >> 16)) * 2246822519u;
  float grain = float(h >> 24) / 255. - .5;
  float alpha = mask * .31 * shine + .03 * grain;
  vec3 tint = mix(vec3(.69, .28, .34), vec3(.90, .48, .45), smoothstep(.0, .14, shine));
  tint = mix(tint, vec3(1., .73, .62), smoothstep(.14, .37, shine));
  tint = mix(tint, vec3(1., .90, .75), smoothstep(.37, .64, shine));
  tint = mix(tint, vec3(1., .99, .91), smoothstep(.64, 1., shine));
  color = vec4(tint, 1.) * max(0., alpha);
}`

function prepare(gl) {
  const program = gl.createProgram()
  if (!program) return null
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(kind)
    if (!shader) {
      gl.deleteProgram(program)
      return null
    }
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const at = (name) => gl.getUniformLocation(program, name)
  return { size: at('u_size'), phase: at('u_progress'), scroll: at('u_scroll') }
}

export function createSilk(canvas) {
  const panel = document.querySelector('#panel')
  const period = 20
  canvas.dataset.period = period
  let gl, uniforms, frame, last
  let visible = false
  let elapsed = 0
  let scroll = 0

  function draw(now) {
    if (last !== undefined) elapsed = (elapsed + Math.min(80, now - last)) % (period * 1000)
    last = now
    gl.uniform1f(uniforms.phase, reduced.matches ? 0 : elapsed / (period * 1000))
    gl.uniform1f(uniforms.scroll, reduced.matches ? 0 : scroll)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (!reduced.matches) frame = requestAnimationFrame(draw)
  }

  function refresh() {
    cancelAnimationFrame(frame)
    last = undefined
    if (!visible || document.hidden || panel?.open) return
    gl ??= canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
    })
    if (!gl || gl.isContextLost()) return
    uniforms ??= prepare(gl)
    if (!uniforms) return
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    // A luz é difusa. Um limite por área evita multiplicar o custo em telas HiDPI.
    const scale = Math.min(1, Math.sqrt(240000 / (w * h)))
    const width = Math.max(1, Math.floor(w * scale))
    const height = Math.max(1, Math.floor(h * scale))
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(uniforms.size, canvas.width, canvas.height)
    if (reduced.matches) draw()
    else frame = requestAnimationFrame(draw)
  }

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    cancelAnimationFrame(frame)
    uniforms = null
  })
  canvas.addEventListener('webglcontextrestored', refresh)
  document.addEventListener('visibilitychange', refresh)
  if (panel) new MutationObserver(refresh).observe(panel, { attributeFilter: ['open'] })
  reduced.addEventListener('change', refresh)
  new ResizeObserver(refresh).observe(canvas)
  new IntersectionObserver((entries) => {
    visible = entries.at(-1).isIntersecting
    refresh()
  }).observe(canvas)
  return (progress) => {
    scroll = Math.max(0, Math.min(1, progress))
  }
}
