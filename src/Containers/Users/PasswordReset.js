import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import {
  apiChangePassword,
  gotoHomePage,
  apiEnforceChangePassword,
  apiVerifyUserOTP,
  apiEnforceChangePasswordOtp,
} from "@/Services/getDBData";
import { ZAppButton, SeperatorLine, ZAppButton2 } from "@/Components/appComps";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ZConsole, ZCommon, decryptData } from "@/Services/zFunctions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
let cPassword;
let cUsername;
export default PasswordReset = (props) => {
  const { username } = props.route.params;
  const insets = useSafeAreaInsets();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOTP] = useState("");
  const [enableView, setEnableView] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };
  const togglePasswordVisibility2 = () => {
    setShowPassword2(!showPassword2);
  };

  const loadEnforceChangePassword = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      UserName: username,
      ConfirmPassword: confirmPassword,
    };
    ZConsole("response ", params);
    const response = await apiEnforceChangePassword(params);
    const msg = response.Message;
    if (response.Status === "1") {
      ZCommon.ShowSnack(response.Message);
      AsyncStorage.setItem("credentials", "");
      gotoHomePage();
    } else {
      ZCommon.ShowSnack(msg);
    }
    ZCommon.ShowLoading(false);
  };

  const loadEnforceChangePasswordOTP = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      UserName: username,
      ConfirmPassword: confirmPassword,
    };
    ZConsole("response ", params);
    const response = await apiEnforceChangePasswordOtp(params);
    const msg = response.Message;
    if (response.Status === "1") {
      setEnableView(true);
      ZCommon.ShowSnack(response.EmailVerificationcode[0].Message);
    } else {
      ZCommon.ShowSnack(msg);
    }
    ZCommon.ShowLoading(false);
  };

  const VerifyUserOTP = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      UserName: username,
      ConfirmPassword: confirmPassword,
      otp: otp,
    };
    ZConsole("response ", params);
    const response = await apiVerifyUserOTP(params);
    if (response.Status === "1") {
      ZCommon.ShowSnack(response.Message);
      AsyncStorage.setItem("credentials", "");
      gotoHomePage();
    }
    ZCommon.ShowLoading(false);
  };

  const loadCredentials = async () => {
    var credentials = await AsyncStorage.getItem("credentials");
    ZConsole(JSON.parse(credentials));
    if (credentials) {
      credentials = JSON.parse(credentials);

      cPassword = decryptData(credentials.password);
      cUsername = decryptData(credentials.username);
    }
  };

  const Validation = () => {
    if (!newPassword && !confirmPassword) {
      ZCommon.ShowSnack("All fields are mandatory !");

      return;
    }

    if (newPassword.trim().length < 6) {
      ZCommon.ShowSnack("New Password Should be more than 6 character !");

      return;
    }

    if (!Config.passwordRegex.test(newPassword)) {
      ZCommon.ShowSnack("New Password doesn’t match with password policy");
      return;
    }

    if (confirmPassword.trim().length < 6) {
      ZCommon.ShowSnack("Confirm Password Should be more than 6 character");

      return;
    }

    if (!Config.passwordRegex.test(confirmPassword)) {
      ZCommon.ShowSnack("Confirm Password doesn’t match with password policy");
      return;
    }

    if (confirmPassword !== newPassword) {
      ZCommon.ShowSnack("Confirm Password doesn’t match");
      return;
    }

    ZConsole("New Password ", newPassword);
    ZConsole("Confirm Password ", confirmPassword);
    //ZCommon.ShowSnack('Success')

    const params = {
      UserName: username,
      ConfirmPassword: confirmPassword,
    };
    ZConsole("response ", params);

    Config.defaultOTP === "False"
      ? loadEnforceChangePassword()
      : loadEnforceChangePasswordOTP();
  };

  /* Login Session Storage */
  const loadChangePassword = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AppUserName: cUsername,
      OldPassWord: cPassword,
      NewPassword: newPassword,
    };

    ZConsole("Change Password params", JSON.stringify(params));
    const response = await apiChangePassword(params);
    ZConsole("Change Password response", JSON.stringify(response));
    if (response.Status === "true") {
      ZCommon.ShowSnack(
        "The password is changed successfully! Kindly login again with the New Password.",
      );
      AsyncStorage.setItem("credentials", "");
      gotoHomePage();
    } else {
      ZCommon.ShowSnack("Password change not success !");
    }

    ZCommon.ShowLoading(false);
  };

  useEffect(() => {
    ZConsole("username ", username);
  }, []);

  return (
    <View
      style={{
        backgroundColor: colors.mainBackground,
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 15,
      }}
    >
      <ScrollView>
        <ZText style={{ marginTop: 10, fontWeight: "bold", fontSize: 16 }}>
          New Password
        </ZText>
        <View
          style={{
            marginTop: 10,
            backgroundColor: "#ECEFF1",
            borderRadius: 5,
            paddingHorizontal: 10,
            marginVertical: 5,
            flexDirection: "row",
            borderWidth: 1,
            borderColor: colors.borderclr,
            alignItems: "center",
          }}
        >
          <Ionicons name="lock-closed-outline" size={20} color={"gray"} />
          <TextInput
            placeholderTextColor={"gray"}
            style={{
              paddingLeft: 10,
              color: colors.black,
              flex: 1,
              fontFamily: Config.font.regular,
            }}
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry={!showPassword}
            placeholder="Enter the New Password"
          />

          <TouchableOpacity onPress={togglePasswordVisibility}>
            <Ionicons
              name={showPassword ? "eye-outline" : "eye-off-outline"}
              size={18}
              color={colors.heading}
            />
          </TouchableOpacity>
        </View>

        <ZText style={{ marginTop: 10, fontWeight: "bold", fontSize: 16 }}>
          Confirm Password
        </ZText>

        <View
          style={{
            marginTop: 10,
            backgroundColor: "#ECEFF1",
            borderRadius: 5,
            paddingHorizontal: 10,
            marginVertical: 5,
            flexDirection: "row",
            borderWidth: 1,
            borderColor: colors.borderclr,
            alignItems: "center",
          }}
        >
          <Ionicons name="lock-closed-outline" size={20} color={"gray"} />
          <TextInput
            placeholderTextColor={"gray"}
            style={{
              paddingLeft: 10,
              color: colors.black,
              flex: 1,
              fontFamily: Config.font.regular,
            }}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showPassword2}
            placeholder="Enter the Confirm Password"
          />
          <TouchableOpacity onPress={togglePasswordVisibility2}>
            <Ionicons
              name={showPassword2 ? "eye-outline" : "eye-off-outline"}
              size={18}
              color={colors.heading}
            />
          </TouchableOpacity>
        </View>

        <SeperatorLine style={{ marginVertical: 10, marginHorizontal: -15 }} />

        {!enableView ? (
          <View>
            {Config.defaultOTP === "False" ? (
              <ZAppButton
                onPress={() => {
                  Validation();
                }}
                caption={"Submit"}
              />
            ) : (
              <ZAppButton2
                onPress={() => {
                  Validation();
                }}
                caption={"Submit"}
              />
            )}
          </View>
        ) : (
          <>
            <ZText style={{ marginTop: 10, fontWeight: "bold", fontSize: 16 }}>
              OTP
            </ZText>

            <View
              style={{
                marginBottom: 30,
                backgroundColor: "#ECEFF1",
                borderRadius: 5,
                paddingHorizontal: 10,
                marginVertical: 5,
                flexDirection: "row",
                borderWidth: 1,
                borderColor: colors.borderclr,
                alignItems: "center",
              }}
            >
              <Ionicons name="code-working-outline" size={20} color={"gray"} />
              <TextInput
                placeholderTextColor={"gray"}
                style={{
                  paddingLeft: 10,
                  color: colors.black,
                  flex: 1,
                  fontFamily: Config.font.regular,
                }}
                value={otp}
                onChangeText={setOTP}
                keyboardType="numeric"
                placeholder="Enter your OTP"
              />
            </View>

            <ZAppButton
              onPress={() => {
                VerifyUserOTP();
              }}
              caption={"Verify"}
            />
          </>
        )}
      </ScrollView>
      <SeperatorLine style={{ marginVertical: 10, marginHorizontal: -15 }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZText
          color2="t2"
          style={{
            color: colors.stRed,
            fontSize: 10,
          }}
        >
          Please ensure that your password contains at least one lower case, one
          upper case, one number and one speacial character. It should be at
          least 6 characters long.
        </ZText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    width: "100%",
  },
});
