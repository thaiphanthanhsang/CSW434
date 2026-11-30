import React, { useEffect, useRef } from 'react';
import { Alert, StatusBar } from 'react-native';
import {
  NavigationContainer,
  createNavigationContainerRef,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  onMessage,
  onNotificationOpenedApp,
  getInitialNotification,
} from '@react-native-firebase/messaging';
import NotesScreen from './src/screens/NotesScreen';
import EditNoteScreen from './src/screens/EditNoteScreen';
import { messaging, setupNotifications } from './src/notifications';
import type { RootStackParamList } from './src/types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const navRef = createNavigationContainerRef<RootStackParamList>();

// Tapping a notification opens the note list.
const goToNotes = () => {
  if (navRef.isReady()) {
    navRef.reset({ index: 0, routes: [{ name: 'Notes' }] });
  }
};

export default function App() {
  const pendingOpen = useRef(false);

  useEffect(() => {
    setupNotifications().catch(console.warn);

    // App in background -> notification tapped
    const unsubOpened = onNotificationOpenedApp(messaging, goToNotes);

    // App was killed -> notification tapped
    getInitialNotification(messaging).then(msg => {
      if (msg) {
        pendingOpen.current = true;
        goToNotes();
      }
    });

    // App in foreground: FCM shows no system notification, so show an alert
    const unsubMsg = onMessage(messaging, msg => {
      Alert.alert(
        msg.notification?.title ?? 'New note',
        msg.notification?.body,
        [{ text: 'View notes', onPress: goToNotes }, { text: 'Dismiss' }],
      );
    });

    return () => {
      unsubOpened();
      unsubMsg();
    };
  }, []);

  return (
    <NavigationContainer
      ref={navRef}
      onReady={() => pendingOpen.current && goToNotes()}>
      <StatusBar barStyle="dark-content" />
      <Stack.Navigator initialRouteName="Notes">
        <Stack.Screen
          name="Notes"
          component={NotesScreen}
          options={{ title: 'Recent Notes' }}
        />
        <Stack.Screen
          name="EditNote"
          component={EditNoteScreen}
          options={{ title: 'Edit Note' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
