import { i, init } from "@instantdb/react-native";
import React from "react";
import { Text, View } from "react-native";
import ChatWrapper from "./components/chat/ChatWrapper";
import LoginScreen from "./components/chat/LoginScreen";

const APP_ID = String(process.env.EXPO_PUBLIC_INSTANT_DB_APP_ID);

export const schema = i.schema({
  entities: {
    messages: i.entity({
      text: i.string(),
      createdAt: i.number(),
      user: i.string(),
    }),
  },
});

export const db = init({ appId: APP_ID, schema });

const App = () => {
  const { isLoading, user, error } = db.useAuth();

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-[#f7f7fa]">
        <Text>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center bg-[#f7f7fa]">
        <Text>Error: {error.message || String(error)}</Text>
      </View>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  return <ChatWrapper user={user} />;
};

export default App;
