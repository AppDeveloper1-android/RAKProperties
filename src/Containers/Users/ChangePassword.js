import React, { useState, useEffect } from "react";
import { StyleSheet, View, ScrollView, TextInput } from "react-native";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import { apiChangePassword, gotoHomePage } from "@/Services/getDBData";
import { ZAppButton, SeperatorLine } from "@/Components/appComps";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ZConsole, ZCommon, decryptData } from "@/Services/zFunctions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
let cPassword;
let cUsername;
export default ChangePassword = (props) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const insets = useSafeAreaInsets();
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
    if (!currentPassword && !newPassword && !confirmPassword) {
      ZCommon.ShowSnack("All fields are mandatory !");

      return;
    }

    if (currentPassword !== cPassword) {
      ZCommon.ShowSnack("Current password not match");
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

    loadChangePassword();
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
    loadCredentials();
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
        <ZText style={{ marginTop: 20, fontWeight: "bold", fontSize: 16 }}>
          Current Password
        </ZText>

        <TextInput
          placeholderTextColor={"gray"}
          style={{
            color: colors.black,
            // marginVertical: 10,
            marginTop: 10,
            borderWidth: 1,
            borderColor: colors.borderclr,
            backgroundColor: colors.textbackgroundclr,
            borderRadius: 5,
            paddingHorizontal: 10,
            fontFamily: Config.font.regular,
          }}
          value={currentPassword}
          onChangeText={setCurrentPassword}
          secureTextEntry={true}
          placeholder="Current Password"
        />

        <ZText style={{ marginTop: 10, fontWeight: "bold", fontSize: 16 }}>
          New Password
        </ZText>

        <TextInput
          placeholderTextColor={"gray"}
          style={{
            color: colors.black,
            marginVertical: 10,
            marginTop: 10,
            borderWidth: 1,
            borderColor: colors.borderclr,
            backgroundColor: colors.textbackgroundclr,
            borderRadius: 5,
            paddingHorizontal: 10,
            fontFamily: Config.font.regular,
          }}
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry={true}
          placeholder="New Password"
        />
        <ZText
          color2="t2"
          style={{
            //  color: 'gray',
            fontSize: 10,
          }}
        >
          Please ensure that your password contains at least one lower case, one
          upper case, one number and one speacial character. It should be at
          least 6 characters long.
        </ZText>
        <ZText style={{ marginTop: 10, fontWeight: "bold", fontSize: 16 }}>
          Confirm Password
        </ZText>

        <TextInput
          placeholderTextColor={"gray"}
          style={{
            color: colors.black,
            marginVertical: 10,
            marginTop: 10,
            borderWidth: 1,
            borderColor: colors.borderclr,
            backgroundColor: colors.textbackgroundclr,
            borderRadius: 5,
            paddingHorizontal: 10,
            fontFamily: Config.font.regular,
          }}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry={true}
          placeholder="Confirm Password"
        />
      </ScrollView>

      <SeperatorLine style={{ marginVertical: 10, marginHorizontal: -15 }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZAppButton
          onPress={() => {
            Validation();
          }}
          caption={"Submit"}
        />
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
