import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

let hapticsEnabled = false;

export function setHapticsEnabledFlag(enabled: boolean) {
  hapticsEnabled = Boolean(enabled);
}

export function getHapticsEnabledFlag(): boolean {
  return hapticsEnabled;
}

export const haptics = {
  tapLight() {
    if (!hapticsEnabled || Platform.OS === 'web') return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  },
  tapMedium() {
    if (!hapticsEnabled || Platform.OS === 'web') return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  },
  notifySuccess() {
    if (!hapticsEnabled || Platform.OS === 'web') return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  },
  notifyError() {
    if (!hapticsEnabled || Platform.OS === 'web') return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  },
  notifyWarning() {
    if (!hapticsEnabled || Platform.OS === 'web') return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  },
};
