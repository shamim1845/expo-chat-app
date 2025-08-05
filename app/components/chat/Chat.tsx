import { db } from "@/app/index";
import { id } from "@instantdb/react-native";
import { Stack } from "expo-router";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Keyboard,
  LayoutAnimation,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import EmojiPickerModal from "./EmojiPickerModalComponent";
import MessageItem, { Message } from "./MessageItem";

const getItemLayout = (_: any, index: number) => ({
  length: 72,
  offset: 72 * index,
  index,
});

// Add display name to Chat
const ChatComponent = ({
  messages,
  userEmail,
}: {
  messages: Message[];
  userEmail: string;
}) => {
  const [text, setText] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const sendButtonPressedWhileEmojiPickerOpen = useRef(false);

  useEffect(() => {
    if (Platform.OS === "android") {
      const showSub = Keyboard.addListener("keyboardDidShow", (e) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setKeyboardHeight(e.endCoordinates.height);
      });
      const hideSub = Keyboard.addListener("keyboardDidHide", () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setKeyboardHeight(0);
      });
      return () => {
        showSub.remove();
        hideSub.remove();
      };
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      flatListRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages.length]);

  const sendMessage = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (showEmojiPicker) {
      sendButtonPressedWhileEmojiPickerOpen.current = true;
      setShowEmojiPicker(false);
      return;
    }
    await db.transact([
      db.tx.messages[id()].create({
        text: trimmed,
        createdAt: Date.now(),
        user: userEmail,
      }),
    ]);
    setText("");
  }, [text, userEmail, showEmojiPicker]);

  useEffect(() => {
    if (!showEmojiPicker && sendButtonPressedWhileEmojiPickerOpen.current) {
      sendButtonPressedWhileEmojiPickerOpen.current = false;
      (async () => {
        const trimmed = text.trim();
        if (!trimmed) return;
        await db.transact([
          db.tx.messages[id()].create({
            text: trimmed,
            createdAt: Date.now(),
            user: userEmail,
          }),
        ]);
        setText("");
      })();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showEmojiPicker]);

  const handleEmojiSelect = useCallback((emojis: string[]) => {
    setText((prev) => prev + emojis.join(""));
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Message }) => (
      <MessageItem item={item} userEmail={userEmail} />
    ),
    [userEmail]
  );

  const keyExtractor = useCallback((m: Message) => m.id, []);

  const memoizedMessages = useMemo(() => messages, [messages]);

  const InputBar = (
    <View className="flex-row items-center p-2 border-t border-[#eee] bg-white absolute bottom-0 left-0 right-0">
      <TouchableOpacity
        onPress={() => setShowEmojiPicker(true)}
        className="mr-2 rounded-full bg-[#f7f7fa] items-center justify-center w-10 h-10 border border-[#e0e0e0]"
        accessibilityLabel="Open emoji picker"
        activeOpacity={0.7}
      >
        <Text className="text-[18px]">😊</Text>
      </TouchableOpacity>
      <TextInput
        className="flex-1 h-10 border border-[#ddd] rounded-full px-4 py-2 mr-2 bg-[#f7f7fa]"
        value={text}
        onChangeText={setText}
        placeholder="Type a message..."
        onSubmitEditing={sendMessage}
        returnKeyType="send"
      />
      <TouchableOpacity
        onPress={sendMessage}
        disabled={showEmojiPicker || !text.trim()}
        className={`rounded-full px-5 py-2 items-center justify-center ${showEmojiPicker || !text.trim() ? "bg-gray-200 opacity-60" : "bg-[#f4511e]"}`}
        activeOpacity={0.8}
        accessibilityLabel="Send message"
      >
        <Text
          className={`font-bold text-[16px] tracking-wide ${showEmojiPicker || !text.trim() ? "text-gray-400" : "text-white"}`}
        >
          Send
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView
      className="flex-1 bg-black z-50"
      edges={["bottom", "left", "right"]}
    >
      <Stack.Screen
        options={{
          title: "Chat",
          headerRight: () => (
            <View className="items-end">
              <TouchableOpacity
                onPress={() => db.auth.signOut()}
                className="bg-gray-700 px-3 py-2 rounded-md"
              >
                <Text className="text-white font-bold text-[14px]">
                  Sign Out
                </Text>
              </TouchableOpacity>
            </View>
          ),
        }}
      />
      {Platform.OS === "ios" ? (
        <View className="flex-1 bg-[#f7f7fa]">
          <FlatList
            ref={flatListRef}
            data={memoizedMessages}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            getItemLayout={getItemLayout}
            contentContainerStyle={{
              paddingLeft: 12,
              paddingRight: 12,
              paddingBottom: 12,
              paddingTop: 12,
            }}
            className="mb-[55px]"
            initialNumToRender={15}
            maxToRenderPerBatch={20}
            windowSize={10}
            removeClippedSubviews
          />
          {InputBar}
          <EmojiPickerModal
            visible={showEmojiPicker}
            onSelectEmojis={handleEmojiSelect}
            onClose={() => setShowEmojiPicker(false)}
            value={text}
          />
        </View>
      ) : (
        <View
          className="flex-1 bg-[#f7f7fa]"
          style={{ transform: [{ translateY: -keyboardHeight }] }}
        >
          <FlatList
            ref={flatListRef}
            data={memoizedMessages}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            getItemLayout={getItemLayout}
            contentContainerStyle={{
              paddingLeft: 12,
              paddingRight: 12,
              paddingBottom: 12,
              paddingTop: 12,
            }}
            initialNumToRender={15}
            maxToRenderPerBatch={20}
            windowSize={10}
            removeClippedSubviews
          />
          <View className="flex-row items-center p-2 border-t border-[#eee] bg-white">
            <TouchableOpacity
              onPress={() => setShowEmojiPicker(true)}
              className="mr-2 rounded-full bg-[#f7f7fa] items-center justify-center w-10 h-10 border border-[#e0e0e0]"
              accessibilityLabel="Open emoji picker"
              activeOpacity={0.7}
            >
              <Text className="text-[18px]">😊</Text>
            </TouchableOpacity>
            <TextInput
              className="flex-1 h-10 border border-[#ddd] rounded-full px-4 py-2 mr-2 bg-[#f7f7fa]"
              value={text}
              onChangeText={setText}
              placeholder="Type a message..."
              onSubmitEditing={sendMessage}
              returnKeyType="send"
            />
            <TouchableOpacity
              onPress={sendMessage}
              disabled={showEmojiPicker || !text.trim()}
              className={`rounded-full px-5 py-2 items-center justify-center ${showEmojiPicker || !text.trim() ? "bg-gray-200 opacity-60" : "bg-[#f4511e]"}`}
              activeOpacity={0.8}
              accessibilityLabel="Send message"
            >
              <Text
                className={`font-bold text-[16px] tracking-wide ${showEmojiPicker || !text.trim() ? "text-gray-400" : "text-white"}`}
              >
                Send
              </Text>
            </TouchableOpacity>
          </View>
          <EmojiPickerModal
            visible={showEmojiPicker}
            onSelectEmojis={handleEmojiSelect}
            onClose={() => setShowEmojiPicker(false)}
            value={text}
          />
        </View>
      )}
    </SafeAreaView>
  );
};
ChatComponent.displayName = "Chat";

const Chat = memo(ChatComponent);

export default Chat;
