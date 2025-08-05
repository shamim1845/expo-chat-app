import { memo, useCallback } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const EMOJI_LIST = [
  "😀",
  "😂",
  "😍",
  "🥳",
  "😎",
  "😭",
  "👍",
  "🙏",
  "🎉",
  "🔥",
  "😅",
  "😇",
  "😜",
  "🤔",
  "😡",
  "🥰",
  "😱",
  "🤩",
  "😏",
  "😬",
];

const EmojiPickerModalComponent = ({
  visible,
  onSelectEmojis,
  onClose,
  value,
}: {
  visible: boolean;
  onSelectEmojis: (emojis: string[]) => void;
  onClose: () => void;
  value: string;
}) => {
  const handleEmojiPress = useCallback(
    (emoji: string) => {
      onSelectEmojis([emoji]);
    },
    [onSelectEmojis]
  );

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <Pressable className="flex-1 justify-end" onPress={onClose}>
        <Pressable
          onPress={() => {}}
          className="bg-white rounded-t-3xl pt-4 pb-2.5 px-2.5 min-h-[220px] shadow-lg"
          style={{ alignSelf: "stretch" }}
        >
          <View className="items-center mb-2">
            <View className="w-10 h-[5px] rounded bg-[#e0e0e0] mb-2" />
            <Text className="font-bold text-lg mb-1.5 text-center">
              Pick emoji
            </Text>
            <Text className="text-xs text-[#888] mb-1 text-center">
              Tap emoji to add to your message
            </Text>
          </View>
          <ScrollView
            contentContainerStyle={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 10,
              justifyContent: "center",
              paddingBottom: 8,
            }}
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: 220, minHeight: 120 }}
          >
            {EMOJI_LIST.map((emoji) => {
              const isSelected = value.includes(emoji);
              return (
                <Pressable
                  key={emoji}
                  onPress={() => handleEmojiPress(emoji)}
                  className={[
                    "m-1.5 rounded-2xl items-center justify-center p-1",
                    isSelected ? "bg-[#e0e7ff]" : "",
                  ].join(" ")}
                  android_ripple={{ color: "#e0e7ff" }}
                >
                  <Text
                    className="text-[25px]"
                    style={isSelected ? { opacity: 0.7 } : undefined}
                  >
                    {emoji}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <View className="flex-row justify-center items-center mt-2">
            <TouchableOpacity
              onPress={onClose}
              className="bg-[#f1f1f1] rounded-2xl px-4 py-2"
              accessibilityLabel="Close emoji picker"
            >
              <Text className="font-bold text-base text-[#444]">Close</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};
EmojiPickerModalComponent.displayName = "EmojiPickerModal";

const EmojiPickerModal = memo(EmojiPickerModalComponent);

export default EmojiPickerModal;
