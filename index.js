/**
 * @format
 */

import 'react-native-gesture-handler';
import { AppRegistry } from 'react-native';
import App from './src/App';
import { name as appName } from './app.json';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { getApp } from '@react-native-firebase/app';
import {
  getMessaging,
  setBackgroundMessageHandler,
} from '@react-native-firebase/messaging';

const app = getApp();
const messaging = getMessaging(app);

setBackgroundMessageHandler(messaging, async remoteMessage => {
  if (!remoteMessage?.data || Object.keys(remoteMessage.data).length === 0) {
    return;
  }
  console.log('Background Message:', remoteMessage);
  await notifee.displayNotification({
    title: remoteMessage.data?.title,
    body: remoteMessage.data?.body,
    android: {
      channelId: 'default',
      importance: AndroidImportance.HIGH,
    },
    ios: {
      sound: 'default',
    },
  });
});

AppRegistry.registerComponent(appName, () => App);
