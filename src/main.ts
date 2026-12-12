import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { compile } from 'mathjs'
import { createClient } from '@supabase/supabase-js'

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
<header class="topbar">
  <div class="brand"><span class="brand-icon">◇</span> NEXUS <span>3D</span>
    <small>MATHEMATICAL STUDIO</small>
  </div>
  <div class="header-actions">
    <span class="header-status">● LIVE</span>
    <button id="reset">↺</button>
  </div>
</header>

<section class="tab-page" id="profilePage">
  <div class="page-heading">Your Profile</div>
  <article class="profile-card glass-card">
    <div class="avatar">N</div>
    <h2>NEXUS Creator</h2>
    <p class="muted">Free Account</p>
    <span class="plan-badge">FREE PLAN</span>
    <div class="profile-actions">
      <button class="ui-action" id="editProfile">✎ Edit Profile</button>
      <button class="ui-action" data-goto="subscription">♛ Manage Subscription</button>
      <button class="ui-action logout-action" id="logoutButton">⇥ Log Out</button>
    </div>
  </article>

  <div class="section-title">Creator Program</div>
  <article class="glass-card appeal-card">
    <div class="feature-icon">✦</div>
    <h3>Become a NEXUS Creator</h3>
    <p class="muted">Create content using NEXUS 3D and apply to become an official creator.</p>
    <label for="creatorChannel">YouTube / Social Channel Link</label>
    <input id="creatorChannel" class="ui-input" placeholder="https://youtube.com/@yourchannel">
    <label for="creatorReason">Tell us about your content</label>
    <textarea id="creatorReason" class="ui-input" rows="3" placeholder="What type of content do you plan to create?"></textarea>
    <div class="appeal-note">Applications are reviewed within approximately 24 hours. Approval may include requirements such as promoting NEXUS 3D and adding our app link to video descriptions.</div>
    <button class="primary-button" id="creatorAppeal">Submit Creator Appeal</button>
    <p class="muted appeal-status" id="appealStatus">No application submitted.</p>
  </article>
</section>

<section class="tab-page active" id="studioPage">
  <main class="workspace">
    <section class="viewport" id="viewport">
      <div class="viewport-label">GRAPH VIEW</div>
      <div class="view-switcher">
        <button id="view2d" class="view-button active">2D VIEW</button>
        <button id="view3d" class="view-button">3D VIEW</button>
      </div>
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
      <span>0</span><span>Speed</span>
      <select id="speed">
        <option value="0.5">0.5x</option>
        <option value="1" selected>1x</option>
        <option value="2">2x</option>
      </select>
      <span>6.28</span>
    </div>
  </section>
</section>

<section class="tab-page" id="subscriptionPage">
  <div class="page-heading">Unlock NEXUS Premium</div>
  <p class="page-subtitle">More power. More possibilities.</p>

  <article class="plan-card">
    <div class="plan-name">WEEKLY</div>
    <div class="plan-price">₹89 <small>/ week</small></div>
    <p>Explore premium features</p>
    <button class="plan-button">Choose Weekly</button>
  </article>

  <article class="plan-card featured-plan">
    <span class="popular-tag">MOST POPULAR</span>
    <div class="plan-name">MONTHLY</div>
    <div class="plan-price">₹129 <small>/ month</small></div>
    <p>Unlock your creative workflow</p>
    <button class="plan-button">Choose Monthly</button>
  </article>

  <article class="plan-card">
    <div class="plan-name">YEARLY</div>
    <div class="plan-price">₹899 <small>/ year</small></div>
    <p>Best value for long-term creators</p>
    <button class="plan-button">Choose Yearly</button>
  </article>

  <div class="section-title">Colour Palette Studio</div>
  <p class="page-subtitle">Choose a visual identity for your graphs.</p>
  <div class="palette-gallery">
    <button class="palette-tile" data-palette="Ocean"><span class="palette-preview ocean-preview"></span><b>Ocean</b><small>FREE</small></button>
    <button class="palette-tile" data-palette="Neon"><span class="palette-preview neon-preview"></span><b>Neon</b><small>FREE</small></button>
    <button class="palette-tile premium-tile" data-palette="Fire"><span class="palette-preview fire-preview"></span><b>Fire</b><small>♛ PREMIUM</small></button>
    <button class="palette-tile" data-palette="Emerald"><span class="palette-preview emerald-preview"></span><b>Emerald</b><small>FREE</small></button>
    <button class="palette-tile premium-tile" data-palette="Aurora"><span class="palette-preview aurora-preview"></span><b>Aurora</b><small>♛ PREMIUM</small></button>
    <button class="palette-tile premium-tile" data-palette="Sunset"><span class="palette-preview sunset-preview"></span><b>Sunset</b><small>♛ PREMIUM</small></button>
    <button class="palette-tile" data-palette="Monochrome"><span class="palette-preview mono-preview"></span><b>Monochrome</b><small>FREE</small></button>
    <button class="palette-tile premium-tile" data-palette="Rainbow"><span class="palette-preview rainbow-preview"></span><b>Rainbow</b><small>♛ PREMIUM</small></button>
  </div>
