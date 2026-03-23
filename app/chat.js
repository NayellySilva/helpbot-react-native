import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { useState, useRef } from "react";
import {sendToChatGPT} from "../services/api";

export default function Chat() {
  const [messages, setMessages] = useState([
    { id: "1", text: "Olá! Como posso ajudar?", from: "bot" }
  ]);

  const [input, setInput] = useState("");
  const flatListRef = useRef();

async function sendMessage() {
  if (!input.trim()) return;

  const userMessage = {
    id: Date.now().toString(),
    text: input,
    from: "user"
  };

  setMessages((prev) => [...prev, userMessage]);
  setInput("");

  const typingMessage = {
    id: "typing",
    text: "Digitando...",
    from: "bot"
  };

  setMessages((prev) => [...prev, typingMessage]);

  try {
    const history = messages.map((msg) => ({
      role: msg.from === "user" ? "user" : "assistant",
      content: msg.text
    }));

    const response = await sendToChatGPT(input, history);

    setMessages((prev) => prev.filter((msg) => msg.id !== "typing"));

    const botReply = {
      id: Date.now().toString(),
      text: response,
      from: "bot"
    };

    setMessages((prev) => [...prev, botReply]);

  } catch (error) {
    console.log(error);
  }
}
  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <Text style={styles.headerText}>HelpBot</Text>
      </View>

      <FlatList
        ref={flatListRef}
        keyboardShouldPersistTaps="handled"
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={[
              styles.message,
              item.from === "user" ? styles.user : styles.bot
            ]}
          >
            <Text>{item.text}</Text>
          </View>
        )}
        onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
        }
      />

      <View style={styles.inputArea}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Digite sua dúvida..."
          style={styles.input}
          onSubmitEditing={sendMessage}
          returnKeyType="send"
        />

        <TouchableOpacity onPress={sendMessage} style={styles.button}>
          <Text style={{ color: "#fff" }}>➤</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f2f2f2" },

  header: {
    backgroundColor: "green",
    padding: 15
  },

  headerText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold"
  },

  message: {
    maxWidth: "75%",
    padding: 10,
    margin: 10,
    borderRadius: 10
  },

  user: {
    alignSelf: "flex-end",
    backgroundColor: "#3b82f6"
  },

  bot: {
    alignSelf: "flex-start",
    backgroundColor: "#ddd"
  },

  inputArea: {
    flexDirection: "row",
    padding: 10,
    backgroundColor: "#fff"
  },

  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 20,
    paddingHorizontal: 15
  },

  button: {
    backgroundColor: "#3b82f6",
    marginLeft: 10,
    padding: 12,
    borderRadius: 50
  }
});