// Notification preferences and bulk communication types (FR18, FR20-FR22)
export type NotificationChannel = "EMAIL" | "SMS";
export type NotificationFrequency = "IMMEDIATE" | "DAILY" | "WEEKLY";

export interface NotificationPreferences {
  channels: NotificationChannel[];
  frequency: NotificationFrequency;
  quietHoursStart?: string;
  quietHoursEnd?: string;
  mutedTemporarily: boolean;
}

export interface BulkCommunicationPayload {
  targetGroup: "ALL_USERS" | "STUDENTS" | "STAFF" | "UNCLAIMED_HOLDERS";
  subject: string;
  message: string;
  channels: NotificationChannel[];
  scheduledAt?: string;
}