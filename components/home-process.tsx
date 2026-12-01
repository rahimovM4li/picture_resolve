import { Frame } from "@/components/ui";

interface ProcessStage { title: string; text: string; src: string; alt: string; credit: string }

export function HomeProcess({ stages }: { stages: ProcessStage[] }) {
  return (
    <ol className="home-process-list" role="list">
      {stages.map((stage, index) => (
        <li key={stage.title}>
          <span className="process-marker" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          <article className="process-card">
            <figure className="home-stage-frame">
              <Frame src={stage.src} alt={stage.alt} sizes="(max-width: 700px) 85vw, (max-width: 1200px) 42vw, 490px" />
              {stage.credit && <figcaption>{stage.credit}</figcaption>}
            </figure>
            <div className="home-stage-copy">
              <h4>{stage.title}</h4>
              <p>{stage.text}</p>
            </div>
          </article>
        </li>
      ))}
    </ol>
  );
}
