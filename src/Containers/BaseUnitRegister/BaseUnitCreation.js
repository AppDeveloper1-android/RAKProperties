import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Text,
  TextInput,
} from 'react-native';
import { Modal, Provider, Portal } from 'react-native-paper';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AntDesigns from 'react-native-vector-icons/AntDesign';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ZConsole,
  ZCommon,
  checkValidString,
  isNullOrEmpty,
  isValidLatitude,
} from '@/Services/zFunctions';
import { Dropdown } from 'react-native-element-dropdown';
import MapView, { Marker } from 'react-native-maps';
import {
  ZFldDropDown,
  ZAppButton,
  ZFormField,
  SeperatorLine,
  ZFldTextBox,
  ZFldTextBox2,
} from '@/Components/appComps';
import {
  apiGetBaseUnitCombo,
  apiCreateBaseUnit,
  apiFunctionalType,
  apiScanBaseUnit,
  apiBaseUnitForFMD,
  apiAssetCriticality,
  apiLocationLevel,
} from '@/Services/getDBData';
import BaseUnit from './BaseUnit';
import BaseUnitTag from './BaseUnitTag';

import BarcodeQrScanner from '../QRScannerVesion';
export default BaseUnitCreation = props => {
  const { navigation } = props;
  const insets = useSafeAreaInsets();
  const [successModel, setSuccessModel] = useState(false);

  const [showMap, setShowMap] = useState(false);

  const [region, setRegion] = useState({});

  const [selected, setSelected] = useState([]);
  const [villano, setVillaNo] = useState('');
  const [cityList, setCityList] = useState([]);
  const [selectCity, setSelectCity] = useState({});
  const [areaList, setAreaList] = useState([]);
  const [selectArea, setSelectArea] = useState({});
  const [localityList, setLocalityList] = useState([]);
  const [selectLocality, setSelectLocality] = useState({});
  const [buildingList, setBuildingList] = useState([]);
  const [selectBuilding, setSelectBuilding] = useState({});

  const [zoneGroup, setZoneGroup] = useState([]);
  const [selectZoneGroup, setSelectZoneGroup] = useState({});

  const [floorList, setFloorList] = useState([]);
  const [selectFloor, setSelectFloor] = useState({});
  const [remark, setRemark] = useState('');
  const [landMark, setLandMark] = useState('');
  const [occupancyList, setOccupancyList] = useState([]);
  const [selectOccupancy, setSelectOccupancy] = useState({});
  const [unitTypeList, setUnitTypeList] = useState([]);
  const [selectUnitType, setSelectUnitType] = useState({});

  const [unitSizeTypeList, setUnitSizeTypeList] = useState([]);
  const [selectUnitSizeType, setSelectUnitSizeType] = useState({});
  const [makani, setMakani] = useState('');
  const [locality, setLocality] = useState('');
  const [building, setBuilding] = useState('');
  const [buildingGroup, setBuildingGroup] = useState('');
  const [subStreet, setSubStreet] = useState('');

  const [isLocality, setisLocality] = useState(false);
  const [isBuilding, setisBuilding] = useState(false);
  const [isBuildingGroup, setisBuildingGroup] = useState(false);
  const [isFloor, setisFloor] = useState(false);

  const [functionalType, setFunctionalType] = useState([]);
  const [selectFunctionType, setSelectFunctionType] = useState({});

  const [baseUnit, setBaseUnit] = useState([]);
  const [selectBaseUnit, setSelectBaseUnit] = useState({});

  const [resetEnable, setResetEnable] = useState(false);
  const [assetColor, setAssetColor] = useState('lightgray');

  const [criticality, setCriticality] = useState([]);
  const [selectCriticality, setSelectCriticality] = useState({});

  const [location, setLocation] = useState([]);
  const [selectLocation, setSelectLocation] = useState({});

  const [totAreaSQT, setTotAreaSQT] = useState('');
  /* Bar or QR Scanner  */
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();

  const [ScanCode, setScanCode] = useState('');
  const [isCheckedPermit, setIsCheckedPermit] = useState(false);
  const [isCheckedTenant, setIsCheckedTenant] = useState(false);

  const handlePressTenant = () => {
    setIsCheckedTenant(!isCheckedTenant);
  };
  const handlePressPermit = () => {
    setIsCheckedPermit(!isCheckedPermit);
  };

  const data = [
    { label: 'Item 1', value: '1' },
    { label: 'Item 2', value: '2' },
    { label: 'Item 3', value: '3' },
    { label: 'Item 4', value: '4' },
    { label: 'Item 5', value: '5' },
    { label: 'Item 6', value: '6' },
    { label: 'Item 7', value: '7' },
    { label: 'Item 8', value: '8' },
  ];

  const LoadCity = async () => {
    ZCommon.ShowLoading(true);
    setCityList([]);
    const params = {
      Id: 0,
      Type: 'City',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (
      response &&
      response.UnitCombo?.length &&
      response.UnitCombo[0]?.UnitComboList.length
    ) {
      const arr = response.UnitCombo[0].UnitComboList;
      setCityList(arr);
      if (arr.length === 1) {
        setSelectCity(arr[0]);
        BaseUnitTag.City = arr[0];
        LoadArea(arr[0].BId);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadArea = async id => {
    ZCommon.ShowLoading(true);
    const params = {
      Id: id,
      Type: 'Area',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (
      response &&
      response.UnitCombo?.length &&
      response.UnitCombo[0]?.UnitComboList.length
    ) {
      const arr = response.UnitCombo[0].UnitComboList;

      setAreaList(arr);
      if (arr.length === 1) {
        setSelectArea(arr[0]);
        BaseUnitTag.Area = arr[0];
        LoadLocality(arr[0].BId);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadLocality = async id => {
    setLocalityList([]);
    setSelectLocality({});
    setLocality('');

    setZoneGroup([]);
    setSelectZoneGroup({});
    setBuildingGroup('');

    setBuildingList([]);
    setSelectBuilding({});
    setBuilding('');

    setFloorList([]);
    setSelectFloor({});
    setSubStreet('');

    setVillaNo('');

    ZCommon.ShowLoading(true);
    const params = {
      Id: id,
      Type: 'Locality',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (
      response &&
      response.UnitCombo?.length &&
      response.UnitCombo[0]?.UnitComboList.length
    ) {
      const arr = response.UnitCombo[0].UnitComboList;
      setLocalityList(arr);
      if (arr.length === 1) {
        setSelectLocality(arr[0]);
        BaseUnitTag.Property = arr[0];
        setBuildingList(arr);
        setFloorList(arr);
        setZoneGroup(arr);
        setSelectZoneGroup(arr[0]);
        setSelectBuilding(arr[0]);
        setSelectFloor(arr[0]);
        setisBuildingGroup(true);
        setisLocality(true);
        setisBuilding(true);
        setisFloor(true);
      } else {
        setisBuildingGroup(false);
        setisLocality(false);
        setisBuilding(false);
        setisFloor(false);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadZoneGroup = async id => {
    setZoneGroup([]);
    setSelectZoneGroup({});
    setBuildingGroup('');

    setBuildingList([]);
    setSelectBuilding({});
    setBuilding('');

    setFloorList([]);
    setSelectFloor({});
    setSubStreet('');

    setVillaNo('');

    ZCommon.ShowLoading(true);
    const params = {
      Id: id,
      Type: 'ZoneGroup',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (
      response &&
      response.UnitCombo?.length &&
      response.UnitCombo[0]?.UnitComboList.length
    ) {
      const arr = response.UnitCombo[0].UnitComboList;
      setZoneGroup(arr);
      if (arr.length === 1) {
        setBuildingList(arr);
        setFloorList(arr);

        setSelectZoneGroup(arr[0]); // zone group
        setSelectBuilding(arr[0]); //zone
        setSelectFloor(arr[0]); //sub zone

        setisBuildingGroup(true);
        setisBuilding(true);
        setisFloor(true);
      } else {
        setisBuildingGroup(false);
        setisBuilding(false);
        setisFloor(false);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadZoneByZoneGroup = async id => {
    setBuildingList([]);
    setSelectBuilding({});
    setBuilding('');

    setFloorList([]);
    setSelectFloor({});
    setSubStreet('');

    setVillaNo('');
    const params = {
      Id: id,
      Type: 'ZoneByZoneGroup',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (
      response &&
      response.UnitCombo?.length &&
      response.UnitCombo[0]?.UnitComboList.length
    ) {
      const arr = response.UnitCombo[0].UnitComboList;
      setBuildingList(arr);
      if (arr.length === 1) {
        setFloorList(arr);
        setSelectBuilding(arr[0]); //zone
        setSelectFloor(arr[0]); //sub zone
        setisBuilding(true);
        setisFloor(true);
      } else {
        setisBuilding(false);
        setisFloor(false);
      }
    }
    // ZCommon.ShowLoading(false);
  };

  const LoadStreet = async id => {
    setBuildingList([]);
    setSelectBuilding({});
    setBuilding('');

    setFloorList([]);
    setSelectFloor({});
    setSubStreet('');

    setVillaNo('');
    ZCommon.ShowLoading(true);
    const params = {
      Id: id,
      Type: 'Building',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (
      response &&
      response.UnitCombo?.length &&
      response.UnitCombo[0]?.UnitComboList.length
    ) {
      const arr = response.UnitCombo[0].UnitComboList;
      setBuildingList(arr);
      if (arr.length === 1) {
        setFloorList(arr);
        setSelectBuilding(arr[0]); //zone
        setSelectFloor(arr[0]); //sub zone
        setisBuilding(true);
        setisFloor(true);
      } else {
        setisBuilding(false);
        setisFloor(false);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadFloor = async id => {
    setFloorList([]);
    setSelectFloor({});
    setSubStreet('');

    setVillaNo('');
    ZCommon.ShowLoading(true);
    const params = {
      Id: id,
      Type: 'Floor',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (
      response &&
      response.UnitCombo?.length &&
      response.UnitCombo[0]?.UnitComboList.length
    ) {
      const arr = response.UnitCombo[0].UnitComboList;
      setFloorList(arr);
      if (arr.length === 1) {
        setSelectFloor(arr[0]); //sub zone
        setisFloor(true);
      } else {
        setisFloor(false);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadOccupancy = async () => {
    //  ZCommon.ShowLoading(true)
    const params = {
      Id: 0,
      Type: 'Occupancy',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (
      response &&
      response.UnitCombo?.length &&
      response.UnitCombo[0]?.UnitComboList.length
    ) {
      const arr = response.UnitCombo[0].UnitComboList;
      setOccupancyList(arr);
    }
    //ZCommon.ShowLoading(false)
  };

  /* Functional Type */
  const LoadFunctionalType = async Id => {
    // ZCommon.ShowLoading(true)
    const params = {
      BaseUnitId: Id,
    };
    const response = await apiFunctionalType(params);
    if (response && response.FunctionalType.length) {
      const arr = response.FunctionalType;
      setFunctionalType(arr);
    }

    // ZCommon.ShowLoading(false)
  };

  const LoadUnitType = async id => {
    ZCommon.ShowLoading(true);
    const params = {
      Id: id,
      Type: 'BusinessSubType',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (
      response &&
      response.UnitCombo?.length &&
      response.UnitCombo[0]?.UnitComboList.length
    ) {
      const arr = response.UnitCombo[0].UnitComboList;
      setUnitTypeList(arr);
    }

    ZCommon.ShowLoading(false);
  };

  const LoadUnitSizeType = async id => {
    ZCommon.ShowLoading(true);
    const params = {
      Id: id,
      Type: 'BaseUnitSize',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (
      response &&
      response.UnitCombo?.length &&
      response.UnitCombo[0]?.UnitComboList.length
    ) {
      const arr = response.UnitCombo[0].UnitComboList;
      setUnitSizeTypeList(arr);
    }
    ZCommon.ShowLoading(false);
  };

  const onSuccess = code => {
    ZConsole('Scanned Code Data ' + code);

    let scanCode = code;
    setResult(code);
    setScan(false);
    setScanCode(code);
  };

  const Success = () => {
    return (
      <View>
        <ZText>Success</ZText>
      </View>
    );
  };

  /* initials the APi Call */
  const PageData = async () => {
    /* Location */
    const isLatitudeValid = isValidLatitude(Config.latitude);
    // if (!isNullOrEmpty(Config.latitude) || !isNaN(Config.latitude)) {
    if (isLatitudeValid === true) {
      setShowMap(true);
      setRegion({
        latitude: parseFloat(Config.latitude),
        longitude: parseFloat(Config.longitude),
      });
    } /*  else {
      setShowMap(true)
      setRegion({
        latitude: parseFloat(Config.latitude),
        longitude: parseFloat(Config.longitude),
      })
    } */

    await LoadCity();
    await LoadOccupancy();
    //  await LoadUnitType()
    //await LoadFunctionalType()
    await LoadFunctionalType('0');
    await loadBUCriticality();
    // await LoadLocationLevel();
  };

  const handleChange = text => {
    if (text === '' || Config.decimalRegex.test(text)) {
      setTotAreaSQT(text);
    }
  };

  /* 
          
          RequiredInCSR  - Its a default One - Core Module its passing as TRUE
        Radius - Its display non in core module -> "" string is okay 
        FromLocationRegister  - - Its a default One - Core Module its passing as TRUE
        CriticalityId - From dropdown Criticality
        BaseUnitBarCode  - Its a optional param - "" string is okay
        BaseUnitQRCode - Its a optional param - "" string is okay
        RFID - Its a optional param - "" string is okay
        BLE  - Its a optional param - "" string is okay
        BaseUnitBarCodeTxt - Its a optional param - "" string is okay
        RFIDTxt - Its a optional param - "" string is okay
        BLETxt  - Its a optional param - "" string is okay
        ScopeTypeId - Its a optional param - 1 as default value passing
        IncludeinSoftService - default false
        ExtRefCode - Its a optional param - "" string is okay
        IsPhotoRestricted   - Its a default One - Core Module its passing as false
        ACUnitId- Its a optional param -0 is okay
        IsVirtual- Its a optional param -0 is okay
          */
  const Validation = async () => {
    if (!selectCity || !checkValidString(selectCity.BId)) {
      ZCommon.ShowSnack('Please fill City!');
      return;
    }

    if (!selectArea || !checkValidString(selectArea.BId)) {
      ZCommon.ShowSnack('Please fill Area ');
      return;
    }

    if (selectLocality.BId === '0') {
      if (!checkValidString(locality)) {
        ZCommon.ShowSnack('Please Enter Facility / Property !');
        return;
      }
    } else {
      if (!selectLocality || !checkValidString(selectLocality.BId)) {
        ZCommon.ShowSnack('Please Enter Facility / Property !');
        return;
      }
    }

    if (Config.CompanyType === 'FMD') {
      if (selectZoneGroup.BId === '0') {
        if (!checkValidString(buildingGroup)) {
          ZCommon.ShowSnack('Please Enter Zone Group !');
          return;
        }
      } else {
        if (!selectZoneGroup || !checkValidString(selectZoneGroup.BId)) {
          ZCommon.ShowSnack('Please fill Zone Group !');
          return;
        }
      }
    }

    if (selectBuilding.BId === '0') {
      if (!checkValidString(building)) {
        ZCommon.ShowSnack('Please Enter Zone !');
        return;
      }
    } else {
      if (!selectBuilding || !checkValidString(selectBuilding.BId)) {
        ZCommon.ShowSnack('Please fill Zone !');
        return;
      }
    }

    if (selectFloor.BId === '0') {
      if (!checkValidString(subStreet)) {
        ZCommon.ShowSnack('Please Enter Subzone !');
        return;
      }
    } else {
      if (!selectFloor || !checkValidString(selectFloor.BId)) {
        ZCommon.ShowSnack('Please fill Subzone !');
        return;
      }
    }

    /*   if (!selectBaseUnit || !checkValidString(selectBaseUnit.BaseUnitId)) {
        ZCommon.ShowSnack('Please fill Base Unit !')
        return
      }
   */
    if (!checkValidString(villano)) {
      ZCommon.ShowSnack('Please fill Office / Apt no. or name');
      return;
    }

    if (
      !selectFunctionType ||
      !checkValidString(selectFunctionType.BusinessTypeId)
    ) {
      ZCommon.ShowSnack('Please fill Functional Type !');
      return;
    }

    if (!selectUnitType || !checkValidString(selectUnitType.BId)) {
      ZCommon.ShowSnack('Please fill Functional Sub Type !');
      return;
    }

    if (Object.keys(selectCriticality).length == 0) {
      ZCommon.ShowSnack('Please fill Criticality !');
      return;
    }

    await SaveBaseunitFrom();
  };

  const SaveBaseunitFrom = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      Id: 0,
      AreaId: selectArea.BId,
      PropertyId: selectLocality.BId,
      ZoneGroupId: selectZoneGroup.BId,
      ZoneId: selectBuilding.BId,
      SubZoneId: selectFloor.BId,
      BaseUnitName: villano, // base unit
      Locality: locality, // property
      BuildingNameGroup: buildingGroup, // zone Group  -->
      BuildingName: building, // zone
      Street: subStreet, // sub zone
      BusinessSubTypeId: selectUnitType.BId, //Functional Sub Type
      UnitSizeId: selectUnitSizeType.BId,
      CriticalityId: selectCriticality.Id,
      IsRentable: isCheckedTenant ? 'True' : 'False',
      IsPermitRequired: isCheckedPermit ? 'True' : 'False',
      TotalSQFT: !isNullOrEmpty(totAreaSQT)
        ? totAreaSQT.replace(/\n/g, ' ')
        : totAreaSQT,
      Notes: !isNullOrEmpty(remark) ? remark.replace(/\n/g, ' ') : remark,
      LandMark: landMark,
      Makanino: makani,
      Latitude: !isNullOrEmpty(region?.latitude.toString())
        ? region.latitude.toString()
        : '',
      Longitude: !isNullOrEmpty(region?.longitude.toString())
        ? region.longitude.toString()
        : '',
      OccupancyId: !isNullOrEmpty(selectOccupancy?.BId)
        ? selectOccupancy.BId
        : '0',
      BaseUnitCode: '',
      BaseUnitQrCode: ScanCode, // Baseunit Tag Code
    };

    ZConsole('Baseunit Creation param ', params);

    const response = await apiCreateBaseUnit(params);
    if (response && response?.Status === '1') {
      setSuccessModel(true);
      // navigation.pop();
      ZCommon.ShowSnack('Base Unit Create successfully');
    } else {
      ZCommon.ShowSnack(response?.Message);
    }

    ZCommon.ShowLoading(false);
  };

  const onMarkerDragEnd = e => {
    const newPosition = e.nativeEvent.coordinate;
    //setMarkerPosition(newPosition);
    ZConsole('Location Change ' + newPosition);
    setRegion(newPosition);
  };

  const LocationDetails = () => {
    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 15,
        }}
      >
        <View style={{}}>
          <MapView
            style={{
              marginHorizontal: 10,

              width: Config.devWidth,
              height: (Config.devHeight * 0.4) / 2,
            }}
            initialRegion={{
              latitude: parseFloat(Config.latitude), // Default latitude
              longitude: parseFloat(Config.longitude), // Default longitude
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
            />
          </MapView>
        </View>
      </View>
    );
  };

  /* ------- */

  const loadBUCriticality = async () => {
    const response = await apiAssetCriticality();
    if (response && response.AssetCriticality?.length) {
      setCriticality(response.AssetCriticality);
    }
  };

  const LoadLocationLevel = async () => {
    setLocation([]);

    const params = {};
    const response = await apiLocationLevel(params);
    if (response && response.Message === 'Success') {
      const arr = response.LocationLevel;
      let arrfilter = [];
      if (arr) {
        const defaultSelected = arr.find(
          item => item.DefaultSelected === 'True',
        );
        setLocation(arr);

        if (defaultSelected?.DefaultSelected === 'True') {
          setSelectLocation(defaultSelected);
          BaseUnitTag.ReportingLevel = defaultSelected;
          //   LocationLevelValidation(defaultSelected.Id);
        }
      }
    }
  };

  /*   const CheckBaseUnitCodeFMD = async (id) => {
    const params = {
      Baseunitid: id,
    };
    const response = await apiBaseUnitForFMD(params);
    if (response && response.BaseUnitDetails[0]?.BaseUnit?.length) {
      setAssetColor("red");
    } else {
      setResetEnable(true);
      setAssetColor("green");
    }
  }; */

  const CheckBaseUnitCode = async id => {
    const params = {
      Baseunitid: id,
    };

    const response = await apiScanBaseUnit(params);

    if (response && response.BaseUnitDetails[0]?.BaseUnit?.length) {
      setAssetColor('red');
    } else {
      setResetEnable(true);
      setAssetColor('green');
    }
  };

  const formPress = async () => {
    setScanCode('');

    /* setCustomerList([]);
    setLocation([]);
    setBuildingList([]);
    setzoneGroupList([]);
    setZone([]);
    setSubZone([]);
    setBaseUnit([]);
    setSubUnit([]);

    LoadClient(); */
  };

  useEffect(() => {
    if (ScanCode.length >= Config.DuplicateAssetVerifyLength) {
      const timeoutId = setTimeout(() => {
        CheckBaseUnitCode(ScanCode.trim());
      }, 500); // Adding a debounce of 500ms

      return () => clearTimeout(timeoutId);
    } else {
      // setEnableverify(false);
      setAssetColor('lightgray');
    }
  }, [ScanCode]);

  /* useEffect call */
  useEffect(() => {
    PageData();
  }, []);

  return (
    <Provider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.mainBackground,
        }}
      >
        {!scan && (
          <View
            style={{
              flex: 1,
              paddingHorizontal: 15,
              paddingVertical: 10,
            }}
          >
            <ScrollView
              nestedScrollEnabled={true}
              contentContainerStyle={{ flexGrow: 1 }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginVertical: 10,
                  marginBottom: 10,
                }}
              >
                <ZText
                  style={{
                    color: colors.button,
                    fontFamily: Config.font.regular,
                  }}
                >
                  Baseunit Tag code Search
                </ZText>
                {/* <Ionicons
                  style={{ paddingLeft: 20 }}
                  name="search-outline"
                  size={20}
                  color={colors.button}
                /> */}
              </View>

              <View style={{ flexDirection: 'row' }}>
                <View style={{ flex: 1 }}>
                  <TextInput
                    style={{
                      backgroundColor: colors.textbackgroundclr,
                      color: colors.black,
                      height: 45,
                      paddingHorizontal: 8,
                      borderWidth: 1,

                      borderRadius: 5,
                      borderColor: assetColor,
                      fontFamily: Config.font.regular,
                    }}
                    onChangeText={setScanCode}
                    placeholderStyle={{
                      color: colors.text2,
                      fontSize: 13,
                      fontFamily: Config.font.light_hair_italic,
                    }}
                    placeholder={'Baseunit Tag code Search'}
                    value={ScanCode}
                    placeholderTextColor={colors.placeholdertxt1}
                  />
                </View>
                <View
                  style={{
                    justifyContent: 'center',
                    marginLeft: 10,
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                    }}
                  >
                    <TouchableOpacity
                      disabled={true}
                      style={{
                        padding: 5,
                        borderWidth: 1,
                        borderColor: colors.borderclr,
                        backgroundColor:
                          assetColor === 'lightgray'
                            ? colors.bgColor
                            : assetColor,
                        borderRadius: 5,
                        height: 45,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons
                        name={
                          assetColor === 'green'
                            ? 'checkmark-outline'
                            : 'close-outline'
                        }
                        size={30}
                        color={colors.white}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{
                        padding: 5,
                        borderWidth: 1,
                        borderColor: colors.borderclr,
                        borderRadius: 5,
                        // marginTop: 43,
                        marginLeft: 5,
                        height: 45,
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
                        size={30}
                        color={colors.button}
                      />
                    </TouchableOpacity>
                    {resetEnable ? (
                      <TouchableOpacity
                        style={{
                          padding: 5,
                          borderWidth: 1,
                          borderColor: colors.borderclr,
                          borderRadius: 5,
                          marginLeft: 5,
                          // marginTop: 43,
                          height: 45,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                        onPress={async () => {
                          formPress();
                        }}
                      >
                        <Ionicons
                          name="refresh-outline"
                          size={30}
                          color={colors.button}
                        />
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              </View>

              <ZFormField
                mt={5}
                label={'City'}
                mandatory={true}
                mb={5}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    search
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    labelField="Name"
                    searchField="Name"
                    valueField="BId"
                    placeholder={'Select City'}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    data={cityList}
                    value={selectCity.BId}
                    onChange={item => {
                      BaseUnitTag.City = item;
                      LoadArea(item.BId);
                      setSelectCity(item);
                    }}
                  />
                }
              />

              <ZFormField
                label={'Area'}
                mandatory={true}
                mb={5}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    search
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    labelField="Name"
                    searchField="Name"
                    valueField="BId"
                    placeholder={'Select Area'}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    data={areaList}
                    value={selectArea.BId}
                    onChange={item => {
                      BaseUnitTag.Area = item;
                      LoadLocality(item.BId);

                      setSelectArea(item);
                    }}
                  />
                }
              />

              {/*  
             <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 5,
                }}
              >
                <ZText
                  style={{
                    color: colors.button,
                    fontFamily: Config.font.regular,
                  }}
                >
                  Location Level{" "}
                  <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText>
                </ZText>
              </View>
              <Dropdown
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
                style={styles.dropdown}
                search
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                labelField="LocationType"
                searchField="LocationType"
                valueField="Id"
                placeholder={"Select Location Level"}
                data={location}
                value={selectLocation.Id}
                onChange={(item) => {}}
              /> */}

              {/* Property */}
              <ZFormField
                label={'Facility / Property'}
                mandatory={true}
                mb={5}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    search
                    data={localityList}
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    labelField="Name"
                    searchField="Name"
                    valueField="BId"
                    placeholder={'Facility / Property'}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    value={selectLocality}
                    onChange={item => {
                      //  BaseUnit.LocalityBId = item.BId
                      BaseUnitTag.Property = item;
                      ZConsole('Locality ', item);

                      if (item.BId === '0') {
                        setBuildingList(localityList);
                        setFloorList(localityList);
                        setZoneGroup(localityList);

                        setSelectZoneGroup(item);
                        setSelectBuilding(item);
                        setSelectFloor(item);

                        setisBuildingGroup(true);
                        setisLocality(true);
                        setisBuilding(true);
                        setisFloor(true);
                      } else {
                        setisBuildingGroup(false);
                        setisLocality(false);
                        setisBuilding(false);
                        setisFloor(false);

                        if (Config.CompanyType === 'FMD') {
                          LoadZoneGroup(item.BId);
                        } else {
                          LoadStreet(item.BId);
                        }
                      }

                      setSelectLocality(item);
                    }}
                  />
                }
              />

              {isLocality ? (
                <ZFldTextBox
                  mb={5}
                  label={''}
                  mandatory={false}
                  onChangeText={txt => setLocality(txt)}
                  placeholder={'Property / Community'}
                  value={locality}
                  style={{
                    backgroundColor: colors.textbackgroundclr,
                    marginTop: -20,
                    color: colors.text1,
                  }}
                />
              ) : null}

              {/* Zone Group */}
              {Config.CompanyType === 'FMD' ? (
                <>
                  <ZFormField
                    label={'Zone Group'}
                    mandatory={true}
                    mb={5}
                    valueField={
                      <Dropdown
                        selectedTextStyle={styles.selectedStyle}
                        style={styles.dropdown}
                        search
                        inputSearchStyle={{
                          color: colors.text1,
                          fontFamily: Config.font.regular,
                        }}
                        labelField="Name"
                        searchField="Name"
                        valueField="BId"
                        placeholder={'Select Zone Group'}
                        placeholderStyle={styles.placeholderStyles}
                        itemTextStyle={{
                          color: colors.black,
                          fontFamily: Config.font.regular,
                        }}
                        searchPlaceholder="Search..."
                        data={zoneGroup}
                        value={selectZoneGroup}
                        onChange={item => {
                          if (item.BId === '0') {
                            setBuildingList(zoneGroup);
                            setFloorList(zoneGroup);

                            setSelectBuilding(item); //zone
                            setSelectFloor(item); //sub zone

                            setisBuildingGroup(true);

                            setisBuilding(true);
                            setisFloor(true);
                          } else {
                            setisBuildingGroup(false);

                            setisBuilding(false);
                            setisFloor(false);
                          }

                          setSelectZoneGroup(item); // zone group
                          LoadZoneByZoneGroup(item.BId);
                        }}
                      />
                    }
                  />
                  {isBuildingGroup ? (
                    <ZFldTextBox
                      mb={5}
                      label={''}
                      mandatory={false}
                      onChangeText={txt => setBuildingGroup(txt)}
                      placeholder={'Zone Group'}
                      value={buildingGroup}
                      style={{
                        backgroundColor: colors.textbackgroundclr,
                        marginTop: -20,
                        color: colors.text1,
                      }}
                    />
                  ) : null}
                </>
              ) : null}

              {/* Zone  */}
              <ZFormField
                label={'Zone'}
                mandatory={true}
                mb={5}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    search
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    labelField="Name"
                    searchField="Name"
                    valueField="BId"
                    placeholder={'Select Zone'}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    data={buildingList}
                    value={selectBuilding}
                    onChange={item => {
                      // BaseUnit.BuildingBId = item.BId
                      BaseUnitTag.Zone = item;
                      ZConsole('Building ', item);

                      if (item.BId === '0') {
                        setFloorList(localityList);
                        setSelectFloor(item);
                        setisBuilding(true);
                        setisFloor(true);
                      } else {
                        setisBuilding(false);
                        setisFloor(false);
                        LoadFloor(item.BId);
                      }
                      setSelectBuilding(item);
                    }}
                  />
                }
              />

              {isBuilding ? (
                <ZFldTextBox
                  mb={5}
                  label={''}
                  mandatory={false}
                  onChangeText={txt => setBuilding(txt)}
                  placeholder={'Building / Street'}
                  value={building}
                  style={{
                    backgroundColor: colors.textbackgroundclr,
                    marginTop: -20,
                    color: colors.text1,
                  }}
                />
              ) : null}

              {/* Sub Zone */}
              <ZFormField
                label={'Subzone'}
                mandatory={true}
                mb={5}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    search
                    labelField="Name"
                    searchField="Name"
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    valueField="BId"
                    placeholder={'Select Subzone'}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    data={floorList}
                    value={selectFloor}
                    onChange={item => {
                      //BaseUnit.SubStreetBId = item.BId
                      BaseUnitTag.SubZone = item;
                      setSelectFloor(item);

                      if (item.BId === '0') {
                        setisFloor(true);
                      } else {
                        setisFloor(false);
                      }

                      //   LoadBaseUnit(item.BId)

                      /*  item.BId === '0' ? null : (BaseUnit.SubStreetBId = item.BId), null
                      setSelectFloor(item) */
                    }}
                  />
                }
              />

              {isFloor ? (
                <ZFldTextBox
                  mb={5}
                  label={''}
                  mandatory={false}
                  onChangeText={txt => setSubStreet(txt)}
                  placeholder={'Subzone'}
                  value={subStreet}
                  style={{
                    backgroundColor: colors.textbackgroundclr,
                    marginTop: -20,
                    color: colors.text1,
                  }}
                />
              ) : null}

              <ZFldTextBox
                mb={5}
                label={'Baseunit Name'}
                mandatory={true}
                onChangeText={txt => setVillaNo(txt)}
                placeholder={'Office / Apt no. or name'}
                value={villano}
                style={{
                  backgroundColor: colors.textbackgroundclr,
                  color: colors.text1,
                }}
              />

              <ZFldTextBox2
                mt={5}
                label={'Baseunit Remarks'}
                mandatory={false}
                onChangeText={txt => setRemark(txt)}
                placeholder={'Baseunit Remarks'}
                value={remark}
                style={{
                  backgroundColor: colors.textbackgroundclr,
                  color: colors.text1,
                }}
              />

              <ZFormField
                label={'Functional  Type'}
                mandatory={true}
                mb={5}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    search
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    labelField="BusinessTypeName"
                    searchField="BusinessTypeName"
                    valueField="BusinessTypeId"
                    placeholder={'Functional Type'}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    data={functionalType}
                    value={selectFunctionType}
                    onChange={item => {
                      BaseUnitTag.FunctionalType = item;
                      setSelectFunctionType(item);
                      LoadUnitType(item.BusinessTypeId);
                    }}
                  />
                }
              />

              <ZFormField
                label={'Functional Sub Type'}
                mandatory={true}
                mb={5}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    search
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    labelField="Name"
                    searchField="Name"
                    valueField="BId"
                    placeholder={'Functional Sub Type'}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    data={unitTypeList}
                    value={selectUnitType}
                    onChange={item => {
                      BaseUnitTag.FunctionalSubType = item;
                      setSelectUnitType(item);
                      LoadUnitSizeType(item.BId);
                    }}
                  />
                }
              />

              <ZFormField
                label={'Unit Size Type'}
                mandatory={false}
                mb={5}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    search
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    labelField="Name"
                    searchField="Name"
                    valueField="BId"
                    placeholder={'Unit Size Type'}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    data={unitSizeTypeList}
                    value={selectUnitSizeType.BId}
                    onChange={item => {
                      BaseUnitTag.UnitSizeType = item;
                      setSelectUnitSizeType(item);
                    }}
                  />
                }
              />

              <ZFormField
                label={'Criticality'}
                mandatory={true}
                mb={5}
                valueField={
                  <Dropdown
                    selectedTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                      fontSize: 13,
                    }}
                    style={styles.dropdown}
                    //search
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    labelField="AssetCriticality"
                    searchField="AssetCriticality"
                    valueField="Id"
                    placeholder={'Select Criticality'}
                    data={criticality}
                    value={selectCriticality}
                    onChange={item => {
                      setSelectCriticality(item);
                    }}
                  />
                }
              />

              <ZFormField
                label={'Occupiable'}
                mandatory={false}
                mb={5}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    search
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    labelField="Name"
                    searchField="Name"
                    valueField="BId"
                    placeholder={'Occupiable'}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    data={occupancyList}
                    value={selectOccupancy.BId}
                    onChange={item => {
                      BaseUnitTag.Occupiable = item;
                      setSelectOccupancy(item);
                    }}
                  />
                }
              />

              <View style={{ flexDirection: 'row', marginVertical: 5 }}>
                <ZText
                  style={{
                    color: colors.black + 'df',
                    fontSize: 16,
                  }}
                >
                  Total Area{' '}
                  <ZText
                    style={{
                      color: colors.black + 'df',
                      fontSize: 11,
                    }}
                  >
                    (SQFT)
                  </ZText>
                </ZText>
              </View>

              <TextInput
                style={{
                  backgroundColor: colors.textbackgroundclr,
                  color: colors.black,
                  height: 40,
                  paddingHorizontal: 8,
                  borderWidth: 0.5,

                  borderRadius: 5,
                  borderColor: colors.borderclr,
                  fontFamily: Config.font.regular,
                }}
                keyboard={'numeric'}
                max={20}
                onChangeText={text => handleChange(text)}
                placeholderStyle={{
                  color: colors.text1,
                  fontSize: 13,
                  fontFamily: Config.font.light_hair_italic,
                }}
                placeholder={'Total Area'}
                value={totAreaSQT}
                placeholderTextColor={colors.placeholdertxt1}
              />
              <ZText style={{ marginVertical: 10 }}>Others</ZText>
              <TouchableOpacity style={{}} onPress={handlePressPermit}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Icon
                    name={
                      isCheckedPermit
                        ? 'checkbox-marked-outline'
                        : 'checkbox-blank-outline'
                    }
                    size={25}
                    color={isCheckedPermit ? 'green' : 'gray'}
                  />
                  <ZText
                    //color2="t2"
                    style={{
                      fontSize: 14,
                      //fontWeight: "400",
                      paddingLeft: 10,
                      // color: colors.black
                    }}
                  >
                    Permit Required
                  </ZText>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={{}} onPress={handlePressTenant}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Icon
                    name={
                      isCheckedTenant
                        ? 'checkbox-marked-outline'
                        : 'checkbox-blank-outline'
                    }
                    size={25}
                    color={isCheckedTenant ? 'green' : 'gray'}
                  />
                  <ZText
                    //color2="t2"
                    style={{
                      fontSize: 14,
                      //fontWeight: "400",
                      paddingLeft: 10,
                      // color: colors.black
                    }}
                  >
                    Tenantable Unit
                  </ZText>
                </View>
              </TouchableOpacity>

              <ZFldTextBox
                mt={10}
                mb={5}
                label={'Landmark'}
                mandatory={false}
                onChangeText={txt => setLandMark(txt)}
                placeholder={'Landmark'}
                value={landMark}
                style={{
                  backgroundColor: colors.textbackgroundclr,
                  color: colors.text1,
                }}
              />

              <ZFldTextBox
                mb={20}
                label={'Makani #'}
                mandatory={false}
                onChangeText={txt => setMakani(txt)}
                placeholder={'Makani'}
                value={makani}
                style={{
                  backgroundColor: colors.textbackgroundclr,
                  color: colors.text1,
                }}
              />

              {/*   <LocationDetails /> */}

              {showMap ? (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingHorizontal: 15,
                  }}
                >
                  <View style={{}}>
                    <MapView
                      style={{
                        marginHorizontal: 10,
                        width: Config.devWidth,
                        height: (Config.devHeight * 0.4) / 2,
                      }}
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
                      />
                    </MapView>
                  </View>
                </View>
              ) : null}
            </ScrollView>
            <SeperatorLine
              style={{ marginHorizontal: -15, marginVertical: 10 }}
            />
            <View style={{ paddingBottom: insets.bottom }}>
              <ZAppButton
                style={{ marginVertical: 10 }}
                caption={'Submit'}
                onPress={() => {
                  Validation();
                }}
              />
            </View>

            <Portal>
              <Modal
                style={{ justifyContent: 'center', alignItems: 'center' }}
                visible={successModel}
              >
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 20,
                    paddingHorizontal: 15,
                    borderRadius: 20,
                    marginHorizontal: 10,
                  }}
                >
                  <ZText
                    style={{
                      paddingVertical: 10,
                      paddingHorizontal: 5,
                      fontSize: 18,
                      fontWeight: 'bold',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    Baseunit Create Successfully
                  </ZText>
                  <View style={{ alignItems: 'center', marginVertical: 15 }}>
                    <ZAppButton
                      style={{ width: '40%' }}
                      caption={'Ok'}
                      onPress={() => {
                        setSuccessModel(!successModel), navigation.pop();
                      }}
                    />
                  </View>
                </View>
              </Modal>
            </Portal>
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

                onSuccess(data.value);
              }}
              onClose={() => setScan(false)}
            />
          </View>
        )}
      </View>
    </Provider>
  );
};
const styles = StyleSheet.create({
  dropdown: {
    // marginVertical: 3,
    height: 45,
    borderColor: 'silver',
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: 'red',
    fontFamily: Config.font.regular,
  },
  buttonText: {
    fontSize: 21,
    fontWeight: 'bold',
    color: 'white',
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
    fontFamily: Config.font.light_hair_italic,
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
  selectedStyle: {
    color: colors.black,
    fontFamily: Config.font.regular,
  },
});
