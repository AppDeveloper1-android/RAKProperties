import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import MTRBooking from "./MTRBooking";
import { ZText } from "@/Components/zComps";
import { colors } from "@/Config";
import moment from "moment";
import { SeperatorLine, ZFldTextBox2 } from "@/Components/appComps";
import ZPhotos from "@/Components/ZPhotos";
import {
  ZConsole,
  mediaCamera,
  ZCommon,
  is_DeleteFile,
  isNullOrEmpty,
} from "@/Services/zFunctions";
var ZBMData = {};
let Qty = 0;
var ImageFileName;

export default MTRForm3 = (props) => {
  const { navigation } = props;
  const insets = useSafeAreaInsets();
  /* Image */
  const [imgList, setIMGList] = useState(MTRBooking?.imgList);

  const [description, setDescription] = useState("");

  const Validation = async () => {
    if (Object.keys(description).length == 0) {
      ZCommon.ShowSnack("Please fill the Remarks!");
      return;
    }
    (MTRBooking.Remarks = !isNullOrEmpty(description)
      ? description.replace(/\n/g, " ")
      : description),
      (MTRBooking.imgList = imgList);

    props.navigation.navigate("mtrFormDetails");
  };

  const openCamera = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];
      ImageFileName = "MTR_" + moment().format("DDMMYYYYHHmmss") + ".png";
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

  /* initials the APi Call */
  const PageData = async () => {};

  useEffect(() => {
    PageData();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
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
      <ScrollView>
        <View
          style={{
            backgroundColor: colors.pagebackground,
            paddingHorizontal: 15,
          }}
        >
          <ZFldTextBox2
            style={{ backgroundColor: colors.textbackgroundclr }}
            label={"Remarks"}
            mandatory={true}
            onChangeText={setDescription}
            value={description}
            placeholder={"Type Remarks"}
          />

          <ZText
            style={{
              //  color: colors.black,
              fontSize: 16,
              fontWeight: "bold",
              marginTop: 10,
              //opacity: IsPhoto ? 0.5 : 1,
            }}
          >
            {`Photos (${imgList?.length || 0})`}
          </ZText>
          <ZPhotos
            rawdata={imgList}
            enableClose={true}
            OnPhotoPress={PhotoView}
            OnDelectPress={deleteAlert}
          />
          <TouchableOpacity
            onPress={() => openCamera()}
            style={{
              borderWidth: 1,
              //  opacity: IsPhoto ? 0.5 : 1,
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
                // color: 'gray',
                fontSize: 10,
              }}
            >
              Click thumbnail to view photo
            </ZText>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <View
          style={{
            paddingHorizontal: 10,
            flexDirection: "row",
            marginVertical: 10,
          }}
        >
          <TouchableOpacity
            onPress={() => Validation()}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.button,
              paddingHorizontal: 10,
              paddingVertical: 10,
              borderRadius: 5,
              flex: 1,
            }}
          >
            {/* <Ionicons name="camera-outline" size={20} color={colors.white} /> */}
            <ZText style={{ marginLeft: 10, color: colors.white }}>
              MTR Info
            </ZText>
          </TouchableOpacity>
        </View>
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
