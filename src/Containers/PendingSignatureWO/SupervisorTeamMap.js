import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Modal, Provider, Portal } from 'react-native-paper';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { apiTeamMemberSupervisorForMap } from '@/Services/getDBData';
import { colors, Config } from '@/Config';
import { ZConsole, ZCommon } from '@/Services/zFunctions';
import { ZText } from '@/Components/zComps';
import Geolocation from '@react-native-community/geolocation';

let my_latitude, my_longitude;

export default SupervisorTeamMap = () => {
  const [supervisorTeam, setsupervisorTeam] = useState([]);
  const [markers, setMarkers] = useState([]);
  const [selectedMarker, setSelectedMarker] = useState([]);
  const [showArea, setShowArea] = React.useState(false);
  const [showMap, setShowMap] = useState(false);

  const MarkerImage = () => {
    return (
      <Image
        style={{ height: 30, width: 30 }}
        source={require('@/Assets/Images/location.png')}
      />
    );
  };

  const loadSupervisorMap = async () => {
    ZCommon.ShowLoading(true);
    ZConsole('calling Supervisor For Map TeamMember api');
    const response = await apiTeamMemberSupervisorForMap();
    ZConsole('response ', JSON.stringify(response));
    if (
      response.Status === '1' &&
      response?.TeamSupervisorForMap[0]?.MembersSupervisorForMap?.length
    ) {
      const arr = response?.TeamSupervisorForMap[0]?.MembersSupervisorForMap;

      const filteredArray = arr.filter(item => item.Latitude);

      setMarkers(filteredArray);
    }

    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    try {
      Geolocation.getCurrentPosition(
        position => {
          my_latitude = position.coords.latitude;
          my_longitude = position.coords.longitude;

          ZConsole(position);
          if (!isNaN(my_latitude) && my_latitude >= -90 && my_latitude <= 90) {
            setShowMap(true);
            loadSupervisorMap();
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

  const ItemRender = ({ icon, value }) => {
    return (
      <View
        style={{
          flexDirection: 'row',
          paddingVertical: 2,
          alignItems: 'center',
        }}
      >
        <Ionicons style={{}} name={icon} size={15} color={colors.text2} />
        <ZText
          style={{
            fontSize: 14,
            paddingLeft: 10,
            width: '70%',
          }}
        >
          {value}
        </ZText>
      </View>
    );
  };

  const callNumber = phone => {
    ZConsole('callNumber ----> ', phone);
    let phoneNumber = phone;
    if (Platform.OS !== 'android') {
      phoneNumber = `telprompt:${phone}`;
    } else {
      phoneNumber = `tel:${phone}`;
    }
    Linking.canOpenURL(phoneNumber)
      .then(supported => {
        if (!supported) {
          Alert.alert('Phone number is not available');
        } else {
          return Linking.openURL(phoneNumber);
        }
      })
      .catch(err => ZConsole(err));
  };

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

            {/*    <Marker
                  coordinate={{
                    latitude: parseFloat(Config.latitude),
                    longitude: parseFloat(Config.longitude),
                  }}
                  onPress={() => setShowArea(true)}
                >
                  <MarkerImage />
                </Marker> */}
          </MapView>
          {/*     <TouchableOpacity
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
                    {`You have ${WOcount} work orders today!`}
                  </ZText>
                ) : (
                  <ZText
                    style={{
                      fontWeight: 'bold',
                    }}
                  >
                    No Work Order Today
                  </ZText>
                )}
              </TouchableOpacity> */}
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
              style={
                {
                  //flexDirection: 'row',
                  //alignItems: 'center',
                  //justifyContent: 'space-between',
                }
              }
            >
              <ItemRender
                icon={'person-outline'}
                value={selectedMarker.UserName}
              />
              <ItemRender
                icon={'flag-outline'}
                value={selectedMarker.DesignationName}
              />
              <TouchableOpacity
                onPress={() => callNumber(selectedMarker.MobileNumber)}
              >
                <ItemRender
                  icon={'call-outline'}
                  value={selectedMarker.MobileNumber}
                />
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </Portal>
    </Provider>
  );
};

const styles = StyleSheet.create({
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
  map: {
    width: Config.devWidth,
    height: Config.devHeight * 0.93,
  },
});
