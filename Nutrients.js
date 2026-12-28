// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: orange; icon-glyph: apple-alt;

// Nutrients: food diary app and medium widget.
// Needs nutrients-app.html in the same Scriptable folder.
// Your diary is saved in the "Nutrients data" folder next to this script.

const fm = (() => { try { const f = FileManager.iCloud(); f.documentsDirectory(); return f } catch (e) { return FileManager.local() } })()
const ROOT = fm.documentsDirectory()
const DIR = fm.joinPath(ROOT, "Nutrients data")
const PAGE = fm.joinPath(ROOT, "nutrients-app.html")
if (!fm.fileExists(DIR)) fm.createDirectory(DIR, true)
const path = name => fm.joinPath(DIR, name)
const sleep = ms => new Promise(done => Timer.schedule(ms, false, done))

async function ready(p) {
  if (!fm.fileExists(p)) return false
  try { if (!fm.isFileDownloaded(p)) await fm.downloadFileFromiCloud(p) } catch (e) { /* local files need no download */ }
  return true
}
async function readJSON(name) {
  const p = path(name)
  if (!(await ready(p))) return null
  return JSON.parse(fm.readString(p))
}
const writeJSON = (name, value) => fm.writeString(path(name), JSON.stringify(value))
const today = () => {
  const d = new Date(), two = n => String(n).padStart(2, "0")
  return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate())
}
async function tell(title, message) {
  const a = new Alert()
  a.title = title
  a.message = message
  a.addCancelAction("OK")
  await a.presentAlert()
}

// ---------- widget ----------
function ringImage(have, target, hex) {
  const S = 168, W = 19, R = (S - W) / 2, c = S / 2
  const ctx = new DrawContext()
  ctx.size = new Size(S, S)
  ctx.opaque = false
  ctx.respectScreenScale = false
  ctx.setLineWidth(W)
  ctx.setStrokeColor(new Color(hex, 0.25))
  ctx.strokeEllipse(new Rect(W / 2, W / 2, S - W, S - W))
  const part = Math.max(0, Math.min(1, target ? have / target : 0))
  const at = t => new Point(c + R * Math.sin(t * 2 * Math.PI), c - R * Math.cos(t * 2 * Math.PI))
  if (part > 0) {
    const n = Math.max(2, Math.ceil(part * 120)), line = new Path()
    line.move(at(0))
    for (let i = 1; i <= n; i++) line.addLine(at(part * i / n))
    ctx.addPath(line)
    ctx.setStrokeColor(new Color(hex))
    ctx.strokePath()
    ctx.setFillColor(new Color(hex))
    for (const p of [at(0), at(part)]) ctx.fillEllipse(new Rect(p.x - W / 2, p.y - W / 2, W, W))
  }
  const left = Math.round(Math.abs(target - have))
  ctx.setFont(Font.boldRoundedSystemFont(left > 999 ? 40 : 48))
  ctx.setTextColor(Color.white())
  ctx.setTextAlignedCenter()
  ctx.drawTextInRect(String(left), new Rect(0, c - (left > 999 ? 25 : 30), S, 64))
  return ctx.getImage()
}
function barImage(part, hex) {
  const w = 270, h = 16, ctx = new DrawContext()
  ctx.size = new Size(w, h)
  ctx.opaque = false
  ctx.respectScreenScale = false
  const fill = (width, color) => {
    const p = new Path()
    p.addRoundedRect(new Rect(0, 0, width, h), h / 2, h / 2)
    ctx.addPath(p)
    ctx.setFillColor(color)
    ctx.fillPath()
  }
  fill(w, new Color("#2b2e31"))
  if (part > 0) fill(Math.max(h, w * Math.min(1, part)), new Color(hex))
  return ctx.getImage()
}
async function makeWidget() {
  const w = new ListWidget()
  w.backgroundColor = Color.black()
  w.setPadding(13, 15, 13, 15)
  const run = "scriptable:///run/" + encodeURIComponent(Script.name())
  w.url = run
  let d = null
  try { d = await readJSON("widget.json") } catch (e) { d = null }
  if (!d) {
    const t = w.addText("Open Nutrients in Scriptable once to start.")
    t.textColor = Color.white()
    t.font = Font.mediumRoundedSystemFont(15)
    return w
  }
  if (d.date !== today()) {
    d.has = false
    d.kcal[0] = 0
    d.rings.forEach(r => { r[1] = 0 })
    d.rings[3][2] = d.waterBase
  }
  const label = (stack, text, size, color, bold) => {
    const t = stack.addText(text)
    t.font = bold ? Font.boldRoundedSystemFont(size) : Font.mediumRoundedSystemFont(size)
    t.textColor = color
    t.lineLimit = 1
    t.minimumScaleFactor = 0.7
    return t
  }
  const grey = new Color("#a9adb0"), left = d.kcal[1] - d.kcal[0]
  const head = w.addStack()
  head.centerAlignContent()
  label(head, Math.round(Math.abs(left)) + " kcal " + (left < 0 ? "over" : "left"), 14, Color.white(), true)
  head.addSpacer()
  const mic = head.addStack()
  mic.url = run + "?dictate=1"
  mic.setPadding(3, 14, 3, 4)
  const icon = mic.addImage(SFSymbol.named("mic.fill").image)
  icon.imageSize = new Size(17, 17)
  icon.tintColor = new Color("#ff8a5f")
  w.addSpacer()
  const rings = w.addStack()
  d.rings.forEach((r, i) => {
    if (i) rings.addSpacer()
    const s = rings.addStack()
    s.layoutVertically()
    s.spacing = 3
    const a = s.addStack()
    a.size = new Size(66, 54)
    a.centerAlignContent()
    a.addImage(ringImage(r[1], r[2], r[3])).imageSize = new Size(54, 54)
    const b = s.addStack()
    b.size = new Size(66, 13)
    b.centerAlignContent()
    label(b, r[1] > r[2] ? r[0] + " over" : r[0], 10.5, grey)
  })
  w.addSpacer()
  const foot = w.addStack()
  if (d.has && d.gaps.length) {
    foot.spacing = 12
    d.gaps.forEach(g => {
      const s = foot.addStack()
      s.layoutVertically()
      s.spacing = 3
      const row = s.addStack()
      row.size = new Size(90, 13)
      label(row, g[0], 10.5, Color.white(), true)
      row.addSpacer()
      label(row, Math.round(g[1] * 100) + "%", 10.5, Color.white(), true)
      s.addImage(barImage(g[1], g[2])).imageSize = new Size(90, 5.3)
    })
  } else label(foot, "Tap the microphone to log your first meal", 12, grey)
  const next = new Date()
  next.setHours(24, 1, 0, 0)
  w.refreshAfterDate = next
  return w
}

