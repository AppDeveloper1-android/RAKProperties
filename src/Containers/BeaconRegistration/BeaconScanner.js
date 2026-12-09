import React, { useState, useEffect } from "react";
import {
  Alert,
  DeviceEventEmitter,
  NativeEventEmitter,
  PermissionsAndroid,
  Platform,
  FlatList,
  StyleSheet,
  View,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
} from "react-native";
import { Card } from "react-native-paper";
import { ZButton1, ZText } from "@/Components/zComps";

import { colors, Config } from "@/Config";
import { isNullOrEmpty, ZConsole } from "@/Services/zFunctions";
const isAndroid = Platform.OS === 'android';


const BeaconScanner = (props) => {
  const [beaconArray, setBeaconArray] = useState([]);


  const startScan = async () => {
    if (isAndroid) {
      try {
        await Linking.openURL(Config.appUrl);
      } catch (error) {
        Alert.alert(
          'Beacon Scanner Missing',
          'Please install the ‘Reflexion Beacon Scanner’ app. Tap Install to download and continue.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Install App',
              onPress: () => Linking.openURL(Config.playStoreUrl),
            },
          ],
          { cancelable: true },
        );
      }
    }
  };


  React.useEffect(() => {
    const handleDeepLink = ({ url }) => {
      ZConsole('🔗 Deep link received: from WO List', url);
      try {
        const parsedUrl = new URL(url);
        const params = Object.fromEntries(parsedUrl.searchParams.entries());
        ZConsole('📦 Parsed params: from WO List', params);
        const payloadString = params.payload;
        const beaconArray = JSON.parse(payloadString);
        setBeaconArray(JSON.parse(payloadString))
      } catch (e) {
        ZConsole('Invalid URL:', e);
      }
    };

    Linking.getInitialURL().then(url => {
      if (url) handleDeepLink({ url });
    });

    const sub = Linking.addEventListener('url', handleDeepLink);
    return () => sub.remove();
  }, []);


  const ZColumnText = ({ label, value, isNeed }) => {
    return (
      <View style={{ paddingRight: 25 }}>
        <ZText
          style={{
            fontSize: 14,
            fontFamily: Config.font.bold,
            justifyContent: "flex-start",
            alignItems: "flex-start",
          }}
        >
          {label}
        </ZText>

        <View style={{ flexDirection: "row" }}>
          <ZText
            style={{
              fontSize: 14,
              color: colors.button,
            }}
          >
            {value}
            {""}
          </ZText>
          {isNeed ? (
            <ZText
              style={{
                fontSize: 14,
                marginLeft: 5,
              }}
            >
              dBm
            </ZText>
          ) : null}
        </View>
      </View>
    );
  };

  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() =>
          props.navigation.navigate("LinkBeacon", { beacon: item })
        }
        style={{
          backgroundColor: "#fff",
          borderRadius: 12,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 6,
          elevation: 4, // For Android shadow
          marginVertical: 5,
          marginHorizontal: 5,
          padding: 16,
        }}
      >
        <View style={{ marginVertical: 5 }}>
          <View style={{}}>
            <ZText
              style={{
                flex: 1,
                fontSize: 20,
                marginBottom: 5,
              }}
            >
              MAC Address
            </ZText>
          </View>

          <View style={{ flexDirection: "row" }}>
            <ZText
              style={{
                fontSize: 16,
                color: colors.button,
                fontFamily: Config.font.bold,
              }}
            >
              {item.macAddress}
            </ZText>
          </View>
        </View>
        <View
          style={{
            height: 1,
            backgroundColor: "lightgray",
            marginVertical: 5,
          }}
        />
        <View style={{ marginVertical: 5 }}>
          <ZText
            style={{
              fontSize: 14,
              fontFamily: Config.font.bold,
            }}
          >
            UUID
          </ZText>
          <ZText
            style={{
              fontSize: 14,
              color: colors.button,
            }}
          >
            {item.uuid}
          </ZText>
        </View>

        <View style={{ flexDirection: "row", marginVertical: 5 }}>
          <ZColumnText label={"Major"} value={item.major} isNeed={false} />
          <ZColumnText label={"Minor"} value={item.minor} isNeed={false} />
          <ZColumnText label={"RSSI"} value={item.rssi} isNeed={true} />

        </View>
      </TouchableOpacity>
    );
  };
  return (
    <View
      style={{ padding: 10, flex: 1, backgroundColor: colors.pagebackground }}
    >
      <View style={{ flex: 1 }}>
        {beaconArray && beaconArray.length > 0 ? (
          <FlatList
            data={beaconArray}
            renderItem={renderItem}
            keyExtractor={(item, index) => "" + index}
          />
        ) : (
          <View style={styles.container}>
            <ZText style={{ marginVertical: 15 }}>
              Scan for beacons in your vicinity...
            </ZText>
            {/* <ActivityIndicator size="small" color={colors.button} /> */}
          </View>)}
      </View>


      <ZButton1
        style={{}}
        caption={"Scan"}
        onPress={() => {
          startScan()
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    paddingVertical: 10,
    fontSize: 30,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "column",
  },
});

export default BeaconScanner;
