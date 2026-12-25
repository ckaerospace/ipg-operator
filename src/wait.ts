export const CEA_WAIT_MS = 90_000;
export const CEA_WAKE_LABEL = "Waking CEA server";
export const CEA_CALC_LABEL = "Calculating";
export const CEA_WAIT_FAIL = "CEA server did not respond. Try again.";

export function ceaWaitText(healthOk: boolean, elapsedS: number): string {
  const phase = healthOk ? CEA_CALC_LABEL : CEA_WAKE_LABEL;
  return `${phase}, ${Math.max(0, Math.floor(elapsedS))} s`;
}
