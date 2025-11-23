/**
 * WebView에 주입할 Network 인터셉터 스크립트를 생성합니다.
 * WebView 내부의 fetch와 XMLHttpRequest를 인터셉트하여 React Native로 postMessage를 통해 전송합니다.
 *
 * @returns injectedJavaScript로 사용할 문자열
 */
export function getWebViewNetworkInterceptorScript(): string {
  return `
(function () {
  // 고유 ID 생성기
  function generateId() {
    return Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * WebView에서 React Native로 브리지 메시지를 전송합니다.
   */
  function sendNetworkMessage(channel, data) {
    if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
      try {
        var message = {
          flag: { syn: 0 },
          ack: null,
          body: {
            channel: channel,
            data: data,
          },
          _id: generateId(),
        };

        window.ReactNativeWebView.postMessage(JSON.stringify(message));
      } catch (error) {
        // postMessage 실패 시 무시
      }
    }
  }

  // Headers 객체를 일반 객체로 변환
  function headersToObject(headers) {
    var result = {};
    if (headers && typeof headers.forEach === 'function') {
      headers.forEach(function(value, key) {
        result[key] = value;
      });
    }
    return result;
  }

  // ========================================
  // 📌 fetch 인터셉터
  // ========================================
  var originalFetch = window.fetch;

  window.fetch = function(input, init) {
    var requestId = 'webview-fetch-' + generateId();
    var url = typeof input === 'string' ? input : input.url;
    var method = (init && init.method) ? init.method.toUpperCase() : 'GET';
    var startTime = Date.now();

    var requestData = {
      id: requestId,
      url: url,
      method: method,
      startTime: startTime,
      type: 'fetch',
      requestHeaders: (init && init.headers) ? headersToObject(new Headers(init.headers)) : undefined,
    };

    // 요청 시작 알림
    sendNetworkMessage('network:request', requestData);

    return originalFetch.apply(this, arguments)
      .then(function(response) {
        var endTime = Date.now();

        var responseData = {
          id: requestId,
          url: url,
          method: method,
          startTime: startTime,
          endTime: endTime,
          duration: endTime - startTime,
          status: response.status,
          statusText: response.statusText,
          type: 'fetch',
          responseHeaders: headersToObject(response.headers),
        };

        // 응답 완료 알림
        sendNetworkMessage('network:response', responseData);

        return response;
      })
      .catch(function(error) {
        var endTime = Date.now();

        var errorData = {
          id: requestId,
          url: url,
          method: method,
          startTime: startTime,
          endTime: endTime,
          duration: endTime - startTime,
          type: 'fetch',
          error: error.message || String(error),
        };

        // 에러 알림
        sendNetworkMessage('network:error', errorData);

        throw error;
      });
  };

  // ========================================
  // 📌 XMLHttpRequest 인터셉터
  // ========================================
  var OriginalXHR = window.XMLHttpRequest;

  window.XMLHttpRequest = function() {
    var xhr = new OriginalXHR();
    var requestId = 'webview-xhr-' + generateId();
    var url = '';
    var method = 'GET';
    var startTime = 0;
    var requestHeaders = {};

    // open 메서드 오버라이드
    var originalOpen = xhr.open;
    xhr.open = function(m, u) {
      method = m.toUpperCase();
      url = u;
      return originalOpen.apply(this, arguments);
    };

    // setRequestHeader 메서드 오버라이드
    var originalSetRequestHeader = xhr.setRequestHeader;
    xhr.setRequestHeader = function(name, value) {
      requestHeaders[name] = value;
      return originalSetRequestHeader.apply(this, arguments);
    };

    // loadstart 이벤트
    xhr.addEventListener('loadstart', function() {
      startTime = Date.now();

      var requestData = {
        id: requestId,
        url: url,
        method: method,
        startTime: startTime,
        type: 'xhr',
        requestHeaders: requestHeaders,
      };

      sendNetworkMessage('network:request', requestData);
    });

    // load 이벤트 (성공)
    xhr.addEventListener('load', function() {
      var endTime = Date.now();

      // getAllResponseHeaders()를 파싱
      var responseHeaders = {};
      var headersString = xhr.getAllResponseHeaders();
      if (headersString) {
        var lines = headersString.trim().split(/[\\r\\n]+/);
        lines.forEach(function(line) {
          var parts = line.split(': ');
          var key = parts.shift();
          var value = parts.join(': ');
          if (key) {
            responseHeaders[key] = value;
          }
        });
      }

      var responseData = {
        id: requestId,
        url: url,
        method: method,
        startTime: startTime,
        endTime: endTime,
        duration: endTime - startTime,
        status: xhr.status,
        statusText: xhr.statusText,
        type: 'xhr',
        responseHeaders: responseHeaders,
      };

      sendNetworkMessage('network:response', responseData);
    });

    // error 이벤트
    xhr.addEventListener('error', function() {
      var endTime = Date.now();

      var errorData = {
        id: requestId,
        url: url,
        method: method,
        startTime: startTime,
        endTime: endTime,
        duration: endTime - startTime,
        type: 'xhr',
        error: 'Network request failed',
      };

      sendNetworkMessage('network:error', errorData);
    });

    return xhr;
  };
})();

true;
`;
}
