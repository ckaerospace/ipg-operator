import { ceaWaitText } from "../wait";

export function WaitBar({ healthOk, elapsedS }: { healthOk: boolean; elapsedS: number }) {
  return (
    <div className="wait" role="status" aria-live="polite">
      <div className="wait-row">
        <span>{ceaWaitText(healthOk, elapsedS)}</span>
      </div>
      <div className="wait-track" aria-hidden="true">
        <div className="wait-fill" />
      </div>
    </div>
  );
}
