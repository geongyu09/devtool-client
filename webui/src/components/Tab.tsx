import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Tab = "console" | "network";

interface TabProps {
  children: (props: { activeTab: Tab }) => React.ReactNode;
}

const Tab = ({ children }: TabProps) => {
  const [activeTab, setActiveTab] = useState<Tab>("console");
  return (
    <>
      <View style={styles.header}>
        <View style={styles.tabs}>
          <Pressable
            style={[styles.tab, activeTab === "console" && styles.activeTab]}
            onPress={() => setActiveTab("console")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "console" && styles.activeTabText,
              ]}
            >
              Console
              {/* ({logs.length}) */}
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tab, activeTab === "network" && styles.activeTab]}
            onPress={() => setActiveTab("network")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "network" && styles.activeTabText,
              ]}
            >
              Network
              {/* ({requests.length}) */}
            </Text>
          </Pressable>
        </View>
      </View>

      {children({ activeTab })}
    </>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#f5f5f5",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  tabs: {
    flexDirection: "row",
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
  },
  activeTab: {
    backgroundColor: "#007aff",
  },
  tabText: {
    color: "#666666",
    fontSize: 14,
    fontWeight: "600",
  },
  activeTabText: {
    color: "#fff",
  },
});

export default Tab;
