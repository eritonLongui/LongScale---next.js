import { describe, expect, it } from "vitest";
import { getEngineStatus } from "./index.js";

describe("@longscale/financial-engine", () => {
  it("reports engine readiness", () => {
    expect(getEngineStatus()).toEqual({
      packageName: "@longscale/financial-engine",
      version: "0.1.0",
      ready: true,
    });
  });
});
