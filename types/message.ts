export interface MessageType {
  id: string;
  conversationId: string;
  senderPhone: string;
  receiverPhone: string;
  senderName: string;
  text: string;
  createdAt: number;
  seen: boolean;
  seenAt?: number;
  type: "text" | "reminder" | "voice" | "schedule";

  // Reminder specific fields
  priority?: "normal" | "important" | "emergency";
  status?: "pending" | "done";
  reminderTime?: string;
  color?: string;
}

export interface ConversationType {
  id: string;
  participants: string[]; // [phone1, phone2]
  participantNames: Record<string, string>; // {phone: name}
  lastMessage: string;
  lastMessageTime: number;
  lastMessageSender: string;
  unreadCount: Record<string, number>; // {phone: count}
  createdAt: number;
}
