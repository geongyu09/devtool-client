# plugin-test

A new DevTools plugin created by create-dev-plugin

# API documentation

- [Documentation for the latest stable release](https://docs.expo.dev/versions/latest/sdk/plugin-test/)
- [Documentation for the main branch](https://docs.expo.dev/versions/unversioned/sdk/plugin-test/)

# Installation in managed Expo projects

For [managed](https://docs.expo.dev/archive/managed-vs-bare/) Expo projects, please follow the installation instructions in the [API documentation for the latest stable release](#api-documentation). If you follow the link and there is no documentation available then this library is not yet usable within managed projects &mdash; it is likely to be included in an upcoming Expo SDK release.

# Installation in bare React Native projects

For bare React Native projects, you must ensure that you have [installed and configured the `expo` package](https://docs.expo.dev/bare/installing-expo-modules/) before continuing.

### Add the package to your npm dependencies

```
npm install plugin-test
```

# Contributing

Contributions are very welcome! Please refer to guidelines described in the [contributing guide](https://github.com/expo/expo#contributing).

## 구현 요구사항

- React Native 앱에서 발생하는 console 메시지와 네트워크 요청을 DevTools로 전송하여 디버깅에 활용할 수 있도록 한다.
- React Native WebView 내에서 발생하는 console 메시지와 네트워크 요청도 동일하게 DevTools로 전송할 수 있도록 한다.

## 세부 요구사항

- [ ] console
  - [x] log, info, warn, error, debug 메시지를 DevTools로 전송 인터셉터 구현
  - [ ] 전송된 client 메시지를 Webui에서 받아 표시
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
    api.get("/users")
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
        getWebViewInterceptorScript() +
        getWebViewNetworkInterceptorScript()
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
