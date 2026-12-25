"use client"

import { useEffect } from "react"

/** Once the hero's entrance has played, coming back to the home page in this tab skips it. */
export function HeroSeen() {
  useEffect(() => {
    let live = true
    const mark = () => {
      if (live) document.documentElement.dataset.heroSeen = ""
    }
    // the card landing is the whole entrance; a slow hydration can arrive after it has already
    // finished, so ask the animation, not the event
    const roll = document.querySelector(".hero-card")?.getAnimations()[0]
    if (!roll || roll.playState === "finished") mark()
    else roll.finished.then(mark).catch(() => {})
    return () => {
      live = false
    }
  }, [])
  return null
}