// ---------- updates ----------
// Fetches new versions from the owner's own GitHub repository. The diary is never sent anywhere.
const PREV = fm.joinPath(DIR, "Backup/nutrients-app.html")
const readUpdate = async () => { try { return (await readJSON("update.json")) || {} } catch (e) { return {} } }
async function fetchText(url, seconds) {
  const q = new Request(url + "?t=" + Date.now())
  q.timeoutInterval = seconds
  const text = await q.loadString()
  if (!q.response || q.response.statusCode !== 200) throw new Error("GitHub answered " + (q.response ? q.response.statusCode : "nothing"))
  return text
}
// Returns true when a new version was installed.
async function update(u) {
  const base = "https://raw.githubusercontent.com/" + u.repo + "/main/scriptable/"
  const v = JSON.parse(await fetchText(base + "version.json", 8))
  if (v.version === u.version || v.version === u.bad) return false
  const html = await fetchText(base + "nutrients-app.html", 40)
  const js = await fetchText(base + "Nutrients.js", 20)
  // Install only complete, readable files.
  if (html.length !== v.html || js.length !== v.js || !html.includes("self.BOOT=null") || !js.includes("Script.complete()")) throw new Error("The download was not complete")
  new (Object.getPrototypeOf(async function () {}).constructor)(js)
  fm.writeString(PREV, fm.readString(PAGE))
  fm.writeString(PAGE, html)
  fm.writeString(module.filename, js)
  u.version = v.version
  u.fresh = true
  writeJSON("update.json", u)
  return true
}

