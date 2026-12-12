import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { compile } from 'mathjs'

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
<header class="topbar">
  <div class="brand">NEXUS <span>3D</span></div>
  <button id="reset">Reset View</button>
</header>

<main class="workspace">
  <section class="viewport" id="viewport">
    <div class="viewport-label">3D GRAPH</div>
    <div class="graph-info" id="graphInfo">READY</div>
  </section>

  <section class="formula-panel" id="formulaPanel">
    <div class="panel-heading">
      <strong>Expressions</strong>
      <button id="collapse">⌄</button>
    </div>
    <div id="expressionList"></div>
  </section>
</main>

<section class="animation-panel">
  <div class="animation-top">
    <button id="play">▶</button>
    <span>ANIMATION</span>
    <span id="timeValue">t = 0.00</span>
  </div>
  <input id="timeSlider" type="range" min="0" max="6.283" step="0.01" value="0">
  <div class="animation-bottom">
    <span>0</span>
    <span>Speed</span>
    <select id="speed">
      <option value="0.5">0.5x</option>
      <option value="1" selected>1x</option>
      <option value="2">2x</option>
    </select>
    <span>6.28</span>
  </div>
</section>
<footer><span>NEXUS 3D</span><span>Mathematical Engine</span></footer>
`

// THREE.JS

const viewport = document.querySelector('#viewport')!
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x101827)

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000)
camera.position.set(10, 9, 13)

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
})
renderer.setPixelRatio(1)
viewport.appendChild(renderer.domElement)

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.target.set(0, 0, 0)

const grid = new THREE.GridHelper(20, 40, 0x526b8c, 0x293c56)
scene.add(grid)
scene.add(new THREE.AxesHelper(10))
scene.add(new THREE.AmbientLight(0xffffff, 1.5))

const light = new THREE.DirectionalLight(0xffffff, 2)
light.position.set(8, 12, 10)
scene.add(light)

const graphGroup = new THREE.Group()
scene.add(graphGroup)

const colors = [
  0x45a1ff, 0xff647c, 0x62df9a,
  0xffc45c, 0xb58aff, 0x42d6d6
]

let time = 0
let playing = false
let speed = 1

const tSlider = document.querySelector<HTMLInputElement>('#timeSlider')!
const timeValue = document.querySelector('#timeValue')!
const playButton = document.querySelector('#play')!

const formulaCache = new Map<string, ReturnType<typeof compile>>();

function safeEval(formula: string, vars: Record<string, number>) {
  const allowed = [
    'x','y','z','t','pi','e',
    'sin','cos','tan','asin','acos','atan',
    'sqrt','abs','log','log10','exp',
    'floor','ceil','round','min','max',
    'sinh','cosh','tanh'
  ]

  const names = formula.match(/[a-zA-Z_][a-zA-Z_0-9]*/g) || []

  for (const name of names) {
    if (!allowed.includes(name.toLowerCase())) {
      throw new Error('Unsupported symbol: ' + name)
    }
  }

  let compiled = formulaCache.get(formula);

  if (!compiled) {
    compiled = compile(formula);
    formulaCache.set(formula, compiled);
  }

  const result = compiled.evaluate({
    ...vars,
    pi: Math.PI,
    e: Math.E
  })

  if (typeof result !== 'number' || !Number.isFinite(result)) {
    throw new Error('Invalid mathematical result')
  }

  return result
}

// GRAPH GENERATOR

function makeGraph(
  expression: string,
  extended: boolean,
  color: number
) {
  const eq = expression.split('=')

  if (eq.length !== 2) {
    throw new Error('Use equation format: y = sin(x)')
  }

  const lhs = eq[0].trim().toLowerCase()
  const rhs = eq[1].trim()

  const material = new THREE.MeshStandardMaterial({
    color,
    side: THREE.DoubleSide,
    roughness: 0.4,
    metalness: 0.1,
    transparent: true,
    opacity: 0.88
  })

  if (lhs === 'y' && !extended) {
    const points: THREE.Vector3[] = []

    for (let i = 0; i <= 300; i++) {
      const x = -10 + i * (20 / 300)
      try {
        const y = safeEval(rhs, { x, t: time })
        if (Math.abs(y) < 100) {
          points.push(new THREE.Vector3(x, y, 0))
        }
      } catch {}
    }

    if (points.length < 2) throw new Error('Invalid curve')

    const geometry = new THREE.BufferGeometry().setFromPoints(points)
    return new THREE.Line(
      geometry,
      new THREE.LineBasicMaterial({ color })
    )
  }

  // 3D surface: z = f(x,y)
  // or extended 2D curve: y = f(x), extended along z.

  const geometry = new THREE.PlaneGeometry(20, 20, 32, 32)
  geometry.rotateX(-Math.PI / 2)

  const positions = geometry.attributes.position

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const second = positions.getZ(i)

    try {
      let height = 0

      if (lhs === 'z') {
        height = safeEval(rhs, {
          x,
          y: second,
          t: time
        })
      } else if (lhs === 'y' && extended) {
        height = safeEval(rhs, {
          x,
          t: time
        })
      } else {
        throw new Error('Supported formats: y=f(x), z=f(x,y)')
      }

      positions.setY(i, height)
    } catch {
      positions.setY(i, 0)
    }
  }

  geometry.computeVertexNormals()

  return new THREE.Mesh(geometry, material)
}

// EXPRESSIONS

const list = document.querySelector('#expressionList')!
let counter = 0

function updateGraphs() {
  graphGroup.traverse(object => {
    const mesh = object as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();

    const material = mesh.material;
    if (Array.isArray(material)) {
      material.forEach(m => m.dispose());
    } else if (material) {
      material.dispose();
    }
  });

  graphGroup.clear()

  const rows = Array.from(
    list.querySelectorAll<HTMLElement>('.expression-row')
  )

  let count = 0

  rows.forEach((row, index) => {
    const input = row.querySelector<HTMLInputElement>('.formula-input')!
    const checkbox = row.querySelector<HTMLInputElement>('.extend-check')!
    const visible = row.querySelector<HTMLInputElement>('.visibility')!

    const expression = input.value.trim()

    checkbox.disabled = !expression.toLowerCase().startsWith('y =')

    if (!expression || !visible.checked) return

    try {
      const graph = makeGraph(
        expression,
        checkbox.checked,
        colors[index % colors.length]
      )

      graphGroup.add(graph)
      input.classList.remove('invalid')
      count++
    } catch {
      input.classList.add('invalid')
    }
  })

  document.querySelector('#graphInfo')!.textContent =
    count + ' ACTIVE GRAPHS'
}

function addRow(value = '') {
  counter++

  const row = document.createElement('div')
  row.className = 'expression-row'

  row.innerHTML = `
    <input class="visibility" type="checkbox" checked>
    <div class="expression-number">${counter}</div>
    <div class="expression-content">
      <input class="formula-input" type="text"
        placeholder="Enter expression..." autocomplete="off"
        autocapitalize="off" spellcheck="false">
      <label class="extend-label">
        <input class="extend-check" type="checkbox" disabled>
        Extend to 3D
      </label>
    </div>
    <button class="delete-row">×</button>
  `

  const input = row.querySelector<HTMLInputElement>('.formula-input')!
  const checkbox = row.querySelector<HTMLInputElement>('.extend-check')!
  const visibility = row.querySelector<HTMLInputElement>('.visibility')!

  input.value = value

  input.addEventListener('input', updateGraphs)
  checkbox.addEventListener('change', updateGraphs)
  visibility.addEventListener('change', updateGraphs)

  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault()
      addRow()
      list.lastElementChild?.querySelector('input.formula-input')?.focus()
    }
  })

  row.querySelector('.delete-row')!.addEventListener('click', () => {
    row.remove()
    renumber()
    updateGraphs()
  })

  list.appendChild(row)

  if (value) {
    checkbox.disabled = false
    updateGraphs()
  }
}

function renumber() {
  list.querySelectorAll('.expression-number').forEach((el, index) => {
    el.textContent = String(index + 1)
  })
  counter = list.children.length
}

addRow('y = sin(x)')

// ANIMATION

function setTime(value: number) {
  time = value
  tSlider.value = String(time)
  timeValue.textContent = 't = ' + time.toFixed(2)
  updateGraphs()
}

tSlider.addEventListener('input', () => {
  setTime(Number(tSlider.value))
})

playButton.addEventListener('click', () => {
  playing = !playing
  playButton.textContent = playing ? 'Ⅱ' : '▶'
})

document.querySelector<HTMLSelectElement>('#speed')!
  .addEventListener('change', event => {
    speed = Number((event.target as HTMLSelectElement).value)
  })

// RESET AND PANEL

document.querySelector('#reset')!.addEventListener('click', () => {
  camera.position.set(10, 9, 13)
  controls.target.set(0, 0, 0)
  controls.update()
})

document.querySelector('#collapse')!.addEventListener('click', () => {
  document.querySelector('#formulaPanel')!.classList.toggle('collapsed')
})

// MOBILE KEYBOARD MANAGEMENT

const app = document.querySelector<HTMLElement>('#app')!
const visual = window.visualViewport

function adjustHeight() {
  if (visual) {
    app.style.height = visual.height + 'px'
    app.style.top = visual.offsetTop + 'px'
  }
}

visual?.addEventListener('resize', adjustHeight)
visual?.addEventListener('scroll', adjustHeight)
adjustHeight()

// RESIZE

const observer = new ResizeObserver(() => {
  const w = viewport.clientWidth
  const h = viewport.clientHeight
  if (!w || !h) return

  camera.aspect = w / h
  camera.updateProjectionMatrix()
  renderer.setSize(w, h)
})

observer.observe(viewport)

// ANIMATION LOOP

let previous = 0;
let lastGraphUpdate = 0;

function animate(now: number) {
  requestAnimationFrame(animate);

  if (playing && now - lastGraphUpdate >= 33) {
    const delta = Math.min((now - previous) / 1000, 0.1);
    setTime((time + delta * speed) % (Math.PI * 2));
    lastGraphUpdate = now;
  }

  previous = now;
  controls.update();
  renderer.render(scene, camera);
}

animate(0)
