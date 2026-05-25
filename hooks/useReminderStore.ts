import { create } from "zustand";

import {
  collection,
 addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";

import { db } from "../lib/firebase";

export interface ReminderType {

  id: string;

  title: string;

  sender: string;

  receiver: string;

  type: string;

  status: string;

  time: string;

  color: string;
}

interface ReminderStore {

  reminders: ReminderType[];

  addReminder: (
    reminder: Omit<
      ReminderType,
      "id"
    >
  ) => Promise<void>;

  fetchReminders:
    () => Promise<void>;

  deleteReminder: (
    id: string
  ) => Promise<void>;

  toggleReminderStatus: (
    id: string
  ) => Promise<void>;

  updateReminder: (
    id: string,
    title: string
  ) => Promise<void>;
}

export const useReminderStore =
  create<ReminderStore>(
    (set, get) => ({

      reminders: [],

      // ADD REMINDER

      addReminder: async (
        reminder
      ) => {

        try {

          await addDoc(
            collection(
              db,
              "reminders"
            ),

            {
              ...reminder,

              status:
                String(
                  reminder.status
                ),

              type:
                String(
                  reminder.type
                ),
            }
          );

          await get()
            .fetchReminders();

        } catch (error) {

          console.log(
            "ADD ERROR:",
            error
          );
        }
      },

      // FETCH REMINDERS

      fetchReminders:
        async () => {

          try {

            const snapshot =
              await getDocs(
                collection(
                  db,
                  "reminders"
                )
              );

            const data =
              snapshot.docs.map(
                (firebaseDoc) => {

                  const reminderData =
                    firebaseDoc.data();

                  return {

                    id:
                      firebaseDoc.id,

                    title:
                      String(
                        reminderData.title ||
                          ""
                      ),

                    sender:
                      String(
                        reminderData.sender ||
                          ""
                      ),

                    receiver:
                      String(
                        reminderData.receiver ||
                          ""
                      ),

                    type:
                      String(
                        reminderData.type ||
                          "self"
                      ),

                    status:
                      String(
                        reminderData.status ||
                          "pending"
                      ),

                    time:
                      String(
                        reminderData.time ||
                          "now"
                      ),

                    color:
                      String(
                        reminderData.color ||
                          "border-cyan-400/30"
                      ),
                  };
                }
              );

            set({
              reminders: data,
            });

          } catch (error) {

            console.log(
              "FETCH ERROR:",
              error
            );
          }
        },

      // DELETE REMINDER

      deleteReminder:
        async (id) => {

          try {

            await deleteDoc(
              doc(
                db,
                "reminders",
                id
              )
            );

            set((state) => ({

              reminders:
                state.reminders.filter(
                  (item) =>
                    item.id !== id
                ),
            }));

          } catch (error) {

            console.log(
              "DELETE ERROR:",
              error
            );
          }
        },

      // TOGGLE STATUS

      toggleReminderStatus:
        async (id) => {

          try {

            const reminder =
              get().reminders.find(
                (item) =>
                  item.id === id
              );

            if (!reminder) {

              return;
            }

            const currentStatus =
              String(
                reminder.status
              );

            const newStatus =
              currentStatus ===
              "done"

                ? "pending"

                : "done";

            await updateDoc(

              doc(
                db,
                "reminders",
                id
              ),

              {
                status:
                  newStatus,
              }
            );

            set((state) => ({

              reminders:
                state.reminders.map(
                  (item) =>

                    item.id === id

                      ? {
                          ...item,

                          status:
                            newStatus,
                        }

                      : item
                ),
            }));

          } catch (error) {

            console.log(
              "TOGGLE ERROR:",
              error
            );
          }
        },

      // UPDATE REMINDER

      updateReminder:
        async (
          id,
          title
        ) => {

          try {

            await updateDoc(

              doc(
                db,
                "reminders",
                id
              ),

              {
                title,
              }
            );

            set((state) => ({

              reminders:
                state.reminders.map(
                  (item) =>

                    item.id === id

                      ? {
                          ...item,

                          title,
                        }

                      : item
                ),
            }));

          } catch (error) {

            console.log(
              "UPDATE ERROR:",
              error
            );
          }
        },
    })
  );