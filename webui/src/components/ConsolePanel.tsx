import { EventSubscription, useDevToolsPluginClient } from "expo/devtools";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { ConsoleMessage } from "../types";
import { formatArgs, formatTime } from "../utils/log";
import { getLevelColor } from "../utils/style";

const ConsolePanel = () => {
  const client = useDevToolsPluginClient("plugin-test");
  const [logs, setLogs] = useState<ConsoleMessage[]>([]);

  useEffect(() => {
    const subscriptions: (EventSubscription | undefined)[] = [];

    // 📌 Console 메시지 리스너
    subscriptions.push(
      client?.addMessageListener("console", (data: ConsoleMessage) => {
        setLogs((prev) => [
          ...prev,
          {
            ...data,
            id: `${data.timestamp}-${Math.random()}`, // 고유 ID 생성
          },
        ]);
      }),
    );

    return () => {
      for (const subscription of subscriptions) {
        subscription?.remove();
      }
    };
  }, [client]);

  return (
    <ScrollView style={styles.logContainer}>
      {logs.length === 0 ? (
        <Text style={styles.emptyText}>
          No logs yet. Start logging from your app!
        </Text>
      ) : (
        logs.map((log) => (
          <View
            key={log.id}
            style={[
              styles.logItem,
              { backgroundColor: getLevelColor(log.level) },
            ]}
          >
            <Text style={styles.timestamp}>{formatTime(log.timestamp)}</Text>
            <Text style={styles.logLevel}>[{log.level.toUpperCase()}]</Text>
            <Text style={styles.logMessage}>{formatArgs(log.args)}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  logContainer: {
    flex: 1,
    padding: 12,
  },
  emptyText: {
    color: "#999999",
    fontSize: 14,
    textAlign: "center",
    marginTop: 40,
  },
  logItem: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    backgroundColor: "",
    borderRadius: 4,
    marginBottom: 6,
  },
  timestamp: {
    color: "#666666",
    fontSize: 12,
    marginRight: 8,
    fontFamily: "monospace",
  },
  logLevel: {
    fontSize: 12,
    fontWeight: "bold",
    marginRight: 8,
    fontFamily: "monospace",
    color: "#333333",
  },
  logMessage: {
    color: "#333333",
    fontSize: 13,
    flex: 1,
    fontFamily: "monospace",
  },
});

export default ConsolePanel;
