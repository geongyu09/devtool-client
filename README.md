# plugin-test

React Native 앱과 WebView의 **Console**과 **Network** 요청을 실시간으로 모니터링하는 Expo DevTools 플러그인입니다.

## 개요

Expo + webview 환경으로 개발 시 공통된 개발 경험을 제공하는 플러그인입니다.
현재는 React Native 앱과 WebView 내부에서 발생하는 console 메시지와 네트워크 요청을 DevTools로 전송하여 디버깅에 활용할 수 있습니다.

- **Console 모니터링**: `log`, `info`, `warn`, `error`, `debug` 메시지를 실시간으로 수집
- **Network 모니터링**: `fetch`, `XMLHttpRequest`, `axios` 요청/응답을 실시간으로 추적
- **WebView 지원**: WebView 내부에서 발생하는 console과 network 이벤트도 캡처

### 주요 특징

| 특징               | 설명                                   |
| ------------------ | -------------------------------------- |
| **간편한 설정**    | `useDevToolPlugin()` 한 줄로 자동 설정 |
| **Non-invasive**   | 원본 코드 동작을 변경하지 않음         |
| **개발 환경 전용** | Production 빌드에서 자동 비활성화      |
| **WebView 통합**   | 하이브리드 앱 디버깅 지원              |

### 아키텍처

```
React Native App ─┬─ Console Interceptor ──┐
                  └─ Network Interceptor ──┼──→ DevTools WebSocket ──→ DevTools UI
                                           │
WebView ──(postMessage)──→ RN Bridge ──────┘
```

## 구현 요구사항

- React Native 앱에서 발생하는 console 메시지와 네트워크 요청을 DevTools로 전송하여 디버깅에 활용할 수 있도록 한다.
- React Native WebView 내에서 발생하는 console 메시지와 네트워크 요청도 동일하게 DevTools로 전송할 수 있도록 한다.

## 세부 요구사항

- [x] console
  - [x] log, info, warn, error, debug 메시지를 DevTools로 전송 인터셉터 구현
  - [x] 전송된 client 메시지를 Webui에서 받아 표시
- [ ] network
  - [ ] fetch 요청을 가로채 DevTools로 전송 인터셉터 구현
  - [ ] 전송된 network 요청을 Webui에서 받아 표시

## 사용 방법

### 1. Console 모니터링

#### React Native 앱

`useDevToolPlugin()` 호출 시 자동으로 console 메시지가 DevTools로 전송됩니다.

```tsx
import { useDevToolPlugin } from "plugin-test";

export default function App() {
  useDevToolPlugin();

  console.log("Hello DevTools!"); // DevTools Console 패널에 표시됨

  return <YourApp />;
}
```

#### WebView

WebView 내부의 console 메시지를 캡처하려면 인터셉터 스크립트를 주입해야 합니다.

```tsx
import {
  useGetHandleConsoleMessage,
  getWebViewInterceptorScript,
} from "plugin-test";

export default function WebViewComponent() {
  const { handleConsoleMessage } = useGetHandleConsoleMessage();

  return (
    <WebView
      source={{ uri: "https://example.com" }}
      injectedJavaScript={getWebViewInterceptorScript()}
      onMessage={handleConsoleMessage}
    />
  );
}
```

### 2. Network 모니터링

#### React Native 앱

`useDevToolPlugin()` 호출 시 자동으로 fetch 및 XMLHttpRequest 요청이 DevTools로 전송됩니다.

```tsx
import { useDevToolPlugin } from "plugin-test";
import { useEffect } from "react";
import { View, Button } from "react-native";

export default function App() {
  useDevToolPlugin();

  const testNetworkRequest = () => {
    console.log("🔥 네트워크 요청 시작");
    fetch("https://jsonplaceholder.typicode.com/todos/1")
      .then((res) => {
        console.log("✅ 응답 받음:", res.status);
        return res.json();
      })
      .then((data) => console.log("📦 데이터:", data))
      .catch((err) => console.error("❌ 에러:", err));
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Button title="네트워크 테스트" onPress={testNetworkRequest} />
    </View>
  );
}
```

**axios 사용 시:**

axios는 내부적으로 XMLHttpRequest를 캐싱하므로, axios 인스턴스에 직접 인터셉터를 추가해야 합니다.

```tsx
import { useDevToolPlugin, setupAxiosInterceptor } from "plugin-test";
import { useEffect } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: "https://api.example.com",
});

export default function App() {
  const client = useDevToolPlugin();

  useEffect(() => {
    if (!client) return;

    // axios 인스턴스에 인터셉터 추가
    const cleanup = setupAxiosInterceptor(api, client);

    return () => {
      cleanup();
    };
  }, [client]);

  const testAxiosRequest = () => {
    api
      .get("/users")
      .then((res) => console.log("✅ 데이터:", res.data))
      .catch((err) => console.error("❌ 에러:", err));
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Button title="Axios 테스트" onPress={testAxiosRequest} />
    </View>
  );
}
```

#### WebView

WebView 내부의 네트워크 요청을 캡처하려면 인터셉터 스크립트를 주입해야 합니다.

```tsx
import {
  useGetHandleNetworkMessage,
  getWebViewNetworkInterceptorScript,
} from "plugin-test";

export default function WebViewComponent() {
  const { handleNetworkMessage } = useGetHandleNetworkMessage();

  return (
    <WebView
      source={{ uri: "https://example.com" }}
      injectedJavaScript={getWebViewNetworkInterceptorScript()}
      onMessage={(event) => {
        try {
          const message = JSON.parse(event.nativeEvent.data);
          if (message.body && message.body.channel) {
            handleNetworkMessage(message.body);
          }
        } catch (e) {
          // 다른 메시지 무시
        }
      }}
    />
  );
}
```

**Console과 Network를 함께 모니터링하려면:**

```tsx
import {
  useGetHandleConsoleMessage,
  useGetHandleNetworkMessage,
  getWebViewInterceptorScript,
  getWebViewNetworkInterceptorScript,
} from "plugin-test";

export default function WebViewComponent() {
  const { handleConsoleMessage } = useGetHandleConsoleMessage();
  const { handleNetworkMessage } = useGetHandleNetworkMessage();

  return (
    <WebView
      source={{ uri: "https://example.com" }}
      injectedJavaScript={
        getWebViewInterceptorScript() + getWebViewNetworkInterceptorScript()
      }
      onMessage={(event) => {
        try {
          const message = JSON.parse(event.nativeEvent.data);

          // Console 메시지 처리
          if (message.body && message.body.level) {
            handleConsoleMessage(message.body);
          }

          // Network 메시지 처리
          if (message.body && message.body.channel) {
            handleNetworkMessage(message.body);
          }
        } catch (e) {
          // 파싱 실패 시 무시
        }
      }}
    />
  );
}
```
