import type { DevToolsPluginClient } from "expo/devtools";

import type { HttpMethod, NetworkRequest } from "../types";

/**
 * axios 인스턴스에 DevTools 인터셉터를 추가합니다.
 *
 * @param axiosInstance - axios 인스턴스
 * @param client - DevTools plugin client
 * @returns cleanup 함수
 */
export function setupAxiosInterceptor(
  axiosInstance: any,
  client: DevToolsPluginClient,
): () => void {
  if (!axiosInstance || !client) {
    console.warn("[AxiosInterceptor] axios 인스턴스 또는 client가 없습니다.");
    return () => {};
  }

  console.log("[AxiosInterceptor] axios 인터셉터 설정");

  // Request 인터셉터
  const requestInterceptor = axiosInstance.interceptors.request.use(
    (config: any) => {
      const requestId = `axios-${Date.now()}-${Math.random()}`;
      const startTime = Date.now();

      // config에 메타데이터 추가
      (config as any).__networkInterceptor = {
        id: requestId,
        startTime,
      };

      const url = config.baseURL
        ? `${config.baseURL}${config.url}`
        : config.url || "";

      const requestData: NetworkRequest = {
        id: requestId,
        url,
        method: (config.method || "GET").toUpperCase() as HttpMethod,
        startTime,
        type: "xhr",
        requestHeaders: config.headers,
        requestBody: config.data,
      };

      console.log("[AxiosInterceptor] 요청:", url);
      client.sendMessage("network:request", requestData);

      return config;
    },
    (error: any) => {
      return Promise.reject(error);
    },
  );

  // Response 인터셉터
  const responseInterceptor = axiosInstance.interceptors.response.use(
    (response: any) => {
      const config = response.config;
      const meta = (config as any).__networkInterceptor;

      if (meta) {
        const endTime = Date.now();
        const url = config.baseURL
          ? `${config.baseURL}${config.url}`
          : config.url || "";

        const responseData: NetworkRequest = {
          id: meta.id,
          url,
          method: (config.method || "GET").toUpperCase() as HttpMethod,
          startTime: meta.startTime,
          endTime,
          duration: endTime - meta.startTime,
          status: response.status,
          statusText: response.statusText,
          type: "xhr",
          responseHeaders: response.headers,
        };

        console.log("[AxiosInterceptor] 응답:", url, response.status);
        client.sendMessage("network:response", responseData);
      }

      return response;
    },
    (error: any) => {
      const config = error.config;
      const meta = config ? (config as any).__networkInterceptor : null;

      if (meta) {
        const endTime = Date.now();
        const url = config.baseURL
          ? `${config.baseURL}${config.url}`
          : config.url || "";

        const errorData: NetworkRequest = {
          id: meta.id,
          url,
          method: (config.method || "GET").toUpperCase() as HttpMethod,
          startTime: meta.startTime,
          endTime,
          duration: endTime - meta.startTime,
          type: "xhr",
          error: error.message || String(error),
          status: error.response?.status,
          statusText: error.response?.statusText,
        };

        console.log("[AxiosInterceptor] 에러:", url);
        client.sendMessage("network:error", errorData);
      }

      return Promise.reject(error);
    },
  );

  // cleanup 함수
  return () => {
    console.log("[AxiosInterceptor] 인터셉터 제거");
    axiosInstance.interceptors.request.eject(requestInterceptor);
    axiosInstance.interceptors.response.eject(responseInterceptor);
  };
}
