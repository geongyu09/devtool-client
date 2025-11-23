import { ConsoleLevel } from "../types";

export const getLevelColor = (level: ConsoleLevel): string => {
  switch (level) {
    case "error":
      return "#ffebee";
    case "warn":
      return "#fff3e0";
    case "info":
      return "#e3f2fd";
    case "debug":
      return "#ede7f6";
    default:
      return "#f5f5f5";
  }
};
