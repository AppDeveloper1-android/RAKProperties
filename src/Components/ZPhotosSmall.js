import React from "react";

import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  FlatList,
  StyleProp,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { Colors } from "@/Theme";
import { navObject, ZConsole } from "../Services/zFunctions";
import { colors, Config } from "@/Config";
import Ionicons from "react-native-vector-icons/Ionicons";

function ZPhotosSmall({
  rawdata = [],
  getImageList,
  OnPhotoPress = null,
  enableClose,
  OnDelectPress = null,
  uriOrBase64,
}) {
  const PhotoView = (index) => {
    // navObject.navObject.navigate('Demo', { ImgList: rawdata, items:item })
    ZConsole("Item List ", rawdata);

    props.navigation.navigate("PhotoView", {
      Photos: rawdata,
      Page: "2",
      item_index: index,
    });
  };

  const Delectess = (item) => {
    // navObject.navObject.navigate('Demo', { ImgList: rawdata, items:item })
    ZConsole("Selected item ", item);
  };

  const renderImageItem = ({ item, index }) => {
    return (
      <View
        style={{
          marginRight: 5,
          marginTop: 5,
          marginLeft: 10,
          borderWidth: 2,
          borderRadius: 5,
          borderColor: colors.button,
        }}
      >
        <View>
          <TouchableOpacity onPress={() => OnPhotoPress(index)}>
            <Image
              style={{
                width: 60,
                height: 60,

                borderWidth: 5,
                borderRadius: 1,
                //borderColor: 'gold',
              }}
              source={{
                uri: uriOrBase64
                  ? "data:image/jpeg;base64," + item.photoBase64String
                  : item.uri,
              }}
            />
          </TouchableOpacity>
        </View>

        {enableClose ? (
          <View style={[styles.closebox, { marginLeft: 25 }]}>
            <TouchableOpacity
              style={{ bottom: 2, left: 4 }}
              onPress={() => OnDelectPress(item.fileName)}
            >
              <Image
                style={{ marginLeft: 15, height: 20, width: 20 }}
                source={require("@/Assets/Images/close.png")}
              />
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <FlatList
      data={rawdata}
      contentContainerStyle={{ paddingHorizontal: 5, paddingVertical: 5 }}
      renderItem={renderImageItem}
      //horizontal={true}
      numColumns={4}
      keyExtractor={(item) => item.DocumentFileName}
    />
  );
}

export default ZPhotosSmall;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    //   justifyContent: 'center',
    backgroundColor: colors.black,
    padding: 8,
    //marginBottom:30,
  },
  popupTxt: {
    color: "black",
    alignItems: "center",
    marginLeft: 10,
    fontSize: 12,
    textTransform: "uppercase",
  },
  imgbox: {
    height: 100,
    width: 80,
    borderWidth: 2,
    borderRadius: 1,
    borderColor: "red",
  },
  closebox: {
    alignItems: "flex-end",
    alignContent: "flex-end",
    justifyContent: "flex-end",
    position: "absolute",
  },
});
