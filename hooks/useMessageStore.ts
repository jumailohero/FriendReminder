import { create } from "zustand";

import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Unsubscribe,
} from "firebase/firestore";

import { db } from "../lib/firebase";

import AsyncStorage
from "@react-native-async-storage/async-storage";

import {
  MessageType,
} from "../types/message";

interface MessageStore {

  messages: MessageType[];

  loading: boolean;

  sendMessage: (
    receiverPhone: string,
    receiverName: string,
    text: string
  ) => Promise<void>;

  subscribeMessages:
    () => Promise<
      Unsubscribe | null
    >;

  getConversation: (
    myPhone: string,
    friendPhone: string
  ) => MessageType[];
}

export const useMessageStore =
  create<MessageStore>(
    (set, get) => ({

      messages: [],

      loading: false,

      // =====================
      // SEND MESSAGE
      // =====================

      sendMessage:
        async (
          receiverPhone,
          receiverName,
          text
        ) => {

          try {

            const savedUser =
              await AsyncStorage.getItem(
                "loggedInUser"
              );

            if (!savedUser) {
              return;
            }

            const me =
              JSON.parse(
                savedUser
              );

            await addDoc(
              collection(
                db,
                "messages"
              ),
              {

                senderPhone:
                  me.phone,

                receiverPhone,

                senderName:
                  me.name ||
                  "Unknown",

                receiverName,

                text,

                createdAt:
                  Date.now(),

                seen: false,

                type:
                  "text",
              }
            );

          } catch (error) {

            console.log(
              "SEND MESSAGE ERROR:",
              error
            );
          }
        },

      // =====================
      // REALTIME LISTENER
      // =====================

      subscribeMessages:
        async () => {

          try {

            set({
              loading: true,
            });

            const savedUser =
              await AsyncStorage.getItem(
                "loggedInUser"
              );

            if (!savedUser) {

              set({
                loading: false,
              });

              return null;
            }

            const me =
              JSON.parse(
                savedUser
              );

            const q =
              query(
                collection(
                  db,
                  "messages"
                ),
                where(
                  "senderPhone",
                  "==",
                  me.phone
                )
              );

            const unsubscribe =
              onSnapshot(
                q,

                (
                  snapshot
                ) => {

                  const data =
                    snapshot.docs.map(
                      (doc) => ({

                        id:
                          doc.id,

                        ...doc.data(),
                      })
                    ) as MessageType[];

                  set({

                    messages:
                      data,

                    loading:
                      false,
                  });
                },

                (
                  error
                ) => {

                  console.log(
                    error
                  );

                  set({
                    loading:
                      false,
                  });
                }
              );

            return unsubscribe;

          } catch (error) {

            console.log(
              "SUBSCRIBE ERROR:",
              error
            );

            set({
              loading: false,
            });

            return null;
          }
        },

      // =====================
      // CONVERSATION
      // =====================

      getConversation:
        (
          myPhone,
          friendPhone
        ) => {

          return get()
            .messages

            .filter(
              (
                item
              ) =>

                (
                  item.senderPhone ===
                    myPhone &&

                  item.receiverPhone ===
                    friendPhone
                ) ||

                (
                  item.senderPhone ===
                    friendPhone &&

                  item.receiverPhone ===
                    myPhone
                )
            )

            .sort(
              (
                a,
                b
              ) =>
                a.createdAt -
                b.createdAt
            );
        },
    })
  );