import JailMonkey from "jail-monkey";
import DeviceInfo from "react-native-device-info";


export const isDeviceSecure = async () => {
  try {
    const isRootedOrJailbroken = JailMonkey.isJailBroken();

    const isEmulator = await DeviceInfo.isEmulator();

    const isMockLocation =
      JailMonkey.isMockLocationOn?.() || JailMonkey.canMockLocation?.();

    const isAdbEnabled = JailMonkey.AdbEnabled?.();

    const devModeEnabled = await DeviceInfo.isDevelopmentSettingsEnabled?.();

    return !(
      isRootedOrJailbroken ||
      isEmulator ||
      isMockLocation  ||
      isAdbEnabled ||
      devModeEnabled
    );
  } catch (e) {
    console.log('Security check failed', e);
    return true; // fail safe = allow, or change to false if you want strict
  }
};
