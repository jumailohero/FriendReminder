import { create } from "zustand";

import * as Contacts from "expo-contacts";

import {
  collection,
  getDocs,
} from "firebase/firestore";

import { db } from "../lib/firebase";

export interface DeviceContact {

  id: string;

  name: string;

  phoneNumber: string;

  image?: string;

  isAppUser: boolean;

  appUserData?: any;
}

interface ContactsStore {

  contacts: DeviceContact[];

  loading: boolean;

  permissionGranted: boolean;

  fetchContacts:
    () => Promise<void>;
}

// =========================
// CLEAN PHONE NUMBER
// =========================

const cleanPhoneNumber =
  (phone: string) => {

    return String(phone)

      // remove all non numbers
      .replace(/\D/g, "")

      // keep last 10 digits
      .slice(-10);
  };

export const useContacts =
  create<ContactsStore>(
    (set) => ({

      contacts: [],

      loading: false,

      permissionGranted: false,

      fetchContacts:
        async () => {

          try {

            set({
              loading: true,
            });

            // =====================
            // CHECK EXISTING PERMISSION
            // =====================

            const existingPermission =
              await Contacts.getPermissionsAsync();

            let finalStatus =
              existingPermission.status;

            // =====================
            // ASK PERMISSION
            // =====================

            if (
              finalStatus !==
              "granted"
            ) {

              const permissionResponse =
                await Contacts.requestPermissionsAsync();

              finalStatus =
                permissionResponse.status;
            }

            // =====================
            // PERMISSION DENIED
            // =====================

            if (
              finalStatus !==
              "granted"
            ) {

              alert(
                "Please allow contacts permission"
              );

              set({

                loading: false,

                permissionGranted: false,
              });

              return;
            }

            // =====================
            // GET CONTACTS
            // =====================

            const response =
              await Contacts.getContactsAsync({

                fields: [

                  Contacts.Fields.PhoneNumbers,

                  Contacts.Fields.Image,
                ],
              });

            // =====================
            // FIREBASE USERS
            // =====================

            const usersSnapshot =
              await getDocs(
                collection(
                  db,
                  "users"
                )
              );

            // =====================
            // FORMAT FIREBASE USERS
            // =====================

            const appUsers =
              usersSnapshot.docs

                .map((doc) => ({

                  id: doc.id,

                  ...doc.data(),
                }))

                // only users having phone
                .filter(
                  (user: any) =>
                    user.phone
                );

            console.log(
              "APP USERS:",
              appUsers
            );

            // =====================
            // FORMAT CONTACTS
            // =====================

            const formatted =
              response.data

                .filter(
                  (item) =>

                    item.phoneNumbers &&
                    item.phoneNumbers.length > 0
                )

                .map((item) => {

                  const rawPhone =
                    item.phoneNumbers?.[0]
                      ?.number || "";

                  const cleanPhone =
                    cleanPhoneNumber(
                      rawPhone
                    );

                  // =====================
                  // MATCH FIREBASE USER
                  // =====================

                  const matchedUser =
                    appUsers.find(
                      (user: any) => {

                        const dbPhone =
                          cleanPhoneNumber(
                            String(
                              user.phone || ""
                            )
                          );

                        console.log(
                          "MATCHING:",
                          dbPhone,
                          cleanPhone
                        );

                        return (
                          dbPhone ===
                          cleanPhone
                        );
                      }
                    );

                  return {

                    id:
                      item.id,

                    name:
                      item.name ||
                      "Unknown",

                    phoneNumber:
                      cleanPhone,

                    image:
                      item.imageAvailable
                        ? item.image?.uri
                        : undefined,

                    isAppUser:
                      !!matchedUser,

                    appUserData:
                      matchedUser || null,
                  };
                });

            // =====================
            // REMOVE DUPLICATES
            // =====================

            const uniqueContacts =
              formatted.filter(
                (
                  item,
                  index,
                  self
                ) =>

                  index ===
                  self.findIndex(
                    (c) =>
                      c.phoneNumber ===
                      item.phoneNumber
                  )
              );

            console.log(
              "FINAL CONTACTS:",
              uniqueContacts
            );

            // =====================
            // SAVE
            // =====================

            set({

              contacts:
                uniqueContacts,

              loading: false,

              permissionGranted: true,
            });

          } catch (error) {

            console.log(
              "CONTACT ERROR:",
              error
            );

            alert(
              "Failed to load contacts"
            );

            set({

              loading: false,

              permissionGranted: false,
            });
          }
        },
    })
  );