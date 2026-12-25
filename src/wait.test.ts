import { describe, expect, it } from "vitest";
import { ceaWaitText } from "./wait";

describe("CEA wait labels", () => {
  it("shows waking with elapsed seconds until health answers", () => {
    expect(ceaWaitText(false, 0)).toBe("Waking CEA server, 0 s");
    expect(ceaWaitText(false, 12)).toBe("Waking CEA server, 12 s");
  });

  it("shows Calculating with elapsed seconds after health answers", () => {
    expect(ceaWaitText(true, 18)).toBe("Calculating, 18 s");
  });
});
