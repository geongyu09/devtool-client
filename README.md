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

```tsx

import { useDevToolPlugin } from "@package..";

export default function App() {
  useDevToolPlugin();

  return (
    // ...
  );
}

```

```tsx
import {
  useGetHandleConsoleMessage,
  getWebViewInterceptorScript,
} from "@package..";

export default function WebViewComponent() {
  const { isConsoleMessage, handleConsoleMessage } =
    useGetHandleConsoleMessage();

  return (
    <WebView
      source={{ uri: "https://example.com" }}
      injectedJavaScript={getWebViewInterceptorScript()}
      onConsoleMessage={handleConsoleMessage}
    />
  );
}
```
