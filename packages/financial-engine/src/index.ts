export * from "./types.js";
export * from "./calculator.js";

export interface EngineHealthCheck {
  packageName: "@longscale/financial-engine";
  version: string;
  ready: true;
}

export function getEngineStatus(): EngineHealthCheck {
  return {
    packageName: "@longscale/financial-engine",
    version: "0.1.0",
    ready: true,
  };
}
