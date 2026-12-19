import { clubhouse } from "./clubhouse.js"

const $ = selector => document.querySelector(selector)
const main = $("main")
const stage = $("#stage")
const gate = $("#gate")
const wish = $("#wish")
const sound = $("#chimes")
let passcode = ""

const storage = {
  get(key) {
    try { return localStorage.getItem(key) || "" } catch { return "" }
  },
  set(key, value) {
    try {
      if (value) localStorage.setItem(key, value)
      else localStorage.removeItem(key)
    } catch { /* Private browsing can disable storage. */ }
  }
}

async function api(path, body) {
  if (path === "health") return { ok: true, voiceConfigured: false, passcodeRequired: false }
  if (path === "auth/verify") return { ok: true, devMode: true }
  if (path === "voice/join") return { ok: false, demoMode: true, reason: "Preview mode on GitHub Pages — live voice chat activates on Cloudflare!" }
  return { ok: false }
}

let context
function unlock() {
  const Audio = window.AudioContext || window.webkitAudioContext
  if (!Audio) return
  context ??= new Audio()
  context.resume().catch(() => {})
  const silent = context.createBufferSource()
  silent.buffer = context.createBuffer(1, 1, context.sampleRate)
  silent.connect(context.destination)
  silent.start()
  return context
}

function chime() {
  if (sound.ariaPressed !== "true" || !unlock()) return
  for (const [index, frequency] of [523, 659, 784, 1047].entries()) {
    const bell = context.createOscillator()
    const volume = context.createGain()
    const at = context.currentTime + index * 0.09
    bell.frequency.value = frequency
    volume.gain.setValueAtTime(0.001, at)
    volume.gain.exponentialRampToValueAtTime(0.09, at + 0.012)
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.9)
    bell.connect(volume).connect(context.destination)
    bell.start(at)
    bell.stop(at + 1)
  }
}
sound.ariaPressed = String(storage.get("arcade.chimes") !== "off")
sound.onclick = () => {
  sound.ariaPressed = String(sound.ariaPressed !== "true")
  storage.set("arcade.chimes", sound.ariaPressed === "true" ? "on" : "off")
  chime()
}

function showWish(game, button) {
  chime()
  const wrapped = game.status === "wrapped"
  const parcel = button.querySelector(".parcel")
  if (parcel && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    parcel.animate([0, -7, 6, -4, 3, 0].map(angle => ({ transform: "rotate(" + angle + "deg)" })), 450)
  }
  wish.querySelector(".parcel").className = "parcel " + (game.ribbon || "berry-gold")
  wish.querySelector("p").textContent = wrapped
    ? "Walk up to Uncle/Dad Chris’s mic, dream up your very own game, and this gift will unwrap into your game forever!"
    : "After Lainey, Daisy and Kinsley go first, tell Chris your name and your game idea at the mic. He’ll put your game right here!"
  wish.showModal()
}

function play(game, button) {
  const frame = document.createElement("iframe")
  frame.allow = "autoplay; fullscreen"
  frame.title = game.title
  frame.src = game.path
  stage.querySelector("nav span").textContent = game.title
  stage.hidden = false
  main.inert = true
  document.body.classList.add("playing")
  stage.append(frame)
  $("#back").focus({ preventScroll: true })
  $("#back").onclick = () => {
    frame.remove()
    stage.hidden = true
    main.inert = false
    document.body.classList.remove("playing")
    button.focus({ preventScroll: true })
  }
}

function cartridge(game) {
  const button = document.createElement("button")
  if (game.status === "wrapped" || game.status === "open") {
    button.className = game.status
    button.setAttribute("aria-label", game.status === "wrapped" ? game.title : "Open wish for " + game.title)
    button.innerHTML = game.status === "wrapped"
      ? '<span class="parcel"><i></i><i></i><b></b></span>'
      : '<svg><use href="#present"/></svg><b></b><small>Open wish</small>'
    button.querySelector(".parcel")?.classList.add(game.ribbon)
    button.querySelector("b").textContent = game.recipient
    button.onclick = () => showWish(game, button)
  } else {
    const playable = game.status === "playable"
    button.className = "game"
    button.innerHTML = `<img alt=""><span class="info"><b></b><small></small><small></small></span>
      ${playable ? '<span class="play"><svg><use href="#play"/></svg></span>' : '<span class="soon">Coming soon</span>'}`
    button.querySelector("img").src = game.cover || "./icon.svg"
    button.querySelector("b").textContent = game.title
    button.querySelector("small").textContent = game.subtitle || ""
    button.querySelector("small:last-child").textContent = game.ages || ""
    button.disabled = !playable
    if (playable) button.onclick = () => play(game, button)
  }
  return button
}

function lock() {
  main.hidden = true
  $("#loading").hidden = true
  gate.showModal()
}

function enter() {
  gate.close()
  $("#loading").hidden = true
  main.hidden = false
}

gate.oncancel = event => event.preventDefault()
gate.querySelector("form").onsubmit = async event => {
  event.preventDefault()
  const input = $("#passcode")
  passcode = input.value
  const submit = gate.querySelector("button")
  submit.disabled = true
  try {
    if ((await api("auth/verify", {})).ok) {
      storage.set("arcade.key", passcode)
      input.value = ""
      gate.querySelector("p").textContent = ""
      enter()
    } else {
      gate.querySelector("p").textContent = "That key didn’t fit. Try again!"
      input.select()
    }
  } catch {
    gate.querySelector("p").textContent = "Couldn’t check the key. Try again in a moment."
  } finally {
    submit.disabled = false
  }
}

async function start() {
  try {
    const [health, games] = await Promise.all([
      api("health"), fetch("./games.json", { cache: "no-cache" }).then(response => response.json())
    ])
    if (!health.ok) throw Error()
    for (const game of games) document.getElementById(game.section).append(cartridge(game))
    clubhouse({ api, storage, unlock, lock })
    if (health.passcodeRequired) {
      passcode = storage.get("arcade.key")
      if (!passcode || !(await api("auth/verify", {})).ok) return lock()
    }
    enter()
  } catch {
    $("#loading").innerHTML = '<p>We couldn’t open the toy chest.</p><button class="primary">Try again</button>'
    $("#loading button").onclick = () => location.reload()
  }
}
start()
