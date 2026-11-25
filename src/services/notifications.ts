import Constants from 'expo-constants';
import { Platform } from 'react-native';

let handlerConfigured = false;

export function isExpoGo(): boolean {
  return Constants.appOwnership === 'expo';
}

async function loadNotifications() {
  if (Platform.OS === 'web') return null;

  try {
    const Notifications = await import('expo-notifications');
    if (!handlerConfigured) {
      handlerConfigured = true;
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
    }
    return Notifications;
  } catch {
    return null;
  }
}

export const notificationsService = {
  async requestPermission(): Promise<boolean> {
    const Notifications = await loadNotifications();
    if (!Notifications) return false;

    try {
      const existing = await Notifications.getPermissionsAsync();
      if (existing.status === 'granted') return true;
      const requested = await Notifications.requestPermissionsAsync();
      return requested.status === 'granted';
    } catch {
      return false;
    }
  },

  async scheduleDailyStudyReminder(
    hour: number = 19,
    minute: number = 0
  ): Promise<boolean> {
    const Notifications = await loadNotifications();
    if (!Notifications) return false;

    try {
      const granted = await this.requestPermission();
      if (!granted) return false;
      await Notifications.cancelAllScheduledNotificationsAsync();
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Argus AI • Hora do Ciclo de Estudos',
          body: 'Seus flashcards SM-2 e questões da banca estão prontos. Mantenha sua ofensiva!',
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
        },
      });
      return true;
    } catch {
      return false;
    }
  },

  async cancelReminders(): Promise<void> {
    const Notifications = await loadNotifications();
    if (!Notifications) return;

    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch {}
  },
};
