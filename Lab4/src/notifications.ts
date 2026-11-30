import { PermissionsAndroid, Platform } from 'react-native';
import {
  getMessaging,
  requestPermission,
  subscribeToTopic,
  AuthorizationStatus,
} from '@react-native-firebase/messaging';

export const TOPIC = 'notes';
export const messaging = getMessaging();

/** Ask permission (Android 13+/iOS) and subscribe the device to the "notes" topic. */
export async function setupNotifications() {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
  } else if (Platform.OS === 'ios') {
    const status = await requestPermission(messaging);
    if (status === AuthorizationStatus.DENIED) {
      return;
    }
  }
  await subscribeToTopic(messaging, TOPIC);
}
