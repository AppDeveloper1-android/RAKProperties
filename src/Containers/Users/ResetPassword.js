import React from "react";
import { View, StyleSheet, TouchableOpacity, TextInput } from "react-native";
import { Modal, Portal, Provider } from "react-native-paper";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText, ZButton1 } from "@/Components/zComps";
import { Config, colors } from "@/Config";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export default ResetPassword = () => {
  const [successModel, setSuccessModel] = React.useState(false);
  const insets = useSafeAreaInsets();
  return (
    <Provider>
      <View style={styles.container}>
        <TextInput
          style={{
            paddingVertical: 10,
            backgroundColor: "white",
            borderRadius: 5,
            paddingLeft: 15,
            fontFamily: Config.font.regular,
            color: colors.black,
          }}
          placeholder="Enter Verification code"
          placeholderTextColor={"black"}
        />
        <TextInput
          style={{
            paddingVertical: 10,
            backgroundColor: "white",
            marginVertical: 10,
            borderRadius: 5,
            paddingLeft: 15,
            fontFamily: Config.font.regular,
            color: colors.black,
          }}
          placeholder="Enter New password"
          placeholderTextColor={"black"}
        />
        <TextInput
          style={{
            paddingVertical: 10,
            backgroundColor: "white",
            borderRadius: 5,
            paddingLeft: 15,
            fontFamily: Config.font.regular,
            color: colors.black,
          }}
          placeholder="Confirm password"
          placeholderTextColor={"black"}
        />

        <TouchableOpacity
          onPress={() => setSuccessModel(true)}
          style={{
            borderWidth: 1,
            borderColor: "gray",
            alignItems: "center",
            paddingVertical: 10,
            marginTop: 20,
            borderRadius: 5,
          }}
        >
          <ZText>Reset Password</ZText>
        </TouchableOpacity>

        <View style={{ flex: 1, marginVertical: 10 }} />
        <View style={{ paddingBottom: insets.bottom }}>
          <ZText bold color={"#505050"}>
            Password Policy
          </ZText>
          <ZText color2="t2" style={{ marginTop: 10 }}>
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
            <Ionicons name={"arrow-down-outline"} size={40} color={"#E67A84"} />
            <ZText style={{ fontSize: 18, fontWeight: "bold" }}>Success</ZText>
            <ZText style={{ margin: 10, textAlign: "center" }}>
              {"Your password has been changed successfully!"}
            </ZText>
            <ZButton1
              style={{ marginTop: 10, width: "20%" }}
              caption={"OK"}
              onPress={() => {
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
  container: {
    flex: 1,
    backgroundColor: "#ECF1F2",
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
});
