import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";

import { colors, Config } from "@/Config";
import { WebView } from "react-native-webview";
import { ZConsole } from "@/Services/zFunctions";

const AssetAttachmentViewer = (props) => {
  const { navigation } = props;
  const { document } = props.route.params;

  useEffect(() => {
    ZConsole("document ", document);
  }, []);
  return (
    <View
      style={{
        flex: 1,
      }}
    >
      <WebView
        source={{
          uri: document.DocumentVideoDestination,
        }}
        style={{ flex: 1 }}
      />
    </View>
  );
};

export default AssetAttachmentViewer;

const styles = StyleSheet.create({
  dropdown: {
    height: 45,
    marginVertical: 3,
    borderColor: "silver",
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: "red",
    fontFamily: Config.font.regular,
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
  },
});
