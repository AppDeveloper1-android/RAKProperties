import React, { useState, useEffect, useRef } from 'react';
import {
  StatusBar,
  View,
  useColorScheme,
  TouchableOpacity,
  PanResponder,
  Image,
  Text,
  Linking,
} from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { setDefaultTheme } from '@/Store/Theme';
import {
  Snackbar,
  ActivityIndicator,
  Provider as PaperProvider,
  DefaultTheme,
} from 'react-native-paper';
import { Config, colors } from '@/Config';
import { useDispatch, useSelector } from 'react-redux';
import {
  LoginPage,
  LoginDemo,
  SampleJS,
  StartupContainer,
  PageViewer,
  PasswordReset,
  ResetPassword,
} from '@/Containers';
import { useTheme } from '@/Hooks';
import MainNavigator from './Main';
import { navigationRef } from './utils';
import { ZCommon, ZConsole } from '../Services/zFunctions';
import Spinner from 'react-native-loading-spinner-overlay';
import { setDarkMode } from '@/Store/globalReducer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import NetworkWrapper from './NetworkWrapper';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { getApp } from '@react-native-firebase/app';
import {
  getMessaging,
  registerDeviceForRemoteMessages,
  getToken,
  onMessage,
} from '@react-native-firebase/messaging';
const Stack = createNativeStackNavigator();
var snackMsg = '';
import NotificationService from '@/Services/notificationService';
const icStandBy = require('@/Assets/Images/reflexion_stand_by.png');
const icStandByGray = require('@/Assets/Images/reflexion_stand_by_gray.png');
const snackDuration = 3000;
// @refresh reset
const ApplicationNavigator = () => {
  const colorScheme = useColorScheme();
  const dispatch = useDispatch();
  const { Layout, darkMode, NavigationTheme } = useTheme();
  const { colors } = NavigationTheme;
  const [showSnack, setShowSnack] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const show_snack = (msg = '') => {
    snackMsg = msg;
    setShowSnack(true);
  };

  const show_loading = (load1 = false) => {
    setLoading(load1);
  };

  /* Stand by mode */
  const [isInactive, setisInactive] = useState(false);
  const timerId = useRef(false);
  const [timeForInactivityInSecond, setTimeForInactivityInSecond] = useState(
    5 * 60 * 1000,
  );
  // 3 * 60 * 1000 // 3mins
  // 10 * 1000  // 10 secs

  const panResponder = React.useRef(
    PanResponder.create({
      onStartShouldSetPanResponderCapture: () => {
        //ZConsole('user starts touch');
        resetInactivityTimeout();
      },
    }),
  ).current;

  const resetInactivityTimeout = () => {
    clearTimeout(timerId.current);
    setisInactive(false);
    timerId.current = setTimeout(() => {
      // action after user has been detected idle
      //ZConsole('setTimeout')
      setisInactive(true);
    }, timeForInactivityInSecond);
    // }, timeForInactivityInSecond * 1000)
  };

  useEffect(() => {
    resetInactivityTimeout();
  }, []);

  React.useEffect(() => {
    const handleDeepLink = ({ url }) => {
      ZConsole('🔗 Deep link received:', url);
      try {
        const parsedUrl = new URL(url);
        const params = Object.fromEntries(parsedUrl.searchParams.entries());

        ZConsole('📦 Parsed params:', params);
        const payloadString = params.payload; // string
        const beaconArray = JSON.parse(payloadString); // convert to array of objects
        ZConsole('Beacon Array:', beaconArray);

        Config.schemeBeacon = beaconArray;
        const length = beaconArray.length;
        ZConsole('Beacon count:', length);
      } catch (e) {
        ZConsole('Invalid URL:', e);
      }
    };

    Linking.getInitialURL().then(url => {
      if (url) handleDeepLink({ url });
    });

    const sub = Linking.addEventListener('url', handleDeepLink);
    return () => sub.remove();
  }, []);

  React.useEffect(() => {
    ZCommon.ShowSnack = show_snack;
    ZCommon.ShowLoading = show_loading;
    ZCommon.dispatch = dispatch;
    setDefaultTheme({ theme: 'default', darkMode: colorScheme === 'dark' });
    setDarkMode(colorScheme === 'dark');
  }, []);

  const initNotifications = async () => {
    // Request permission
    await NotificationService.requestPermission();

    // Get FCM token
    const token = await NotificationService.getFCMToken();

    console.log('Device Token:', token);

    // Listen for foreground notifications
    // NotificationService.listenForegroundNotifications()
  };

  useEffect(() => {
    initNotifications();
  }, []);

  useEffect(() => {
    const messaging = getMessaging(getApp());

    const unsubscribe = onMessage(messaging, async remoteMessage => {
      ZConsole('Foreground Message:', remoteMessage.notification);

      await notifee.displayNotification({
        title: remoteMessage.notification?.title,
        body: remoteMessage.notification?.body,
        android: {
          channelId: 'default',
          importance: AndroidImportance.HIGH,
          pressAction: { id: 'default' },
        },
        ios: {
          foregroundPresentationOptions: {
            alert: true,
            badge: true,
            sound: true,
          },
        },
      });
    });

    return unsubscribe;
  }, []);

  return (
    <SafeAreaProvider
      {...panResponder.panHandlers}
      style={[Layout.fill, { backgroundColor: colors.card }]}
    >
      <NetworkWrapper>
        <NavigationContainer
          theme={{ ...NavigationTheme, dark: false }}
          ref={navigationRef}
        >
          <StatusBar barStyle={darkMode ? 'light-content' : 'dark-content'} />
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Startup" component={StartupContainer} />

            {/* <Stack.Screen
            name="Main"
            component={MainNavigator}
            options={{
              animationEnabled: false,
            }}
          /> */}
            <Stack.Screen
              options={{ title: 'PageViewer' }}
              name="PageViewer"
              component={PageViewer}
            />
            <Stack.Screen
              options={{ title: 'SampleJS' }}
              name="SampleJS"
              component={SampleJS}
            />

            <Stack.Screen
              options={{ title: 'Login' }}
              name="login"
              component={LoginPage}
            />
            <Stack.Screen
              options={{ headerShown: true, title: 'Forgot Password' }}
              name="forgot"
              component={ForgotPassword}
            />
            <Stack.Screen
              options={{ headerShown: true, title: 'Reset Password' }}
              name="reset"
              component={ResetPassword}
            />
            <Stack.Screen
              options={{
                title: 'Password Reset',
                headerShown: true,
                headerTitleStyle: {
                  fontFamily: Config.font.regular,
                },
              }}
              name={'PasswordReset'}
              component={PasswordReset}
            />

            <Stack.Screen
              name="Main"
              component={MainNavigator}
              options={{
                headerShown: false,
                //  animationEnabled: false,
              }}
            />
          </Stack.Navigator>

          {/*  {loading && (
          <View
            style={{
              position: 'absolute',
              top: '40%',
              left: '40%',
              backgroundColor: 'transparent',
            }}
          >
            <ActivityIndicator size="large" color={'red'} />
          </View>
        )} */}

          <Spinner
            visible={loading}
            color={'#00838F'}
            // textContent={'Loading...'}
            textStyle={{ color: colors.button, fontSize: 14 }}
          />
          {isInactive ? (
            <View
              style={{
                height: '100%',
                width: '100%',
                top: 0,
                left: 0,
                backgroundColor: '#131516',
                position: 'absolute',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Image
                resizeMode={'contain'}
                style={{
                  width: '70%',
                  height: '60%',
                }}
                source={icStandByGray}
              />
            </View>
          ) : null}
          <Snackbar
            visible={showSnack}
            onDismiss={setShowSnack}
            duration={snackDuration}
          >
            {snackMsg}
          </Snackbar>
        </NavigationContainer>
      </NetworkWrapper>
    </SafeAreaProvider>
  );
};

export default ApplicationNavigator;

const HeaderRight2 = ({ onPressCart = null }) => {
  return (
    <TouchableOpacity style={{ marginRight: 15 }} onPress={null}>
      <Ionicons name={'power-outline'} size={25} color={'white'} />
    </TouchableOpacity>
  );
};
