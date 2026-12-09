import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MapView, { Marker } from 'react-native-maps';
import { Modal, Provider, Portal } from 'react-native-paper';
import { Config, colors } from '@/Config';
import { ZText } from '@/Components/zComps';
import { apiMobCalenderMap } from '@/Services/getDBData';
import moment from 'moment';
import { ZAppButton, SeperatorLine } from '@/Components/appComps';
import { ZConsole, ZCommon } from '@/Services/zFunctions';
import Geolocation from '@react-native-community/geolocation';

let my_latitude, my_longitude;

let WOcount;
const Map = () => {
  const [showArea, setShowArea] = React.useState(false);
  const [markers, setMarkers] = useState([]);
  const [selectedMarker, setSelectedMarker] = useState([]);

  const [calenderArray, setCalenderArray] = useState([]);
  const [showMap, setShowMap] = useState(false);

  const MarkerImage = () => {
    return (
      <Image
        style={{ height: 30, width: 30 }}
        source={require('@/Assets/Images/location_pin.png')}
      />
    );
  };

  const LoadLocation = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      IsSupervisor: '0',
    };
    const response = await apiMobCalenderMap(params);
    if (response && response.Status === '1') {
      var arr2 = response?.MobTechCount[0]?.MobCalenderMap;
      // setMarkers(arr)
      if (arr2) {
        const arr = arr2.filter(item => item.Latitude);

        let myArray = [];
        var currentDate = moment().format('DD-MM-YYYY');

        arr.forEach(ele => {
          const newDateFormat = moment(
            ele.AppointmentDateIOS,
            'MM/DD/YYYY hh:mm:ss A',
          ).format('DD-MM-YYYY');
          currentDate === newDateFormat ? myArray.push(ele) : null;
        });

        WOcount = myArray.length;
        // ZConsole('Map List ', WOcount)
        setMarkers(myArray);
        //setMarkers(arr)
      }
    }

    ZCommon.ShowLoading(false);
  };

  const PageDate = async () => {
    try {
      Geolocation.getCurrentPosition(
        position => {
          my_latitude = position.coords.latitude;
          my_longitude = position.coords.longitude;

          if (!isNaN(my_latitude) && my_latitude >= -90 && my_latitude <= 90) {
            setShowMap(true);
            LoadLocation();
          }
        },
        error => {
          ZConsole(error.code, error.message);
        },
        {
          enableHighAccuracy: false,
          timeout: 20000,
          maximumAge: 1000,
        },
      );
    } catch (error) {}
  };
  useEffect(() => {
    PageDate();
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
              latitude: parseFloat(my_latitude),
              longitude: parseFloat(my_longitude),
              /*  latitudeDelta: 0.0922,
              longitudeDelta: 0.0421, */
              latitudeDelta: 0.006,
              longitudeDelta: 0.006,
            }}
          >
            {markers.map(marker => (
              <Marker
                key={marker.LeaderId}
                coordinate={{
                  latitude: parseFloat(marker.Latitude),
                  longitude: parseFloat(marker.Longitude),
                }}
                onPress={() => (setSelectedMarker(marker), setShowArea(true))}
              >
                <MarkerImage />
              </Marker>
            ))}
          </MapView>

          <TouchableOpacity
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              paddingVertical: 15,
            }}
            onPress={() => setShowArea(true)}
          >
            {WOcount > 0 ? (
              <ZText
                style={{
                  fontWeight: 'bold',
                }}
              >
                {`You have ${WOcount} Workorders today!`}
              </ZText>
            ) : (
              <ZText
                style={{
                  fontWeight: 'bold',
                }}
              >
                No Workorder Today
              </ZText>
            )}
          </TouchableOpacity>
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

      <Portal>
        <Modal style={{ justifyContent: 'flex-end' }} visible={showArea}>
          <TouchableOpacity
            style={{
              alignItems: 'flex-end',
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setShowArea(!showArea)}
          >
            <Ionicons name="close-circle" size={25} color={'white'} />
          </TouchableOpacity>
          <View
            style={{
              backgroundColor: 'white',
              paddingVertical: 20,
              paddingHorizontal: 15,
              borderTopRightRadius: 20,
              borderTopLeftRadius: 20,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <ZText style={{ fontSize: 18, fontFamily: Config.font.bold }}>
                {selectedMarker.WONo}
              </ZText>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <ZText
                  style={{
                    color: '#B71C1C',
                    fontSize: 12,
                    fontFamily: Config.font.bold,
                  }}
                >
                  {selectedMarker.PriorityName}
                </ZText>
                <Ionicons
                  style={{ paddingHorizontal: 15 }}
                  name="ellipse"
                  size={8}
                  color={'gray'}
                />
                <ZText
                  style={{
                    fontSize: 12,
                    fontFamily: Config.font.bold,
                    color: '#0277BD',
                  }}
                >
                  ASSIGNED
                </ZText>
              </View>
            </View>
            <View
              style={{
                flexDirection: 'row',
                marginVertical: 10,
                marginTop: 20,
              }}
            >
              <Ionicons
                style={{ marginTop: 5 }}
                name="location-outline"
                size={15}
                color={'gray'}
              />
              <ZText
                style={{
                  paddingLeft: 10,
                  fontSize: 13,
                  fontFamily: Config.font.bold,
                  width: '85%',
                }}
              >
                {selectedMarker.Location}
              </ZText>
            </View>
            <View style={{ flexDirection: 'row' }}>
              <Ionicons
                style={{ marginTop: 5 }}
                name="document-outline"
                size={15}
                color={'gray'}
              />
              <ZText
                style={{
                  paddingLeft: 10,
                  fontSize: 13,
                  fontFamily: Config.font.regular,
                  width: '85%',
                }}
              >
                {selectedMarker.WorkDescription}
              </ZText>
            </View>
            <SeperatorLine
              style={{ marginVertical: 10, marginHorizontal: -15 }}
            />
            <ZAppButton caption={'Get Direction'} />
          </View>
        </Modal>
      </Portal>
    </Provider>
  );
};

export default Map;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.mainBackground,
  },
  map: {
    width: Config.devWidth,
    height: Config.devHeight * 0.93,
  },
});
