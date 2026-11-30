"use client";

import { useState } from "react";

export function HeroVideoToggle() {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  async function toggle() {
    const video = document.getElementById("v3-camera-film") as HTMLVideoElement | null;
    if (!video) return;
    if (!video.paused) {
      video.pause();
      setPlaying(false);
      return;
    }
    try {
      await video.play();
      video.hidden = false;
      setPlaying(true);
    } catch {
      setFailed(true);
    }
  }
  return failed ? <span role="status">Die Kameraaufnahme ist derzeit nicht verfügbar.</span> : (
    <button className="home-link" type="button" onClick={toggle} aria-controls="v3-camera-film">
      {playing ? "Kameraaufnahme pausieren" : "Kameraaufnahme abspielen"}
    </button>
  );
}
