import { schema } from "@/app/index";
import { InstaQLEntity } from "@instantdb/react-native";
import { memo } from "react";
import { Text, View } from "react-native";

export type Message = InstaQLEntity<typeof schema, "messages">;

type MessageItemProps = {
  item: Message;
  userEmail: string;
};

const MessageItemComponent = ({ item, userEmail }: MessageItemProps) => (
  <View
    className={[
      "bg-white rounded-lg p-2.5 mb-2 self-start max-w-[80%] shadow",
      item.user === userEmail ? "bg-[#d1e7ff] self-end" : "",
    ].join(" ")}
    style={{
      elevation: 1,
      shadowColor: "#000",
      shadowOpacity: 0.04,
      shadowRadius: 2,
      shadowOffset: { width: 0, height: 1 },
    }}
  >
    <Text className="text-xs text-[#888] mb-0.5">{item.user}</Text>
    <Text className="text-base text-[#222]">{item.text}</Text>
    <Text className="text-[10px] text-[#bbb] mt-1 self-end">
      {new Date(
        typeof item.createdAt !== "undefined"
          ? item.createdAt
          : (item as any).serverCreatedAt
      ).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}
    </Text>
  </View>
);
MessageItemComponent.displayName = "MessageItem";

const MessageItem = memo(
  MessageItemComponent,
  (prev, next) =>
    prev.item.id === next.item.id &&
    prev.item.text === next.item.text &&
    prev.item.user === next.item.user &&
    prev.item.createdAt === next.item.createdAt &&
    prev.userEmail === next.userEmail
);

export default MessageItem;
