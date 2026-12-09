import React, { useState, useEffect } from "react";
import { View, StyleSheet, TouchableOpacity, Alert } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText } from "@/Components/zComps";
import { colors } from "@/Config";
import moment from "moment";
import {
  ZConsole,
  mediaCamera,
  ZCommon,
  is_DeleteFile,
} from "@/Services/zFunctions";
import ZPhotosSmall from "@/Components/ZPhotosSmall";

var ZBMData = {};
let Qty = 0;
var ImageFileName;

export default MTRAttachements = (props) => {
  const { navigation } = props;

  /* Image */
  const [imgList, setIMGList] = useState([]);

  /* initials the APi Call */
  const PageData = async () => {};

  const openCamera = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];
      ImageFileName = "MTR_" + moment().format("DDMMYYYYHHmmssA") + ".png";
      if (imgList.find((ele) => ele.uri === img.uri)) {
        ZCommon.ShowSnack("it seems image already exists");
        return;
      }

      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        imageDateTime: ImageFileName,
        DocumentDestination: img.uri,
        ftype: "png",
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
    arr.push(new_Item);
    setIMGList(arr);
  };

  const PhotoView = (index) => {
    props.navigation.navigate("PhotoView", {
      Photos: photosList,
      Page: "2",
      item_index: index,
    });
  };

  const deleteAlert = (name) => {
    Alert.alert("Warning!", "Are you sure want to delete!", [
      {
        text: "No",
        onPress: () => ZConsole("Cancel Pressed"),
        style: "cancel",
      },
      { text: "Yes", onPress: () => delete2(name) },
    ]);
  };

  const delete2 = (name) => {
    const temparr = imgList.slice();
    const index = temparr.findIndex((ele) => ele.fileName === name);
    ZConsole("File Name  " + name + " " + index);
    is_DeleteFile(imgList[index].uri);
    temparr.splice(index, 1);
    setIMGList(temparr);
  };

  useEffect(() => {
    PageData();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
      <View
        style={{
          paddingHorizontal: 10,
          // flexWrap: 'wrap',
          marginVertical: 10,
        }}
      >
        <TouchableOpacity
          onPress={() => {
            openCamera();
          }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.button,
            paddingHorizontal: 10,
            paddingVertical: 10,
            borderRadius: 5,
          }}
        >
          <Ionicons name="camera-outline" size={20} color={colors.white} />
          <ZText style={{ marginLeft: 10, color: colors.white }}>
            Add Attchement
          </ZText>
        </TouchableOpacity>

        <ZPhotosSmall
          rawdata={imgList}
          enableClose={true}
          OnPhotoPress={PhotoView}
          OnDelectPress={deleteAlert}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  rateLable: {
    color: colors.txtColor,
    marginTop: 3,
    fontSize: 12,
  },
  rateValue: {
    fontSize: 12,
    color: colors.black,
    marginTop: 3,
  },
  placeholderStyles: {
    color: "#A9AFB3",
    fontSize: 13,
  },
  dropdown: {
    height: 45,
    borderWidth: 1,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginTop: 10,
    borderColor: "lightgray",
    marginHorizontal: 15,
    marginVertical: 10,
    backgroundColor: "#ECEFF1",
  },
});
