import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Provider } from 'react-native-paper';
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import { ZConsole } from '@/Services/zFunctions';
import MapView, { Marker } from 'react-native-maps';
import { ZAppButton, SeperatorLine } from '@/Components/appComps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Geolocation from '@react-native-community/geolocation';
let my_latitude, my_longitude;

export default GetMapLocation = props => {
  const { navigation } = props;
  const insets = useSafeAreaInsets();
  const [showMap, setShowMap] = useState(false);

  //const [region, setRegion] = useState({});
  const [region, setRegion] = useState({
    latitude: parseFloat(Config.latitude),
    longitude: parseFloat(Config.longitude),
  });

  /* initials the APi Call */
  const PageData = async () => {
    try {
      Geolocation.getCurrentPosition(
        position => {
          my_latitude = position.coords.latitude;
          my_longitude = position.coords.longitude;
          ZConsole(position);

          setRegion(position.coords);
          if (!isNaN(my_latitude) && my_latitude >= -90 && my_latitude <= 90) {
            setShowMap(true);
          }
        },
        error => {
          ZConsole(error.code, error.message);
        },
        { enableHighAccuracy: false, timeout: 15000, maximumAge: 10000 },
      );
    } catch (error) {}
  };
  /* useEffect call */
  useEffect(() => {
    PageData();
  }, []);

  return (
    <Provider>
      {showMap ? (
        <View style={styles.container}>
          <MapView
            style={styles.map}
            zoomControlEnabled={true}
            showsMyLocationButton={true}
            initialRegion={{
              latitude: parseFloat(Config.latitude),
              longitude: parseFloat(Config.longitude),
              latitudeDelta: 0.006,
              longitudeDelta: 0.006,
            }}
          >
            <Marker
              draggable
              coordinate={{
                latitude: region.latitude,
                longitude: region.longitude,
              }}
              onDragEnd={e => {
                ZConsole('dragEnd', e.nativeEvent.coordinate);
                setRegion(e.nativeEvent.coordinate);
              }}
            ></Marker>
          </MapView>

          <SeperatorLine
            style={{ marginHorizontal: -15, marginVertical: 10 }}
          />
          <View style={{ paddingBottom: insets.bottom }}>
            <ZAppButton
              style={{ marginVertical: 10 }}
              caption={'Submit'}
              onPress={() => {}}
            />
          </View>
        </View>
      ) : (
        <View
          style={[
            styles.container,
            { justifyContent: 'center', alignItems: 'center' },
          ]}
        >
          <ZText style={{ marginVertical: 15 }}>Please wait...</ZText>
          <ActivityIndicator size="small" color={colors.button} />
        </View>
      )}
    </Provider>
  );
};
const styles = StyleSheet.create({
  map: {
    width: Config.devWidth,
    height: Config.devHeight * 0.93,
  },
  label: {
    color: colors.black,
  },
  container: {
    flex: 1,
    backgroundColor: colors.mainBackground,
  },
  activeColor: {
    color: colors.black,
  },
});
