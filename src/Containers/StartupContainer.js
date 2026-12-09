import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Alert,
  TextInput,
  TouchableOpacity,
  Keyboard,
  PermissionsAndroid,
  StyleSheet,
  Platform,
  BackHandler,
  Image,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  PERMISSIONS,
  requestMultiple,
  RESULTS,
  check,
} from 'react-native-permissions';
import { Modal, Provider, Portal } from 'react-native-paper';
import { useDispatch } from 'react-redux';
import { useTheme } from '@/Hooks';
import { Config, colors } from '@/Config';
import { navigateAndSimpleReset } from '@/Navigators/utils';
import SplashPage from './SplashPage';
import { ZConsole, ZCommon, encryptData } from '@/Services/zFunctions';
import axios from 'axios';
import { setOffline, setCheckInternet } from '@/Store/globalReducer';
import notifee, { AndroidImportance } from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiAppDetails } from '@/Services/getDBData';
import { ZText } from '@/Components/zComps';
import { api } from '@/Services/api2';

import { isDeviceSecure } from './securityCheck';
let appKey, appCompany, appId;

const apiUrlMap = {
  [`${Config.TG}-${Config.Live_Key}`]:
    'https://tg-techapp.reflexioncafm.com/Service.svc/',
  [`${Config.TG}-${Config.UAT_key}`]:
    'https://tg-techapp-uat.reflexioncafm.com/service.svc/',
  [`${Config.Emrill}-${Config.Live_Key}`]:
    'https://techappapi2.emrill.com/Service.svc/',
  [`${Config.Emrill}-${Config.Live_Key_02}`]:
    'https://cafmtechapp1.emrill.com/service.svc/',
  [`${Config.Emrill}-${Config.Live_Key_03}`]:
    'https://techappapi3.emrill.com/Service.svc/',
  [`${Config.Emrill}-${Config.Live_Key_04}`]:
    'https://techappapi4.emrill.com/Service.svc/',
  [`${Config.Emrill}-${Config.Live_Key_05}`]:
    'https://techappapi5.emrill.com/Service.svc/',
  [`${Config.Emrill}-${Config.Live_Key_06}`]:
    'https://techappapi6.emrill.com/Service.svc/',
  [`${Config.Emrill}-${Config.Live_Key_07}`]:
    'https://techappapi7.emrill.com/Service.svc/',
  [`${Config.Emrill}-${Config.Live_Key_08}`]:
    'https://techappapi8.emrill.com/Service.svc/',
  [`${Config.Emrill}-${Config.Live_Key_09}`]:
    'https://techappapi9.emrill.com/Service.svc/',
  [`${Config.Emrill}-${Config.Live_Key_10}`]:
    'https://techappapi10.emrill.com/Service.svc/',
  [`${Config.Emrill}-${Config.Live_Key_11}`]:
    'https://cafmtechapp2.emrill.com/service.svc/',
  [`${Config.Emrill}-${Config.Live_Key_12}`]:
    'https://cafmtechapp3.emrill.com/service.svc/',
  [`${Config.Emrill}-${Config.Live_Key_13}`]:
    'https://cafmtechapp4.emrill.com/service.svc/',
  [`${Config.Emrill}-${Config.UAT_key}`]:
    'https://uatcafmtechapp1.emrill.com/service.svc/',
  [`${Config.Emrill}-${Config.PreProd_Key}`]:
    'https://preprodtechappapi.emrill.com/Service.svc/',
  [`${Config.Lattice}-${Config.UAT_key}`]:
    'http://latticedxb.fortiddns.com:4089/Service.svc/',
  [`${Config.HPS}-${Config.Live_Key}`]:
    'https://hps-techapp.reflexioncafm.com/Service.svc/',
  [`${Config.HPS}-${Config.UAT_key}`]:
    'https://hps-techapp-uat.reflexioncafm.com/Service.svc/',
  [`${Config.GreenArrow}-${Config.Live_Key}`]:
    'https://ga-techapp.reflexioncafm.com/Service.svc/',
  [`${Config.GreenArrow}-${Config.UAT_key}`]:
    'https://ga-techapp-uat.reflexioncafm.com/Service.svc/',
  [`${Config.DDF}-${Config.Live_Key}`]:
    'https://ddf-techapp.reflexioncafm.com/Service.svc/',
  [`${Config.DDF}-${Config.UAT_key}`]:
    'https://ddf-techapp-uat.reflexioncafm.com/Service.svc/',
  [`${Config.InJaaz}-${Config.Live_Key}`]:
    'https://reflexion-techapp.injaaz.ae/Service.svc/',
  [`${Config.InJaaz}-${Config.UAT_key}`]:
    'https://reflexion-techapp-uat.injaaz.ae/Service.svc/',
  [`${Config.Renaissance}-${Config.Live_Key}`]:
    'https://reflexion-techapp.renaissanceservices.com/Service.svc/',
  [`${Config.Renaissance}-${Config.UAT_key}`]:
    'https://reflexion-techapp-uat.renaissanceservices.com/Service.svc/',
  [`${Config.EngineeringOffice}-${Config.UAT_key}`]:
    'https://fmd-techapp.reflexioncafm.com/Service.svc/',
  [`${Config.EngineeringOffice}-${Config.Live_Key}`]:
    'https://eo-techapp.reflexioncafm.com/Service.svc/',
  /*   [`${Config.Lattice_FMD}-${Config.Live_Key}`]:
    'https://fmd-techapp.reflexioncafm.com/Service.svc/', */
  [`${Config.Lattice_FMD}-${Config.Live_Key}`]:
    'https://fmd-techapp.reflexioncafm.com:883/Service.svc/',
  [`${Config.Lattice_FMD_UAT}-${Config.UAT_key}`]:
    'https://fmd-techapp-uat.reflexioncafm.com/Service.svc/',
  [`${Config.Prime_Local}-${Config.Live_Key}`]:
    'http://192.168.2.48:8098/Service.svc/',
  [`${Config.Prime}-${Config.Live_Key}`]:
    'http://reflexion-techapp.prime.net/Service.svc/',
  [`${Config.Prime}-${Config.UAT_key}`]:
    'http://reflexion-techapp-uat.prime.net:9000/Service.svc/',
  [`${Config.Lattice_FMD}-${Config.Lattice_UAT_key}`]:
    'http://latticedxb.fortiddns.com:4050/Service.svc/',
  [`${Config.EAD}-${Config.UAT_key}`]:
    'https://reflexion-techapp-uat.ead.ae/Service.svc/',
  [`${Config.EAD}-${Config.Live_Key}`]:
    'https://reflexion-techapp.ead.ae/Service.svc/',
  [`${Config.VAPT}-${Config.UAT_key}`]:
    'https://eo-techapp-pprod.reflexioncafm.com/Service.svc/',
  [`${Config.RAK}-${Config.Live_Key}`]:
    'https://reflexion-techapp.rakproperties.ae/Service.svc/',
  [`${Config.RAK}-${Config.UAT_key}`]:
    'https://reflexion-techapp-uat.rakproperties.ae/Service.svc/',
};