</section>

<nav class="bottom-nav">
  <button class="nav-tab" data-tab="profile"><span>♙</span>Profile</button>
  <button class="nav-tab active" data-tab="studio"><span>◇</span>Studio</button>
  <button class="nav-tab" data-tab="subscription"><span>♛</span>Subscription</button>
</nav>
`

// NEXUS AUTHENTICATION — SUPABASE
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
)

const authLayer = document.createElement('div')
authLayer.id = 'authLayer'
authLayer.innerHTML = `
  <div class="auth-glow auth-glow-one"></div>
  <div class="auth-glow auth-glow-two"></div>
  <div class="auth-content">
    <div class="auth-logo">◇</div>
    <div class="auth-brand">NEXUS <span>3D</span></div>
    <div class="auth-tagline">MATHEMATICAL CREATION REDEFINED</div>
    <div class="auth-card">
      <div class="auth-tabs">
        <button type="button" class="auth-tab active" data-auth="login">LOGIN</button>
        <button type="button" class="auth-tab" data-auth="signup">CREATE ACCOUNT</button>
      </div>
      <form id="authForm">
        <h2 id="authTitle">Welcome Back</h2>
        <p id="authDescription">Sign in to continue to your studio.</p>
        <div id="nameField" hidden>
          <label>FULL NAME</label>
          <input id="authName" class="ui-input" autocomplete="name" placeholder="Your name">
        </div>
        <label>EMAIL ADDRESS</label>
        <input id="authEmail" class="ui-input" type="email" autocomplete="email" placeholder="you@example.com" required>
        <label>PASSWORD</label>
        <input id="authPassword" class="ui-input" type="password" autocomplete="current-password" placeholder="Enter password" minlength="6" required>
        <button type="button" id="forgotPassword">Forgot password?</button>
        <button type="submit" class="primary-button auth-submit" id="authSubmit">LOGIN TO NEXUS</button>
        <p id="authMessage" role="status"></p>
      </form>
      <div class="auth-divider"><span>OR</span></div>
      <button type="button" class="guest-button" id="guestAccess">CONTINUE AS GUEST →</button>
    </div>
    <div class="auth-footer">POWERED BY NEXUS 3D STUDIO</div>
  </div>
