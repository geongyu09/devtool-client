import { useDevToolsPluginClient } from "expo/devtools";
import { useCallback } from "react";

import { PLUGIN_ID } from "../constants";
import type { NetworkRequest } from "../types";

/**
 * WebView Network 메시지를 처리하는 hook
 */
export const useGetHandleNetworkMessage = () => {
  const client = useDevToolsPluginClient(PLUGIN_ID);

  const isNetworkMessage = useCallback(
    (body: any): body is { channel: string; data: NetworkRequest } => {
      return (
        body &&
        typeof body === "object" &&
        "channel" in body &&
        "data" in body &&
        typeof body.channel === "string" &&
        body.channel.startsWith("network:")
      );
    },
    [],
  );

  const handleNetworkMessage = useCallback(
    (message: { channel: string; data: NetworkRequest }) => {
      if (__DEV__ && client) {
        // channel: "network:request" | "network:response" | "network:error"
        client.sendMessage(message.channel, message.data);
      }
    },
    [client],
  );

  return {
    isNetworkMessage,
    handleNetworkMessage,
  };
};
