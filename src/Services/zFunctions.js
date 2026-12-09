import {
  Platform,
  Alert,
  Linking,
  NativeModules,
  PermissionsAndroid,
} from 'react-native';
import crashlytics from '@react-native-firebase/crashlytics';
import moment from 'moment';
import Geolocation from '@react-native-community/geolocation';
import RNFS from 'react-native-fs';
import { Config } from '@/Config';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { writeFileRnfs } from '@/Components/WriteLog';
import * as CryptoJS from 'react-native-crypto-js';
import { pick, types } from '@react-native-documents/picker';
import ReactNativeBlobUtil from 'react-native-blob-util';

export const ZConsole = (msg = '', details = '') => {
  /* Command below */
  if (__DEV__) {
    if (details) console.log(msg, details);
    else console.log(msg);
  }

  //writeFileRnfs(msg + details)
};

export const navObject = {
  navObject: null,
};

/**
 * snack msg type- 0 error, 1 normal , 2 success , 3 warning
 */
export const ZCommon = {
  ShowSnack: (msg = '', stype = 1) => null,
  ShowLoading: (load1 = false) => null,
  LoadingStatus: () => false,
  dispatch: () => null,
  zconsole: (msg, details) => ZConsole(msg, details),
};

export const openDialler = async phone => {
  const url = 'tel://+' + phone;
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) Linking.openURL(url);
  else {
    ZCommon.ShowSnack('Unable to open the dialler.');
  }
};

export const openMap = async (lat, lng) => {
  const scheme = Platform.select({
    ios: 'maps:0,0?q=',
    android: 'geo:0,0?q=',
  });
  const latLng = `${lat},${lng}`;
  const label = 'Location';
  const url = Platform.select({
    ios: `${scheme}${label}@${latLng}`,
    android: `${scheme}${latLng}(${label})`,
  });

  ZConsole('Map URL', url);

  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) Linking.openURL(url);
  else {
    ZCommon.ShowSnack('Unable to open Maps');
  }
};

export const openLink = async url => {
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    try {
      Linking.openURL(url);
    } catch (error) {
      ZCommon.ShowSnack('Problem on opening link.\n' + error);
    }
  } else {
    ZCommon.ShowSnack('Unable to open the link');
  }
};

export const arrGroupBy = (xs, key) => {
  return xs.reduce((rv, x) => {
    (rv[x[key]] = rv[x[key]] || []).push(x);
    return rv;
  }, {});
};

export const isValidEmail = emailTxt => {
  let reg = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  return reg.test(emailTxt) ? true : false;
};

export const restartApp = () => {
  NativeModules.DevSettings.reload();
};

const marPad = {
  ma: 'margin',
  mt: 'marginTop',
  mb: 'marginBottom',
  ml: 'marginLeft',
  mr: 'marginRight',
  mh: 'marginHorizontal',
  mv: 'marginVertical',
  pa: 'padding',
  pt: 'paddingTop',
  pb: 'paddingBottom',
  pl: 'paddingLeft',
  pr: 'paddingRight',
  ph: 'paddingHorizontal',
  pv: 'paddingVertical',
  br: 'borderRadius',
  bw: 'borderWidth',
  bc: 'borderColor',
};

export const strStyle = (str = '') => {
  const style = {};
  if (str) {
    const arr = str.split(',');
    let sok, sov;
    arr.forEach(ele => {
      sok = marPad[ele.substring(0, 2)];
      sov = ele.substring(2);
      if (!sov.includes('%')) sov = +sov;
      style[sok] = sov;
    });
  }
  return style;
};

export const myPosition = {
  latitude: '',
  longitude: '',
};

const checkPermission = async () => {
  if (Platform.OS === 'ios') {
    const status = await Geolocation.requestAuthorization();
    if (status === 'granted') {
      return true;
    }
    if (status === 'denied') {
      Alert.alert('Location permission denied');
    }

    const openSetting = () => {
      Linking.openSettings().catch(() => {
        Alert.alert('Unable to open settings');
      });
    };

    if (status === 'disabled') {
      Alert.alert(
        `Turn on Location Services to allow "${appConfig.displayName}" to determine your location.`,
        '',
        [
          { text: 'Go to Settings', onPress: openSetting },
          { text: "Don't Use Location", onPress: () => {} },
        ],
      );
    }

    return false;
  } else {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );

      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        return true;
      } else {
        alert('Permission Denied');
        return false;
      }
    } catch (error) {
      console.warn(error);
      return false;
    }
  }
};

