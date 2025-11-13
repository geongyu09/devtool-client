import type { DevToolsPluginClient } from "expo/devtools";

type ConsoleLevel = "log" | "warn" | "error" | "info" | "debug";

export interface ConsoleMessage {
  level: ConsoleLevel;
  args: any[];
  timestamp: number;
}

/**
 * Console 메서드들을 인터셉트하여 DevTools로 전송합니다.
 * 원본 console 동작은 그대로 유지됩니다.
 *
 * @param client - DevTools plugin client
 * @returns cleanup 함수 (원본 console 복구용)
 */
export function setupConsoleInterceptor(
  client: DevToolsPluginClient | null,
): () => void {
  if (!client) {
    return () => {};
  }

  const originalLog = console.log;
  const originalWarn = console.warn;
  const originalError = console.error;
  const originalInfo = console.info;
  const originalDebug = console.debug;

  console.log = function (...args: any[]) {
    originalLog.apply(console, args);

    const message: ConsoleMessage = {
      level: "log",
      args,
      timestamp: Date.now(),
    };
    client.sendMessage("console", message);
  };

  console.warn = function (...args: any[]) {
    originalWarn.apply(console, args);

    const message: ConsoleMessage = {
      level: "warn",
      args,
      timestamp: Date.now(),
    };
    client.sendMessage("console", message);
  };

  console.error = function (...args: any[]) {
    originalError.apply(console, args);

    const message: ConsoleMessage = {
      level: "error",
      args,
      timestamp: Date.now(),
    };
    client.sendMessage("console", message);
  };

  console.info = function (...args: any[]) {
    originalInfo.apply(console, args);

    const message: ConsoleMessage = {
      level: "info",
      args,
      timestamp: Date.now(),
    };
    client.sendMessage("console", message);
  };

  console.debug = function (...args: any[]) {
    originalDebug.apply(console, args);

    const message: ConsoleMessage = {
      level: "debug",
      args,
      timestamp: Date.now(),
    };
    client.sendMessage("console", message);
  };

  // Cleanup
  return () => {
    console.log = originalLog;
    console.warn = originalWarn;
    console.error = originalError;
    console.info = originalInfo;
    console.debug = originalDebug;
  };
}