const StartupContainer = () => {
  const dispatch = useDispatch();

  const { Layout, Gutters, Fonts } = useTheme();
  const [showAdminLogin, setshowAdminLogin] = useState(false);
  const [isFlag, setIsFlag] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const fldUsername = useRef();
  const fldPassword = useRef();
  const { t } = useTranslation();

  const [Prominentdisclosure, setProminentdisclosure] = useState(false);
  const [settingsLoction, setsettingsLoction] = useState(false);

  const fetchIpAddress = async () => {
    try {
      const response = await fetch('https://api.ipify.org/?format=json');
      const data = await response.json();
      Config.IpAddress = data.ip;
    } catch (error) {
      ZConsole(error);
    }
  };

  const loadAppDetails = async () => {
    const response = await apiAppDetails();
    if (response?.Status === '1' && response?.AppDetailsList?.length) {
      Config.LogoPath = response?.AppDetailsList[0]?.LogoPath;
      Config.IsCaptchaEnabled = response?.AppDetailsList[0]?.IsCaptchaEnabled;
      Config.isLogoEnable = true;
      if (response?.AppDetailsList[0]?.CheckInternet === 'True') {
        dispatch(setCheckInternet(true));
      }
    } else {
      Config.isLogoEnable = false;
      Config.IsCaptchaEnabled = '0';
    }
  };

  const init = async () => {
    /*   var tstCont = await AsyncStorage.getItem("editing_photo2");
    if (tstCont) {
      ZConsole("tstCont length ", tstCont.length);
    }

    return; */

    var response = await AsyncStorage.getItem('offline_mode');
    if (response) {
      dispatch(setOffline(true));
      dispatch(setCheckInternet(false));
      ZConsole('StartupContainer offline mode on');
    }
    await new Promise(resolve =>
      setTimeout(() => {
        resolve(true);
      }, 2000),
    );
    //await setDefaultTheme({ theme: 'default', darkMode: false })
    navigateAndSimpleReset('login');
    // navigateAndSimpleReset('Main')
  };

  const pageData = async () => {
    //Config.CLIENT_ID = 'b8dd8595-b5d6-4f1c-bba8-be8340570ac3';
    await loadAppDetails();
    await init();
    await fetchIpAddress();
  };

  const setBaseUrl = baseUrl => {
    api.defaults.baseURL = baseUrl;
    AsyncStorage.setItem('baseUrl', baseUrl);
  };

  const fetchDataUpdated = async () => {
    ZCommon.ShowLoading(true);
    try {
      const response = await axios.post(
        Config.baseURLAppHost + 'GetAppHostingDetailsForTechApp',
        '',
        {
          headers: {
            'Content-Type': 'application/json',
            user: username,
            pswd: password,
          },
        },
      );
      ZConsole('appHosting', JSON.stringify(response));
      if (response && response.data.Status === '1') {
        const appHosting = {
          appKey: encryptData(response.data.AppDetails[0].Key1),
          clientID: response.data.AppDetails[0].Key2,
          tenantID: response.data.AppDetails[0].Key3,
          secretID: response.data.AppDetails[0].Key4,
          isLogin: response.data.AppDetails[0].Key5,
          defaultOTP: response.data.AppDetails[0].Key6,
        };

        ZConsole('appHosting', JSON.stringify(appHosting));
        AsyncStorage.setItem('appHosting', JSON.stringify(appHosting));

        const keys = response.data.AppDetails[0].Key1.split('-');
        const appCompany = keys[0] + '-' + keys[1];
        const appKey = keys[2];

        const baseUrlKey = `${appCompany}-${appKey}`;
        const baseUrl = apiUrlMap[baseUrlKey];

        if (baseUrl) {
          setBaseUrl(baseUrl);

          await AsyncStorage.setItem('selected_client', appKey);
          await AsyncStorage.setItem('selected_key', appCompany);
          ZConsole('Selected Client ', appKey);
          ZConsole('Selected Key ', appCompany);
          ZConsole('Selected BaseUrl ', baseUrl);
          setshowAdminLogin(false);
          saveIsFlag(!isFlag);
          await pageData();
        } else {
          ZCommon.ShowSnack(
            'Invalid Registration Key and Authorization Code !!',
          );
        }
      } else {
        ZCommon.ShowSnack('Invalid Registration Key and Authorization Code !!');
      }
    } catch (error) {
      console.error('Error:', error);
    }
    ZCommon.ShowLoading(false);
  };

  const validate = async () => {
    const a = username,
      b = password;

    if (!a || !b) {
      ZCommon.ShowSnack(
        'Registration Key or Authorization Code is empty or has less characters !',
      );
      fldUsername.current.focus();
      return;
    }

    if ((a + b).trim().length < 4) {
      ZCommon.ShowSnack(
        'Registration Key or Authorization Code is empty or has less characters !',
      );
      fldUsername.current.focus();
      return;
    }

    if (a.trim().length < 2) {
      ZCommon.ShowSnack('Registration Key is empty or has less characters !');
      fldUsername.current.focus();
      return;
    }

    if (b.trim().length < 2) {
      ZCommon.ShowSnack('Password is empty or has less characters !');
      fldPassword.current.focus();
      return;
    }

    Keyboard.dismiss();

    //await fetchData()

    await fetchDataUpdated();
  };

  const loadIsFlag = async () => {
    try {
      const value = await AsyncStorage.getItem('isFlag');
      if (value !== null) {
        setIsFlag(value === 'true');
        const strBaseURL = await AsyncStorage.getItem('baseUrl');
        // api.defaults.baseURL = strBaseURL;
        // Config.baseURLLocal = strBaseURL;
        // ZConsole('Current URL ', strBaseURL);

        api.defaults.baseURL = 'http://192.168.2.30:4050/Service.svc/';
        Config.baseURLLocal = 'http://192.168.2.30:4050/Service.svc/';
        ZConsole('Current URL ', 'http://192.168.2.30:4050/Service.svc/');
        await pageData();
      } else {
        setshowAdminLogin(true);
        ZConsole('No Value for the Flag');
      }
    } catch (error) {
      console.error('Error loading isFlag:', error);
    }
  };

  const saveIsFlag = async newValue => {
    try {
      setIsFlag(newValue);
      await AsyncStorage.setItem('isFlag', newValue.toString());
    } catch (error) {
      console.error('Error saving isFlag:', error);
    }
  };

  const checkPermission = async () => {
    let pmCheck = await AsyncStorage.getItem('permissionGranted');
    if (pmCheck) {
      loadIsFlag();
    } else {
      if (Platform.OS === 'android' && Platform.Version >= 33) {
        requestMultiplePermissions_33();
      } else {
        requestMultiplePermissions_32_below();
      }
    }
  };

  const grantedAll = async () => {
    AsyncStorage.setItem('permissionGranted', 'yes');
    setProminentdisclosure(false);
    setsettingsLoction(false);
    loadIsFlag();
  };

  const checkBackgroundLocationPermission = async () => {
    try {
      const status = await check(
        PERMISSIONS.ANDROID.ACCESS_BACKGROUND_LOCATION,
      );
      if (status === RESULTS.GRANTED) {
        ZConsole('Background location access is enabled.');
      } else {
        ZConsole('Background location access is not enabled.');
      }
    } catch (error) {
      console.error('Error checking background location permission:', error);
    }
  };

  const runSecurity = async () => {
    const secure = await isDeviceSecure();

    if (!secure) {
      Alert.alert(
        'Device validation failed',
        'This device does not satisfy the application’s security requirements.',
        [{ text: 'Exit App', onPress: () => BackHandler.exitApp() }],
        { cancelable: false },
      );
    } else {
      if (Config.isIOS) {
        checkIOS_Permissions();
      } else {
        checkPermission();
      }
    }
  };

  const checkIOS_Permissions = async () => {
    const permissionList = [
      PERMISSIONS.IOS.LOCATION_ALWAYS,
      PERMISSIONS.IOS.CAMERA,
      PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL,
    ];
    const result = await requestMultiple(permissionList);
    ZConsole(
      'result[PERMISSIONS.IOS.CAMERA]  ',
      result[PERMISSIONS.IOS.CAMERA],
    );
    // ZConsole(
    //   "result[PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL]  ",
    //   result[PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL]
    // );
    ZConsole(
      'result[PERMISSIONS.IOS.LOCATION_ALWAYS]  ',
      result[PERMISSIONS.IOS.LOCATION_ALWAYS],
    );

    if (result[PERMISSIONS.IOS.LOCATION_ALWAYS] !== RESULTS.GRANTED) {
      Alert.alert(
        'Permission Required',
        'This application needs Location Always permissions to function properly, please allow them to continue',
        [
          {
            text: 'Exit',
            onPress: () => {
              return;
            },
          },
          {
            text: 'Request Again',
            onPress: () => {
              checkIOS_Permissions();
            },
          },
        ],
      );
      return;
    }
    if (result[PERMISSIONS.IOS.CAMERA] !== RESULTS.GRANTED) {
      Alert.alert(
        'Permission Required',
        'This application needs certain permissions to function properly, please allow them to continue',
        [
          {
            text: 'Exit',
            onPress: () => {
              return;
            },
          },
          {
            text: 'Request Again',
            onPress: () => {
              checkIOS_Permissions();
            },
          },
        ],
      );
      return;
    }

    /*     if (result[PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL] !== RESULTS.GRANTED) {
          Alert.alert('Permission Required', 'This application needs certain permissions to function properly, please allow them to continue', [
            {
              text: 'Exit',
              onPress: () => {
                return
              },
            },
            {
              text: 'Request Again',
              onPress: () => {
                checkIOS_Permissions()
              },
            },
          ])
          return
        } */

    AsyncStorage.setItem('backGorundAccess', '1');
    grantedAll();
  };

  async function requestMultiplePermissions_33() {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.CAMERA,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        ]);
        if (
          granted[PermissionsAndroid.PERMISSIONS.CAMERA] ===
            PermissionsAndroid.RESULTS.GRANTED &&
          granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] ===
            PermissionsAndroid.RESULTS.GRANTED &&
          granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] ===
            PermissionsAndroid.RESULTS.GRANTED &&
          granted[PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS] ===
            PermissionsAndroid.RESULTS.GRANTED
        ) {
          ZConsole(
            'Camera, Location, BLE, Push Notifications, permissions granted',
          );
          // Proceed with using camera and recording audio
          // requesBackgroundPermissions()
          await createChannel();
          setProminentdisclosure(true);
        } else {
          ZConsole(
            'Camera, Location, BLE, Push Notifications, permissions denied',
          );
          // Handle denied permission case
        }
      } catch (error) {
        console.warn(error);
      }
    } else {
      // For iOS, use the react-native-permissions package
      const result = await Permissions.requestMultiple([
        PERMISSIONS.IOS.CAMERA,
        PERMISSIONS.IOS.LOCATION_ALWAYS,
        PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL,
      ]);
      if (
        result[PERMISSIONS.IOS.CAMERA] === RESULTS.GRANTED &&
        result[PERMISSIONS.IOS.LOCATION_ALWAYS] === RESULTS.GRANTED
      ) {
        ZConsole('Camera, Location, BLE permissions granted');
        // Proceed with using camera and recording audio
      } else {
        ZConsole('Camera, Location, BLE permissions denied');
        // Handle denied permission case
      }
    }
  }

  async function createChannel() {
    await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
      importance: AndroidImportance.HIGH,
    });
  }

  async function requestMultiplePermissions_32_below() {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.CAMERA,
        ]);
        if (
          granted[PermissionsAndroid.PERMISSIONS.CAMERA] ===
          PermissionsAndroid.RESULTS.GRANTED
        ) {
          ZConsole('Camera, Location, BLE, permissions granted');
          // Proceed with using camera and recording audio
          // requesBackgroundPermissions()
          await createChannel();
          setProminentdisclosure(true);
        } else {
          ZConsole('Camera, Location, BLE, permissions denied');
          // Handle denied permission case
        }
      } catch (error) {
        console.warn(error);
      }
    } else {
      // For iOS, use the react-native-permissions package
      const result = await Permissions.requestMultiple([
        PERMISSIONS.IOS.CAMERA,
        PERMISSIONS.IOS.LOCATION_ALWAYS,
        PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL,
      ]);
      if (
        result[PERMISSIONS.IOS.CAMERA] === RESULTS.GRANTED &&
        result[PERMISSIONS.IOS.LOCATION_ALWAYS] === RESULTS.GRANTED
      ) {
        ZConsole('Camera, Location, BLE permissions granted');
        // Proceed with using camera and recording audio
      } else {
        ZConsole('Camera, Location, BLE permissions denied');
        // Handle denied permission case
      }
    }
  }

  async function requesLocationPermissions() {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ]);
        if (
          granted[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] ===
          PermissionsAndroid.RESULTS.GRANTED
        ) {
          setProminentdisclosure(false);
          setsettingsLoction(true);
        } else {
          ZConsole('Background permissions denied');
        }
      } catch (error) {
        console.warn(error);
      }
    }
  }

  async function requesBackgroundPermissions() {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION,
        ]);
        if (
          granted[PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION] ===
          PermissionsAndroid.RESULTS.GRANTED
        ) {
          AsyncStorage.setItem('backGorundAccess', '1');
          grantedAll();
          ZConsole('Background permissions granted');
        } else {
          ZConsole('Background permissions denied');
        }
      } catch (error) {
        console.warn(error);
      }
    }
  }

  const requestNotificationPermission = async () => {
    const result = await Permissions.request(Permissions.POST_NOTIFICATIONS);
    if (result === 'granted') {
    } else {
      // The user denied the permission.
      ZConsole('POST_NOTIFICATIONS 1', result);
    }
  };

  // return <SplashPage />

  useEffect(() => {
    //clearFireLog();

    //runSecurity();
    if (Config.isIOS) {
      checkIOS_Permissions();
    } else {
      checkPermission();
    }

    /*-------------------------------------*/
    /******** Testing Items dont use ********/
    //pageData()
    //checkBackgroundLocationPermission()
    // setshowAdminLogin(true)
    //saveIsFlag(!isFlag)
    //pageData()
    /* Based On User Login */
    //requestNotificationPermission()
    //loadIsFlag()
    //AsyncStorage.setItem('isFlag', '');
    //AsyncStorage.setItem('appHosting', '');

    /*-------------------------------------*/
  }, []);

  return (
    <Provider>
      <SplashPage />
      {/*    <TouchableOpacity
        onPress={() => loadIsFlag()}
        style={{
          backgroundColor: colors.fldBorder,
          paddingVertical: 15,
          paddingHorizontal: 15,
          borderRadius: 5,
          elevation: 1,
          alignItems: 'center',
          marginVertical: 20,
          flex: 1
        }}
      >
        <ZText
          style={{
            color: 'black',
            fontSize: 15,
            fontWeight: '400',
          }}
        >
          Cancel
        </ZText>
      </TouchableOpacity> */}
      <Portal>
        {/* Admin Login */}
        <Modal style={{ paddingHorizontal: 10 }} visible={showAdminLogin}>
          <View
            style={{
              backgroundColor: 'white',
              paddingVertical: 20,
              borderRadius: 10,
            }}
          >
            <View style={{ paddingHorizontal: 15 }}>
              <ZText
                style={{
                  marginTop: 20,
                  fontSize: 16,
                  fontFamily: Config.font.bold,
                }}
              >
                Registration Key
              </ZText>
              <View
                style={{
                  // paddingVertical: 12,
                  backgroundColor: '#ECEFF1',
                  borderRadius: 5,
                  paddingHorizontal: 10,
                  marginVertical: 10,
                  flexDirection: 'row',
                  borderWidth: 1,
                  borderColor: colors.borderclr,
                  alignItems: 'center',
                }}
              >
                <Ionicons name="person-outline" size={20} color={'black'} />
                <TextInput
                  ref={fldUsername}
                  style={{
                    //  paddingVertical:'2%',
                    paddingLeft: 10,
                    color: colors.black,
                    flex: 1,
                    fontFamily: Config.font.regular,
                  }}
                  placeholder={'Enter Key'}
                  placeholderTextColor={'gray'}
                  value={username}
                  onChangeText={setUsername}
                  returnKeyType={'next'}
                  onSubmitEditing={() => fldPassword.current.focus()}
                />
              </View>
              <ZText
                style={{
                  marginTop: 10,
                  fontSize: 16,
                  fontFamily: Config.font.bold,
                }}
              >
                Authorization Code
              </ZText>
              <View
                style={{
                  // paddingVertical: 5,
                  backgroundColor: '#ECEFF1',
                  borderRadius: 5,
                  paddingHorizontal: 10,
                  marginVertical: 10,
                  flexDirection: 'row',
                  borderWidth: 1,
                  borderColor: colors.borderclr,
                  alignItems: 'center',
                }}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={'black'}
                />
                <TextInput
                  ref={fldPassword}
                  style={{
                    flex: 1,
                    paddingLeft: 10,
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
                  secureTextEntry={true}
                  placeholder={'Enter Code'}
                  placeholderTextColor={'gray'}
                  value={password}
                  onChangeText={setPassword}
                  returnKeyType={'go'}
                  onSubmitEditing={validate}
                />
              </View>

              <View
                style={{ flexDirection: 'row', justifyContent: 'space-around' }}
              >
                {/*   <TouchableOpacity
                  onPress={() => setshowAdminLogin(false)}
                  style={{
                    backgroundColor: colors.fldBorder,
                    paddingVertical: 15,
                    paddingHorizontal: 15,
                    borderRadius: 5,
                    elevation: 1,
                    alignItems: 'center',
                    marginVertical: 20,
                    flex: 1
                  }}
                >
                  <ZText
                    style={{
                      color: 'black',
                      fontSize: 15,
                      fontWeight: '400',
                    }}
                  >
                    Cancel
                  </ZText>
                </TouchableOpacity> */}

                <TouchableOpacity
                  onPress={validate}
                  style={{
                    backgroundColor: colors.button,
                    paddingVertical: 15,
                    paddingHorizontal: 15,
                    marginLeft: 10,
                    elevation: 1,
                    borderRadius: 5,
                    alignItems: 'center',
                    marginVertical: 20,
                    flex: 1,
                  }}
                >
                  <ZText
                    style={{
                      color: colors.mainBackground,
                      fontSize: 15,
                      fontWeight: '400',
                    }}
                  >
                    Login
                  </ZText>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Prominent disclosure for background location access */}
        <Modal
          style={{ justifyContent: 'flex-end' }}
          visible={Prominentdisclosure}
        >
          <View
            style={{
              paddingVertical: 10,
              paddingHorizontal: 10,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              backgroundColor: colors.white,
            }}
          >
            <View
              style={{
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Ionicons
                name="location-sharp"
                size={35}
                color={colors.button}
                style={{ marginVertical: 10 }}
              />
              <ZText
                style={{
                  marginVertical: 10,
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 20,
                }}
              >
                Use your Location
              </ZText>
              <View style={{ marginVertical: 10 }}>
                <ZText style={styles.loction}>
                  Reflexion Field Service App collects location data to enable
                  for automated technician assignment with requestor location
                  proximity and for technician location visibility to operations
                  management team, which are required even when the app is
                  closed or not in use.{' '}
                </ZText>
              </View>
            </View>
            <View
              style={{
                justifyContent: 'center',
                alignItems: 'center',
                marginVertical: 30,
              }}
            >
              <Image
                style={{
                  width: 180,
                  height: 180,
                  borderRadius: 10,
                }}
                source={require('../Assets/Images/lattice_loction.png')}
              />
            </View>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-evenly',
                alignItems: 'center',
                marginVertical: 25,
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  grantedAll();
                }}
              >
                <ZText
                  style={{
                    color: colors.button,
                    fontFamily: Config.font.regular,
                    fontSize: 18,
                  }}
                >
                  DENY
                </ZText>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => requesLocationPermissions()}>
                <ZText
                  style={{
                    color: colors.button,
                    fontFamily: Config.font.regular,
                    fontSize: 18,
                  }}
                >
                  ACCEPT
                </ZText>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <Modal style={{ justifyContent: 'center' }} visible={settingsLoction}>
          <View
            style={{
              margin: 35,
              borderRadius: 10,
              backgroundColor: colors.white,
            }}
          >
            <View
              style={{
                justifyContent: 'center',
                alignItems: 'center',
                marginVertical: 30,
              }}
            >
              <Image
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 10,
                }}
                tintColor={colors.fldBorder}
                source={require('../Assets/Images/pin.png')}
              />
            </View>

            <View
              style={{
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <ZText
                style={{
                  marginVertical: 10,
                  color: colors.button,
                  fontFamily: Config.font.regular,
                  fontSize: 20,
                }}
              >
                Update location settings
              </ZText>
              <View style={{ marginVertical: 10 }}>
                <ZText style={{ ...styles.loction, marginVertical: 15 }}>
                  Allow us to access your location{' '}
                  <ZText style={{ fontWeight: 'bold', fontSize: 18 }}>
                    all the time
                  </ZText>{' '}
                  so we can provide personal recommendations
                </ZText>
              </View>
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-evenly',
                alignItems: 'center',
                marginVertical: 25,
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  grantedAll();
                }}
              >
                <ZText
                  style={{
                    color: colors.blue,
                    fontFamily: Config.font.regular,
                  }}
                >
                  No thanks
                </ZText>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => requesBackgroundPermissions()}>
                <ZText
                  style={{
                    color: colors.blue,
                    fontFamily: Config.font.regular,
                  }}
                >
                  Update Settings
                </ZText>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </Portal>
    </Provider>
  );
};

{
  /* <View style={[Layout.fill, Layout.colCenter]}>
        <Brand />
        <ActivityIndicator size={'large'} style={[Gutters.largeVMargin]} />
        <Text style={Fonts.textCenter}>{t('welcome')}</Text>
      </View> */
}
export default StartupContainer;

const styles = StyleSheet.create({
  loction: {
    color: colors.text2,
    fontFamily: Config.font.regular,
    alignItems: 'center',
    textAlign: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    fontSize: 15,
  },
});
