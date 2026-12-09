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
import { Card } from "react-native-paper";

function ZPhotosDetails({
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
          marginTop: 10,
          marginLeft: 5,
          borderWidth: 2,
          borderRadius: 5,
          borderColor: colors.button,
        }}
      >
        <View>
          {item.FileType === "mp4" ? (
            !item.DocumentVideoDestination ? (
              <View
                style={{
                  width: Config.devWidth * 0.2,
                  height: Config.devHeight * 0.1,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Image
                  style={{
                    resizeMode: "contain",
                    width: 40,
                    tintColor: colors.button,
                  }}
                  source={require("@/Assets/Images/no_video.png")}
                />
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => OnPhotoPress(index)}
                style={{
                  width: Config.devWidth * 0.2,
                  height: Config.devWidth * 0.25,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Image
                  style={{
                    width: 50,
                    height: 50,
                  }}
                  source={require("@/Assets/Images/video_thumbnail.png")}
                />
              </TouchableOpacity>
            )
          ) : (
            <View>
              {!item.photoBase64String ? (
                <View
                  style={{
                    width: Config.devWidth * 0.2,
                    height: Config.devHeight * 0.1,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Image
                    style={{
                      resizeMode: "contain",
                      width: 40,
                      tintColor: colors.button,
                    }}
                    source={require("@/Assets/Images/no_image.png")}
                  />
                </View>
              ) : (
                <TouchableOpacity onPress={() => OnPhotoPress(index)}>
                  <Image
                    style={{
                      width: Config.devWidth * 0.2,
                      height: Config.devHeight * 0.1,
                    }}
                    source={{
                      uri: uriOrBase64
                        ? "data:image/jpeg;base64," + item.photoBase64String
                        : item.uri,
                    }}
                  />
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {enableClose ? (
          <View style={[styles.closebox, { marginLeft: 20 }]}>
            <TouchableOpacity
              style={{ bottom: 5, left: 18 }}
              onPress={() => OnDelectPress(item.fileName)}
            >
              <Image
                style={{ marginLeft: 25, height: 20, width: 20 }}
                source={require("@/Assets/Images/close.png")}
              />
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    );
  };

  {
    /* <View style={{
                width: Config.devWidth * 0.2,
                height: Config.devWidth * 0.25,
                justifyContent: 'center',
                alignItems: 'center'
              }}>
                <Image
                  style={{
                    width: 50,
                    height: 50,
                  }}
                  source={require('@/Assets/Images/image_thumbnail.png')}
                />
              </View> */
  }

  {
    /* <Image
                style={{
                  width: Config.devWidth * 0.2,
                  height: Config.devWidth * 0.25,
                  borderWidth: 1,
                  borderRadius: 5,
                  //borderColor: 'gold',
                }}
                source={{
                  uri: uriOrBase64
                    ? 'data:image/jpeg;base64,' + item.photoBase64String
                    : item.uri,
                }}
              /> */
  }
  return (
    <FlatList
      data={rawdata}
      contentContainerStyle={{ paddingHorizontal: 5, paddingVertical: 5 }}
      renderItem={renderImageItem}
      //  horizontal={true}
      numColumns={4}
      keyExtractor={(item) => item.DocumentFileName}
    />
  );
}

export default ZPhotosDetails;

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
