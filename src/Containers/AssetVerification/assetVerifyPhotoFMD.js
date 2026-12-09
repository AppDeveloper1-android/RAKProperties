import React, { useState } from "react";
import { View, TouchableOpacity, ScrollView, Alert } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText } from "@/Components/zComps";
import { colors } from "@/Config";
import { ZAppButton, SeperatorLine } from "@/Components/appComps";
import AssetEditForm from "./assetVerifyEditForm";
import ZPhotos from "@/Components/ZPhotos";
import {
  ZConsole,
  mediaCamera,
  mediaGallery,
  ZCommon,
  is_DeleteFile,
} from "@/Services/zFunctions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
let ImageDateAndTime, TodayDate, DateAndTime, ImageFileName;

var NewAssetId = "005500";

export default AssetVerifyPhotosFMD = (props) => {
  const [imgList, setIMGList] = useState([]);
  const insets = useSafeAreaInsets();
  const [imgListWarranty, setIMGListWarranty] = useState([]);

  const Validation = () => {
    if (imgList.length > 0 || imgListWarranty.length > 0) {
      AssetEditForm.imgList = imgList;
      AssetEditForm.imgListWarranty = imgListWarranty;
      AssetEditForm.isModify = true;
      props.navigation.pop();
    } else {
      ZCommon.ShowSnack("Need at least one photo for submission");
    }
  };

  const openCamera = async () => {
    ZConsole("Opening Camera");

    const pictures = await mediaCamera();

    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];

      const dt = new Date();
      const dd = dt.getDate();
      const MM = dt.getMonth() + 1;
      const yyyy = dt.getFullYear();
      const hh = dt.getHours();
      const mm = dt.getMinutes();
      const ss = dt.getSeconds();

      ImageFileName = "Asset_" + `${dd}${MM}${yyyy}${hh}${mm}${ss}`;

      ZConsole("File Name ", ImageFileName);

      if (imgList.find((ele) => ele.uri === img.uri)) {
        ZCommon.ShowSnack("it seems image already exists");
        return;
      }

      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        ftype: "png",
        DocumentDestination: img.uri,
        imageDateTime: ImageFileName,
        Id: Math.floor(Math.random() * 100) + 1,
      };

      props.navigation.navigate("imageTimeStamp", {
        image_obj: new_Item,
        onTimeStampAdded: OnTimeStampAdded,
      });

      return;
    }
  };

  const OnTimeStampAdded = (new_Item) => {
    ZConsole("Added Item ", new_Item);
    const arr = [...imgList];
    /*  const new_Item = {
       uri: img.uri,
       fileName: img.fileName,
       type: img.type,
       imageDateTime: ImageFileName,
       ftype: 'png',
       Id: Math.floor(Math.random() * 100) + 1,
     } */
    arr.push(new_Item);
    var photos = arr.filter((item) => item.type.startsWith("i"));

    setIMGList(arr);
  };

  const openCameraWarranty = async () => {
    ZConsole("Opening Camera");

    const pictures = await mediaCamera();

    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];

      const dt = new Date();
      const dd = dt.getDate();
      const MM = dt.getMonth() + 1;
      const yyyy = dt.getFullYear();
      const hh = dt.getHours();
      const mm = dt.getMinutes();
      const ss = dt.getSeconds();

      ImageFileName = "Asset_Warranty" + `${dd}${MM}${yyyy}${hh}${mm}${ss}`;

      ZConsole("File Name ", ImageFileName);

      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        ftype: "png",
        DocumentDestination: img.uri,
        imageDateTime: ImageFileName,
        Id: Math.floor(Math.random() * 100) + 1,
      };

      props.navigation.navigate("imageTimeStamp", {
        image_obj: new_Item,
        onTimeStampAdded: OnTimeStampAddedWarranty,
      });

      return;
    }
  };

  const OnTimeStampAddedWarranty = (new_Item) => {
    ZConsole("Added Item ", new_Item);
    const arr = [...imgListWarranty];

    arr.push(new_Item);
    setIMGListWarranty(arr);
  };

  const deleteAlert = (name) => {
    Alert.alert("Warning!", "Are you sure want to delete photo!", [
      {
        text: "No",
        onPress: () => ZConsole("Cancel Pressed"),
        style: "cancel",
      },
      { text: "Yes", onPress: () => delete2(name) },
    ]);
  };

  const deleteAlertWarranty = (name) => {
    Alert.alert("Warning!", "Are you sure want to delete photo!", [
      {
        text: "No",
        onPress: () => ZConsole("Cancel Pressed"),
        style: "cancel",
      },
      { text: "Yes", onPress: () => delete2Warranty(name) },
    ]);
  };

  const PhotoViewWarranty = (index) => {
    props.navigation.navigate("PhotoView", {
      Photos: imgListWarranty,
      Page: "2",
      item_index: index,
    });
  };
  const delete2Warranty = (name) => {
    const temparr = imgListWarranty.slice();
    const index = temparr.findIndex((ele) => ele.fileName === name);
    ZConsole("File Name  " + name + " " + index);
    is_DeleteFile(imgListWarranty[index].uri);
    temparr.splice(index, 1);
    setIMGListWarranty(temparr);
  };

  const delete2 = (name) => {
    const temparr = imgList.slice();
    const index = temparr.findIndex((ele) => ele.fileName === name);
    ZConsole("File Name  " + name + " " + index);
    is_DeleteFile(imgList[index].uri);
    temparr.splice(index, 1);
    setIMGList(temparr);
    //setCount(temparr.length)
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
        <ZText style={{ fontSize: 14, fontWeight: "bold" }}>Add Photos</ZText>
        <ZText style={{ fontSize: 12, color: "#BBC1C3" }}>Step 6 of 6</ZText>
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
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
            borderTopRightRadius: 5,
            borderBottomRightRadius: 5,
          }}
        />
      </View>
      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <ScrollView>
        <View>
          <ZText
            style={{
              //color: colors.black,
              fontSize: 16,
              fontWeight: "bold",
              marginTop: 10,
            }}
          >
            {`Photos (${imgList?.length || 0})`}{" "}
            <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText>
          </ZText>
          <ZPhotos
            rawdata={imgList}
            //  getImageList={null}
            enableClose={true}
            OnDelectPress={deleteAlert}
          />
          <TouchableOpacity
            onPress={() => openCamera()}
            style={{
              borderWidth: 1,
              borderStyle: "dashed",
              borderColor: colors.button,
              paddingVertical: 20,
              marginVertical: 20,
              borderRadius: 5,
              alignItems: "center",
            }}
          >
            <Ionicons name="camera-outline" size={30} color={colors.button} />
            <ZText
              style={{
                paddingVertical: 10,
                // color: colors.black,
                fontWeight: "bold",
              }}
            >
              Add new photo
            </ZText>
            <ZText
              color2="t2"
              style={{
                //color: 'gray',
                fontSize: 10,
              }}
            >
              Click thumbnail to view photo
            </ZText>
          </TouchableOpacity>

          <ZPhotos
            rawdata={imgListWarranty}
            //  getImageList={null}
            OnPhotoPress={PhotoViewWarranty}
            enableClose={true}
            OnDelectPress={deleteAlertWarranty}
          />

          <ZAppButton
            style={{ marginHorizontal: 15, marginVertical: 10 }}
            caption={`Add Warranty (${imgListWarranty?.length || 0})`}
            onPress={() => openCameraWarranty()}
          />
        </View>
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
