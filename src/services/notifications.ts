import Constants from 'expo-constants';
import { Platform } from 'react-native';
import {
  buildNotificationPlan,
  type NotificationPrefs,
  type PlannedNotification,
} from '@/lib/notificationCatalog';
import type { ExamNotice } from '@/lib/types';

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
      name: 'Lembretes e Metas Argus',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 200, 150, 200],
      lightColor: '#2563EB',
      sound: 'default',
    });
    channelConfigured = true;
  } catch {}
}

async function scheduleSingle(
  Notifications: NonNullable<Awaited<ReturnType<typeof loadNotifications>>>,
  item: PlannedNotification
) {
  const channelProps =
    Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {};

  if (item.kind === 'daily') {
    await Notifications.scheduleNotificationAsync({
      content: { title: item.title, body: item.body, sound: true },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: item.hour,
        minute: item.minute,
        ...channelProps,
      },
    });
  } else if (item.kind === 'weekly') {
    await Notifications.scheduleNotificationAsync({
      content: { title: item.title, body: item.body, sound: true },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: item.weekday,
        hour: item.hour,
        minute: item.minute,
        ...channelProps,
      },
    });
  } else if (item.kind === 'interval') {
    await Notifications.scheduleNotificationAsync({
      content: { title: item.title, body: item.body, sound: true },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: item.seconds,
        repeats: false,
        ...channelProps,
      },
    });
  } else if (item.kind === 'date') {
    await Notifications.scheduleNotificationAsync({
      content: { title: item.title, body: item.body, sound: true },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(item.dateIso),
        ...channelProps,
      },
    });
  }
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

  async syncAllNotifications(ctx: {
    prefs: NotificationPrefs;
    studentName?: string;
    activeExam: ExamNotice;
    dueFlashcardsCount: number;
    pendingMistakesCount: number;
    streakDays: number;
    studiedToday: boolean;
  }): Promise<{ ok: boolean; scheduledCount: number }> {
    const Notifications = await loadNotifications();
    if (!Notifications) return { ok: false, scheduledCount: 0 };

    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (!ctx.prefs.enabled) {
        return { ok: true, scheduledCount: 0 };
      }
      const granted = await this.requestPermission();
      if (!granted) return { ok: false, scheduledCount: 0 };
      await ensureAndroidChannel(Notifications);

      const plan = buildNotificationPlan(ctx);
      let scheduled = 0;
      for (const item of plan) {
        try {
          await scheduleSingle(Notifications, item);
          scheduled += 1;
        } catch {}
      }
      return { ok: scheduled > 0, scheduledCount: scheduled };
    } catch {
      return { ok: false, scheduledCount: 0 };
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
          body: 'Seus flashcards SM-2 e questões do edital estão prontos. Mantenha sua constância!',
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
    delaySeconds: number = 4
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
            'Permissão de notificações negada. Habilite nas configurações do aparelho para o Argus.',
        };
      }

      await ensureAndroidChannel(Notifications);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Argus • Notificações Ativas!',
          body: 'Você receberá lembretes do ciclo, SM-2, constância, simulados e contagem da prova.',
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
