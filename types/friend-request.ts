export interface FriendRequestType {

  id: string;

  senderPhone: string;

  senderName: string;

  receiverPhone: string;

  receiverName: string;

  status:
    | "pending"
    | "accepted"
    | "rejected";

  createdAt: number;
}