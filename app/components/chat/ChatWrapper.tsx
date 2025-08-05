import { db } from "@/app/index";
import { useMemo } from "react";
import { Text, View } from "react-native";
import Chat from "./Chat";

const ChatWrapper = ({ user }: { user: { email: string } }) => {
  const { isLoading, error, data } = db.useQuery({
    messages: {
      $: { order: { serverCreatedAt: "desc" }, limit: 50 },
    },
  });

  // Always call useMemo, even if loading or error, to comply with React Hooks rules
  const memoizedMessages = useMemo(
    () => (data && data.messages ? data.messages.slice().reverse() : []),
    [data]
  );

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
        <Text>
          Error:{" "}
          {error && typeof error === "object" && "message" in error
            ? (error as any).message
            : String(error)}
        </Text>
      </View>
    );
  }

  return <Chat messages={memoizedMessages} userEmail={user.email} />;
};

export default ChatWrapper;
