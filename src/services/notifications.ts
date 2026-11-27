import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const ANDROID_CHANNEL_ID = 'argus-study-reminders';

let handlerConfigured = false;
let channelConfigured = false;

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

async function ensureAndroidChannel(
  Notifications: Awaited<ReturnType<typeof loadNotifications>>
) {
  if (!Notifications || Platform.OS !== 'android' || channelConfigured) return;

  try {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Lembretes de Estudo Argus',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 200, 150, 200],
      lightColor: '#2563EB',
      sound: 'default',
    });
    channelConfigured = true;
  } catch {}
}

export const notificationsService = {
  async requestPermission(): Promise<boolean> {
    const Notifications = await loadNotifications();
    if (!Notifications) return false;

    try {
      await ensureAndroidChannel(Notifications);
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
      await ensureAndroidChannel(Notifications);
      await Notifications.cancelAllScheduledNotificationsAsync();
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Argus • Hora do Ciclo de Estudos',
          body: 'Seus flashcards SM-2 e questões da banca estão prontos. Mantenha sua ofensiva!',
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
          ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
        },
      });
      return true;
    } catch {
      return false;
    }
  },

  async sendTestNotification(
    delaySeconds: number = 5
  ): Promise<{ ok: boolean; reason?: string }> {
    if (Platform.OS === 'web') {
      return {
        ok: false,
        reason:
          'Notificações locais nativas estão disponíveis apenas no app Android/iOS.',
      };
    }

    const Notifications = await loadNotifications();
    if (!Notifications) {
      return {
        ok: false,
        reason: 'Módulo de notificações indisponível neste dispositivo.',
      };
    }

    try {
      const granted = await this.requestPermission();
      if (!granted) {
        return {
          ok: false,
          reason:
            'Permissão de notificações negada. Habilite nas configurações do Android para o Expo Go / Argus.',
        };
      }

      await ensureAndroidChannel(Notifications);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Argus • Notificação Validada!',
          body: 'Suas notificações locais do ciclo de estudos estão funcionando perfeitamente.',
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: delaySeconds,
          repeats: false,
          ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
        },
      });

      return { ok: true };
    } catch (err: any) {
      return {
        ok: false,
        reason: err?.message || 'Falha ao agendar notificação de teste.',
      };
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
