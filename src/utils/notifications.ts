import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const HOURLY_TAG = 'fitlife.water.hourly';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const requestPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'web') return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
};

export const cancelHourlyReminders = async (): Promise<void> => {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.content.data?.tag === HOURLY_TAG)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
};

export const scheduleHourlyReminders = async (): Promise<boolean> => {
  if (Platform.OS === 'web') return false;
  const granted = await requestPermission();
  if (!granted) return false;
  await cancelHourlyReminders();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '💧 Time to hydrate',
      body: 'Log a glass of water in FitLife Pro.',
      data: { tag: HOURLY_TAG },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 60 * 60,
      repeats: true,
    },
  });
  return true;
};
