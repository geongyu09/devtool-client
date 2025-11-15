import { useDevToolsPluginClient } from "expo/devtools";
import { useCallback } from "react";

// import { useDevToolPlugin } from "plugin-test";
import { PLUGIN_ID } from "../constants";
import type { ConsoleMessage } from "../types";

/**
 * WebView Console 메시지를 처리하는 hook
 */
export const useGetHandleConsoleMessage = () => {
  const client = useDevToolsPluginClient(PLUGIN_ID);

  const isConsoleMessage = useCallback((body: any): body is ConsoleMessage => {
    return (
      body &&
      typeof body === "object" &&
      "level" in body &&
      "args" in body &&
      "timestamp" in body &&
      ["log", "warn", "error", "info", "debug"].includes(body.level)
    );
  }, []);

  const handleConsoleMessage = useCallback(
    (message: ConsoleMessage) => {
      if (__DEV__ && client) {
        client.sendMessage("console", {
          level: message.level,
          args: message.args,
          timestamp: message.timestamp,
        });
      }
    },
    [client],
  );

  return {
    isConsoleMessage,
    handleConsoleMessage,
  };
};
