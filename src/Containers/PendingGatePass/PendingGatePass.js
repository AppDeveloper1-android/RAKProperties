import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
  DeviceEventEmitter,
  NativeEventEmitter,
  PermissionsAndroid,
} from 'react-native';
import { Modal, Provider, Portal } from 'react-native-paper';
import { Dropdown } from 'react-native-element-dropdown';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { RadioButton } from 'react-native-paper';
import { ZText } from '@/Components/zComps';
import MapView, { Marker } from 'react-native-maps';
import {
  ZConsole,
  devLocation,
  ZCommon,
  openMap,
  checkValidString,
  isNullOrEmpty,
} from '@/Services/zFunctions';
import SignatureScreens from 'react-native-signature-canvas';
import { ScrollView } from 'react-native-gesture-handler';
import ZDistance from '@/Components/ZDistance';
import {
  ZAppButton,
  ZAppButton2,
  SeperatorLine,
  ZFormField,
  ZFldDropDown,
} from '@/Components/appComps';
import { Config, colors } from '@/Config';
import Zbox from '@/Config/Zbox';
import {
  apiGetPendingGatePassInList,
  apiGetPendingGatePassOutList,
  apiGetRequestTypeList,
} from '@/Services/getDBData';
import moment from 'moment';
import BarcodeQrScanner from '../QRScannerVesion';

const searchColumns = [
  'MMGPRef',
  'StatusName',
  'Requestedby',
  'fromlocation',
  'tolocation',
];

const data = [
  {
    MMGPNo: '1234',
    RequestedDate: '08/12/2024',
    Requestedby: 'abcd',
    Status: 'Awaiting GatePass-in',
    Startdate: '08/12/2024',
    EndDate: '10/12/2024',
    FromFacility: 'abcd',
    toFacility: 'ctfzcxg',
  },
  {
    MMGPNo: '56867',
    RequestedDate: '08/12/2024',
    Requestedby: 'abcd',
    Status: 'Awaiting GatePass-in',
    Startdate: '08/12/2024',
    EndDate: '10/12/2024',
    FromFacility: 'abcd',
    toFacility: 'ctfzcxg',
  },
];

