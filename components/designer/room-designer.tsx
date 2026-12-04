"use client"

import { useEffect, useRef, useState } from "react"

import "./room-designer.css"

/* The room designer from the first UZCASA site: 14 rooms, a finish for every wall, the floor, ceiling,
   door, window, curtains and trim, and furniture to swap or recolor. It is plain JavaScript built on
   three.js r149 (public/designer), mounted here as-is so it behaves exactly as it did before. */

type Design = { label: string; dataUrl: string } | null
type DesignerApi = { toQuote: (text: string, design: Design) => void }
type DesignerGlobal = { start: (api: DesignerApi) => { dispose: () => void } }
declare global {
  interface Window { UZDesigner?: DesignerGlobal; THREE?: unknown }
}

const MARKUP = "   <div class=\"drooms\" id=\"dRooms\" aria-label=\"Choose a room\"></div>\n   <div class=\"dlooks\"><span>Quick looks</span><div id=\"dLooks\"></div></div>\n   <div class=\"dgrid\">\n    <div class=\"dleft\">\n     <div class=\"dstage\" id=\"dStage\">\n      <canvas id=\"dCanvas\" aria-label=\"3D room. Tap a wall, the floor, ceiling, door, window, curtains or any furniture to change it.\" role=\"img\"></canvas>\n      <span class=\"dseltag\" id=\"dSelTag\">Living room</span>\n      <span class=\"dhint\">Drag to look around \u00b7 tap anything to change it</span>\n      <div class=\"dview\" id=\"dView\" aria-label=\"Look around\">\n       <button type=\"button\" data-v=\"l\" aria-label=\"Turn left\">\u27f2</button><button type=\"button\" data-v=\"u\" aria-label=\"Look up\">\u2191</button><button type=\"button\" data-v=\"d\" aria-label=\"Look down\">\u2193</button><button type=\"button\" data-v=\"r\" aria-label=\"Turn right\">\u27f3</button><button type=\"button\" data-v=\"h\" aria-label=\"Back to the start view\">\u2302</button><button type=\"button\" data-v=\"f\" aria-label=\"Full screen 360 view\">\u26f6</button>\n      </div>\n      <button type=\"button\" class=\"dexit\" id=\"dExit\">\u2715 Exit 360\u00b0 view</button>\n      <span class=\"dfade\" id=\"dFade\" aria-hidden=\"true\"></span>\n     </div>\n     <div class=\"dbar\">\n      <div class=\"seg\" id=\"dLight\" role=\"group\" aria-label=\"Light\"><button type=\"button\" data-m=\"day\" aria-pressed=\"true\">Daylight</button><button type=\"button\" data-m=\"eve\" aria-pressed=\"false\">Evening</button></div>\n      <label class=\"dchk\"><input type=\"checkbox\" id=\"dFurn\" checked> Furniture</label>\n      <button class=\"ghost\" id=\"dDoor\" type=\"button\">Open the door</button>\n      <button class=\"d2btn y s\" id=\"d360\" type=\"button\">View in 360\u00b0 full screen</button>\n     </div>\n    </div>\n    <div class=\"vbox dcat\">\n     <div class=\"dcathead\"><h3 id=\"dRoomName\">Living room</h3><span class=\"vnote\" id=\"dCount\" style=\"margin:0\"></span></div>\n     <p class=\"flabel\">1. Choose what to change</p>\n     <p class=\"dsub\">Room</p><div class=\"dparts\" id=\"dParts\"></div>\n     <p class=\"dsub\">Furniture</p><div class=\"dparts\" id=\"dFurnParts\"></div>\n     <div class=\"dhead\"><h3 id=\"dTitle\">Left wall</h3>\n      <div class=\"seg\" id=\"dScope\" role=\"group\" aria-label=\"Which walls\"><button type=\"button\" data-sc=\"one\" aria-pressed=\"true\">This wall</button><button type=\"button\" data-sc=\"all\" aria-pressed=\"false\">All 4 walls</button></div></div>\n     <p class=\"flabel\" style=\"margin-top:0\">2. Pick a finish</p>\n     <div class=\"dtabs\" id=\"dTabs\" role=\"tablist\" aria-label=\"Finish type\"></div>\n     <div class=\"ditems\" id=\"dItems\"></div>\n     <p class=\"dnow\" id=\"dNow\"></p>\n    </div>\n   </div>\n   <div class=\"dsumbox vbox\">\n    <div><h3 id=\"dSumTitle\">Your design</h3><p class=\"vnote\" style=\"margin:4px 0 0\">Tap a line to change it. Every room keeps its own design. We send all the rooms you changed, with a picture, with your quote request.</p></div>\n    <ul class=\"dsum\" id=\"dSum\"></ul>\n    <div class=\"dacts\"><button class=\"d2btn y\" id=\"dSend\" type=\"button\">Send my design to UZCASA for a free quote</button><button class=\"ghost\" id=\"dSave\" type=\"button\">Download picture</button><button class=\"ghost\" id=\"dReset\" type=\"button\">Reset this room</button></div>\n   </div>"

const loaded = new Map<string, Promise<void>>()
function loadScript(src: string) {
  let p = loaded.get(src)
  if (!p) {
    p = new Promise<void>((resolve, reject) => {
      const s = document.createElement("script")
      s.src = src
      s.async = false
      s.onload = () => resolve()
      s.onerror = () => { loaded.delete(src); s.remove(); reject(new Error(src)) }
      document.head.appendChild(s)
    })
    loaded.set(src, p)
  }
  return p
}

function toQuote(text: string, design: Design) {
  // Same contract as the 3D studio and the AI preview (docs/rebuild/contracts.md).
  const detail = { service: "interior-painting", message: text.slice(0, 3900), source: "designer" }
  try {
    if (design) sessionStorage.setItem("uzcasa:quote-design", JSON.stringify(design))
    sessionStorage.setItem("uzcasa:quote-prefill", JSON.stringify(detail))
  } catch { /* the mounted form still receives the events */ }
  if (design) window.dispatchEvent(new CustomEvent("uzcasa:quote-design", { detail: design }))
  window.dispatchEvent(new CustomEvent("uzcasa:quote-prefill", { detail }))
  const quote = document.getElementById("quote")
  if (!quote) { window.location.href = "/#quote"; return }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  quote.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" })
  const heading = quote.querySelector<HTMLElement>("h2")
  if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }) }
}

export function RoomDesigner() {
  const root = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let alive = true
    let app: { dispose: () => void } | null = null
    loadScript("/designer/three-r149.min.js")
      .then(() => loadScript("/designer/room-designer.js"))
      .then(() => {
        if (!alive || !window.UZDesigner) return
        app = window.UZDesigner.start({ toQuote })
      })
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
      app?.dispose()
      document.body.classList.remove("dlock")
    }
  }, [])

  return (
    <div className="d2" ref={root}>
      {failed && (
        <p className="mb-4 rounded-md bg-card px-4 py-3 text-ink">
          The room designer could not load. Please refresh the page, or call us and we will help you choose.
        </p>
      )}
      <div dangerouslySetInnerHTML={{ __html: MARKUP }} />
    </div>
  )
}
