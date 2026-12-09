import React, { useState, useRef } from "react";
import { View, StyleSheet, TouchableOpacity, TextInput } from "react-native";
import { Modal, Portal, Provider } from "react-native-paper";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText, ZButton1 } from "@/Components/zComps";
import { Config, colors } from "@/Config";
import { ZCommon, ZConsole } from "@/Services/zFunctions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  apiForgetPassword,
  apiResetPassword,
  gotoHomePage,
} from "@/Services/getDBData";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default ForgotPassword = (props) => {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [mob, setMob] = useState("");

  const [verificationCode, setVerificationCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [sendCode, setSendCode] = useState(false);

  const [successModel, setSuccessModel] = React.useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const SendVerificationCode = async () => {
    if (!email && !mob) {
      ZCommon.ShowSnack("One Field mandatory !");

      return;
    }

    await Call_ForgotPassword();
  };

  const Call_ForgotPassword = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      Email: email,
      MobileNo: mob,
    };

    ZConsole("Forgot Password params", JSON.stringify(params));
    const response = await apiForgetPassword(params);
    ZConsole("Forgot Password response", JSON.stringify(response));

    if (response.Inspection.Status === "true") {
      setSuccessModel(true);
    } else {
      ZCommon.ShowSnack(
        "We couldn’t process your request. Please try again later.",
      );
    }

    ZCommon.ShowLoading(false);
  };

  const Call_ResetPassword = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      Email: email.includes("@") ? email : mob,
      VerificationCode: verificationCode,
      NewPassword: newPassword,
    };
    const response = await apiResetPassword(params);
    if (response.Inspection[0].Status === "Success") {
      ZCommon.ShowSnack(
        "The password is changed successfully! Kindly login again with the New Password.",
      );
      AsyncStorage.setItem("credentials", "");
      gotoHomePage();
    } else {
      ZCommon.ShowSnack("Unable to change password. Please try again.");
    }

    ZCommon.ShowLoading(false);
  };

  const SubmitResetPassword = async () => {
    if (!verificationCode || !newPassword) {
      ZCommon.ShowSnack("All fields are mandatory !");

      return;
    }

    if (verificationCode.trim().length < 5) {
      ZCommon.ShowSnack("Verification Code is empty or has less characters !");

      return;
    }

    if (newPassword.trim().length < 2) {
      ZCommon.ShowSnack("New Password Code is empty or has less characters !");
      return;
    }

    if (!Config.passwordRegex.test(newPassword)) {
      ZCommon.ShowSnack(
        "Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character. It should be at least 6 characters long.",
      );
      return;
    }

    await Call_ResetPassword();
  };
  return (
    <Provider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.mainBackground,
          paddingHorizontal: 15,
        }}
      >
        {sendCode ? (
          <>
            {/* Verification */}
            <View style={{ marginTop: 15 }}>
              <View
                style={{
                  // paddingVertical: 5,
                  backgroundColor: "#ECEFF1",
                  borderRadius: 5,
                  paddingHorizontal: 10,
                  // marginVertical: 10,
                  flexDirection: "row",
                  borderWidth: 1,
                  borderColor: colors.borderclr,
                  alignItems: "center",
                }}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={20}
                  color={"gray"}
                />
                <TextInput
                  style={{
                    paddingLeft: 10,
                    color: colors.black,
                    fontFamily: Config.font.regular,
                    color: colors.black,
                  }}
                  placeholder={"Verification code"}
                  placeholderTextColor={"gray"}
                  value={verificationCode}
                  keyboardType="numeric"
                  onChangeText={setVerificationCode}
                  returnKeyType={"go"}
                />
              </View>

              <View
                style={{
                  // paddingVertical: 5,
                  backgroundColor: "#ECEFF1",
                  borderRadius: 5,
                  paddingHorizontal: 10,
                  marginVertical: 10,
                  flexDirection: "row",
                  borderWidth: 1,
                  borderColor: colors.borderclr,
                  alignItems: "center",
                }}
              >
                <Ionicons name="lock-closed-outline" size={20} color={"gray"} />
                <TextInput
                  style={{
                    paddingLeft: 10,
                    color: colors.black,
                    fontFamily: Config.font.regular,
                    flex: 1,
                  }}
                  placeholder={"New Password"}
                  placeholderTextColor={"gray"}
                  value={newPassword}
                  secureTextEntry={!showPassword}
                  onChangeText={setNewPassword}
                  returnKeyType={"go"}
                />
                <TouchableOpacity onPress={togglePasswordVisibility}>
                  <Ionicons
                    name={showPassword ? "eye-outline" : "eye-off-outline"}
                    size={18}
                    color={colors.heading}
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={() => SubmitResetPassword()}
                style={styles.sendBtn}
              >
                <ZText style={{ color: "white" }}>Submit</ZText>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            {/* Forget Password */}
            <View style={{ marginTop: 15 }}>
              <View
                style={{
                  // paddingVertical: 5,
                  backgroundColor: "#ECEFF1",
                  borderRadius: 5,
                  paddingHorizontal: 10,
                  //  marginVertical: 10,
                  flexDirection: "row",
                  borderWidth: 1,
                  borderColor: colors.borderclr,
                  alignItems: "center",
                }}
              >
                <Ionicons name="mail-outline" size={20} color={"gray"} />
                <TextInput
                  // ref={fldPassword}
                  style={{
                    paddingLeft: 10,
                    color: colors.black,
                    fontFamily: Config.font.regular,
                    color: colors.black,
                  }}
                  placeholder={"Email"}
                  placeholderTextColor={"gray"}
                  value={email}
                  onChangeText={setEmail}
                  returnKeyType={"go"}
                  // onSubmitEditing={validate}
                />
              </View>

              <View style={{ justifyContent: "center", alignItems: "center" }}>
                <ZText style={{ fontSize: 18, marginVertical: 8 }}>OR</ZText>
              </View>

              <View
                style={{
                  // paddingVertical: 5,
                  backgroundColor: "#ECEFF1",
                  borderRadius: 5,
                  paddingHorizontal: 10,
                  // marginVertical: 10,
                  flexDirection: "row",
                  borderWidth: 1,
                  borderColor: colors.borderclr,
                  alignItems: "center",
                }}
              >
                <Ionicons name="call-outline" size={20} color={"gray"} />
                <TextInput
                  style={{
                    paddingLeft: 10,
                    color: colors.black,
                    fontFamily: Config.font.regular,
                    color: colors.black,
                  }}
                  placeholder={"Mobile"}
                  placeholderTextColor={"gray"}
                  value={mob}
                  keyboardType={"phone-pad"}
                  onChangeText={setMob}
                  returnKeyType={"go"}
                />
              </View>

              <TouchableOpacity
                onPress={() => SendVerificationCode()}
                style={styles.sendBtn}
              >
                <ZText style={{ color: "white" }}>Send Verification Code</ZText>
              </TouchableOpacity>
            </View>
          </>
        )}

        <View style={{ flex: 1, marginVertical: 10 }} />
        <View style={{ paddingBottom: insets.bottom }}>
          <ZText bold color={"#505050"}>
            Password Policy
          </ZText>
          <ZText
            //color2="t2"
            style={{
              marginTop: 10,
              marginBottom: 20,
              fontFamily: Config.font.italic,
            }}
            //  color={'gray'}
          >
            Please ensure that you have at least one lower case letter, one
            upper case letter, one digit and one special character.
          </ZText>
        </View>
      </View>

      <Portal>
        <Modal style={{ justifyContent: "center" }} visible={successModel}>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              // paddingHorizontal: 15,
              borderRadius: 20,
              marginHorizontal: 20,
              alignItems: "center",
            }}
          >
            <Ionicons
              name={"alert-circle-outline"}
              size={40}
              color={"#E67A84"}
            />
            <ZText
              style={{
                fontSize: 18,
                fontFamily: Config.font.bold,
                paddingVertical: 10,
              }}
            >
              Success
            </ZText>
            <ZText
              style={{
                margin: 10,
                textAlign: "center",
                fontFamily: Config.font.italic,
              }}
            >
              {
                "A verification code has been sent to your registered Email address or Mobile number"
              }
            </ZText>
            <ZButton1
              style={{ marginTop: 10, width: "20%" }}
              caption={"OK"}
              onPress={() => {
                //props.navigation.navigate('reset')
                setSendCode(true);
                setSuccessModel(!successModel);
              }}
            />
          </View>
        </Modal>
      </Portal>
    </Provider>
  );
};

const styles = StyleSheet.create({
  sendBtn: {
    borderWidth: 1,
    borderColor: "gray",
    alignItems: "center",
    paddingVertical: 10,
    marginTop: 15,
    borderRadius: 5,
    backgroundColor: colors.button,
  },
  input: {
    backgroundColor: "white",
    borderColor: "gray",
    borderWidth: 1,
    color: "black",
    height: 50,
    // borderRadius:10,
    fontFamily: Config.font.regular,
  },
  modal: {
    backgroundColor: "white",
    paddingTop: 20,
    paddingBottom: 0,
    alignItems: "center",
    width: "80%",
    alignSelf: "center",
  },
});
