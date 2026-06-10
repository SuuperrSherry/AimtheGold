import { BarChart3, Crosshair, Trophy } from "lucide-react";
import { calculateSessionStats, summarizeEnd } from "../domain/analytics";
import type { TrainingSession } from "../domain/types";
import { TargetFace } from "./TargetFace";

interface TrainingSummaryProps {
  session: TrainingSession;
}

export function TrainingSummary({ session }: TrainingSummaryProps) {
  const stats = calculateSessionStats(session);
  const latestEnd = session.ends[0];
  const latestSummary = latestEnd ? summarizeEnd(latestEnd) : undefined;

  return (
    <section className="panel summaryPanel">
      <div className="panelHeader">
        <span className="panelIcon panelIcon--gold" aria-hidden="true">
          <BarChart3 size={18} />
        </span>
        <div>
          <p className="panelKicker">Live analytics</p>
          <h2>Training summary</h2>
        </div>
      </div>

      <div className="metricGrid">
        <div className="metricCard">
          <span>Total score</span>
          <strong>{stats.totalScore}</strong>
        </div>
        <div className="metricCard">
          <span>Average arrow</span>
          <strong>{stats.averageArrowScore.toFixed(1)}</strong>
        </div>
        <div className="metricCard">
          <span>Ends</span>
          <strong>{stats.endCount}</strong>
        </div>
        <div className="metricCard">
          <span>Arrows</span>
          <strong>{stats.arrowCount}</strong>
        </div>
      </div>

      {latestEnd && latestSummary ? (
        <div className="latestEnd">
          <div className="latestEnd__copy">
            <h3>
              <Trophy size={17} aria-hidden="true" />
              Latest end
            </h3>
            <p>
              End {latestEnd.endNumber}, score {latestSummary.totalScore}, average{" "}
              {latestSummary.averageScore.toFixed(1)}.
            </p>
            <p>
              <Crosshair size={15} aria-hidden="true" />
              Grouping {latestSummary.groupingRadius.toFixed(2)}, offset X{" "}
              {latestSummary.centerOffset.x.toFixed(2)} / Y {latestSummary.centerOffset.y.toFixed(2)}.
            </p>
          </div>
          <TargetFace hits={latestEnd.hits} />
        </div>
      ) : (
        <p className="statusText">Save an end to see the latest summary.</p>
      )}
    </section>
  );
}
