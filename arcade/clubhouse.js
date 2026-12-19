const $ = selector => document.querySelector(selector)
const names = ["Family Guest", "Lainey", "Daisy", "Kinsley", "Chris"]
const ids = ["guest", "lainey", "daisy", "kinsley", "chris"]

// The owl, bunny, fox, cat and bear are the same on the picker and in calls.
function portrait(index) {
  const [sky, fur, ears] = [
    ["#a4caca", "#965f43", "M9 28 8 12 23 19H41L56 12 55 28"],
    ["#f5a79b", "#fff0cc", "M18 29Q5 -7 21 4Q27 7 28 21H36Q38 2 46 3Q55 4 46 29"],
    ["#f1ce77", "#d96828", "M12 31 10 7Q22 8 27 21H37Q46 7 54 7L51 31"],
    ["#989bda", "#424068", "M9 31 11 6 27 19H37L53 6 55 31"],
    ["#92bba3", "#a76738", "M15 29A10 10 0 1 1 26 18H38A10 10 0 1 1 49 29"]
  ][index] || ["#a4caca","#965f43",""]
  const face = document.createElement("span")
  face.className = "face"
  face.style.background = sky
  face.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M10 64Q32 35 54 64" fill="#ab3340"/>
    <g fill="${fur}"><path d="${ears}"/><ellipse cx="32" cy="36" rx="24" ry="20"/></g>
    <path fill="#fff2cf" d="M9 35Q25 29 32 42Q39 29 55 35Q52 54 32 55Q12 53 9 35"/>
    ${index === 0 ? '<g fill="#ffe8ae"><circle cx="21" cy="32" r="11"/><circle cx="43" cy="32" r="11"/></g>' : ""}
    <g fill="#241b23" stroke="#fff1cc" stroke-width="1"><ellipse cx="22" cy="33" rx="3.2" ry="4"/><ellipse cx="42" cy="33" rx="3.2" ry="4"/></g>
    <path fill="#542823" d="M27 41Q32 37 37 41L32 46Z"/>
    <path fill="none" stroke="#542823" stroke-linecap="round" stroke-width="1.5" d="M27 46q5 5 10 0"/>
    <path fill="#b62e36" d="M14 52Q32 59 50 52L50 59Q32 66 14 59Z"/>
  </svg>`
  return face
}

async function sdk() {
  if (!window.RealtimeKitClient) {
    await new Promise((resolve, reject) => {
      const script = document.createElement("script")
      script.src = "https://cdn.jsdelivr.net/npm/@cloudflare/realtimekit@latest/dist/browser.js"
      script.onload = resolve
      script.onerror = reject
      document.head.append(script)
    })
  }
  return window.RealtimeKitClient
}

function draggable(card, mini) {
  let right = true
  let bottom = true
  let drag
  let moved = false

  function bounds() {
    const style = getComputedStyle(document.body)
    const inset = edge => 10 + parseFloat(style.getPropertyValue("--" + edge))
    return {
      left: inset("left"), top: inset("top"),
      right: innerWidth - card.offsetWidth - inset("right"),
      bottom: innerHeight - card.offsetHeight - inset("bottom")
    }
  }

  function move(x, y) {
    card.style.transform = `translate3d(${x}px,${y}px,0)`
  }

  function snap() {
    if (card.hidden || drag) return
    const b = bounds()
    move(right ? b.right : b.left, bottom ? b.bottom : b.top)
  }

  function collapse(value) {
    card.classList.toggle("small", value)
    snap()
  }

  for (const handle of [mini, $("#handle")]) {
    handle.onpointerdown = e => {
      if (e.button !== 0 || drag) return
      const { left, top } = card.getBoundingClientRect()
      drag = { id: e.pointerId, dx: e.clientX - left, dy: e.clientY - top, left, top, b: bounds() }
      moved = false
      handle.setPointerCapture(e.pointerId)
      card.classList.add("dragging")
      document.body.classList.add("moving")
    }
    handle.onpointermove = e => {
      if (e.pointerId !== drag?.id) return
      const { dx, dy, left, top, b } = drag
      const x = e.clientX - dx
      const y = e.clientY - dy
      if (Math.hypot(x - left, y - top) > 5) moved = true
      if (moved) move(Math.max(b.left, Math.min(x, b.right)), Math.max(b.top, Math.min(y, b.bottom)))
    }
    handle.onlostpointercapture = e => {
      if (e.pointerId !== drag?.id) return
      const rect = card.getBoundingClientRect()
      right = rect.left + rect.width / 2 >= innerWidth / 2
      bottom = rect.top + rect.height / 2 >= innerHeight / 2
      drag = null
      card.classList.remove("dragging")
      document.body.classList.remove("moving")
      snap()
    }
  }
  mini.onclick = e => { if (!moved || !e.detail) collapse(false) }
  $("#minimize").onclick = () => collapse(true)
  new ResizeObserver(snap).observe(card)
  window.addEventListener("resize", snap)
  return collapse
}

export function clubhouse({ api, storage, unlock, lock }) {
  const picker = $("#choose")
  const form = picker.querySelector("form")
  const guest = form.querySelector("input")
  const status = picker.querySelector("[role=status]")
  const card = $("#call")
  const mini = $("#mini")
  const notice = $("#notice")
  const collapse = draggable(card, mini)
  const members = new Map()
  const listeners = []
  let meeting
  let self
  let busy = false
  let speakerTimer
  let context

  for (const index of [1, 2, 3]) $("#friends").append(portrait(index))
  for (const index of [1, 2, 3, 4, 0]) {
    const button = document.createElement("button")
    button.append(portrait(index), names[index])
    button.onclick = () => {
      if (index) return join(index, names[index])
      form.hidden = false
      guest.value = storage.get("arcade.guest")
      guest.focus()
    }
    $("#people").append(button)
  }

  $("#join").onclick = () => {
    if (self) return collapse(false)
    form.hidden = true
    status.textContent = ""
    picker.showModal()
  }
  picker.querySelector(".close").onclick = () => picker.close()
  picker.oncancel = e => { if (busy) e.preventDefault() }
  form.onsubmit = event => {
    event.preventDefault()
    if (guest.value.trim()) join(0, guest.value.trim())
  }

  function listen(target, event, handler) {
    target.on(event, handler)
    listeners.push(() => target.off(event, handler))
  }

  function buttons() {
    for (const type of ["audio", "video"]) {
      const button = $("#" + type)
      const on = self[type + "Enabled"]
      button.ariaPressed = String(on)
      button.querySelector("span").textContent = (type === "audio" ? "Mic" : "Camera") + (on ? " on" : " off")
    }
  }

  // Keep the same elements throughout a call, including when the card is minimized.
  function add(person, index) {
    if (members.has(person.id)) return
    const tile = document.createElement("div")
    tile.className = "tile"
    const video = document.createElement("video")
    video.muted = video.autoplay = video.playsInline = true
    const label = document.createElement("span")
    label.textContent = person === self ? "You" : person.name
    const face = portrait(index ?? (Number(person.customParticipantId?.split("-")[0]) || 0))
    tile.append(face.cloneNode(true), video, label)
    $("#tiles").append(tile)
    mini.append(face)
    const audio = document.createElement("audio")
    audio.autoplay = true
    if (person !== self) card.append(audio)
    members.set(person.id, { person, tile, face, video, audio })
    if (meeting) {
      if (person === self) meeting.self.registerVideoElement(video, true)
      else person.registerVideoElement(video)
    }
    sync(person)
  }

  function sync(person) {
    const member = members.get(person.id)
    if (!member) return
    const { video, audio, tile } = member
    video.hidden = !meeting || !person.videoEnabled
    if (!video.hidden) video.play().catch(() => {})
    tile.classList.toggle("muted", !person.audioEnabled)
    if (person === self) return buttons()
    const track = person.audioEnabled && person.audioTrack
    if (member.track === track) return
    stopAudio(member)
    if (!track) return
    member.track = track
    audio.srcObject = new MediaStream([track])
    playAudio(member)
  }

  function stopAudio(member) {
    member.source?.disconnect()
    member.source = member.track = null
    member.audio.srcObject = null
  }

  function playAudio(member) {
    const { audio, track } = member
    audio.play().catch(() => {
      if (member.track !== track || !audio.isConnected) return
      // Safari may block a new media element after the async join. Route that
      // track through the AudioContext unlocked by the original avatar tap.
      if (context?.state === "running" && audio.srcObject) {
        member.source = context.createMediaStreamSource(audio.srcObject)
        member.source.connect(context.destination)
        audio.srcObject = null
      } else $("#hear").hidden = false
    })
  }
  $("#hear").onclick = () => {
    $("#hear").hidden = true
    context?.resume()
    for (const member of members.values()) if (member.audio.srcObject) playAudio(member)
  }

  function remove(person) {
    const member = members.get(person.id)
    if (!member) return
    const { tile, face, video, audio } = member
    member.person.deregisterVideoElement?.(video)
    stopAudio(member)
    video.srcObject = null
    tile.remove()
    face.remove()
    audio.remove()
    members.delete(person.id)
  }

  function speaking(person) {
    clearTimeout(speakerTimer)
    for (const [id, { tile, face }] of members) {
      tile.classList.toggle("speaking", id === person?.id)
      face.classList.toggle("speaking", id === person?.id)
    }
    if (person) speakerTimer = setTimeout(() => speaking(null), 1600)
  }

  function connect(room, index) {
    self = room.self
    add(self, index)
    const joined = room.participants.joined
    const remote = p => add(p)
    for (const p of joined.toArray()) remote(p)
    listen(joined, "participantJoined", remote)
    listen(joined, "participantLeft", remove)
    for (const event of ["audioUpdate", "videoUpdate"]) {
      listen(joined, event, sync)
      listen(self, event, () => sync(self))
    }
    listen(room.participants, "activeSpeaker", speaking)
    listen(self, "roomLeft", () => leave(false))
  }

  async function join(index, name) {
    if (busy || self) return
    busy = true
    status.textContent = "Opening the clubhouse…"
    picker.querySelectorAll("button").forEach(b => b.disabled = true)
    try {
      context = unlock()
      if (!index) storage.set("arcade.guest", name)
      const data = await api("voice/join", { name, avatarId: ids[index] })
      if (data.unauthorized) {
        picker.close()
        return lock()
      }
      if (data.demoMode) {
        self = { name, id: "preview", audioEnabled: true, videoEnabled: false }
        add(self, index)
      } else {
        if (!data.ok) throw Error()
        const client = await sdk()
        meeting = await client.init({
          authToken: data.authToken, defaults: { audio: true, video: false }
        })
        await meeting.join()
        connect(meeting, index)
      }
      picker.close()
      $("#handle strong").textContent = meeting ? "Clubhouse" : "Clubhouse preview"
      notice.textContent = meeting ? "" : "Just pretend • No mic or camera in use"
      $("#join span").textContent = "My Clubhouse"
      card.hidden = false
      collapse(false)
    } catch {
      leave()
      status.textContent = "Couldn’t join. Check your connection and allow microphone access, then try again."
    } finally {
      busy = false
      picker.querySelectorAll("button").forEach(b => b.disabled = false)
    }
  }

  for (const type of ["audio", "video"]) {
    const button = $("#" + type)
    button.onclick = async () => {
      const person = self
      const prop = type + "Enabled"
      const action = (person[prop] ? "disable" : "enable") + (type === "audio" ? "Audio" : "Video")
      button.disabled = true
      try {
        if (meeting) {
          notice.textContent = ""
          await person[action]()
        } else {
          person[prop] = !person[prop]
          notice.textContent = person.videoEnabled ? "Pretend camera • Only you can see this" : "Just pretend • No mic or camera in use"
        }
        if (self === person) sync(person)
      } catch {
        notice.textContent = "Check your " + (type === "audio" ? "mic" : "camera") + " permission and try again."
      } finally {
        button.disabled = false
      }
    }
  }

  function leave(disconnect = true) {
    clearTimeout(speakerTimer)
    for (const off of listeners.splice(0)) off()
    for (const { person } of members.values()) remove(person)
    const room = meeting
    self = meeting = null
    card.hidden = $("#hear").hidden = true
    $("#join span").textContent = "Join Clubhouse Voice"
    if (room && disconnect) Promise.resolve(room.leave()).catch(() => {})
  }
  $("#leave").onclick = () => leave()
  window.addEventListener("pagehide", () => leave())
}
