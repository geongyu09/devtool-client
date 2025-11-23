import { useDevToolsPluginClient } from "expo/devtools";
import React from "react";
import type { WebViewMessageEvent, WebViewProps } from "react-native-webview";
import { WebView } from "react-native-webview";

import { getWebViewInterceptorScript } from "./script/getWebViewInterceptorScript";

export type DevToolsWebViewProps = WebViewProps;

/**
 * WebView에서 발생하는 console.log를 자동으로 DevTools로 전송하는 래퍼 컴포넌트입니다.
 *
 * 사용 방법:
 * ```tsx
 * <DevToolsWebView source={{ uri: 'https://example.com' }} />
 * ```
 *
 * 특징:
 * - WebView 내부의 console 메서드를 자동으로 인터셉트
 * - 사용자가 제공한 onMessage와 injectedJavaScript도 함께 동작
 * - 모든 WebView props를 그대로 전달
 */
export function DevToolsWebView(props: DevToolsWebViewProps) {
  const client = useDevToolsPluginClient("plugin-test");

  // 내부 onMessage 핸들러
  const handleMessage = (event: WebViewMessageEvent) => {
    if (client) {
      try {
        const data = JSON.parse(event.nativeEvent.data);

        if (data.type === "console") {
          // client로 직접 전송
          client.sendMessage("console", {
            level: data.level,
            args: data.args,
            timestamp: data.timestamp,
          });
        }
      } catch (error) {
        // 파싱 실패 시 무시 (사용자의 커스텀 메시지일 수 있음)
      }
    }

    // 사용자가 제공한 onMessage도 호출
    if (props.onMessage) {
      props.onMessage(event);
    }
  };

  // injectedJavaScript 병합
  const combinedInjectedJavaScript =
    getWebViewInterceptorScript() + (props.injectedJavaScript || "");

  return (
    <WebView
      {...props}
      injectedJavaScript={combinedInjectedJavaScript}
      onMessage={handleMessage}
    />
  );
}
