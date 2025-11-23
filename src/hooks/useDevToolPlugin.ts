import { useDevToolsPluginClient } from "expo/devtools";
import { useEffect } from "react";

import { PLUGIN_ID } from "../constants";
import { setupConsoleInterceptor } from "../script/setupConsoleInterceptor";
import { setupNetworkInterceptor } from "../script/setupNetworkInterceptor";

// @ts-ignore process.env.NODE_ENV is defined by metro transform plugins
// const ENV = process.env.NODE_ENV;
const ENV: string = "development";

export const useDevToolPlugin = () => {
  const client = useDevToolsPluginClient(PLUGIN_ID);

  useEffect(() => {
    if (ENV === "production" || !client) return;

    const cleanupConsole = setupConsoleInterceptor(client);
    const cleanupNetwork = setupNetworkInterceptor(client);

    return () => {
      cleanupConsole();
      cleanupNetwork();
    };
  }, [client]);

  return client;
};