// ---------- app ----------
async function loadState() {
  const state = (await readJSON("settings.json")) || {}
  state.log = {}
  for (const f of fm.listContents(DIR)) {
    const name = f.replace(/^\./, "").replace(/\.icloud$/, "")
    if (/^diary-\d{4}-\d{2}\.json$/.test(name)) Object.assign(state.log, await readJSON(name))
  }
  return state
}
function backup() {
  const dir = path("Backup")
  if (!fm.fileExists(dir)) fm.createDirectory(dir, true)
  for (const name of ["settings.json", "diary-" + today().slice(0, 7) + ".json"]) {
    if (!fm.fileExists(path(name))) continue
    fm.writeString(fm.joinPath(dir, name), fm.readString(path(name)))
  }
}
function store(m) {
  for (const month in m.logs) writeJSON("diary-" + month + ".json", m.logs[month])
  writeJSON("settings.json", m.set)
  writeJSON("widget.json", m.widget)
}
async function runApp() {
  if (!(await ready(PAGE))) {
    await tell("One file is missing", "Put nutrients-app.html in the Scriptable folder in iCloud Drive, next to this script.")
    return
  }
  let state
  try {
    state = await loadState()
    backup()
  } catch (e) {
    // Stop here, so a damaged or half-downloaded file is never overwritten.
    await tell("Your diary could not be read", "Nothing was changed. Check your connection and try again. A copy is in Nutrients data/Backup.\n\n" + e)
    return
  }
  const ask = args.queryParameters || {}
  let text = args.shortcutParameter || (args.plainTexts && args.plainTexts[0]) || ""
  if (ask.dictate) { try { text = await Dictation.start(state.lang || "nl-NL") } catch (e) { text = "" } }

  const upd = await readUpdate()
  let source = fm.readString(PAGE)
  const page = boot => source.split("self.BOOT=null").join("self.BOOT=" + JSON.stringify(boot).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029"))
  // Started from the widget, iOS may still be opening Scriptable and leave the page black.
  // So show the window first, load the page into it, and load again if nothing gets drawn.
  const web = new WebView()
  await web.loadHTML('<body style="margin:0;background:#000;color:#a9adb0;font:600 17px ui-rounded,system-ui;display:grid;place-items:center;height:100vh">Opening your diary</body>')
  let open = true
  const closed = web.present(true).then(() => { open = false })
  await sleep(500)
  const within = (ms, work) => Promise.race([work.catch(() => null), sleep(ms).then(() => null)])
  const drawn = async () => {
    for (let i = 0; i < 6 && open; i++) {
      if (Number(await within(500, web.evaluateJavaScript("String(self.FRAMES||0)"))) > 1) return true
      await sleep(250)
    }
    return false
  }
  // The https address is never visited. iOS only lets pages with one use the microphone,
  // and a different address makes iOS start the page completely fresh.
  let visit = 0
  let tries = 0, ok = false
  const load = async boot => {
    const html = page(boot)
    tries = 0
    ok = false
    while (open && !ok && tries < 4) {
      tries++
      await within(6000, web.loadHTML(html, "https://nutrients" + (visit || "") + ".local/"))
      ok = await drawn()
    }
  }
  const first = { state, text: String(text || ""), log: !!ask.dictate, update: { repo: upd.repo, version: upd.version } }
  await load(first)
  if (upd.fresh && open) {
    if (!ok && fm.fileExists(PREV)) {
      // The new version does not open: go back to the one before and skip it from now on.
      source = fm.readString(PREV)
      fm.writeString(PAGE, source)
      upd.bad = upd.version
      upd.version = null
      await load(first)
    }
    upd.fresh = false
    writeJSON("update.json", upd)
  }
  try { fm.writeString(path("last-start.txt"), new Date().toISOString() + " drawn: " + ok + ", tries: " + tries) } catch (e) { /* only a note for troubleshooting */ }

  let again = null
  const say = (m, quiet) => web.evaluateJavaScript("self.updated(" + JSON.stringify(m) + "," + !!quiet + ");0").catch(() => null)
  let checking = false
  const check = async asked => {
    if (checking || !upd.repo) return
    checking = true
    try {
      if (asked) upd.bad = null
      if (await update(upd)) await say("A new version is installed. Close the app and open it again to use it.")
      else if (asked) await say("You have the newest version.", true)
    } catch (e) { if (asked) await say("Updating did not work: " + (e.message || e), true) }
    checking = false
  }
  check(false)
  const collect = async () => {
    const got = await web.evaluateJavaScript("JSON.stringify(self.OUT.splice(0))")
    for (const m of JSON.parse(got || "[]")) {
      if (m.type === "save") store(m)
      if (m.type === "mic") { try { const p = path("last-mic.txt"), old = fm.fileExists(p) ? fm.readString(p) : ""; fm.writeString(p, (old + "\n\n" + new Date().toISOString() + "\n" + m.text).slice(-6000)) } catch (e) { /* only a note for troubleshooting */ } }
      if (m.type === "update") {
        upd.repo = m.repo
        writeJSON("update.json", upd)
        check(true)
      }
      if (m.type === "refresh") again = m.talk || "main"
      if (m.type === "dictate") {
        try {
          const said = await Dictation.start(m.lang)
          if (said) await web.evaluateJavaScript("self.heard(" + JSON.stringify(said) + ");0")
        } catch (e) { console.log("Dictation: " + e) }
      }
    }
  }
  while (open) {
    try { await collect() } catch (e) { console.log("Save: " + e) }
    // iOS only gives a page sound once. Everything is saved, so open a new page and listen there.
    if (again && open) {
      const talk = again
      again = null
      visit++
      try { await load({ state: await loadState(), text: "", log: false, talk, retry: 1, update: first.update }) } catch (e) { console.log("Refresh: " + e) }
    }
    await sleep(400)
  }
  await closed
  try { await collect() } catch (e) { await tell("Your last change may not be saved", String(e)) }
}

if (config.runsInWidget) Script.setWidget(await makeWidget())
else await runApp()
Script.complete()
