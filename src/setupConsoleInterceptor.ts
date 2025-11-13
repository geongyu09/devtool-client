import type { DevToolsPluginClient } from "expo/devtools";

type ConsoleLevel = "log" | "warn" | "error" | "info" | "debug";

export interface ConsoleMessage {
  level: ConsoleLevel;
  args: any[];
  timestamp: number;
}

const ORIGINAL_CONSOLE = {
  log: console.log,
  warn: console.warn,
  error: console.error,
  info: console.info,
  debug: console.debug,
};

// 중복 오버라이드 방지 플래그
let isInterceptorActive = false;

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
  if (!client || isInterceptorActive) {
    return () => {};
  }

  isInterceptorActive = true;

  console.log = function (...args: any[]) {
    ORIGINAL_CONSOLE.log.apply(console, args);

    const message: ConsoleMessage = {
      level: "log",
      args,
      timestamp: Date.now(),
    };
    client.sendMessage("console", message);
  };

  console.warn = function (...args: any[]) {
    ORIGINAL_CONSOLE.warn.apply(console, args);

    const message: ConsoleMessage = {
      level: "warn",
      args,
      timestamp: Date.now(),
    };
    client.sendMessage("console", message);
  };

  console.error = function (...args: any[]) {
    ORIGINAL_CONSOLE.error.apply(console, args);

    const message: ConsoleMessage = {
      level: "error",
      args,
      timestamp: Date.now(),
    };
    client.sendMessage("console", message);
  };

  console.info = function (...args: any[]) {
    ORIGINAL_CONSOLE.info.apply(console, args);

    const message: ConsoleMessage = {
      level: "info",
      args,
      timestamp: Date.now(),
    };
    client.sendMessage("console", message);
  };

  console.debug = function (...args: any[]) {
    ORIGINAL_CONSOLE.debug.apply(console, args);

    const message: ConsoleMessage = {
      level: "debug",
      args,
      timestamp: Date.now(),
    };
    client.sendMessage("console", message);
  };

  // Cleanup - 항상 원본으로 복구
  return () => {
    console.log = ORIGINAL_CONSOLE.log;
    console.warn = ORIGINAL_CONSOLE.warn;
    console.error = ORIGINAL_CONSOLE.error;
    console.info = ORIGINAL_CONSOLE.info;
    console.debug = ORIGINAL_CONSOLE.debug;
    isInterceptorActive = false;
  };
}
