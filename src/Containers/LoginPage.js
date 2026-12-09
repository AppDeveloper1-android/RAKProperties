import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Text,
  View,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  Keyboard,
  Platform,
  Linking,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { ScrollView } from 'react-native-gesture-handler';
import { Modal, Provider, Portal } from 'react-native-paper';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Config, colors } from '@/Config';
import { ZText } from '@/Components/zComps';
import { apiLogin, apiSSOAuthentication } from '@/Services/getDBData';
import { ZAppButton } from '@/Components/appComps';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import {
  myPosition,
  ZConsole,
  devLocation,
  ZCommon,
  encryptData,
  decryptData,
} from '@/Services/zFunctions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Spinner from 'react-native-loading-spinner-overlay';
import { navigateAndSimpleReset } from '@/Navigators/utils';
import { useSelector } from 'react-redux';
import { api, apiSecurity, networkConnected } from '@/Services/api2';
import Recaptcha from 'react-native-recaptcha-that-works';
import axios from 'axios';
import AzureAuth from 'react-native-azure-auth';

import RNFS from 'react-native-fs';
import hostingLinks from '@/hostingLinks';
import { initializeSslPinning } from 'react-native-ssl-public-key-pinning';
import DeviceInfo from 'react-native-device-info';
import { getApp } from '@react-native-firebase/app';
import {
  getMessaging,
  registerDeviceForRemoteMessages,
  getToken,
} from '@react-native-firebase/messaging';

// const CLIENT_ID = 'b8dd8595-b5d6-4f1c-bba8-be8340570ac3'; // replace the string with YOUR client ID

// const azureAuth = new AzureAuth({
//   clientId: CLIENT_ID
// });

let SSO_accessToken;

