import { Stack } from "expo-router";
import { KeyboardProvider } from "react-native-keyboard-controller";
import "./global.css";


export default function RootLayout() {
  return (
    <KeyboardProvider>
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: "#f4511e",
        },
        headerTintColor: "#fff",
        headerTitleStyle: {
          fontWeight: "bold",
        },
      }}
      />
       </KeyboardProvider>
  );
}