`
document.querySelector('#app')!.appendChild(authLayer)

let authMode: 'login' | 'signup' = 'login'

function showAuthMessage(message: string) {
  const el = document.querySelector<HTMLElement>('#authMessage')
  if (el) el.textContent = message
}

function openAuth() {
  authLayer.classList.remove('auth-hidden')
  document.querySelector('#studioPage')?.classList.remove('active')
  document.querySelector('#profilePage')?.classList.remove('active')
  document.querySelector('#subscriptionPage')?.classList.remove('active')
}

function enterApp(name: string, email: string, guest = false) {
  if (guest) {
    localStorage.setItem('nexus3d_session', JSON.stringify({
      name, email, guest: true, loggedIn: true
    }))
  } else {
    localStorage.removeItem('nexus3d_session')
  }

  authLayer.classList.add('auth-hidden')

  const profileName = document.querySelector<HTMLElement>('.profile-card h2')
  const profileEmail = document.querySelector<HTMLElement>('.profile-card .muted')
  if (profileName) profileName.textContent = name
  if (profileEmail) profileEmail.textContent = guest ? 'Guest Account' : email

  document.querySelector<HTMLButtonElement>('[data-tab="studio"]')?.click()
  setTimeout(() => window.dispatchEvent(new Event('resize')), 100)
}

function setAuthMode(mode: 'login' | 'signup') {
  authMode = mode
  document.querySelectorAll<HTMLButtonElement>('.auth-tab').forEach(button => {
    button.classList.toggle('active', button.dataset.auth === mode)
  })

  const signup = mode === 'signup'
  const nameField = document.querySelector<HTMLElement>('#nameField')
  if (nameField) nameField.hidden = !signup

  document.querySelector('#authTitle')!.textContent = signup ? 'Create Your Account' : 'Welcome Back'
  document.querySelector('#authDescription')!.textContent = signup
    ? 'Join NEXUS and start creating.'
    : 'Sign in to continue to your studio.'
  document.querySelector('#authSubmit')!.textContent = signup ? 'CREATE ACCOUNT' : 'LOGIN TO NEXUS'
  document.querySelector<HTMLElement>('#forgotPassword')!.style.display = signup ? 'none' : 'block'

  const password = document.querySelector<HTMLInputElement>('#authPassword')
  if (password) password.autocomplete = signup ? 'new-password' : 'current-password'
  showAuthMessage('')
}

document.querySelectorAll<HTMLButtonElement>('.auth-tab').forEach(button => {
  button.addEventListener('click', () => setAuthMode(button.dataset.auth as 'login' | 'signup'))
})

document.querySelector<HTMLFormElement>('#authForm')!.addEventListener('submit', async event => {
  event.preventDefault()

  const email = document.querySelector<HTMLInputElement>('#authEmail')!.value.trim()
  const password = document.querySelector<HTMLInputElement>('#authPassword')!.value
  const name = document.querySelector<HTMLInputElement>('#authName')!.value.trim()
  const submit = document.querySelector<HTMLButtonElement>('#authSubmit')!

  if (!email || password.length < 6) {
    showAuthMessage('Enter a valid email and password (minimum 6 characters).')
    return
  }

  if (authMode === 'signup' && !name) {
    showAuthMessage('Please enter your full name.')
    return
  }

  submit.disabled = true
  submit.textContent = 'PLEASE WAIT...'
  showAuthMessage('')

  try {
    if (authMode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } }
      })

      if (error) throw error

      if (data.session) {
        enterApp(name, email)
      } else {
        showAuthMessage('Account created. Check your email to verify your account, then log in.')
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) throw error

      const profileName = data.user.user_metadata?.full_name || email.split('@')[0]
      enterApp(profileName, email)
    }
  } catch (error) {
    showAuthMessage(error instanceof Error ? error.message : 'Authentication failed. Please try again.')
  } finally {
    submit.disabled = false
    submit.textContent = authMode === 'signup' ? 'CREATE ACCOUNT' : 'LOGIN TO NEXUS'
  }
})

document.querySelector('#guestAccess')!.addEventListener('click', () => {
  enterApp('NEXUS Guest', '', true)
})

document.querySelector('#forgotPassword')!.addEventListener('click', async () => {
  const email = document.querySelector<HTMLInputElement>('#authEmail')!.value.trim()

  if (!email) {
    showAuthMessage('Enter your email address first.')
    return
  }

  showAuthMessage('Sending password recovery email...')

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin
  })

  showAuthMessage(error ? error.message : 'Password recovery email sent. Check your inbox.')
})

async function initializeAuthentication() {
  const { data, error } = await supabase.auth.getSession()

  if (error) {
    showAuthMessage('Unable to restore your session. Please log in.')
    openAuth()
    return
  }

  const user = data.session?.user

  if (user) {
    const email = user.email || ''
    const name = user.user_metadata?.full_name || email.split('@')[0] || 'NEXUS Creator'
    enterApp(name, email)
    return
  }

  const saved = localStorage.getItem('nexus3d_session')

  if (saved) {
    try {
      const session = JSON.parse(saved)
      if (session.guest && session.loggedIn) {
        enterApp('NEXUS Guest', '', true)
        return
      }
    } catch {
      localStorage.removeItem('nexus3d_session')
    }
  }

  openAuth()
}

void initializeAuthentication()


// MOBILE APP NAVIGATION — UI ONLY
document.querySelectorAll<HTMLButtonElement>('.nav-tab').forEach(button => {
  button.addEventListener('click', () => {
    const tab = button.dataset.tab
    document.querySelectorAll('.nav-tab').forEach(item => item.classList.toggle('active', item === button))
    document.querySelectorAll('.tab-page').forEach(page => page.classList.remove('active'))
    document.querySelector('#' + tab + 'Page')?.classList.add('active')
    if (tab === 'studio') {
      window.dispatchEvent(new Event('resize'))
    }
  })
})

document.querySelectorAll<HTMLButtonElement>('[data-goto]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelector<HTMLButtonElement>('[data-tab="subscription"]')?.click()
  })
})

document.querySelectorAll<HTMLButtonElement>('.palette-tile').forEach(button => {
  button.addEventListener('click', () => {
    const palette = button.dataset.palette
    const selector = document.querySelector<HTMLSelectElement>('#paletteSelect')
    if (selector && palette && Array.from(selector.options).some(option => option.value === palette)) {
      selector.value = palette
      selector.dispatchEvent(new Event('change'))
      document.querySelector<HTMLButtonElement>('[data-tab="studio"]')?.click()
    }
  })
})

document.querySelector('#creatorAppeal')?.addEventListener('click', () => {
  const channel = (document.querySelector<HTMLInputElement>('#creatorChannel')?.value || '').trim()
  const reason = (document.querySelector<HTMLTextAreaElement>('#creatorReason')?.value || '').trim()
  const status = document.querySelector('#appealStatus')
  if (!channel || !reason) {
    if (status) status.textContent = 'Please enter your channel link and content details.'
    return
  }
  if (status) status.textContent = 'Appeal form UI ready. Account submission will be connected when backend is added.'
})

document.querySelector('#editProfile')?.addEventListener('click', () => {
  alert('Profile editing will be connected with account setup later.')
})
document.querySelector('#logoutButton')?.addEventListener('click', async () => {
  const { error } = await supabase.auth.signOut()
  if (error) {
    alert('Logout failed: ' + error.message)
    return
  }
  localStorage.removeItem('nexus3d_session')
  openAuth()
})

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
// HD RENDER QUALITY CONTROLLER

type RenderQuality = 'Standard' | 'HD' | 'Full HD' | 'Ultra'

const qualityScales: Record<RenderQuality, number> = {
  'Standard': 1,
  'HD': 1.5,
  'Full HD': 2,
  'Ultra': 2.5
}

let renderQuality: RenderQuality = 'Standard'

function applyRenderQuality() {
  const scale = qualityScales[renderQuality]
  const pixelRatio = Math.min(
    (window.devicePixelRatio || 1) * scale,
    3
  )

  renderer.setPixelRatio(pixelRatio)

  const w = viewport.clientWidth
  const h = viewport.clientHeight

  if (w && h) renderer.setSize(w, h, false)
}

const qualityPanel = document.createElement('div')
qualityPanel.id = 'qualityPanel'

Object.assign(qualityPanel.style, {
  position: 'absolute',
  left: '8px',
  bottom: '8px',
  zIndex: '10',
  padding: '6px',
  borderRadius: '8px',
  background: 'rgba(5,12,24,0.92)',
  border: '1px solid #344966'
})

const qualitySelect = document.createElement('select')
qualitySelect.id = 'renderQuality'

Object.assign(qualitySelect.style, {
  background: '#101e32',
  color: '#ffffff',
  border: '1px solid #344966',
  borderRadius: '5px',
  padding: '7px',
  fontSize: '11px',
  fontWeight: '700'
})

Object.keys(qualityScales).forEach(name => {
  const option = document.createElement('option')
  option.value = name
  option.textContent = name
  qualitySelect.appendChild(option)
})

qualitySelect.addEventListener('change', () => {
  renderQuality = qualitySelect.value as RenderQuality
  applyRenderQuality()
})

qualityPanel.appendChild(qualitySelect)
viewport.appendChild(qualityPanel)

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

// NEXUS COLOUR PALETTE ENGINE

const palettes: Record<string, number[]> = {
  Ocean: [0x071b4a, 0x0759a8, 0x00b8d9, 0x8ff5ff],
  Neon: [0x32106b, 0x8b20cf, 0xff36a5, 0x42d9ff],
  Fire: [0x4b0808, 0xb51f12, 0xff6b00, 0xffed78],
  Emerald: [0x063c35, 0x087f65, 0x30d69a, 0xc5ffb8],
  Aurora: [0x103b59, 0x087f91, 0x6854cb, 0xd18cff],
  Sunset: [0x55204e, 0xd43c70, 0xff8548, 0xffdc83],
  Monochrome: [0x202633, 0x65748b, 0xc4d0df, 0xffffff],
  Rainbow: [0xff2638, 0xffa21a, 0xf3ed36, 0x20d879, 0x238cff, 0xb32cff]
}

let selectedPalette = 'Ocean'

try {
  const saved = localStorage.getItem('nexus3d-palette')
  if (saved && palettes[saved]) selectedPalette = saved
} catch {}

function getPaletteColor(position: number): THREE.Color {
  const palette = palettes[selectedPalette]
  const scaled = Math.max(0, Math.min(0.999999, position)) * (palette.length - 1)
  const index = Math.floor(scaled)
  const mix = scaled - index

  return new THREE.Color(palette[index]).lerp(
    new THREE.Color(palette[Math.min(index + 1, palette.length - 1)]),
    mix
  )
}

// COLOUR PALETTE SELECTOR

const palettePanel = document.createElement('div')
palettePanel.id = 'palettePanel'

Object.assign(palettePanel.style, {
  position: 'absolute',
  top: '8px',
  left: '8px',
  zIndex: '12',
  padding: '6px',
  borderRadius: '8px',
  background: 'rgba(5,12,24,0.94)',
  border: '1px solid #344966'
})

const paletteSelect = document.createElement('select')
paletteSelect.id = 'paletteSelect'

Object.assign(paletteSelect.style, {
  background: '#101e32',
  color: '#ffffff',
  border: '1px solid #344966',
  borderRadius: '5px',
  padding: '8px',
  fontSize: '11px',
  fontWeight: '700',
  maxWidth: '115px'
})

Object.keys(palettes).forEach(name => {
  const option = document.createElement('option')
  option.value = name
  option.textContent = name
  paletteSelect.appendChild(option)
})

paletteSelect.value = selectedPalette

paletteSelect.addEventListener('change', () => {
  selectedPalette = paletteSelect.value
  try {
    localStorage.setItem('nexus3d-palette', selectedPalette)
  } catch {}
  updateGraphs()
})

palettePanel.appendChild(paletteSelect)
viewport.appendChild(palettePanel)

let time = 0
let playing = false
let speed = 1

const tSlider = document.querySelector<HTMLInputElement>('#timeSlider')!
const timeValue = document.querySelector('#timeValue')!
const playButton = document.querySelector('#play')!

const formulaCache = new Map<string, import('mathjs').EvalFunction>();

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


type ViewMode = '2d' | '3d'
let viewMode: ViewMode = '2d'

function makeGraph(
  expression: string,
  mode: ViewMode,
) {
  const eq = expression.split('=')

  if (eq.length !== 2) {
    throw new Error('Use equation format: y = sin(x)')
  }

  const lhs = eq[0].trim().toLowerCase()
  const rhs = eq[1].trim()

  if (lhs !== 'y' && lhs !== 'z') {
    throw new Error('Supported equations: y=f(x), z=f(x,y)')
  }

  if (lhs === 'y' && mode === '2d') {
    const points: THREE.Vector3[] = []

    for (let i = 0; i <= 400; i++) {
      const x = -10 + i * (20 / 400)

      try {
        const y = safeEval(rhs, { x, t: time })
        if (Math.abs(y) < 100) {
          points.push(new THREE.Vector3(x, y, 0))
        }
      } catch {}
    }

    if (points.length < 2) throw new Error('Invalid curve')

    return new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ color: getPaletteColor(0.72), linewidth: 2 })
    )
  }

  const resolution = 64
  const geometry = new THREE.PlaneGeometry(
    20, 20, resolution, resolution
  )

  geometry.rotateX(-Math.PI / 2)

  const positions = geometry.attributes.position
  const values: number[] = []

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const y = -positions.getZ(i)

    try {
      const value = lhs === 'y'
        ? safeEval(rhs, { x, t: time })
        : safeEval(rhs, { x, y, t: time })

      if (!Number.isFinite(value) || Math.abs(value) > 100) {
        values.push(0)
        positions.setY(i, 0)
      } else {
        values.push(value)
        positions.setY(i, mode === '3d' ? value : 0)
      }
    } catch {
      values.push(0)
      positions.setY(i, 0)
    }
  }

  // Apply selected palette to every surface vertex
  const vertexColors = new Float32Array(positions.count * 3)
  const validValues = values.filter(Number.isFinite)
  const minValue = Math.min(...validValues)
  const maxValue = Math.max(...validValues)
  const range = Math.max(0.000001, maxValue - minValue)

  for (let i = 0; i < positions.count; i++) {
    const intensity = Math.max(
      0,
      Math.min(1, (values[i] - minValue) / range)
    )

    const c = getPaletteColor(intensity)
    vertexColors[i * 3] = c.r
    vertexColors[i * 3 + 1] = c.g
    vertexColors[i * 3 + 2] = c.b
  }

  geometry.setAttribute(
    'color',
    new THREE.BufferAttribute(vertexColors, 3)
  )

  positions.needsUpdate = true
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()

  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.42,
    metalness: 0.08
  })

  return new THREE.Mesh(geometry, material)
}

// GLOBAL VIEW SWITCHER

const view2dButton = document.querySelector<HTMLButtonElement>('#view2d')!
const view3dButton = document.querySelector<HTMLButtonElement>('#view3d')!

function setViewMode(mode: ViewMode) {
  viewMode = mode
  view2dButton.classList.toggle('active', mode === '2d')
  view3dButton.classList.toggle('active', mode === '3d')
  updateGraphs()
}

view2dButton.addEventListener('click', () => setViewMode('2d'))
view3dButton.addEventListener('click', () => setViewMode('3d'))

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

  rows.forEach((row) => {
    const input = row.querySelector<HTMLInputElement>('.formula-input')!
      const visible = row.querySelector<HTMLInputElement>('.visibility')!

    const expression = input.value.trim()


    if (!expression || !visible.checked) return

    try {
      const graph = makeGraph(
        expression,
        viewMode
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
    </div>
    <button class="delete-row">×</button>
  `

  const input = row.querySelector<HTMLInputElement>('.formula-input')!
  const visibility = row.querySelector<HTMLInputElement>('.visibility')!

  input.value = value

  input.addEventListener('input', updateGraphs)
  visibility.addEventListener('change', updateGraphs)

  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault()
      addRow()
      list.lastElementChild?.querySelector<HTMLInputElement>('input.formula-input')?.focus()
    }
  })

  row.querySelector('.delete-row')!.addEventListener('click', () => {
    row.remove()
    renumber()
    updateGraphs()
  })

  list.appendChild(row)

  if (value) {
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
  applyRenderQuality()
})