export default PendingGatePass = props => {
  const navigation = props.navigation;
  const [gatePassIn, setGatePassIn] = useState([]);
  const [gatePassOut, setGatePassOut] = useState([]);
  const [openMMgp, setOpenMMGP] = useState([]);
  const [search, setSearch] = useState('');
  const [list, setList] = useState([]);
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();

  /*   useLayoutEffect(() => {
    props.navigation.setOptions({
      headerTitle:
        Zbox.GatePass === "GatePass-in"
          ? "Pending Gate Pass In"
          : "Pending Gate Pass Out",
    });
  }, [props]); */

  useLayoutEffect(() => {
    props.navigation.setOptions({
      headerTitle:
        Zbox.GatePass === 'GatePass-in' ? 'Awaiting Entry' : 'Awaiting Exit',
    });
  }, [props]);

  const LoadGatePassInList = async () => {
    ZCommon.ShowLoading(true);
    setGatePassIn([]);
    const params = {};
    const response = await apiGetPendingGatePassInList(params);
    ZConsole('GatePass In ', response);

    if (response && response.Message === 'Success') {
      const arr = response.PendingGatePassInList;
      const arr2 = arr.map(ele => {
        let newField;

        searchColumns.forEach(clm => (newField = newField + ele[clm] + ' '));
        const obj = {
          ...ele,
          IsPhotoRestricted: ele.IsPhotoRestricted === 'False' ? false : true,
          searchField: newField.toLowerCase(),
        };
        return obj;
      });
      if (arr2) {
        setGatePassIn(arr2);
        setList(arr2);
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadGatePassOutList = async () => {
    ZCommon.ShowLoading(true);
    setGatePassOut([]);
    const params = {};
    const response = await apiGetPendingGatePassOutList(params);
    ZConsole('GatePass Out ', response);

    if (response && response.Message === 'Success') {
      const arr = response.PendingGatePassOutList;
      const arr2 = arr.map(ele => {
        let newField;

        searchColumns.forEach(clm => (newField = newField + ele[clm] + ' '));
        const obj = {
          ...ele,
          IsPhotoRestricted: ele.IsPhotoRestricted === 'False' ? false : true,
          searchField: newField.toLowerCase(),
        };
        return obj;
      });
      if (arr2) {
        setGatePassOut(arr2);
        setList(arr2);
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadOpenMMGPList = async () => {
    setOpenMMGP([]);
    const params = {};
    const response = await apiGetPendingGatePassInList(params);
    ZConsole('GatePass In ', response);

    if (response && response.Message === 'Success') {
      const arr = response.PendingGatePassInList;
      if (arr) {
        setOpenMMGP(arr);
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }
  };
  const LoadRequestList = async () => {
    //setGatePassIn([]);
    const params = {};
    const response = await apiGetRequestTypeList(params);
    ZConsole('request ', response);
    return;
    if (response && response.Message === 'Success') {
      const arr = response.PendingGatePassInList;
      if (arr) {
        setGatePassIn(arr);
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }
  };
  const renderItem = ({ item }) => {
    return (
      <View
        style={{
          borderWidth: 1,
          borderColor: colors.borderclr,
          marginBottom: 5,
          paddingVertical: 15,
          borderRadius: 5,
          paddingHorizontal: 15,
          marginHorizontal: 10,
          backgroundColor: 'white',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View
            style={{ backgroundColor: '#F3F4F6', borderRadius: 15, padding: 5 }}
          >
            <ZText
              style={{
                fontSize: 10,
                fontFamily: Config.font.bold,
                textalign: 'center',
                color: '#79818C',
              }}
            >
              {item.TypeName}
            </ZText>
          </View>
          <View
            style={{
              backgroundColor: '#EFF6FF',
              borderRadius: 20,
              padding: 5,
              paddingLeft: 10,
            }}
          >
            <ZText
              style={{
                fontSize: 10,
                textalign: 'center',
                color: '#7E9BE9',
                fontFamily: Config.font.bold,
              }}
            >
              {Zbox.GatePass === 'GatePass-in'
                ? item.StatusName
                : item.StatusName}
            </ZText>
          </View>
        </View>
        <ZText
          style={{
            fontSize: 12,
            fontFamily: Config.font.bold,
            paddingVertical: 5,
          }}
        >
          {item.MMGPRef}
        </ZText>
        <View style={{ flexDirection: 'row' }}>
          <Ionicons
            style={{ marginTop: 2 }}
            name="calendar-outline"
            size={10}
            color={colors.text2}
          />
          <ZText style={{ fontSize: 10, paddingLeft: 10 }}>
            {moment(item.requesteddate, 'MM-DD-YYYY hh:mm:ss A').format(
              'DD MMM yyyy',
            )}
          </ZText>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 2,
            justifyContent: 'space-between',
          }}
        >
          <ZText style={{ color: colors.gray, fontSize: 12 }}>
            {'Requested By'}
          </ZText>
          <ZText style={{ fontSize: 12, fontFamily: Config.font.bold }}>
            {item.Requestedby}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 2,
            justifyContent: 'space-between',
          }}
        >
          <ZText style={{ color: colors.gray, fontSize: 12 }}>
            {'Location Type'}
          </ZText>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <ZText
              style={{
                fontSize: 12,
                paddingRight: 5,
                color: colors.black,
                fontFamily: Config.font.bold,
              }}
            >
              {item.FromLocationtype}
            </ZText>
            <Ionicons name="repeat-outline" size={10} color={colors.text2} />
            <ZText
              style={{
                fontSize: 12,
                paddingLeft: 5,
                color: colors.black,
                fontFamily: Config.font.bold,
              }}
            >
              {item.ToLocationtype}
            </ZText>
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 2,
            justifyContent: 'space-between',
          }}
        >
          <ZText style={{ color: colors.gray, fontSize: 12 }}>
            {'Location From'}
          </ZText>

          <ZText
            style={{
              fontSize: 12,
              paddingRight: 5,
              fontFamily: Config.font.bold,
            }}
            numberOfLines={1}
            ellipsizeMode={'tail'}
          >
            {item.fromlocation}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 2,
            justifyContent: 'space-between',
          }}
        >
          <ZText style={{ color: colors.gray, fontSize: 12 }}>
            {'Location To'}
          </ZText>

          <ZText
            style={{
              fontSize: 12,
              paddingLeft: 5,
              fontFamily: Config.font.bold,
            }}
            numberOfLines={1}
            ellipsizeMode={'tail'}
          >
            {item.tolocation}
          </ZText>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 2,
            justifyContent: 'space-between',
          }}
        >
          <ZText style={{ color: colors.gray, fontSize: 12 }}>
            {'Exp. Movement Date'}
          </ZText>
          <ZText style={{ fontSize: 10 }}>
            {moment(
              item.expectedmovingdatefrom,
              'MM-DD-YYYY hh:mm:ss A',
            ).format('DD MMM yyyy')}{' '}
            -{' '}
            {moment(item.expectedmovingdateto, 'MM-DD-YYYY hh:mm:ss A').format(
              'DD MMM yyyy',
            )}
          </ZText>
        </View>

        {item.TypeName === 'Returnable' ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: colors.borderclr,
                }}
              />
              <ZText
                style={{
                  color: colors.gray,
                  paddingHorizontal: 10,
                  fontSize: 12,
                }}
              >
                Return to
              </ZText>
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: colors.borderclr,
                  marginTop: 2,
                }}
              />
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 2,
                justifyContent: 'space-between',
              }}
            >
              <ZText style={{ color: colors.gray, fontSize: 12 }}>
                {'Location Type'}
              </ZText>

              <ZText style={{ fontSize: 10, paddingRight: 5 }}>
                {item.returntypename}
              </ZText>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 2,
                justifyContent: 'space-between',
              }}
            >
              <ZText style={{ color: colors.gray, fontSize: 12 }}>
                {'Location'}
              </ZText>

              <ZText style={{ fontSize: 10, paddingRight: 5 }}>
                {item.returntolocation}
              </ZText>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 2,
                justifyContent: 'space-between',
              }}
            >
              <ZText style={{ color: colors.gray, fontSize: 12 }}>
                {'Exp. Return Date'}
              </ZText>
              <ZText style={{ fontSize: 10 }}>
                {moment(
                  item.expectedreturndatefrom,
                  'MM-DD-YYYY hh:mm:ss A',
                ).format('DD MMM yyyy')}{' '}
                -{' '}
                {moment(
                  item.expectedreturndateto,
                  'MM-DD-YYYY hh:mm:ss A',
                ).format('DD MMM yyyy')}
              </ZText>
            </View>
          </>
        ) : null}
        {/* {Zbox.GatePass === "Gate Pass-open" ? null : (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: 5,
            }}
          >
            <View>
              <ZText style={{ fontSize: 10, fontWeight: "bold" }}>
                Start Date :
              </ZText>
              <ZText style={{ fontSize: 12, fontWeight: "bold" }}>
                {moment(
                  item.expectedmovingdatefrom,
                  "MM-DD-YYYY hh:mm:ss A"
                ).format("DD MMM yyyy")}
              </ZText>
            </View>
            <View>
              <ZText style={{ fontSize: 10, fontWeight: "bold" }}>
                End Date :
              </ZText>
              <ZText style={{ fontSize: 12 }}>
                {moment(
                  item.expectedmovingdateto,
                  "MM-DD-YYYY hh:mm:ss A"
                ).format("DD MMM yyyy")}
              </ZText>
            </View>
          </View>
        )} */}

        {/*   <View
          style={{
            flexDirection: "row",
            // alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ width: "50%" }}>
            <ZText style={{ fontSize: 10, fontWeight: "bold" }}>
              From Facility :
            </ZText>
            <ZText style={{ fontSize: 12, fontWeight: "bold" }}>
              {item.fromlocation}
            </ZText>
          </View>
          <View style={{ width: "20%" }}>
            <ZText style={{ fontSize: 10, fontWeight: "bold" }}>
              To Facility :
            </ZText>
            <ZText style={{ fontSize: 12 }}>{item.tolocation}</ZText>
          </View>
        </View> */}
        <TouchableOpacity
          onPress={() =>
            props.navigation.navigate('PendingGatePassDeatails', {
              allItem: item,
            })
          }
          style={{
            marginHorizontal: 15,
            paddingVertical: 10,
            borderRadius: 8,
            backgroundColor: '#00838F',
            alignItems: 'center',
            marginVertical: 10,
          }}
        >
          <ZText style={{ color: 'white' }}>View Details</ZText>
        </TouchableOpacity>
      </View>
    );
  };

  const searchInList = txt => {
    setSearch(txt);

    if (txt.trim().length < 1) {
      setGatePassIn(list);
      return;
    }
    txt = txt.toLowerCase();
    const arr = list.filter(ele => ele.searchField.includes(txt));
    setGatePassIn(arr);
  };

  const searchOutList = txt => {
    setSearch(txt);

    if (txt.trim().length < 1) {
      setGatePassOut(list);
      return;
    }
    txt = txt.toLowerCase();
    const arr = list.filter(ele => ele.searchField.includes(txt));
    setGatePassOut(arr);
  };

  const onSuccessIn = code => {
    setResult(code);
    setScan(false);
    const arr = gatePassIn.filter(ele =>
      ele.searchField.includes(code.toLowerCase()),
    );

    if (arr.length) {
      setGatePassIn(arr);
    } else {
      setGatePassIn(gatePassIn);
      ZCommon.ShowSnack('Bar or QR Code not found..!');
    }
  };

  const onSuccessOut = code => {
    setResult(code);
    setScan(false);
    const arr = gatePassOut.filter(ele =>
      ele.searchField.includes(code.toLowerCase()),
    );

    if (arr.length) {
      setGatePassOut(arr);
    } else {
      setGatePassOut(gatePassOut);
      ZCommon.ShowSnack('Bar or QR Code not found..!');
    }
  };

  React.useEffect(() => {
    const willFocusSubscription = navigation.addListener('focus', () => {
      ZConsole('Zbox.GatePass', Zbox.GatePass);
      {
        Zbox.GatePass === 'GatePass-in'
          ? LoadGatePassInList()
          : LoadGatePassOutList();
      }
    });
    return willFocusSubscription;
  }, []);

  return (
    <Provider>
      {!scan && (
        <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
          <View
            style={{
              flexDirection: 'row',
              paddingVertical: 5,
              backgroundColor: 'white',
            }}
          >
            <View style={{ flex: 1 }}>
              <View style={{ paddingHorizontal: 10 }}>
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: 'lightgray',
                    borderRadius: 5,
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingLeft: 10,
                    // marginTop: 15,
                    //  marginBottom: 10,
                    backgroundColor: colors.textbackgroundclr,
                  }}
                >
                  <Ionicons
                    name="search-outline"
                    size={20}
                    color={colors.button}
                  />

                  <TextInput
                    style={{
                      marginLeft: 5,
                      paddingVertical: 5,
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    value={search}
                    onChangeText={
                      Zbox.GatePass === 'GatePass-in'
                        ? searchInList
                        : searchOutList
                    }
                    placeholderTextColor={'grey'}
                    placeholder={'Search'}
                  />
                </View>
              </View>
            </View>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                marginRight: 8,
              }}
            >
              <TouchableOpacity
                style={{
                  padding: 5,
                  borderWidth: 1,
                  borderColor: colors.borderclr,
                  borderRadius: 5,

                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onPress={async () => {
                  setScan(true);
                  setResult();
                }}
              >
                <Ionicons
                  name="qr-code-outline"
                  size={20}
                  color={colors.button}
                />
              </TouchableOpacity>
            </View>
          </View>

          <SeperatorLine />
          <View style={{ marginBottom: 5 }} />

          <FlatList
            data={Zbox.GatePass === 'GatePass-in' ? gatePassIn : gatePassOut}
            renderItem={renderItem}
            keyExtractor={(item, index) => ' ' + index}
          />
        </View>
      )}
      {scan && (
        <View style={{ flex: 1 }}>
          <BarcodeQrScanner
            onResult={data => {
              ZConsole('RESULT:', data);

              if (!data) {
                ZConsole('Scanner closed without result');
                setScan(false);
                return;
              }

              Zbox.GatePass === 'GatePass-in'
                ? onSuccessIn(data.value)
                : onSuccessOut(data.value);
            }}
            onClose={() => setScan(false)}
          />
        </View>
      )}
    </Provider>
  );
};

const styles = StyleSheet.create({
  buttonText: {
    fontSize: 21,
    fontFamily: Config.font.bold,
    color: 'white',
  },
  buttonTouchable: {
    //  flex: 1,
    //width: Config.devWidth,
    backgroundColor: colors.button,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    // position: 'absolute',
    //top: Config.devHeight - 60,
  },
});