export const getLocation = async () => {
  myPosition.latitude = '';
  myPosition.longitude = '';
  // ZConsole('calling getLocation')

  const getMyPosition = async () => {
    const hasPermission = await checkPermission();

    if (!hasPermission) return myPosition;

    ZConsole('got permission');
    Geolocation.getCurrentPosition(
      position => {
        ZConsole(position);
        myPosition.latitude = position.coords.latitude;
        myPosition.longitude = position.coords.longitude;
        ZConsole('setting my position');
      },
      error => {
        ZConsole(error.code, error.message);
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 10000 },
    );
  };

  const setPosition = async position => {
    //  ZConsole(position)
    myPosition.latitude = '' + position.coords.latitude;
    myPosition.longitude = '' + position.coords.longitude;
    //  ZConsole('setting my position')
  };

  const getMyPosition2 = () =>
    new Promise(async (resolve, reject) => {
      const hasPermission = await checkPermission();

      if (!hasPermission) reject();
      // ZConsole('got permission')
      await new Promise(resolve => setTimeout(resolve, 500));
      Geolocation.getCurrentPosition(
        result => resolve(setPosition(result)),
        //   error => reject(onError(error)),
        error => reject(),
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 10000 },
      );
    });

  await getMyPosition2();
};

export const devLocation = async () => {
  ZConsole('position devLocation calling');

  await getLocation();
  ZConsole('position devLocation ', myPosition);

  ZConsole('position devLocation ', myPosition.latitude);
  ZConsole('position devLocation ', myPosition.longitude);

  Config.latitude = myPosition.latitude;
  Config.longitude = myPosition.longitude;
  return myPosition;
};

export const requestCameraPermission = async () => {
  if (Config.isAndroid) {
    ZConsole('Camera Checking android permission');
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'App needs camera permission',
        },
      );
      ZConsole('Camera Granted', granted);
      // If CAMERA Permission is granted
      ZConsole(
        'Camera PermissionsAndroid.RESULTS.GRANTED',
        PermissionsAndroid.RESULTS.GRANTED,
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      return false;
    }
  } else return true;
};

export const requestExternalWritePermission = async () => {
  if (Config.isAndroid) {
    ZConsole('Checking android permission');
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: 'External Storage Write Permission',
          message: 'App needs write permission',
        },
      );
      ZConsole('Granted', granted);
      // If WRITE_EXTERNAL_STORAGE Permission is granted
      ZConsole(
        ' PermissionsAndroid.RESULTS.GRANTED',
        PermissionsAndroid.RESULTS.GRANTED,
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      alert('Write permission err', err);
    }
    return false;
  } else return true;
};

export const requestREAD_MEDIA_IMAGES = async () => {
  if (Config.isAndroid) {
    ZConsole('Checking android permission');
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
        {
          title: 'READ_MEDIA_IMAGES',
          message: 'App needs write permission',
        },
      );
      ZConsole('Granted', granted);
      // If WRITE_EXTERNAL_STORAGE Permission is granted
      ZConsole(
        ' PermissionsAndroid.RESULTS.GRANTED',
        PermissionsAndroid.RESULTS.GRANTED,
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      alert('Write permission err', err);
    }
    return false;
  } else return true;
};

export const mediaCamera = async () => {
  // Show Camera
  try {
    ZCommon.ShowLoading(true);
    let isCameraPermitted = await requestCameraPermission();
    let isStoragePermitted = await requestExternalWritePermission();
    ZCommon.ShowLoading(false);

    //  if (!isCameraPermitted || !isStoragePermitted) {
    if (!isCameraPermitted) {
      ZConsole('Camera OR storage permission denied');
      ZCommon.ShowSnack('Camera OR storage permission denied');
      return null;
    }

    ZConsole('Camera & storage permission given');
    var options = {
      mediaType: 'photo',
      ///   cameraType: 'front',
      saveToPhotos: false,
      includeBase64: false,
      includeExtra: false,
      quality: 0.5,
    };

    const result = await launchCamera(options);
    if (result.assets.length) {
      ZConsole('mediaCamera response', JSON.stringify(result));
      await new Promise(resolve => setTimeout(resolve, 1000));
      return result.assets;
    } else {
      if (result.didCancel) {
        ZConsole('User cancelled image picker');
      } else if (result.errorCode) {
        ZConsole('ImagePicker Error: ', result.errorMessage);
      }
      return null;
    }
  } catch (error) {
    ZConsole('open camera error', error);
    ZCommon.ShowSnack(
      'Something went wrong, unable to save picture using CAMERA',
    );
    return null;
  }
};

