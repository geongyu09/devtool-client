/**
 * WebView에 주입할 Console 인터셉터 스크립트를 생성합니다.
 * WebView 내부의 console 메서드를 인터셉트하여 React Native로 postMessage를 통해 전송합니다.
 * React Native에서는 받은 메시지로 다시 console을 호출하면, setupConsoleInterceptor가
 * 자동으로 DevTools에 전송합니다.
 *
 * @returns injectedJavaScript로 사용할 문자열
 */
export function getWebViewInterceptorScript(): string {
  return `
(function () {
  // 고유 ID 생성기
  function generateId() {
    return Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }

  function serializeArgs(args) {
    try {
      return args.map(function (arg) {
        if (typeof arg === "function") {
          return "[Function: " + (arg.name || "anonymous") + "]";
        }
        if (arg instanceof Error) {
          return {
            name: arg.name,
            message: arg.message,
            stack: arg.stack,
          };
        }
        if (typeof arg === "object" && arg !== null) {
          try {
            // 순환 참조 체크
            JSON.stringify(arg);
            return arg;
          } catch {
            return "[Object: Circular Reference]";
          }
        }
        return arg;
      });
    } catch (error) {
      return ["[Serialization Error]"];
    }
  }

  /**
   * WebView에서 React Native로 브리지 메시지를 전송합니다.
   *
   * 브리지 메시지 형식:
   * {
   *   flag: { syn: number },  // Handshake flag 0 or 1
   *   ack: string | null,     // Acknowledgement (메시지 ID 또는 BRIDGE.BLANK) 여기서는 null
   *   body: object,           // 실제 데이터 페이로드 {level: ConsoleLevel; args: any[]; timestamp: number;}
   *   _id: string,            // 메시지 고유 ID
   * }
   */
  function sendMessage(level, args) {
    if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
      try {
        var message = {
          flag: { syn: 0 },
          ack: null,
          body: {
            level: level,
            args: serializeArgs(args),
            timestamp: Date.now(),
          },
          _id: generateId(),
        };

        window.ReactNativeWebView.postMessage(JSON.stringify(message));
      } catch (error) {
        // postMessage 실패 시 무시 (원본 동작은 유지)
      }
    }
  }

  // ========================================
  // 📌 Console 인터셉터
  // ========================================
  const originalLog = console.log;
  const originalWarn = console.warn;
  const originalError = console.error;
  const originalInfo = console.info;
  const originalDebug = console.debug;

  console.log = function () {
    originalLog.apply(console, arguments);
    sendMessage("log", Array.prototype.slice.call(arguments));
  };

  console.warn = function () {
    originalWarn.apply(console, arguments);
    sendMessage("warn", Array.prototype.slice.call(arguments));
  };

  console.error = function () {
    originalError.apply(console, arguments);
    sendMessage("error", Array.prototype.slice.call(arguments));
  };

  console.info = function () {
    originalInfo.apply(console, arguments);
    sendMessage("info", Array.prototype.slice.call(arguments));
  };

  console.debug = function () {
    originalDebug.apply(console, arguments);
    sendMessage("debug", Array.prototype.slice.call(arguments));
  };
})();

true;
`;
}