let ClientKey;
let urlAppLink;
const LoginPage = props => {
  const size = 'normal';
  const { offline, pushToken } = useSelector(state => state.global);
  const insets = useSafeAreaInsets();
  const [year, setYear] = useState(new Date().getFullYear());
  //const { RootChecker } = NativeModules.RootCheckerModule;
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isChecked, setIsChecked] = useState(true);
  const [loading, setLoading] = useState(false);
  const fldUsername = useRef();
  const fldPassword = useRef();

  const [noteToken, setNoteToken] = useState('');

  const [sendOtp, setsendOtp] = useState(true);
  const [verifyOtp, setverifyOtp] = useState(false);
  const [valueOtp, setvalueOtp] = useState('');
  const [otpOption, setOtpOption] = useState(false);

  const [showAdminLogin, setshowAdminLogin] = useState(false);

  const [tapCount, setTapCount] = useState(0);
  const [UrlList, setUrlList] = useState(hostingLinks.hostingDetails);
  const [selectedURL, setselectedURL] = useState('');

  /* Auth States */
  const [accessToken, setAccessToken] = useState(null);
  const [user, setUser] = useState('');
  const [mails, setMails] = useState([]);
  const [userId, setUserId] = useState('');

  const [SSOUserInfo, setSSOUserInfo] = useState('');

  const [withPassword, setwithPassword] = useState(false);
  const [withSSO, setwithSSO] = useState(false);
  const [alternatively, setAlternatively] = useState(false);

  const [fouceUpdate, setfouceUpdate] = useState(false);
  const [networkStrength, setNetworkStrength] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  /* Check Box Handler */
  const handlePress = () => {
    setIsChecked(!isChecked);
  };

  /* Dropdown Handler */
  const handleTap = () => {
    // Increment tap count on each tap
    setTapCount(tapCount + 1);

    // Check if 5 taps have been reached
    if (tapCount + 1 === 5) {
      //Alert.alert('Five taps detected!');
      // Reset tap count
      setshowAdminLogin(true);
      setTapCount(0);
    }
  };

  /* Login Session Storage */
  const loadCredentials = async () => {
    var credentials = await AsyncStorage.getItem('credentials');
    ZConsole(JSON.parse(credentials));
    if (credentials) {
      credentials = JSON.parse(credentials);
      setUsername(decryptData(credentials.username));
      setPassword(decryptData(credentials.password));
      setIsChecked(decryptData(credentials.remember));
    }
    ZConsole('DeviceName ' + JSON.stringify(myPosition));
  };

  /* App Details */
  const loadClientDetails = async () => {
    var appHosting = await AsyncStorage.getItem('appHosting');

    if (appHosting) {
      appHosting = JSON.parse(appHosting);
      Config.CLIENT_ID = appHosting.clientID;
      Config.TENTANT_ID = appHosting.tenantID;
      Config.isLogin = appHosting.isLogin.toLowerCase();
      Config.defaultOTP = appHosting.defaultOTP;

      const keys = decryptData(appHosting.appKey).split('-');
      ClientKey = keys[2];

      if (ClientKey === Config.Live_Key) {
        ZConsole('ClientKey Config.Live_Key', ClientKey);
        Config.OnClientNow = Config.Live_Key;
      } else if (ClientKey === Config.Live_Key_02) {
        ZConsole('ClientKey Config.Live_Key_02', ClientKey);
        Config.OnClientNow = Config.Live_Key_03;
      } else if (ClientKey === Config.Live_Key_03) {
        ZConsole('ClientKey Config.Live_Key_03', ClientKey);
        Config.OnClientNow = Config.Live_Key_03;
      } else if (ClientKey === Config.Live_Key_04) {
        ZConsole('ClientKey Config.Live_Key_04', ClientKey);
        Config.OnClientNow = Config.Live_Key_04;
      } else if (ClientKey === Config.UAT_key) {
        ZConsole('ClientKey Config.UAT_key', ClientKey);
        Config.OnClientNow = Config.UAT_key;
      } else {
        ZConsole('ClientKey PreProd_Key', ClientKey);
        Config.OnClientNow = Config.PreProd_Key;
      }

      if (Config.isLogin === 'mixed') {
        setwithPassword(true);
        setwithSSO(true);
        setAlternatively(true);
      } else if (Config.isLogin === 'password') {
        setwithPassword(true);
      } else if (Config.isLogin === 'sso') {
        setwithSSO(true);
        setAlternatively(false);
      }
    }

    // if (Config.CLIENT_ID === "") {
    //   //setwithSSO(false)
    // } else{
    //   Config.CLIENT_ID = 'b8dd8595-b5d6-4f1c-bba8-be8340570ac3';
    // }
  };

  const $recaptcha = useRef();

  const openCaptcha = () => {
    ZConsole('send!');
    $recaptcha.current.open();
  };

  const onVerify = token => {
    ZConsole('success!', token);
    ZCommon.ShowSnack('token', token);
  };

  const onExpire = () => {
    console.warn('expired!');
  };

  const handleOpenPress = useCallback(() => {
    $recaptcha.current.open();
  }, [username, password]);

  const handleClosePress = useCallback(() => {
    $recaptcha.current.close();
  }, []);

  const validate = async () => {
    /**
       check empty string
       check min chars
       */
    /*  const params = {
       SessionId: 'cbc8e19356c67701',
       Token: '7Lfz5G1PVNrnHRyScbDPecY/FUpWCk/7/irT7Ci2FoMoN4/h1tqu2IXC+N1osv1NLGFn2UpJ4poZ+qivtPejYlKkq7xH9MV9L27FluV6OXhTWD1NSKRbIf2fNFzVqgbF9u9NNQ==',
     }
 
     const response = await apiGetIncidentType(params)
 
     ZConsole('apiGetIncidentType ',response)
 
     return */

    /*   props.navigation.navigate('PasswordReset')
      return */
    const a = username,
      b = password;

    if (!a || !b) {
      ZCommon.ShowSnack(
        'Username or password is empty or has less characters !',
      );
      fldUsername.current.focus();
      return;
    }

    if ((a + b).trim().length < 4) {
      ZCommon.ShowSnack(
        'Username or password is empty or has less characters !',
      );
      fldUsername.current.focus();
      return;
    }

    if (a.trim().length < 2) {
      ZCommon.ShowSnack('Username is empty or has less characters !');
      fldUsername.current.focus();
      return;
    }

    if (b.trim().length < 2) {
      ZCommon.ShowSnack('Password is empty or has less characters !');
      fldPassword.current.focus();
      return;
    }

    Keyboard.dismiss();

    if (Config.IsCaptchaEnabled === '1') {
      openCaptcha();
    } else {
      loginAuthentication('');
    }
  };

  const onLogout = () => {
    new AzureAuth({
      clientId: Config.CLIENT_ID,
    }).webAuth
      .clearSession()
      .then(success => {
        setAccessToken(null);
        setUser('');
        setSSOUserInfo('');
      })
      .catch(error => ZConsole(error));
  };

  let loggedIn = accessToken ? true : false;

  const onLogin = async () => {
    ZCommon.ShowLoading(true);

    try {
      let tokens = await new AzureAuth({
        clientId: Config.CLIENT_ID,
        tenant: Config.TENTANT_ID,
      }).webAuth.authorize({ scope: 'openid profile User.Read' });
      ZConsole('CRED>>>', tokens);

      SSO_accessToken = tokens.accessToken;
      setAccessToken(tokens.accessToken);
      let info = await new AzureAuth({
        clientId: Config.CLIENT_ID,
        tenant: Config.TENTANT_ID,
      }).auth.msGraphRequest({ token: tokens.accessToken, path: 'me' });
      ZConsole('info', info);
      ZConsole('tokens.userId', tokens.userId);
      setSSOUserInfo(info);
      setUser(info.displayName);
      setUserId(tokens.userId);

      await SSOAuthentication(info);
    } catch (error) {
      ZCommon.ShowLoading(false);
      ZConsole('Error during Azure operation', error);
    }
  };

  const sendOTP = async () => {
    ZCommon.ShowLoading(true);
    try {
      /* {
        "Error": null,
          "Message": "Success",
            "Status": "1",
              "Verificationcode": [
                {
                  "Message": "Verification code Sent to your registered  email. Kindly check it",
                  "Status": "True"
                }
              ]
      }
 */
      // Make a POST request with headers
      const response = await axios.post(
        Config.baseURLAppHost + 'SendOTPForTechApp',
        '',
        '',
      );

      // Handle successful response
      ZConsole('SendOTP:', response.data);

      if (response && response.data.Status === '1') {
        const msg = response.data.Verificationcode[0].Message;
        setverifyOtp(true);
        setsendOtp(false);
        ZCommon.ShowSnack(msg);
      }
    } catch (error) {
      // Handle error
      console.error('Error:', error);
    }
    ZCommon.ShowLoading(false);
  };

  const verifyOTP = async () => {
    ZCommon.ShowLoading(true);
    try {
      /* {
        "Error": null,
        "Message": "OTP Verified Successfully",
        "Status": "1"
      } */

      /* {
  "Error": null,
  "Message": "Invalid OTP",
  "Status": "0"
} */
      const headers = {
        'Content-Type': 'application/json',
        OTP: valueOtp,
      };

      // Make a POST request with headers
      const response = await axios.post(
        Config.baseURLAppHost + 'VerifyUserOTPForTechApp',
        '',
        { headers },
      );

      // Handle successful response
      ZConsole('verifyOTP:', response.data);
      const msg = response.data.Message;
      if (response && response.data.Status === '1') {
        ZCommon.ShowSnack(msg);
        setverifyOtp(false);
        setOtpOption(true);
      } else {
        ZCommon.ShowSnack(msg);
      }
    } catch (error) {
      // Handle error
      console.error('Error:', error);
    }
    ZCommon.ShowLoading(false);
  };

  /* Logo  */
  const Reflexion = () => {
    return (
      <View
        style={{
          height: '28%',
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 10,
          backgroundColor: colors.button,
        }}
      >
        {Config.isLogoEnable ? (
          <Image
            resizeMode={'contain'}
            style={{
              width: 175,
              height: 135,
            }}
            source={{
              uri: Config.LogoPath,
            }}
          />
        ) : (
          <Image
            resizeMode={'contain'}
            style={{ width: 175, height: 140 }}
            source={require('../Assets/Images/reflexion.png')}
          />
        )}
        <ZText style={{ color: colors.black, fontSize: 12, marginBottom: 10 }}>
          LICENSEE
        </ZText>
      </View>
    );
  };

  /* Login details username and password  */
  const LoginPage = () => {
    return (
      <View
        style={{
          // marginHorizontal: 10,
          // marginVertical: -25,
          paddingHorizontal: 20,
          paddingVertical: 42,
          backgroundColor: 'white',
          borderRadius: 10,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 22,
          marginVertical: -30,
          //   flex: 1
          //  alignItems:'center'
        }}
      >
        <ZText
          style={{
            fontWeight: 'bold',
            fontSize: 20,
            textAlign: 'center',
            color: colors.black,
          }}
        >
          Login
        </ZText>

        <ZText
          style={{
            marginTop: 20,
            fontSize: 16,
            fontWeight: '400',
            color: colors.black,
          }}
        >
          Username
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
          <Ionicons name="person-outline" size={20} color={'gray'} />
          <TextInput
            ref={fldUsername}
            style={{
              paddingLeft: 10,
              color: colors.black,
              fontFamily: Config.font.regular,
            }}
            placeholder={'Enter your username'}
            placeholderTextColor={'gray'}
            value={username}
            // onChangeText={setUsername}
            onChangeText={txt => handleTextChange(txt)}
            returnKeyType={'next'}
            onSubmitEditing={() => fldPassword.current.focus()}
          />
        </View>

        <ZText
          style={{
            marginTop: 10,
            fontSize: 16,
            fontWeight: '400',
            color: colors.black,
          }}
        >
          Password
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
          <Ionicons name="lock-closed-outline" size={20} color={'gray'} />
          <TextInput
            ref={fldPassword}
            style={{
              paddingLeft: 10,
              color: colors.black,
              fontFamily: Config.font.regular,
            }}
            placeholder={'Enter your password'}
            placeholderTextColor={'gray'}
            value={password}
            onChangeText={setPassword}
            returnKeyType={'go'}
            onSubmitEditing={validate}
          />
        </View>

        {/* CheckBox Handler with press event */}
        <TouchableOpacity style={{ marginTop: 5 }} onPress={handlePress}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Icon
              name={
                isChecked ? 'checkbox-marked-outline' : 'checkbox-blank-outline'
              }
              size={25}
              color={isChecked ? 'green' : 'gray'}
            />
            <ZText> Remeber Me</ZText>
          </View>
        </TouchableOpacity>
        <ZAppButton
          style={{ marginVertical: 20 }}
          caption={'Login'}
          onPress={() => props.navigation.navigate('Main')}
        />

        <TouchableOpacity
          style={{ borderColor: colors.button, borderWidth: 1, height: 50 }}
        >
          <ZText>Sign in with SSO</ZText>
        </TouchableOpacity>
      </View>
    );
  };

  /* Copyright Details with logo  */
  const CopyRights = () => {
    return (
      <View
        style={{
          justifyContent: 'flex-end',
          // marginVertical: 25,
          paddingHorizontal: 10,
          backgroundColor: 'white',
        }}
      >
        {/*   <View style={{}} onStartShouldSetResponder={() => handleTap()}> */}
        <View style={{}}>
          <Text
            style={[styles.copytxt, { marginVertical: 3, color: colors.black }]}
            onPress={() => handleTap()}
          >
            Version {Config.AppVersion}
          </Text>
          <ZText color2="t2" style={styles.copytxt}>
            {' '}
            Copyright Lattice Software Solutions LLC
          </ZText>
          <ZText color2="t2" style={styles.copytxt}>
            © 2007-{year} All Rights Reserved
          </ZText>
        </View>

        <View style={{ paddingBottom: insets.bottom }}>
          <View style={{ paddingVertical: 20 }}>
            <Image
              style={{
                width: 90,
                height: 50,
                backgroundColor: 'white',
                alignSelf: 'center',
              }}
              source={require('../Assets/Images/reflexion_logo.png')}
            />
          </View>
        </View>
      </View>
    );
  };

  const pageData = async () => {
    // ZConsole('Width ', (Config.devHeight * 0.7) / 3)

    var appHosting = await AsyncStorage.getItem('appHosting');

    await loadCredentials();
    await loadClientDetails();
    /*  const netConnected = await networkConnected();
    ZConsole("Network checking ", netConnected);
    if (!netConnected) {
      setNetworkStrength(true);
    } */
    // if (offline && !netConnected) {
    if (offline) {
      // fill user data from storage
      // go to homepage
      var appConfig = await AsyncStorage.getItem('appConfig');
      appConfig = JSON.parse(appConfig);

      Config.userInfo = appConfig.userInfo;
      Config.isPhotoRestricted =
        Config.userInfo.isPhotoRestricted === 'False' ? false : true;
      Config.isAssignTechnician =
        Config.userInfo.isAssignTechnician === 'True' ? true : false;
      Config.isTransferTechnician =
        Config.userInfo.isTransferTechnician === 'True' ? true : false;
      Config.IsInventoryAllowExcessQty =
        Config.userInfo.IsInventoryAllowExcessQty === 'True' ? true : false;
      Config.IsPunchinPhotoMandatory =
        Config.userInfo.IsPunchinPhotoMandatory === 'True' ? true : false;
      Config.IsUATEnabled =
        Config.userInfo.IsUATEnabled === 'True' ? true : false;
      Config.OfflineFlag =
        Config.userInfo.OfflineFlag === 'True' ? true : false;
      Config.IsGeolocationRestricted =
        Config.userInfo.IsGeolocationRestricted === 'False' ? false : true;
      Config.GeoLocationSyncTime =
        Number(Config.userInfo.GeoLocationSyncTime) * 60 * 1000;
      Config.Security_URL = Config.userInfo.URLForIncident;
      apiSecurity.defaults.baseURL = Config.userInfo.URLForIncident;
      Config.CompressImgWidth = Number(Config.userInfo.CompressImgWidth);
      Config.CompressImgHeight = Number(Config.userInfo.CompressImgHeight);
      Config.CompressImgQuality = Number(Config.userInfo.CompressImgQuality);
      Config.SecurityOtherPhotos = Number(Config.userInfo.SecurityOtherPhotos);
      Config.CompressionMethod = Config.userInfo.CompressionMethod;
      // For Menu
      Config.IsActionMenu =
        Config.userInfo?.IsActionMenu === 'True' ? true : false;
      Config.IsAdditionalMenu =
        Config.userInfo?.IsAdditionalMenu === 'True' ? true : false;
      Config.ReceiptSourceId = Config.userInfo.ReceiptDocumentType;
      Config.IsPaymentStatusEnabled =
        Config.userInfo?.IsPaymentStatusEnabled === 'True' ? true : false;
      Config.IsTechAppCalloutApplicable =
        Config.userInfo?.IsTechAppCalloutApplicable === 'True' ? true : false;
      Config.Token = appConfig.Token;
      Config.credentials = appConfig.credentials;
      Config.latitude = appConfig.latitude;
      Config.longitude = appConfig.longitude;
      Config.IpAddress = appConfig.IpAddress;
      Config.IsMandatoryApprover =
        Config.userInfo.IsMandatoryApprover === 'True' ? true : false;
      Config.IsTextInputRegex = new RegExp(
        `[^${Config.userInfo.IsTextInputRegex}]`,
        'g',
      );

      navigateAndSimpleReset('Main');
    }

    Config.baseURLLocal = await AsyncStorage.getItem('baseUrl');
    //ZConsole(JSON.parse(logURL))
    //setselectedURL(logURL)

    ZConsole('Client Value', await AsyncStorage.getItem('selected_key'));
  };

  const clearFileSystemCache = async () => {
    if (offline) {
      return;
    }

    if (Config.isIOS) {
      return;
    }

    try {
      const cacheDir = RNFS.CachesDirectoryPath; // Path to cache
      ZConsole('cacheDir', cacheDir);
      await RNFS.unlink(cacheDir); // Remove cache directory
      ZConsole('File system cache cleared successfully!');
    } catch (error) {
      console.error('Error clearing file system cache:', error);
    }
  };

  useEffect(() => {
    /*    if (Config.baseURLLocal.toLowerCase().startsWith("https://")) {
      initializeSslPinning({
        "eo-techapp.reflexioncafm.com": {
          includeSubdomains: true,
          publicKeyHashes: [
            "sha256/0va3l0xzGXg48ZKkWbLhQDuVD4zNfg+eHPwTiy44s+0=",
          ],
        },
      })
        .then(() => {
          //console.log("SSL Pinning initialized");
        })
        .catch((err) => {
          // console.log("SSL Pinning init failed", err);
        });
    } */

    clearFileSystemCache();

    //requestMultiplePermissions()

    devLocation();
    loadCredentials();
    loadClientDetails();
    ///loadCalenderSlotMap();
    // sendOTP()
  }, []);

  useEffect(() => {
    const initFCM = async () => {
      try {
        const app = getApp();
        const messaging = getMessaging(app);

        await registerDeviceForRemoteMessages(messaging);
        ZConsole('Device registered');

        const token = await getToken(messaging);
        ZConsole('FCM TOKEN:', token);
        setNoteToken(token);
      } catch (e) {
        ZConsole('FCM ERROR:', e);
      }
    };

    initFCM();
  }, []);

  const loginAuthentication = async token => {
    ZCommon.ShowLoading(true);
    ZConsole('calling Login api');

    const params = {
      username: username,
      password: password,
      remember: isChecked,
      responseToken: token,
      TokenId: noteToken,
      // IsCaptchaEnabled: Config.IsCaptchaEnabled
    };

    const response = await apiLogin(params);

    if (response) {
      if (
        response?.Status?.toLowerCase() === 'true' &&
        response.EnforcePasswordReset === '0'
      ) {
        const token = response.Token;
        const date = response.CreateDate;
        const user = params.username;

        //ZCommon.ShowSnack('Login Success!')
        ZCommon.ShowLoading(false);

        const credentials = {
          username: encryptData(params.username),
          password: encryptData(params.password),
          remember: encryptData(params.remember),
        };
        const logInfo = {
          TokenId: token,
          CreateDate: date,
          UserName: user,
          isLoggedIn: true,
        };
        AsyncStorage.setItem('logInfo', JSON.stringify(logInfo));
        if (params.remember)
          AsyncStorage.setItem('credentials', JSON.stringify(credentials));

        Config.userInfo = response.CheckAuthenticationApp[0];
        Config.isPhotoRestricted =
          Config.userInfo.isPhotoRestricted === 'False' ? false : true;
        Config.isAssignTechnician =
          Config.userInfo.isAssignTechnician === 'True' ? true : false;
        Config.IsInventoryAllowExcessQty =
          Config.userInfo.IsInventoryAllowExcessQty === 'True' ? true : false;
        Config.isTransferTechnician =
          Config.userInfo.isTransferTechnician === 'True' ? true : false;
        Config.IsPunchinPhotoMandatory =
          Config.userInfo.IsPunchinPhotoMandatory === 'True' ? true : false;
        Config.IsUATEnabled =
          Config.userInfo.IsUATEnabled === 'True' ? true : false;
        Config.OfflineFlag =
          Config.userInfo.OfflineFlag === 'True' ? true : false;
        //Config.OfflineFlag = true;
        Config.IsGeolocationRestricted =
          Config.userInfo.IsGeolocationRestricted === 'False' ? false : true;
        Config.GeoLocationSyncTime =
          Number(Config.userInfo.GeoLocationSyncTime) * 60 * 1000;
        Config.Security_URL = Config.userInfo.URLForIncident;
        apiSecurity.defaults.baseURL = Config.userInfo.URLForIncident;
        Config.CompressImgWidth = Number(Config.userInfo.CompressImgWidth);
        Config.CompressImgHeight = Number(Config.userInfo.CompressImgHeight);
        Config.CompressImgQuality = Number(Config.userInfo.CompressImgQuality);
        Config.SecurityOtherPhotos = Number(
          Config.userInfo.SecurityOtherPhotos,
        );
        Config.CompressionMethod = Config.userInfo.CompressionMethod;
        // For Menu
        Config.IsActionMenu =
          Config.userInfo?.IsActionMenu === 'True' ? true : false;
        Config.IsAdditionalMenu =
          Config.userInfo?.IsAdditionalMenu === 'True' ? true : false;
        Config.ReceiptSourceId = Config.userInfo.ReceiptDocumentType;
        Config.IsPaymentStatusEnabled =
          Config.userInfo?.IsPaymentStatusEnabled === 'True' ? true : false;
        Config.IsTechAppCalloutApplicable =
          Config.userInfo?.IsTechAppCalloutApplicable === 'True' ? true : false;
        Config.Token = response.Token;
        Config.credentials = credentials;
        Config.CompanyType = Config.userInfo.CompanyType;
        Config.IsReviewPending = Config.userInfo.IsReviewPending;
        Config.DuplicateAssetVerifyLength = Number(
          Config.userInfo.DuplicateAssetVerifyLength,
        );
        Config.MissedPunch = Number(Config.userInfo.MissedPunch);
        Config.IsMandatoryApprover =
          Config.userInfo.IsMandatoryApprover === 'True' ? true : false;
        Config.IsTextInputRegex = new RegExp(
          `[^${Config.userInfo.IsTextInputRegex}]`,
          'g',
        );
        Config.IsCarousel =
          Config.userInfo?.IsCarousel === 'True' ? true : false;
        Config.IsAIKey = encryptData(Config.userInfo?.IsAIKey);

        ZCommon.ShowLoading(false);

       /*  if (Config.userInfo.VersionNo !== Config.AppVersion) {
          setfouceUpdate(true);
        } else {
          navigateAndSimpleReset('Main');
        } */

        navigateAndSimpleReset("Main");
      } else if (
        response.Status === '0' &&
        response.EnforcePasswordReset === '1'
      ) {
        ZCommon.ShowLoading(false);
        ZConsole('response.Status ', response.Status);
        ZConsole(
          'response.EnforcePasswordReset ',
          response.EnforcePasswordReset,
        );

        ZCommon.ShowSnack(response.Message);

        props.navigation.navigate('PasswordReset', {
          username: username,
        });
      } else if (
        response.Message === 'Account Locked, Please contact administrator.'
      ) {
        ZCommon.ShowLoading(false);
        ZCommon.ShowSnack('Account Locked, Please contact administrator.');
      } else {
        ZCommon.ShowLoading(false);
        ZCommon.ShowSnack('Login Failed. Credentials seems invalid. ');
        if (!params.fromLogin) navigateAndSimpleReset('login');
      }
    } else {
      ZCommon.ShowLoading(false);
    }
  };

  const SSOAuthentication = async info => {
    ZCommon.ShowLoading(true);
    ZConsole('calling SSO Auth api');

    const params = {
      Email: info.mail,
      AccessToken: SSO_accessToken,
      DisplayName: info.displayName,
      SSOUserId: info.id,
      TokenId: noteToken,
    };
    const response = await apiSSOAuthentication(params);
    ZConsole('response ', JSON.stringify(response));

    // alert(JSON.stringify(response))
    if (response && response.Status?.toLowerCase() === 'true') {
      const token = response.Token;
      const date = response.CreateDate;
      const user = params.username;
      const credentials = {
        username: '',
        password: '',
        remember: '',
      };
      const logInfo = {
        TokenId: token,
        CreateDate: date,
        UserName: info.displayName,
        isLoggedIn: true,
      };
      AsyncStorage.setItem('logInfo', JSON.stringify(logInfo));
      // if (params.remember)
      AsyncStorage.setItem('credentials', JSON.stringify(credentials));

      Config.userInfo = response.CheckAuthenticationApp[0];
      Config.isPhotoRestricted =
        Config.userInfo.isPhotoRestricted === 'False' ? false : true;
      Config.IsInventoryAllowExcessQty =
        Config.userInfo.IsInventoryAllowExcessQty === 'True' ? true : false;
      Config.isAssignTechnician =
        Config.userInfo.isAssignTechnician === 'True' ? true : false;
      Config.isTransferTechnician =
        Config.userInfo.isTransferTechnician === 'True' ? true : false;
      Config.IsPunchinPhotoMandatory =
        Config.userInfo.IsPunchinPhotoMandatory === 'True' ? true : false;
      Config.IsUATEnabled =
        Config.userInfo.IsUATEnabled === 'True' ? true : false;
      Config.OfflineFlag =
        Config.userInfo.OfflineFlag === 'True' ? true : false;
      Config.IsGeolocationRestricted =
        Config.userInfo.IsGeolocationRestricted === 'False' ? false : true;
      Config.Security_URL = Config.userInfo.URLForIncident;
      apiSecurity.defaults.baseURL = Config.userInfo.URLForIncident;
      Config.GeoLocationSyncTime =
        Number(Config.userInfo.GeoLocationSyncTime) * 60 * 1000;
      Config.CompressImgWidth = Number(Config.userInfo.CompressImgWidth);
      Config.CompressImgHeight = Number(Config.userInfo.CompressImgHeight);
      Config.CompressImgQuality = Number(Config.userInfo.CompressImgQuality);
      Config.SecurityOtherPhotos = Number(Config.userInfo.SecurityOtherPhotos);
      Config.CompressionMethod = Config.userInfo.CompressionMethod;
      // For Menu
      Config.IsActionMenu =
        Config.userInfo?.IsActionMenu === 'True' ? true : false;
      Config.IsAdditionalMenu =
        Config.userInfo?.IsAdditionalMenu === 'True' ? true : false;
      Config.ReceiptSourceId = Config.userInfo.ReceiptDocumentType;
      Config.IsPaymentStatusEnabled =
        Config.userInfo?.IsPaymentStatusEnabled === 'True' ? true : false;
      Config.IsTechAppCalloutApplicable =
        Config.userInfo?.IsTechAppCalloutApplicable === 'True' ? true : false;
      Config.Token = response.Token;
      Config.credentials = credentials;
      Config.CompanyType = Config.userInfo.CompanyType;
      Config.IsReviewPending = Config.userInfo.IsReviewPending;
      Config.DuplicateAssetVerifyLength = Number(
        Config.userInfo.DuplicateAssetVerifyLength,
      );
      Config.MissedPunch = Number(Config.userInfo.MissedPunch);
      Config.IsMandatoryApprover =
        Config.userInfo.IsMandatoryApprover === 'True' ? true : false;
      Config.IsTextInputRegex = new RegExp(
        `[^${Config.userInfo.IsTextInputRegex}]`,
        'g',
      );
      Config.IsCarousel = Config.userInfo?.IsCarousel === 'True' ? true : false;
      Config.IsAIKey = encryptData(Config.userInfo?.IsAIKey);
      if (Config.userInfo.VersionNo !== Config.AppVersion) {
        setfouceUpdate(true);
      } else {
        navigateAndSimpleReset('Main');
      }

      //navigateAndSimpleReset("Main");
    } else {
      ZCommon.ShowSnack(response.Message);
      if (!params.fromLogin) navigateAndSimpleReset('login');
    }

    ZCommon.ShowLoading(false);
  };

  const callBaseURL = async () => {
    if (Object.keys(selectedURL).length == 0) {
      ZCommon.ShowSnack('Select the Client !!');
      return;
    }

    ZConsole('Selected Item ', selectedURL);

    api.defaults.baseURL = selectedURL.baseUrl;
    AsyncStorage.setItem('baseUrl', selectedURL.baseUrl);
    AsyncStorage.setItem('logURL', JSON.stringify(selectedURL));
    AsyncStorage.setItem('selected_key', selectedURL.initial_key);
    AsyncStorage.setItem('selected_client', selectedURL.appKey);
    //await AsyncStorage.setItem('isFlag', '');
    setsendOtp(true);
    setOtpOption(false);
    setverifyOtp(false);
    setvalueOtp('');
    setshowAdminLogin(false);
  };

  const handleTextChange = newText => {
    const filteredText = newText.replace(/[^a-zA-Z0-9\s]/g, '');
    setUsername(filteredText);
  };

  const openPlayStore = () => {
    if (Platform.OS === 'android') {
      urlAppLink =
        'https://play.google.com/work/apps/details?id=' +
        DeviceInfo.getBundleId();
    }

    Linking.canOpenURL(urlAppLink)
      .then(supported => {
        if (supported) {
          Linking.openURL(urlAppLink);
        } else {
          ZConsole("Don't know how to open URI: " + urlAppLink);
        }
      })
      .catch(err => console.error('An error occurred', err));
  };

  useEffect(() => {
    pageData();
  }, []);

  return (
    <Provider>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'space-between',
        }}
      >
        <Spinner
          visible={loading}
          color={colors.button}
          textContent={'Loading...'}
          textStyle={{ color: colors.white, fontSize: 14 }}
        />
        <Reflexion />
        <View
          style={{
            paddingHorizontal: 20,
            // paddingVertical: 30,
            backgroundColor: 'white',
            borderRadius: 10,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            marginVertical: -30,
            flex: 1,
            justifyContent: 'center',
          }}
        >
          <ZText
            style={{
              //  fontWeight: 'bold',
              fontSize: 23,
              textAlign: 'center',
              //color: colors.black,
              // fontFamily: Config.font.bold,
            }}
          >
            Login
          </ZText>

          {/* with Password */}

          {withPassword ? (
            <View>
              <ZText
                style={{
                  marginTop: 5,
                  fontSize: 16,
                  //   fontWeight: '700',
                  // color: colors.black,
                  fontFamily: Config.font.bold,
                }}
              >
                Username
              </ZText>
              <View
                style={{
                  // paddingVertical: 12,
                  backgroundColor: '#ECEFF1',
                  borderRadius: 5,
                  paddingHorizontal: 10,
                  marginVertical: 5,
                  flexDirection: 'row',
                  borderWidth: 1,
                  borderColor: colors.borderclr,
                  alignItems: 'center',
                }}
              >
                <Ionicons name="person-outline" size={20} color={'gray'} />
                <TextInput
                  ref={fldUsername}
                  style={{
                    paddingLeft: 10,
                    color: colors.black,
                    flex: 1,
                    fontFamily: Config.font.regular,
                  }}
                  placeholder={'Enter your username'}
                  placeholderTextColor={'gray'}
                  value={username}
                  //onChangeText={setUsername}
                  onChangeText={handleTextChange}
                  returnKeyType={'next'}
                  onSubmitEditing={() => fldPassword.current.focus()}
                />
              </View>

              <ZText
                style={{
                  marginTop: 5,
                  fontSize: 16,
                  //fontWeight: '600',
                  // color: colors.black,
                  fontFamily: Config.font.bold,
                }}
              >
                Password
              </ZText>
              <View
                style={{
                  // paddingVertical: 5,
                  backgroundColor: '#ECEFF1',
                  borderRadius: 5,
                  paddingHorizontal: 10,
                  marginVertical: 5,
                  flexDirection: 'row',
                  borderWidth: 1,
                  borderColor: colors.borderclr,
                  alignItems: 'center',
                }}
              >
                <Ionicons name="lock-closed-outline" size={20} color={'gray'} />
                <TextInput
                  ref={fldPassword}
                  style={{
                    paddingLeft: 10,
                    color: colors.black,
                    flex: 1,
                    fontFamily: Config.font.regular,
                  }}
                  placeholder={'Enter your password'}
                  placeholderTextColor={'gray'}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  returnKeyType={'go'}
                  onSubmitEditing={validate}
                />
                <TouchableOpacity onPress={togglePasswordVisibility}>
                  <Ionicons
                    name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={18}
                    color={colors.heading}
                  />
                </TouchableOpacity>
              </View>

              {/* CheckBox Handler with press event */}
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  marginTop: 5,
                  alignItems: 'center',
                }}
              >
                <TouchableOpacity style={{}} onPress={handlePress}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Icon
                      name={
                        isChecked
                          ? 'checkbox-marked-outline'
                          : 'checkbox-blank-outline'
                      }
                      size={25}
                      color={isChecked ? 'green' : 'gray'}
                    />
                    <ZText
                      color2="t2"
                      style={{
                        fontSize: 12,
                        fontWeight: '400',
                        paddingLeft: 10,
                        // color: colors.black
                      }}
                    >
                      Remember Me
                    </ZText>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => props.navigation.navigate('forgot')}
                >
                  <ZText
                    style={{
                      textAlign: 'center',
                      // marginTop: -20,
                      // marginBottom: 10,
                      fontSize: 12,
                      color: colors.button,
                    }}
                  >
                    Forgot Password ?
                  </ZText>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                onPress={validate}
                style={{
                  backgroundColor: colors.button,
                  paddingVertical: 15,
                  paddingHorizontal: 15,
                  borderRadius: 12,
                  elevation: 1,
                  alignItems: 'center',
                  marginVertical: 15,
                }}
              >
                <ZText
                  style={{
                    color: 'white',
                    fontSize: 15,
                    fontWeight: '400',
                  }}
                >
                  Login
                </ZText>
              </TouchableOpacity>
            </View>
          ) : null}

          {/* with SSO */}
          {alternatively ? (
            <View
              style={{
                marginBottom: 10,
                flexDirection: 'row',
                alignItems: 'center',
                //marginVertical: alternatively ? 10 : 0
              }}
            >
              <View
                style={{
                  flex: 1,
                  height: 1,
                  borderBottomColor: 'black',
                  borderBottomWidth: StyleSheet.hairlineWidth,
                }}
              />
              <ZText
                style={{
                  color: colors.offline,
                  fontFamily: Config.font.bold,
                  paddingHorizontal: 5,
                }}
              >
                Alternatively{' '}
              </ZText>
              <View
                style={{
                  flex: 1,
                  height: 1,
                  borderBottomColor: 'black',
                  borderBottomWidth: StyleSheet.hairlineWidth,
                }}
              />
            </View>
          ) : null}

          {withSSO ? (
            <>
              <TouchableOpacity
                onPress={() => (loggedIn ? onLogout() : onLogin())}
                style={{
                  paddingVertical: 12,
                  paddingHorizontal: 15,
                  alignItems: 'center',
                  borderColor: colors.button,
                  borderWidth: 1,
                  borderRadius: 12,
                  marginVertical: alternatively ? 0 : 20,
                }}
              >
                <ZText
                  style={{ color: colors.button, fontFamily: Config.font.bold }}
                >
                  {loggedIn ? 'Log Out from SSO' : 'Sign in with SSO'}
                </ZText>
              </TouchableOpacity>
            </>
          ) : null}

          {/*   <ZAppButton
          style={{ marginVertical: 20 }}
          caption={'Login'}
            onPress={() => props.navigation.navigate('Main')} 
          onPress={validate}
        //  onPress={()=>requestMediaPermission()}
        /> */}
        </View>

        <CopyRights />

        <Recaptcha
          ref={$recaptcha}
          siteKey="6LdhK64oAAAAABFrIJQu5XPDwf0ieCmDhyML0bW_" //v2
          //siteKey="6Ld1Gq4oAAAAALNoJz6-E3H2yVLUvDm2iYFMbGMm" //v3
          baseUrl="https://www.emrill.com/"
          onVerify={token => {
            ZConsole('Recaptcha Token ', token);

            //onVerify(token)
            loginAuthentication(token);
          }}
          onExpire={onExpire}
          size={size}
        />
      </ScrollView>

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
              {/* Send OTP */}

              {sendOtp ? (
                <>
                  <TouchableOpacity
                    onPress={() => {
                      sendOTP();
                    }}
                    style={{
                      backgroundColor: colors.fldBorder,
                      paddingVertical: 15,
                      paddingHorizontal: 15,
                      borderRadius: 5,
                      elevation: 1,
                      alignItems: 'center',
                      marginVertical: 20,
                    }}
                  >
                    <ZText
                      style={{
                        color: 'black',
                        fontSize: 15,
                        fontWeight: '400',
                      }}
                    >
                      Send OTP
                    </ZText>
                  </TouchableOpacity>
                </>
              ) : null}

              {/* Verify OTP */}
              {verifyOtp ? (
                <>
                  <View>
                    <TextInput
                      placeholder={'Enter OTP for verify'}
                      placeholderTextColor={'gray'}
                      onChangeText={setvalueOtp}
                      value={valueOtp}
                      style={{
                        marginBottom: 10,
                        marginTop: 15,
                        paddingHorizontal: 8,
                        borderWidth: 0.5,
                        borderColor: 'silver',
                        borderRadius: 5,
                        color: colors.black,
                        backgroundColor: colors.textbackgroundclr,
                        //  height: 100,
                      }}
                    />

                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-around',
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => {
                          setverifyOtp(false);
                          setsendOtp(true);
                          setshowAdminLogin(false);
                          setvalueOtp('');
                        }}
                        style={{
                          backgroundColor: colors.fldBorder,
                          paddingVertical: 15,
                          paddingHorizontal: 15,
                          borderRadius: 5,
                          elevation: 1,
                          alignItems: 'center',
                          marginVertical: 20,
                          flex: 1,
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
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          verifyOTP();
                        }}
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
                            color: 'white',
                            fontSize: 15,
                            fontWeight: '400',
                          }}
                        >
                          Verify
                        </ZText>
                      </TouchableOpacity>
                    </View>
                  </View>
                </>
              ) : null}

              {/*Drop Down */}
              {otpOption ? (
                <View>
                  <View style={{ paddingVertical: 10 }}>
                    <Dropdown
                      selectedTextStyle={{ color: colors.black }}
                      style={styles.dropdown2}
                      search={false}
                      placeholderStyle={styles.placeholderStyles}
                      itemTextStyle={{
                        color: colors.black,
                        fontFamily: Config.font.regular,
                      }}
                      searchPlaceholder="Search..."
                      labelField="CompanyName"
                      valueField="Id"
                      placeholder={'Select client'}
                      data={UrlList}
                      value={selectedURL}
                      onChange={item => {
                        setselectedURL(item);
                      }}
                    />
                  </View>

                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-around',
                    }}
                  >
                    <TouchableOpacity
                      onPress={() => {
                        setOtpOption(false);
                        setverifyOtp(false);
                        setsendOtp(true);
                        setvalueOtp('');
                        setshowAdminLogin(false);
                      }}
                      style={{
                        backgroundColor: colors.fldBorder,
                        paddingVertical: 15,
                        paddingHorizontal: 15,
                        borderRadius: 5,
                        elevation: 1,
                        alignItems: 'center',
                        marginVertical: 20,
                        flex: 1,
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
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => callBaseURL()}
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
                          color: 'white',
                          fontSize: 15,
                          fontWeight: '400',
                        }}
                      >
                        Submit
                      </ZText>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : null}
            </View>
          </View>
        </Modal>
        {/* Force Update */}
        <Modal style={{ paddingHorizontal: 20 }} visible={fouceUpdate}>
          <View
            style={{
              backgroundColor: 'white',
              paddingVertical: 30,
              borderRadius: 10,
            }}
          >
            <View style={{ justifyContent: 'center', alignItems: 'center' }}>
              <View style={{ alignItems: 'center' }}>
                <Icon name={'update'} size={30} color={colors.button} />
                <ZText
                  style={{
                    marginTop: 10,
                    // color: 'black',
                    fontSize: 20,
                    fontWeight: '600',
                  }}
                >
                  Update available !
                </ZText>
                <ZText
                  style={{
                    //  color: 'black',
                    marginTop: 10,
                    fontSize: 15,
                    // fontWeight: '400',
                  }}
                >
                  Please install before continue.
                </ZText>
              </View>

              <TouchableOpacity
                onPress={openPlayStore}
                style={{
                  backgroundColor: colors.button,
                  paddingVertical: 10,
                  paddingHorizontal: 15,
                  marginTop: 25,
                  elevation: 1,
                  borderRadius: 5,
                  alignItems: 'center',
                  marginVertical: 15,
                  // flex: 1
                }}
              >
                <ZText
                  style={{
                    color: 'white',
                    fontSize: 15,
                    fontWeight: '400',
                  }}
                >
                  Update Now
                </ZText>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Network Checking */}
        <Modal style={{ paddingHorizontal: 20 }} visible={networkStrength}>
          <View
            style={{
              backgroundColor: 'white',
              paddingVertical: 30,
              borderRadius: 10,
            }}
          >
            <View style={{ justifyContent: 'center', alignItems: 'center' }}>
              <View style={{ alignItems: 'center' }}>
                <Icon
                  name={'network-strength-1-alert'}
                  size={30}
                  color={colors.button}
                />
                <ZText
                  style={{
                    marginTop: 10,
                    // color: 'black',
                    fontSize: 20,
                    fontWeight: '600',
                  }}
                >
                  No internet connection
                </ZText>
                <ZText
                  style={{
                    //  color: 'black',
                    marginTop: 10,
                    fontSize: 15,
                    // fontWeight: '400',
                  }}
                >
                  Please check your network settings.
                </ZText>
              </View>

              <TouchableOpacity
                onPress={() => setNetworkStrength(false)}
                style={{
                  backgroundColor: colors.button,
                  paddingVertical: 10,
                  paddingHorizontal: 15,
                  marginTop: 25,
                  elevation: 1,
                  borderRadius: 5,
                  alignItems: 'center',
                  marginVertical: 15,
                  // flex: 1
                }}
              >
                <ZText
                  style={{
                    color: 'white',
                    fontSize: 15,
                    fontWeight: '400',
                  }}
                >
                  Ok
                </ZText>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </Portal>
    </Provider>
  );
};
export default LoginPage;

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    backgroundColor: colors.button,
  },
  view1: {
    backgroundColor: 'red',
    // flex: 2,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginVertical: -25,
  },
  copytxt: {
    // color: 'gray',
    textAlign: 'center',
    // marginVertical: 3,
    fontSize: 10,

    fontFamily: Config.font.regular,
  },
  checkbox: {
    alignSelf: 'center',
  },
  dropdown2: {
    height: 45,
    backgroundColor: colors.textbackgroundclr,
    borderWidth: 1,
    borderColor: colors.borderclr,
    borderRadius: 5,
    color: colors.black,
    marginTop: 5,
    // paddingVertical: 5,
    paddingHorizontal: 5,
    // width: '90%',
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
  },
});
