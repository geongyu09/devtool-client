import { useDevToolsPluginClient } from "expo/devtools";
import { useEffect } from "react";

import { PLUGIN_ID } from "../constants";
import { setupConsoleInterceptor } from "../script/setupConsoleInterceptor";

// @ts-ignore process.env.NODE_ENV is defined by metro transform plugins
// const ENV = process.env.NODE_ENV;
const ENV: string = "development";

export const useDevToolPlugin = () => {
  const client = useDevToolsPluginClient(PLUGIN_ID);

  useEffect(() => {
    // Production 환경이거나 client가 없으면 아무 작동도 하지 않음
    if (ENV === "production" || !client) return;

    const cleanupConsole = setupConsoleInterceptor(client);

    // TODO: Network 인터셉터 설정

    client.sendMessage("ping", { from: "app" });

    return () => {
      cleanupConsole();
      // TODO: Network 인터셉터 정리
    };
  }, [client]);

  return client;
};
