import { StyleSheet, View } from "react-native";

import ConsolePanel from "./ConsolePanel";
// import NetworkPanel from "./NetworkPanel";
import SwitchCase from "./SwitchCase";
import Tab from "./Tab";

export default function App() {
  return (
    <View style={styles.container}>
      <Tab>
        {({ activeTab }) => (
          <SwitchCase
            defaultComponent={<ConsolePanel />}
            caseBy={{
              // network: <NetworkPanel />,
              console: <ConsolePanel />,
            }}
            value={activeTab}
          />
        )}
      </Tab>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
});
