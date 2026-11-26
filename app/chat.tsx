import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';

type Message = {
  id: string;
  text: string;
  sender: 'me' | 'other';
  createdAt: number;
};

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: '1',
      text: 'Namaste! Kaise madad kar sakta hoon?',
      sender: 'other',
      createdAt: Date.now() - 60000,
    },
  ]);
  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    // scroll to bottom when messages change
    flatListRef.current?.scrollToEnd({animated: true} as any);
  }, [messages]);

  const send = () => {
    if (!text.trim()) return;
    const m: Message = {
      id: String(Date.now()),
      text: text.trim(),
      sender: 'me',
      createdAt: Date.now(),
    };
    setMessages(prev => [...prev, m]);
    setText('');

    // fake reply
    setIsTyping(true);
    setTimeout(() => {
      const reply: Message = {
        id: String(Date.now() + 1),
        text: 'Yeh ek automated jabab hai: ' + m.text,
        sender: 'other',
        createdAt: Date.now(),
      };
      setMessages(prev => [...prev, reply]);
      setIsTyping(false);
    }, 800);
  };

  const renderItem = ({item}: {item: Message}) => {
    const isMe = item.sender === 'me';
    return (
      <View style={[styles.messageRow, isMe ? styles.rowRight : styles.rowLeft]}>
        <View style={[styles.bubble, isMe ? styles.bubbleRight : styles.bubbleLeft]}>
          <Text style={[styles.messageText, isMe ? styles.textRight : styles.textLeft]}>{item.text}</Text>
          <Text style={styles.timeText}>{new Date(item.createdAt).toLocaleTimeString()}</Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.select({ios: 'padding', android: undefined})} keyboardVerticalOffset={90}>
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={m => m.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />

      {isTyping && (
        <View style={styles.typingContainer}>
          <Text style={styles.typingText}>Dusra vyakti likh raha hai...</Text>
        </View>
      )}

      <View style={styles.composer}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Message bhejein..."
          style={styles.input}
          multiline
        />
        <TouchableOpacity onPress={send} style={styles.sendButton} accessibilityLabel="Send">
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f2f2f2'},
  list: {padding: 12, paddingBottom: 8},
  messageRow: {marginVertical: 6, flexDirection: 'row'},
  rowRight: {justifyContent: 'flex-end'},
  rowLeft: {justifyContent: 'flex-start'},
  bubble: {maxWidth: '80%', padding: 10, borderRadius: 12},
  bubbleRight: {backgroundColor: '#0b93f6', borderTopRightRadius: 4},
  bubbleLeft: {backgroundColor: '#e5e5ea', borderTopLeftRadius: 4},
  messageText: {fontSize: 15},
  textRight: {color: '#fff'},
  textLeft: {color: '#000'},
  timeText: {fontSize: 10, color: 'rgba(0,0,0,0.45)', marginTop: 6, textAlign: 'right'},
  composer: {flexDirection: 'row', padding: 8, borderTopWidth: 1, borderColor: '#ddd', backgroundColor: '#fff', alignItems: 'flex-end'},
  input: {flex: 1, minHeight: 40, maxHeight: 120, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#f7f7f7', borderRadius: 8},
  sendButton: {marginLeft: 8, backgroundColor: '#007AFF', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8, justifyContent: 'center'},
  sendText: {color: '#fff', fontWeight: '600'},
  typingContainer: {paddingHorizontal: 12, paddingBottom: 6},
  typingText: {fontStyle: 'italic', color: '#666'},
});
