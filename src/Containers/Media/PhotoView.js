import React, { useState, useEffect } from "react";
import { View, StyleSheet,Image } from "react-native";
import PagerView from "react-native-pager-view";

import { ZConsole } from "@/Services/zFunctions";
import Video from "react-native-video";

export default PhotoView = (props) => {
  const { Photos } = props.route.params;
  const { item_index } = props.route.params;
  const { Page } = props.route.params;
  //ZConsole('Photos ',Photos.length);

  const [photo, setPhoto] = useState(Photos);

  /* Work Order Type */
  const arrWOType = [
    { woType: "Reactive Maintenance", value: "RM" },
    { woType: "Preventive Maintenance", value: "PPM" },
    { woType: "Soft Services", value: "SS" },
  ];

  const renderPagerViewItem = ({ item, index }) => (
    <View
      key={item.Id}
      style={{
        backgroundColor: "white",
      }}
    >
      {item.FileType === "mp4" ? (
        <Video
          source={{
            uri: item.DocumentVideoDestination,
          }}
          style={{ width: "100%", height: "100%" }}
          controls={true}
          resizeMode="contain"
          paused={true}
        />
      ) : (
        <Image
          style={{
            height: "100%",
            borderRadius: 5,
          }}
          resizeMode={Image.resizeMode.contain}
          source={{
            uri: "data:image/jpeg;base64," + item.photoBase64String,
          }}
        />
      )}
    </View>
  );
  /*  uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', */
  const renderViewItem = ({ item, index }) => (
    <View
      key={item.Id}
      style={{
        backgroundColor: "white",
      }}
    >
      {item.type === "video/mp4" ? (
        <Video
          source={{
            uri: item.uri,
          }}
          style={{ width: "100%", height: "100%" }}
          controls={true}
          resizeMode="contain"
          paused={true}
        />
      ) : (
        <Image
          style={{
            height: "100%",
            borderRadius: 5,
          }}
          resizeMode={Image.resizeMode.contain}
          source={{
            uri: item.uri,
          }}
        />
      )}
    </View>
  );

  useEffect(() => {
    ZConsole("Photos ", JSON.stringify(photo));
    ZConsole("Photos item_index", item_index);

    // setPhoto(Photos)
  }, []);

  return (
    <View style={{ flex: 1 }}>
      {Page === "1" ? (
        <PagerView style={{ flex: 1 }} initialPage={item_index}>
          {photo.map((item, index) => renderPagerViewItem({ item, index }))}
        </PagerView>
      ) : (
        <PagerView style={{ flex: 1 }} initialPage={item_index}>
          {photo.map((item, index) => renderViewItem({ item, index }))}
        </PagerView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({});
