export type ConsoleLevel = "log" | "warn" | "error" | "info" | "debug";

export interface ConsoleMessage {
  level: ConsoleLevel;
  args: any[];
  timestamp: number;
}

export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "DELETE"
  | "PATCH"
  | "HEAD"
  | "OPTIONS";

export interface NetworkRequest {
  id: string;
  url: string;
  method: HttpMethod;
  startTime: number;
  endTime?: number;
  duration?: number;
  status?: number;
  statusText?: string;
  requestHeaders?: Record<string, string>;
  responseHeaders?: Record<string, string>;
  requestBody?: any;
  responseBody?: any;
  error?: string;
  type: "fetch" | "xhr";
}