export const mediaVideo = async () => {
  // Show Camera
  try {
    ZCommon.ShowLoading(true);
    let isCameraPermitted = await requestCameraPermission();
    let isStoragePermitted = await requestExternalWritePermission();
    ZCommon.ShowLoading(false);

    //if (!isCameraPermitted || !isStoragePermitted) {
    if (!isCameraPermitted) {
      ZConsole('Camera OR storage permission denied');
      ZCommon.ShowSnack('Camera OR storage permission denied');
      return null;
    }

    ZConsole('Camera & storage permission given');
    var options = {
      mediaType: 'video',
      videoQuality: 'medium',
      durationLimit: 10,
      saveToPhotos: false,
    };

    const result = await launchCamera(options);
    if (result.assets.length) {
      ZConsole('mediaVideo response', JSON.stringify(result));
      await new Promise(resolve => setTimeout(resolve, 1000));
      return result.assets;
    } else {
      if (result.didCancel) {
        ZConsole('User cancelled image picker');
      } else if (result.errorCode) {
        ZConsole('ImagePicker Error: ', result.errorMessage);
      }
      return null;
    }
  } catch (error) {
    ZConsole('open camera error', error);
    ZCommon.ShowSnack(
      'Something went wrong, unable to save picture using Video',
    );
    return null;
  }
};

export const mediaGallery = async () => {
  const options = {
    selectionLimit: 1,
    includeBase64: false,
    quality: 0.1,
    mediaType: 'photo',
    maxHeight: 500,
    maxWidth: 500,
  };
  try {
    const result = await launchImageLibrary(options);
    ZConsole('mediaGallery response', JSON.stringify(result));
    if (result.assets.length) {
      return result.assets;
    } else {
      ZCommon.ShowSnack('problem on loading images');
      return null;
    }
  } catch (error) {
    ZConsole('openGallery error', error);
    alert('Unable to proceed, problem on opening Gallery app');
    return null;
  }
};

export const zSleep = (time = 500) =>
  new Promise(resolve => setTimeout(resolve, time));

/**
 * @param {*} btn1 NO Button
 * @param {*} btn2 YES Button
 * @returns
 */
export const YesNo = (title = 'Alert', msg = '', btn1 = 'No', btn2 = 'Yes') =>
  new Promise((resolve, reject) => {
    Alert.alert(
      title,
      msg,
      [
        btn1 ? { text: btn1, onPress: () => resolve('no') } : null,
        { text: btn2, onPress: () => resolve('yes') },
      ],
      { cancelable: false },
    );
  });

// remove special characters . except [<SPC>.,']
export const removeSplChars = (str = '') =>
  str.replace(/[^a-zA-Z 0-9.;:,-?()]+/g, '');
// quickinspection emaar existing pattern >  /[^a-zA-Z 0-9.;:,-?()]+/g
// my pattern /[^a-zA-Z0-9.,' ]/g

