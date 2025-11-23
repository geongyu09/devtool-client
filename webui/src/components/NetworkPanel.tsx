import { EventSubscription, useDevToolsPluginClient } from "expo/devtools";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { NetworkRequest } from "../types";
import { getStatusColor } from "../utils/network";

const NetworkPanel = () => {
  const client = useDevToolsPluginClient("plugin-test");
  const [requests, setRequests] = useState<NetworkRequest[]>([]);

  useEffect(() => {
    const subscriptions: (EventSubscription | undefined)[] = [];

    // 📌 Network 요청 리스너
    subscriptions.push(
      client?.addMessageListener("network:request", (data: NetworkRequest) => {
        setRequests((prev) => [...prev, data]);
      }),
    );

    // 📌 Network 응답 리스너
    subscriptions.push(
      client?.addMessageListener("network:response", (data: NetworkRequest) => {
        setRequests((prev) =>
          prev.map((req) => (req.id === data.id ? { ...req, ...data } : req)),
        );
      }),
    );

    // 📌 Network 에러 리스너
    subscriptions.push(
      client?.addMessageListener("network:error", (data: NetworkRequest) => {
        setRequests((prev) =>
          prev.map((req) => (req.id === data.id ? { ...req, ...data } : req)),
        );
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
      {requests.length === 0 ? (
        <Text style={styles.emptyText}>
          No network requests yet. Make some API calls!
        </Text>
      ) : (
        requests.map((req) => (
          <View key={req.id} style={styles.networkItem}>
            <View style={styles.networkHeader}>
              <Text style={styles.networkMethod}>{req.method}</Text>
              <Text
                style={[
                  styles.networkStatus,
                  { color: getStatusColor(req.status, req.error) },
                ]}
              >
                {req.error ? "ERROR" : req.status ? req.status : "Pending..."}
              </Text>
              {req.duration && (
                <Text style={styles.networkDuration}>{req.duration}ms</Text>
              )}
            </View>
            <Text style={styles.networkUrl} numberOfLines={2}>
              {req.url}
            </Text>
            {req.error && <Text style={styles.networkError}>{req.error}</Text>}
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
  networkItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  networkHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
    gap: 8,
  },
  networkMethod: {
    color: "#0066cc",
    fontSize: 12,
    fontWeight: "bold",
    fontFamily: "monospace",
    minWidth: 50,
  },
  networkStatus: {
    fontSize: 12,
    fontWeight: "bold",
    fontFamily: "monospace",
    minWidth: 60,
  },
  networkDuration: {
    color: "#666666",
    fontSize: 11,
    fontFamily: "monospace",
  },
  networkUrl: {
    color: "#333333",
    fontSize: 13,
    fontFamily: "monospace",
    marginTop: 4,
  },
  networkError: {
    color: "#d32f2f",
    fontSize: 12,
    fontFamily: "monospace",
    marginTop: 4,
  },
});

export default NetworkPanel;
