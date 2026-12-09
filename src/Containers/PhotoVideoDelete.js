import React, { useState } from "react";
import { View, TouchableOpacity, ImageBackground } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { launchCamera } from "react-native-image-picker";
import { colors, Config } from "@/Config";
import { ZText } from "@/Components/zComps";
import { SeperatorLine, ZAppButton } from "@/Components/appComps";
import {
  ZConsole,
  ZCommon,
  requestCameraPermission,
  requestExternalWritePermission,
  mediaCamera,
} from "@/Services/zFunctions";

export default PhotoVideoDelete = (props) => {
  const [imgList, setImgList] = useState([]);
  const [imgListData, setImgListData] = useState([]);

  const openCamera2 = async () => {
    if (imgList.length >= 4) {
      return;
    }

    let isCameraPermitted = await requestCameraPermission();
    let isStoragePermitted = await requestExternalWritePermission();

    if (isCameraPermitted && isStoragePermitted) {
      ZConsole("Camera & storage permission given");

      var options = {
        mediaType: "photo",
        saveToPhotos: false,
        includeBase64: false,
        includeExtra: false,
        quality: 0.1,
        maxHeight: 500,
        maxWidth: 500,
      };

      try {
        launchCamera(options, async (res) => {
          if (res.didCancel) {
            ZConsole("User cancelled image picker");
          } else if (res.errorCode) {
            ZConsole("ImagePicker Error: ", res.errorMessage);
          } else if (res.customButton) {
            ZConsole("User tapped custom button: ", res.customButton);
          } else {
            const temparr = [...imgList];
            const new_Item = {
              uri: res.assets[0].uri,
              fileName: res.assets[0].fileName,
              type: res.assets[0].type,
              timeStamp: Date.now(),
            };
            temparr.push(new_Item);
            setImgList(temparr);
          }
        });
      } catch (error) {
        ZCommon.ShowSnack(
          "Something went wrong, unable to save picture using CAMERA"
        );
      }
    } else {
      ZCommon.ShowSnack("Camera permission denied");
    }
  };

  const openCamera = async () => {
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])

      const img = pictures[0];
      if (imgList.find((ele) => ele.uri === img.uri)) {
        ZCommon.ShowSnack("it seems image already exists");
        return;
      }
      const arr = [...imgList];
      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
      };
      arr.push(new_Item);
      setImgList(arr);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
        paddingHorizontal: 15,
      }}
    >
      <View style={{ flexDirection: "row", marginVertical: 10 }}>
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
            borderRadius: 5,
            marginHorizontal: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
            borderRadius: 5,
            marginHorizontal: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
            borderRadius: 5,
            marginHorizontal: 10,
          }}
        />
      </View>
      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <ZText style={{ fontSize: 16, fontWeight: "bold", paddingVertical: 10 }}>
        Photos *
      </ZText>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          marginVertical: 10,
        }}
      >
        <ImageBackground
          style={{
            width: Config.devWidth * 0.27,
            height: Config.devWidth * 0.33,
            alignItems: "flex-end",
            justifyContent: "flex-start",
          }}
          imageStyle={{ borderRadius: 5 }}
          source={require("@/Assets/Images/photo3.png")}
          resizeMode="cover"
        >
          <TouchableOpacity>
            <Ionicons
              style={{ bottom: 13, left: 8 }}
              name="close-circle"
              size={20}
              color={colors.black}
            />
          </TouchableOpacity>
        </ImageBackground>
        <ImageBackground
          style={{
            width: Config.devWidth * 0.27,
            height: Config.devWidth * 0.33,
            alignItems: "flex-end",
            justifyContent: "flex-start",
            marginHorizontal: 15,
          }}
          imageStyle={{ borderRadius: 5 }}
          source={require("@/Assets/Images/photo4.png")}
          resizeMode="cover"
        >
          <TouchableOpacity>
            <Ionicons
              style={{ bottom: 13, left: 8 }}
              name="close-circle"
              size={20}
              color={colors.black}
            />
          </TouchableOpacity>
        </ImageBackground>

        <TouchableOpacity
          onPress={() => openCamera()}
          style={{
            borderWidth: 1,
            borderStyle: "dashed",
            borderColor: colors.button,
            paddingVertical: 20,
            // marginVertical: 20,
            borderRadius: 5,
            alignItems: "center",
            width: Config.devWidth * 0.26,
            height: Config.devHeight * 0.17,
            //  marginHorizontal: 10,
            justifyContent: "center",
            backgroundColor: "#ECEFF1",
          }}
        >
          <Ionicons name="camera-outline" size={30} color={colors.button} />
        </TouchableOpacity>
      </View>
      <ZText style={{ fontSize: 16, fontWeight: "bold" }}>Video</ZText>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          marginVertical: 10,
        }}
      >
        <ImageBackground
          style={{
            width: Config.devWidth * 0.27,
            height: Config.devWidth * 0.33,
            alignItems: "flex-end",
            justifyContent: "flex-start",
          }}
          imageStyle={{ borderRadius: 5 }}
          source={require("@/Assets/Images/photo3.png")}
          resizeMode="cover"
        >
          <TouchableOpacity>
            <Ionicons
              style={{ bottom: 13, left: 8 }}
              name="close-circle"
              size={20}
              color={colors.black}
            />
          </TouchableOpacity>
        </ImageBackground>
        <TouchableOpacity
          style={{
            borderWidth: 1,
            borderStyle: "dashed",
            borderColor: colors.button,
            paddingVertical: 20,
            // marginVertical: 20,
            borderRadius: 5,
            alignItems: "center",
            width: Config.devWidth * 0.26,
            height: Config.devHeight * 0.17,
            marginHorizontal: 15,
            justifyContent: "center",
            backgroundColor: "#ECEFF1",
          }}
        >
          <Ionicons name="videocam-outline" size={30} color={colors.button} />
        </TouchableOpacity>
      </View>
      <View style={{ marginTop: 200 }}>
        <SeperatorLine style={{ marginHorizontal: -15, marginVertical: 10 }} />
        <ZAppButton
          caption={"Submit"}
          onPress={() => props.navigation.navigate("AddDetails")}
        />
      </View>
    </View>
  );
};
