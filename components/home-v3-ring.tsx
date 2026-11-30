"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import type { HomeV3 } from "@/content/home-v3";
import { Frame } from "./ui";

export function RingComparison({
  images,
  statement,
}: {
  images: HomeV3["comparison"]["ringImages"];
  statement: string;
}) {
  const [split, setSplit] = useState(50);
  return (
    <figure className="v3-ring">
      <div
        className="v3-ring-stage"
        style={{ "--split": split + "%" } as CSSProperties}
      >
        {images.map((image, index) => (
          <div className="v3-ring-panel" key={index}>
            <Frame
              src={image.src}
              alt={image.alt}
              sizes="(max-width: 700px) 85vw, 55vw"
            />
            <span>{image.caption}</span>
          </div>
        ))}
        <label className="v3-ring-control">
          <span aria-hidden="true">‹ ›</span>
          <input
            type="range"
            min="18"
            max="82"
            value={split}
            aria-label="Bildaufteilung des Ringvergleichs"
            aria-valuetext={
              images[0].caption +
              " " +
              split +
              " %, " +
              images[1].caption +
              " " +
              (100 - split) +
              " %"
            }
            onChange={(event) => setSplit(event.target.valueAsNumber)}
          />
        </label>
      </div>
      <figcaption>{statement}</figcaption>
    </figure>
  );
}
