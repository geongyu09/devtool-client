export type ConsoleLevel = "log" | "warn" | "error" | "info" | "debug";

export interface ConsoleMessage {
  level: ConsoleLevel;
  args: any[];
  timestamp: number;
}
