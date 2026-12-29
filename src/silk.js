import { reduced, onMotionChange } from './motion.js'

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
uniform vec2 u_photo;
uniform float u_progress;
uniform float u_scroll;
uniform float u_focus;
out vec4 color;

// A luz se dissipa nas bordas de cada dobra do tecido.
float diffuse(float d) {
  return exp2(-d * d);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_size;
  float aspect = u_size.x / u_size.y;
  float landscape = smoothstep(.75, 1.4, aspect);
  // A faixa de luz segue o gesto na água, sem atravessar as colunas de texto.
  float x = (uv.x - .5) * clamp(aspect, .74, 2.2) - .07 * u_focus;
  float phase = 6.2831853 * u_progress + 3.2 * u_scroll;
  float drift = sin(phase + 3. * x);

  // Luz lateral e penumbra. A máscara poupa as colunas de texto.
  float mask = 1. - .78 * smoothstep(.14, .31, abs(uv.x - .5));
  float slope = uv.y - .34 * x + .08 * drift;
  float silk = diffuse(4. * (slope - .62 - .16 * cos(phase)))
             + .55 * diffuse(6. * (slope - .96 + .09 * drift));
  float shade = diffuse(5. * (slope - .25 + .12 * cos(phase)));

  // O reflexo acompanha a linha de apoio do frasco nos dois enquadramentos.
  float floorY = uv.y - u_photo.x;
  float swell = .024 * sin(9. * x + 2. * phase) + .012 * cos(17. * x - phase);
  float water = diffuse(9. * floorY) * diffuse(2.6 * x);
  float glint = diffuse(20. * (floorY + swell))
              + .58 * diffuse(31. * (floorY + .075 - .65 * swell));
  // As linhas de luz se cruzam no plano da água, atrás dos ingredientes.
  float ripple = floorY + .043 * cos(x * 13. + phase) + .7 * swell;
  float caustic = diffuse(65. * ripple) + .6 * diffuse(85. * (ripple - .018 + .6 * swell));
  float shine = mask * (.34 * silk + water * (.4 * glint + .24 * caustic));
  // No celular, o nome e a pirâmide ficam acima e abaixo da foto.
  float photo = smoothstep(-.04, .04, floorY - .46 * x * x)
              * (1. - smoothstep(-.12, .07, uv.y - u_photo.y + .85 * x * x));
  shine *= mix(photo, 1., landscape);

  // O grão fica preso ao pixel, mesmo quando a luz e a página se movem.
  uvec2 pixel = uvec2(gl_FragCoord.xy);
  uint h = pixel.x * 1597334677u ^ pixel.y * 3812015801u;
  h = (h ^ (h >> 16)) * 2246822519u;
  float grain = float(h >> 24) / 255. - .5;
  float shadow = .12 * mask * shade;
  vec3 tint = mix(vec3(1., .76, .51), vec3(1., .98, .89), smoothstep(.02, .28, shine));
  vec3 light = vec3(.56, .25, .12) * shadow + tint * shine;
  float alpha = shadow + shine + .018;
  color = vec4(light + .009 + .018 * grain, alpha);
}`

function compile(gl) {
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
  return program
}

function bind(gl, program) {
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const at = (name) => gl.getUniformLocation(program, name)
  return {
    size: at('u_size'),
    photo: at('u_photo'),
    phase: at('u_progress'),
    scroll: at('u_scroll'),
    focus: at('u_focus'),
  }
}

export function createSilk(canvas) {
  const panel = document.querySelector('#panel')
  const photo = canvas.parentElement?.querySelector('.composition')
  const period = 20
  canvas.dataset.period = period
  let gl, program, parallel, uniforms, frame, last
  let visible = false
  let elapsed = 0
  let scroll = 0
  let focus = 0

  function draw(now) {
    if (last !== undefined) elapsed = (elapsed + Math.min(80, now - last)) % (period * 1000)
    last = now
    gl.uniform1f(uniforms.phase, reduced.matches ? 0 : elapsed / (period * 1000))
    gl.uniform1f(uniforms.scroll, reduced.matches ? 0 : scroll)
    gl.uniform1f(uniforms.focus, reduced.matches ? 0 : focus)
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
    if (!program) {
      parallel = gl.getExtension('KHR_parallel_shader_compile')
      program = compile(gl)
      if (!program) return
    }
    // Evite bloquear o primeiro quadro aguardando a compilação na GPU.
    if (!uniforms && parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
      frame = requestAnimationFrame(refresh)
      return
    }
    uniforms ??= bind(gl, program)
    if (!uniforms) {
      program = null
      return
    }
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
    // A altura livre muda com o tamanho da grade. Meça só ao redimensionar.
    const bounds = canvas.getBoundingClientRect()
    const box = photo?.getBoundingClientRect() ?? bounds
    gl.uniform2f(uniforms.photo, (bounds.bottom - box.bottom) / h, (bounds.bottom - box.top) / h)
    if (reduced.matches) draw()
    else frame = requestAnimationFrame(draw)
  }

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    cancelAnimationFrame(frame)
    program = uniforms = null
  })
  canvas.addEventListener('webglcontextrestored', refresh)
  document.addEventListener('visibilitychange', refresh)
  if (panel) new MutationObserver(refresh).observe(panel, { attributeFilter: ['open'] })
  onMotionChange(refresh)
  const resize = new ResizeObserver(refresh)
  resize.observe(canvas)
  if (photo) resize.observe(photo)
  new IntersectionObserver((entries) => {
    visible = entries.at(-1).isIntersecting
    refresh()
  }).observe(canvas)
  return (progress, light = 0) => {
    focus = Math.max(-1, Math.min(1, light))
    scroll = Math.max(0, Math.min(1, progress))
  }
}
