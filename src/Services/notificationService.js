import messaging from '@react-native-firebase/messaging';
import notifee from '@notifee/react-native';

class NotificationService {

  async requestPermission() {
    const authStatus = await messaging().requestPermission();

    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      console.log('Notification Permission Enabled');
    }
  }

  async getFCMToken() {
    const token = await messaging().getToken();

    console.log('FCM Token:', token);

    return token;
  }

  async listenForegroundNotifications() {
    messaging().onMessage(async remoteMessage => {

      console.log('Foreground Notification:', remoteMessage);

      await notifee.displayNotification({
        title: remoteMessage.notification?.title || 'New Notification',
        body: remoteMessage.notification?.body || 'You have a message',
        ios: {
          foregroundPresentationOptions: {
            alert: true,
            badge: true,
            sound: true,
          },
        },
      });

    });
  }

}

export default new NotificationService();