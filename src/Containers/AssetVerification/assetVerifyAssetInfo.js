import React, { useState, useRef } from "react";
import { View, ScrollView } from "react-native";
import { ZText } from "@/Components/zComps";
import { colors } from "@/Config";
import {
  ZAppButton,
  SeperatorLine,
  ZFldTextBox,
  ZFldTextBox2,
} from "@/Components/appComps";
import AssetEditForm from "./assetVerifyEditForm";
import { checkValidString, ZCommon } from "@/Services/zFunctions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export default AssetVerifyInfo = (props) => {
  const refAssetCode = useRef();
  const refAssetName = useRef();
  const refNotes = useRef();
  const insets = useSafeAreaInsets();
  const [assetCode, setAssetCode] = useState(AssetEditForm.AssetCode);
  const [assetName, setAssetName] = useState(AssetEditForm.Assetname);
  const [notes, setNotes] = useState(AssetEditForm.Notes);

  const Validation = () => {
    /*   if (!checkValidString(assetCode)) {
        ZCommon.ShowSnack('Please fill Above Details !')
        return
      }
  
      if (!checkValidString(assetName)) {
        ZCommon.ShowSnack('Please fill Building !')
        return
      }
   */
    if (!checkValidString(notes)) {
      ZCommon.ShowSnack("Please fill Notes !");
      return;
    }

    AssetEditForm.AssetCode = assetCode;
    AssetEditForm.Assetname = assetName;
    AssetEditForm.Notes = notes;

    props.navigation.pop();
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
        paddingHorizontal: 15,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: 15,
          marginBottom: 10,
        }}
      >
        <ZText style={{ fontSize: 14, fontWeight: "bold" }}>
          Add Asset Info
        </ZText>
        <ZText style={{ fontSize: 12, color: "#BBC1C3" }}>Step 5 of 6</ZText>
      </View>
      <View style={{ flexDirection: "row", marginBottom: 10 }}>
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
            borderTopLeftRadius: 5,
            borderBottomLeftRadius: 5,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: "#D5D9DA",
            paddingVertical: 3,
            marginVertical: 10,
            borderTopRightRadius: 5,
            borderBottomRightRadius: 5,
          }}
        />
      </View>
      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <ScrollView>
        <ZFldTextBox
          edit={false}
          ref={refAssetCode}
          label={"Asset Code"}
          mandatory={true}
          onChangeText={setAssetCode}
        
          placeholder={"Asst Code"}
          value={assetCode}
          style={{
            backgroundColor: colors.textbackgroundclr,
            color: colors.text1,
          }}
        />
        <ZFldTextBox
          edit={false}
          ref={refAssetName}
          label={"Asset Name"}
          mandatory={true}
          onChangeText={setAssetName}
         
          placeholder={"Asset Name"}
          value={assetName}
          style={{
            backgroundColor: colors.textbackgroundclr,
            color: colors.text1,
          }}
        />
        <ZFldTextBox2
          ref={refNotes}
          label={"Notes"}
          mandatory={false}
          onChangeText={setNotes}
          onSubmitEditing={() => {
            if (assetCode) {
              Validation();
            }
          }}
          value={notes}
          placeholder={"Notes"}
          style={{ backgroundColor: colors.textbackgroundclr }}
        />
      </ScrollView>
      <SeperatorLine style={{ marginHorizontal: -15, marginVertical: 10 }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZAppButton
          style={{ marginVertical: 10 }}
          caption={"Continue"}
          onPress={() => {
            Validation();
          }}
        />
      </View>
    </View>
  );
};