observer.observe(viewport)

// PERFORMANCE MONITOR + ANIMATION LOOP

const fpsMonitor = document.createElement('div');
fpsMonitor.id = 'fpsMonitor';
fpsMonitor.textContent = 'FPS: --';
Object.assign(fpsMonitor.style, {
  position: 'absolute',
  top: '8px',
  right: '8px',
  zIndex: '10',
  padding: '6px 9px',
  borderRadius: '7px',
  background: 'rgba(5,12,24,0.85)',
  color: '#64e6a0',
  fontSize: '11px',
  fontWeight: '700',
  fontFamily: 'monospace',
  pointerEvents: 'none'
});
viewport.appendChild(fpsMonitor);

let previous = 0;
let lastGraphUpdate = 0;
let fpsFrames = 0;
let fpsStart = 0;

function animate(now: number) {
  requestAnimationFrame(animate);

  if (!fpsStart) fpsStart = now;
  fpsFrames++;

  if (now - fpsStart >= 1000) {
    const fps = Math.round(fpsFrames * 1000 / (now - fpsStart));
    fpsMonitor.textContent = 'FPS: ' + fps;
    fpsMonitor.style.color =
      fps >= 55 ? '#64e6a0' : fps >= 28 ? '#ffd166' : '#ff6b6b';

    fpsFrames = 0;
    fpsStart = now;
  }

  if (playing && now - lastGraphUpdate >= 33) {
    const delta = previous ? Math.min((now - previous) / 1000, 0.1) : 0;
    setTime((time + delta * speed) % (Math.PI * 2));
    lastGraphUpdate = now;
  }

  previous = now;
  controls.update();
  renderer.render(scene, camera);
}

animate(0)
