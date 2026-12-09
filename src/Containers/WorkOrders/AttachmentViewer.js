import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";

import { colors, Config } from "@/Config";
import { WebView } from "react-native-webview";
import { ZConsole } from "@/Services/zFunctions";

const AttachmentViewer = (props) => {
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
      {document.FileType === "png" ? (
        <WebView
          source={{
            uri: document.DocumentVideoDestination,
          }}
          style={{ flex: 1 }}
        />
      ) : (
        <WebView
          source={{
            html: `
          <html>
            <body style="margin:0;padding:0;background:black;">
              <video 
                id="player"
                controls 
                playsinline
                webkit-playsinline 
                style="width:100%;height:100%;object-fit:contain;background:black;"
              >
                <source src="${document.DocumentVideoDestination}" type="video/mp4" />
              </video>
            </body>
          </html>
        `,
          }}
          allowsFullscreenVideo={true}
          allowsInlineMediaPlayback={true}
          javaScriptEnabled
          domStorageEnabled
          mediaPlaybackRequiresUserAction={false}
          style={styles.webview}
        />
      )}
    </View>
  );
};

export default AttachmentViewer;

const styles = StyleSheet.create({
  webview: {
    flex: 1,
  },
});
