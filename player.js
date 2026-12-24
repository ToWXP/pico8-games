// Each game is a PICO-8 web export: <id>.html and <id>.js, plus a 128x128 shot in img/.
// To add one, add it here and to the playlist in index.html.
const games = {
  balloon: {
    title: 'BBBattle',
    about: 'Beat three mobs and collect the cured bubbles they drop to unlock the double jump, then find your way home. Hitting a mob can cost you a life.',
    keys: [['← →', 'Move'], ['X', 'Jump'], ['Z', 'Hit a mob, read a sign, open the door']],
    credit: 'Music by Gruber.',
  },
  castle: {
    title: 'Castle',
    about: 'Collect coins and stay out of the lava. Every ten coins make a gem, and there are enough coins for three.',
    keys: [['← →', 'Move'], ['X', 'Jump']],
  },
  paint: {
    title: 'Paint It',
    about: 'Walls turn red where you touch them. Paint more than 400 tiles to open the last door.',
    keys: [['← →', 'Move'], ['X', 'Jump'], ['Z', 'Open a door'], ['Z + ↓', 'Skip the tutorial']],
  },
  doom: {
    title: 'Super Sigma Doom Clone',
    about: 'Clear seven enemies out of a maze with very little ammunition. The map in the corner shows walls, doors and enemies.',
    keys: [['↑ ↓', 'Walk'], ['← →', 'Turn'], ['Z', 'Shoot'], ['X', 'Open a door']],
  },
}

const ids = Object.keys(games)
const $ = (id) => document.getElementById(id)
const links = [...document.querySelectorAll('#list a')]

// On a phone the PICO-8 page has its own touch buttons and needs the whole screen.
const touch = matchMedia('(pointer: coarse)').matches

let current = ids[0]
let frame = null
let clock = null

function show(id) {
  current = id
  document.body.dataset.game = id // picks the background in style.css
  const game = games[id]
  $('still').src = `img/${id}.png`
  $('eject').href = `${id}.html`
  $('now-title').textContent = game.title
  $('about').textContent = game.about
  $('credit').textContent = game.credit ?? ''
  $('keys').replaceChildren(
    ...game.keys.flatMap(([key, action]) => {
      const dt = document.createElement('dt')
      const dd = document.createElement('dd')
      dt.textContent = touch ? key.replace('Z', 'O') : key // the touch controls call it O
      dd.textContent = action
      return [dt, dd]
    }),
  )
  for (const a of links) {
    if (a.dataset.id === id) a.setAttribute('aria-current', 'true')
    else a.removeAttribute('aria-current')
  }
}

function stop() {
  clearInterval(clock)
  frame?.remove()
  frame = null
  $('screen').classList.remove('on')
  $('time').textContent = '00:00'
  $('now-state').textContent = 'Stopped'
}

function startClock() {
  const started = Date.now()
  const pad = (n) => String(n).padStart(2, '0')
  $('now-state').textContent = 'Playing'
  clock = setInterval(() => {
    const s = Math.floor((Date.now() - started) / 1000)
    $('time').textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`
  }, 500)
}

function play() {
  if (touch) {
    location.href = `${current}.html`
    return
  }
  stop()
  const own = document.createElement('iframe')
  frame = own
  own.title = games[current].title
  own.allow = 'autoplay; fullscreen; gamepad'
  own.src = `${current}.html`
  own.onload = () => {
    if (frame !== own) return
    // On its own, the PICO-8 page leaves a margin around the game. Here it fills the screen.
    const fill = own.contentDocument.createElement('style')
    fill.textContent = '#p8_frame_0, #p8_frame { width: 100vw !important; height: 100vh !important; max-width: none !important; max-height: none !important } html, body { overflow: hidden !important }'
    own.contentDocument.head.append(fill)
    // PICO-8 keeps the Tab key to itself, so Esc is the way out for keyboard users.
    own.contentWindow.addEventListener(
      'keydown',
      (e) => {
        if (e.key !== 'Escape') return
        e.preventDefault()
        e.stopImmediatePropagation()
        $('stop').focus()
      },
      true,
    )
    // Same effect as pressing the start button inside the PICO-8 page.
    own.contentWindow.p8_run_cart()
    own.contentWindow.focus()
    own.contentWindow.p8_script.addEventListener('load', () => frame === own && startClock())
  }
  $('screen').append(own)
  $('screen').classList.add('on')
  $('now-state').textContent = 'Loading'
}

// Changing game while one is running starts the new one, like changing track.
function select(id) {
  const playing = frame !== null
  if (playing && id === current) {
    frame.contentWindow.focus()
    return
  }
  show(id)
  if (playing) play()
}

const step = (by) => select(ids[(ids.indexOf(current) + by + ids.length) % ids.length])

$('bigplay').onclick = play
$('play').onclick = play
$('stop').onclick = stop
$('prev').onclick = () => step(-1)
$('next').onclick = () => step(1)
$('eject').addEventListener('click', stop)

for (const a of links) {
  a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return
    e.preventDefault()
    select(a.dataset.id)
  })
  a.addEventListener('dblclick', () => frame === null && play())
}

show(current)

// Fetch the other backgrounds early, so changing game doesn't flash.
addEventListener('load', () => {
  for (const name of ['castle', 'paint', 'doom']) new Image().src = `img/scene-${name}.png`
})
