import type { DevToolsPluginClient } from "expo/devtools";

import type { HttpMethod, NetworkRequest } from "../types";

// 원본 저장
const originalFetch = globalThis.fetch;
const OriginalXHR = globalThis.XMLHttpRequest;

// 중복 오버라이드 방지 플래그
let isInterceptorActive = false;

/**
 * fetch와 XMLHttpRequest를 인터셉트하여 네트워크 요청을 DevTools로 전송합니다.
 * 원본 동작은 그대로 유지됩니다.
 *
 * @param client - DevTools plugin client
 * @returns cleanup 함수 (원본 복구용)
 */
export function setupNetworkInterceptor(
  client: DevToolsPluginClient,
): () => void {
  if (!client || isInterceptorActive) {
    return () => {};
  }

  isInterceptorActive = true;

  console.log("[NetworkInterceptor] 인터셉터 활성화");
  console.log(
    "[NetworkInterceptor] globalThis.fetch 존재:",
    !!globalThis.fetch,
  );
  console.log("[NetworkInterceptor] originalFetch 타입:", typeof originalFetch);

  // 🔧 fetch 인터셉트
  globalThis.fetch = async function (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> {
    const requestId = `fetch-${Date.now()}-${Math.random()}`;
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;
    const method = (init?.method || "GET").toUpperCase() as HttpMethod; // TODO : as 제거
    const startTime = Date.now();

    const requestData: NetworkRequest = {
      id: requestId,
      url,
      method,
      startTime,
      type: "fetch",
      requestHeaders: init?.headers ? headersToObject(init.headers) : undefined,
      requestBody: init?.body,
    };

    // 요청 시작 알림
    console.log("[NetworkInterceptor] fetch 요청:", url);
    client.sendMessage("network:request", requestData);

    try {
      // 원본 fetch 실행
      const response = await originalFetch(input, init);

      const endTime = Date.now();

      // 응답 데이터
      const responseData: NetworkRequest = {
        ...requestData,
        endTime,
        duration: endTime - startTime,
        status: response.status,
        statusText: response.statusText,
        responseHeaders: headersToObject(response.headers),
      };

      // 응답 완료 알림
      console.log("[NetworkInterceptor] fetch 응답:", url, response.status);
      client.sendMessage("network:response", responseData);

      return response;
    } catch (error) {
      const endTime = Date.now();

      // 에러 알림
      const errorData: NetworkRequest = {
        ...requestData,
        endTime,
        duration: endTime - startTime,
        error: error instanceof Error ? error.message : String(error),
      };

      client.sendMessage("network:error", errorData);

      throw error;
    }
  };

  console.log(
    "[NetworkInterceptor] fetch 오버라이드 완료. 새 fetch 타입:",
    typeof globalThis.fetch,
  );

  // 🔧 XMLHttpRequest 인터셉트
  globalThis.XMLHttpRequest = class extends OriginalXHR {
    private _requestId: string;
    private _url: string = "";
    private _method: string = "GET";
    private _startTime: number = 0;
    private _requestHeaders: Record<string, string> = {};

    constructor() {
      super();
      this._requestId = `xhr-${Date.now()}-${Math.random()}`;

      // load 이벤트 리스너 추가
      this.addEventListener("loadstart", () => {
        this._startTime = Date.now();

        const requestData: NetworkRequest = {
          id: this._requestId,
          url: this._url,
          method: this._method.toUpperCase() as HttpMethod,
          startTime: this._startTime,
          type: "xhr",
          requestHeaders: this._requestHeaders,
        };

        client.sendMessage("network:request", requestData);
      });

      // 응답 완료 리스너
      this.addEventListener("load", () => {
        const endTime = Date.now();

        const responseData: NetworkRequest = {
          id: this._requestId,
          url: this._url,
          method: this._method.toUpperCase() as HttpMethod,
          startTime: this._startTime,
          endTime,
          duration: endTime - this._startTime,
          status: this.status,
          statusText: this.statusText,
          type: "xhr",
          requestHeaders: this._requestHeaders,
          responseHeaders: parseResponseHeaders(this.getAllResponseHeaders()),
        };

        client.sendMessage("network:response", responseData);
      });

      // 에러 리스너
      this.addEventListener("error", () => {
        const endTime = Date.now();

        const errorData: NetworkRequest = {
          id: this._requestId,
          url: this._url,
          method: this._method.toUpperCase() as HttpMethod,
          startTime: this._startTime,
          endTime,
          duration: endTime - this._startTime,
          type: "xhr",
          error: "Network request failed",
        };

        client.sendMessage("network:error", errorData);
      });
    }

    open(method: string, url: string | URL, ...rest: any[]): void {
      this._method = method;
      this._url = typeof url === "string" ? url : url.toString();
      // @ts-ignore - rest 파라미터 타입 이슈
      return super.open(method, url, ...rest);
    }

    setRequestHeader(name: string, value: string): void {
      this._requestHeaders[name] = value;
      return super.setRequestHeader(name, value);
    }
  };

  // 🧹 Cleanup 함수
  return () => {
    console.log("[NetworkInterceptor] 인터셉터 비활성화");
    isInterceptorActive = false;
    globalThis.fetch = originalFetch;
    globalThis.XMLHttpRequest = OriginalXHR;
  };
}

/**
 * Headers 객체를 일반 객체로 변환
 */
function headersToObject(headers: HeadersInit): Record<string, string> {
  const result: Record<string, string> = {};

  if (headers instanceof Headers) {
    headers.forEach((value, key) => {
      result[key] = value;
    });
  } else if (Array.isArray(headers)) {
    headers.forEach(([key, value]) => {
      result[key] = value;
    });
  } else {
    Object.assign(result, headers);
  }

  return result;
}

/**
 * XMLHttpRequest의 getAllResponseHeaders() 결과를 파싱
 */
function parseResponseHeaders(headersString: string): Record<string, string> {
  const headers: Record<string, string> = {};

  if (!headersString) return headers;

  const lines = headersString.trim().split(/[\r\n]+/);
  lines.forEach((line) => {
    const parts = line.split(": ");
    const key = parts.shift();
    const value = parts.join(": ");
    if (key) {
      headers[key] = value;
    }
  });

  return headers;
}