export function getRandomColor() {
  var letters = '0123456789ABCDEF';
  var color = '#';
  for (var i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
}

export const generateColors = (cnt = 5) => {
  var colors = [];

  while (colors.length < cnt) {
    do {
      var color = Math.floor(Math.random() * 1000000 + 1);
    } while (colors.indexOf(color) >= 0);
    colors.push('#' + ('000000' + color.toString(16)).slice(-6));
  }
  ZConsole(colors);
  return colors;
};

export const checkValidString = (str = '') => {
  if (!str) return false;
  return str.trim().length > 0;
};

export const isNullOrEmpty = str => {
  return !str || str.trim().length === 0;
};

export const is_DeleteFile = img => {
  const actualPath = img.replace('file://', '');
  RNFS.unlink(actualPath)
    .then(() => {
      ZConsole('File deleted');
    })
    .catch(err => {
      ZConsole('Error deleting file: ', err.message);
    });
};

export const isValidLatitude = latitude => {
  // Check if the latitude is not empty
  if (latitude === '') {
    return false;
  }

  // Check if latitude is a valid number
  const latitudeNumber = parseFloat(latitude);
  if (isNaN(latitudeNumber)) {
    return false;
  }

  // Check if latitude is in the valid range
  if (latitudeNumber < -90 || latitudeNumber > 90) {
    return false;
  }

  return true;
};

export const removeDecimalZeros = number => {
  // Convert to string and remove '.00' if it's not needed
  const str = number.toFixed(2); // Ensure two decimal places
  return str.endsWith('.00') ? str.slice(0, -3) : str; // Remove '.00' if it ends with it
};
/* Fire Base Log */
/* const databaseURL = "https://test20180922.firebaseio.com";

export const fireLog = (logMsg) => {
  fetch(`${databaseURL}/tkaplog.json`, {
    method: "PATCH", // Use PATCH to update specific fields
    headers: {
      "Content-Type": "application/json",
    },
    //body: Config.deviceID + " " + logMsg,
    body: JSON.stringify({
      [Config.deviceID + " FMD " + moment().format("YYYY-MM-DD HH:mm:ss")]:
        logMsg,
    }),
  });
};

export const clearFireLog = async () => {
  const response = await fetch(`${databaseURL}/tkaplog.json`);
  const sessionData = await response.json();

  if (Object.keys(sessionData).length > 100) {
    const updates = Object.keys(sessionData).reduce((acc, field) => {
      acc[field] = null;
      return acc;
    }, {});

    await fetch(`${databaseURL}/tkaplog.json`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    });
  }
}; */

const key = CryptoJS.enc.Base64.parse(
  'cyVeGHSd4+4DPmnxLpLzwKspKzKIViR8aH9oaJinoQ8=',
);
const iv = CryptoJS.enc.Base64.parse('C8Jp+nVsUimr/QUQGDlusg==');

export const encryptData = text => {
  const encryptedData = CryptoJS.AES.encrypt(
    CryptoJS.enc.Utf8.parse(text),
    key,
    {
      keySize: 32,
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    },
  );
  return encryptedData.toString();
};

export const decryptData = text => {
  const decryptedPassword = CryptoJS.AES.decrypt(text.toString(), key, {
    keySize: 32,
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  const words = CryptoJS.enc.Utf8.stringify(decryptedPassword);
  if (!words) {
    return Date.now();
  }
  return words.toString();
};

export const selectDocument = async () => {
  try {
    const [file] = await pick({
      type: [
        types.pdf,
        types.xls,
        types.xlsx,
        // types.doc,
        // types.docx,
        types.images,
      ],
    });

    console.log('Files:', JSON.stringify(file));

    console.log('File name:', file.name);
    console.log('File URI:', file.uri);
    console.log('File size:', file.size);
    console.log('MIME type:', file.type);

    return {
      fileName: file.name,
      fileUri: file.uri,
      fileSize: file.size,
      type: file.type,
    };
  } catch (error) {
    if (error?.code === 'OPERATION_CANCELED') {
      console.log('User cancelled document selection');
      return null;
    }

    console.log('Document picker error:', error);
    return null;
  }
};

export const copyDocumentToCache = async (fileUri, fileName) => {
  const safeFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');

  const cachePath = `${
    ReactNativeBlobUtil.fs.dirs.CacheDir
  }/${Date.now()}_${safeFileName}`;

  await ReactNativeBlobUtil.fs.cp(fileUri, cachePath);
  ZConsole('Document copied to cache:', cachePath);
  const fileUriWithScheme = `file://${cachePath}`;

  ZConsole('Document copied to cache:', fileUriWithScheme);

  return fileUriWithScheme;
};

export const generateFileName = (file, Id, status) => {
  const originalName = file?.fileName || 'Document';
  const mimeType = file?.type;

  const mimeToExtension = {
    'application/pdf': 'pdf',
    'application/vnd.ms-excel': 'xls',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
    // 'application/msword': 'doc',
    // 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    //   'docx',
    // 'text/plain': 'txt',
    // 'text/csv': 'csv',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp',
    'image/heic': 'heic',
    'image/heif': 'heif',
  };

  // Prefer the actual extension from the selected filename
  const match = originalName.match(/\.([a-zA-Z0-9]+)$/);
  const extension =
    match?.[1]?.toLowerCase() ||
    mimeToExtension[mimeType.toLowerCase()] ||
    'bin';

  return {
    docName: `${Id}_${moment().format(
      'DDMMYYYYHHmmssA',
    )}_${status}.${extension}`,
    docType: extension,
  };

  // return `${Id}_${moment().format('DDMMYYYYHHmmssA')}_${status}.${extension}`;
};
