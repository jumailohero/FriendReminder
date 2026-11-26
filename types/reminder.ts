// types/reminder.ts
export interface ReminderType {
  id: string;
  userId: string;
  title: string;
  sender: string;
  receiver: string;
  contactId: string;
  type: string;
  status: string;
  time: string;
  color: string;
  priority: string;
  createdAt: number;
  isGroup: boolean;

  // NEW FIELDS
  category: ReminderCategory;
  repeatType: "none" | "daily" | "weekly" | "monthly";
  repeatDays?: number[];       // for weekly: 0=Sun,1=Mon,...
  scheduledAt?: number;        // epoch ms for notification
  locationBased?: boolean;
  locationName?: string;
  locationLat?: number;
  locationLng?: number;
  locationRadiusMeters?: number;
  periodTrackingDate?: string; // for period reminders: ISO date string
  editedAt?: number;
  note?: string;
}

export type ReminderCategory =
  | "general"
  | "medicine"
  | "gym"
  | "period"
  | "study"
  | "work"
  | "birthday"
  | "location"
  | "custom";

export interface CategoryMeta {
  id: ReminderCategory;
  label: string;
  icon: string;
  color: string;
  bg: string;
  border: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: "general",  label: "General",   icon: "notifications", color: "#67E8F9", bg: "bg-cyan-400/10",   border: "border-cyan-400/20"   },
  { id: "medicine", label: "Medicine",  icon: "medical",       color: "#F87171", bg: "bg-red-400/10",    border: "border-red-400/20"    },
  { id: "gym",      label: "Gym",       icon: "barbell",       color: "#FACC15", bg: "bg-yellow-400/10", border: "border-yellow-400/20" },
  { id: "period",   label: "Period",    icon: "heart",         color: "#F472B6", bg: "bg-pink-400/10",   border: "border-pink-400/20"   },
  { id: "study",    label: "Study",     icon: "book",          color: "#A78BFA", bg: "bg-purple-400/10", border: "border-purple-400/20" },
  { id: "work",     label: "Work",      icon: "briefcase",     color: "#34D399", bg: "bg-emerald-400/10",border: "border-emerald-400/20"},
  { id: "birthday", label: "Birthday",  icon: "gift",          color: "#FB923C", bg: "bg-orange-400/10", border: "border-orange-400/20" },
  { id: "location", label: "Location",  icon: "location",      color: "#4ADE80", bg: "bg-green-400/10",  border: "border-green-400/20"  },
  { id: "custom",   label: "Custom",    icon: "star",          color: "#94A3B8", bg: "bg-slate-400/10",  border: "border-slate-400/20"  },
];
