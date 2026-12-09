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
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import {
  ZConsole,
  ZCommon,
  checkValidString,
  isNullOrEmpty,
} from '@/Services/zFunctions';
import { Dropdown } from 'react-native-element-dropdown';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ZAppButton,
  ZFormField,
  SeperatorLine,
  ZFldTextBox,
  ZFldTextBox2,
} from '@/Components/appComps';
import {
  apiGetBaseUnitCombo,
  apiFunctionalType,
  apiUpdateBaseUnitCode,
  apiBaseUnitQRValidate,
  apiAssetCriticality,
  apiLocationLevel,
  apiScanBaseUnit,
} from '@/Services/getDBData';
import BaseUnitTag from './BaseUnitTag';

import AntDesigns from 'react-native-vector-icons/AntDesign';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import BarcodeQrScanner from '../QRScannerVesion';

export default TagBaseUnit = props => {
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
  const [floorList, setFloorList] = useState([]);
  const [selectFloor, setSelectFloor] = useState({});
  const [remark, setRemark] = useState('');
  const [landMark, setLandMark] = useState('');
  const [occupancyList, setOccupancyList] = useState([]);
  const [selectOccupancy, setSelectOccupancy] = useState({});
  const [unitTypeList, setUnitTypeList] = useState([]);
  const [selectUnitType, setSelectUnitType] = useState({});

  const [zoneGroup, setZoneGroup] = useState([]);
  const [selectZoneGroup, setSelectZoneGroup] = useState({});

  const [unitSizeTypeList, setUnitSizeTypeList] = useState([]);
  const [selectUnitSizeType, setSelectUnitSizeType] = useState({});
  const [makani, setMakani] = useState('');
  const [locality, setLocality] = useState('');
  const [building, setBuilding] = useState('');
  const [subStreet, setSubStreet] = useState('');

  const [isLocality, setisLocality] = useState(false);
  const [isBuilding, setisBuilding] = useState(false);
  const [isFloor, setisFloor] = useState(false);

  const [functionalType, setFunctionalType] = useState([]);
  const [selectFunctionType, setSelectFunctionType] = useState({});

  const [baseUnit, setBaseUnit] = useState([]);
  const [selectBaseUnit, setSelectBaseUnit] = useState({});

  const [isBuildingGroup, setisBuildingGroup] = useState(false);

  const [criticality, setCriticality] = useState([]);
  const [selectCriticality, setSelectCriticality] = useState({});

  const [totAreaSQT, setTotAreaSQT] = useState('');

  const [isCheckedPermit, setIsCheckedPermit] = useState(false);
  const [isCheckedTenant, setIsCheckedTenant] = useState(false);

  const [location, setLocation] = useState([]);
  const [selectLocation, setSelectLocation] = useState({});

  const [propertyEnable, setPropertyEnable] = useState(true);
  const [zoneGroupEnable, setZoneGroupEnable] = useState(true);
  const [zoneEnable, setZoneEnable] = useState(true);
  const [subZoneEnable, setsubZoneEnable] = useState(true);
  const [baseUnitEnable, setBaseUnitEnable] = useState(true);
  const [subUnitEnable, setSubUnitEnable] = useState(false);
  const [resetEnable, setResetEnable] = useState(false);
  const [assetColor, setAssetColor] = useState('lightgray');

  const handlePressTenant = () => {
    setIsCheckedTenant(!isCheckedTenant);
  };
  const handlePressPermit = () => {
    setIsCheckedPermit(!isCheckedPermit);
  };

  /* Bar or QR Scanner  */
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();

  const [ScanCode, setScanCode] = useState('');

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
        await LoadLocationLevel();
        await LoadLocality(arr[0].BId);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadLocationLevel = async () => {
    setLocation([]);

    const params = {};
    const response = await apiLocationLevel(params);
    if (response && response.Message === 'Success') {
      const arr = response.LocationLevel;

      if (arr) {
        const defaultSelected = arr.find(
          item => item.DefaultSelected === 'True',
        );
        setLocation(arr);

        if (defaultSelected?.DefaultSelected === 'True') {
          setSelectLocation(defaultSelected);
          BaseUnitTag.ReportingLevel = defaultSelected;
          LocationLevelValidation(defaultSelected.Id);
        }
      }
    }
  };

  /* Property */
  const LoadLocality = async id => {
    setLocalityList([]);
    setSelectLocality({});

    setZoneGroup([]);
    setSelectZoneGroup({});

    setBuildingList([]);
    setSelectBuilding({});

    setFloorList([]);
    setSelectFloor({});

    setBaseUnit([]);
    setSelectBaseUnit({});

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
      const arr2 = arr.filter(item => item.Name !== 'Other');

      setLocalityList(arr2);
      if (arr2.length === 1) {
        setSelectLocality(arr2[0]);

        if (Config.CompanyType === 'FMD') {
          LoadZoneGroup(arr2[0].BId);
        } else {
          LoadStreet(arr2[0].BId);
        }
      }
    }
    ZCommon.ShowLoading(false);
  };

  /* Zone Group */
  const LoadZoneGroup = async id => {
    setZoneGroup([]);
    setSelectZoneGroup({});

    setBuildingList([]);
    setSelectBuilding({});

    setFloorList([]);
    setSelectFloor({});

    setBaseUnit([]);
    setSelectBaseUnit({});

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
      const arr2 = arr.filter(item => item.Name !== 'Other');
      setZoneGroup(arr2);
      if (arr2.length === 1) {
        setSelectZoneGroup(arr2[0]); // zone group
        await LoadZoneByZoneGroup(arr2[0].BId);
      }
    }
    ZCommon.ShowLoading(false);
  };

  /* Zone FMD */
  const LoadZoneByZoneGroup = async id => {
    setBuildingList([]);
    setSelectBuilding({});

    setFloorList([]);
    setSelectFloor({});

    setBaseUnit([]);
    setSelectBaseUnit({});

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
      const arr2 = arr.filter(item => item.Name !== 'Other');
      setBuildingList(arr2);
      if (arr2.length === 1) {
        setSelectBuilding(arr2[0]);
        await LoadFloor(arr2[0].BId);
      }
    }
    // ZCommon.ShowLoading(false);
  };

  /* FMC Zone */
  const LoadStreet = async id => {
    setBuildingList([]);
    setSelectBuilding({});

    setFloorList([]);
    setSelectFloor({});

    setBaseUnit([]);
    setSelectBaseUnit({});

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
      const arr2 = arr.filter(item => item.Name !== 'Other');
      setBuildingList(arr2);
      if (arr2.length === 1) {
        setSelectBuilding(arr2[0]);
        await LoadFloor(arr2[0].BId);
      }
    }
    ZCommon.ShowLoading(false);
  };

  /* SubZone */
  const LoadFloor = async id => {
    setFloorList([]);
    setSelectFloor({});

    setBaseUnit([]);
    setSelectBaseUnit({});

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
      const arr2 = arr.filter(item => item.Name !== 'Other');
      setFloorList(arr2);
      if (arr2.length === 1) {
        setSelectFloor(arr2[0]);
        LoadBaseUnit(arr2[0].BId);
      }
    }
    ZCommon.ShowLoading(false);
  };

  /* Baseunit */
  const LoadBaseUnit = async id => {
    ZCommon.ShowLoading(true);
    const params = {
      SubZoneId: id,
      IsHIM: false,
    };
    const response = await apiBaseUnitQRValidate(params);
    if (
      response &&
      response.BaseUnitQRValidates[0]?.BaseUnitQRValidate?.length
    ) {
      const arr = response.BaseUnitQRValidates[0].BaseUnitQRValidate;
      if (arr) {
        setBaseUnit(arr);
        if (arr.length === 1) {
          const item = arr[0];
          BaseUnitTag.BaseUnit = item;
          setSelectBaseUnit(arr[0]);

          LoadFunctionalType(item.BaseUnitId);

          BaseUnitTag.FunctionalSubType = {
            BusinessTypeCode: item.BusinessTypeCode,
            BusinessTypeId: item.BusinessTypeId,
            BusinessTypeName: item.BusinessTypeName,
          };
          setSelectFunctionType({
            BusinessTypeCode: item.BusinessTypeCode,
            BusinessTypeId: item.BusinessTypeId,
            BusinessTypeName: item.BusinessTypeName,
          });
          LoadUnitType(item.BusinessTypeId);

          BaseUnitTag.FunctionalType = {
            BId: item.BusinessSubTypeId,
            Name: item.BusinessSubTypeName,
          };

          setSelectUnitType({
            BId: item.BusinessSubTypeId,
            Name: item.BusinessSubTypeName,
          });

          BaseUnitTag.Criticality = {
            AssetCriticality: item.CriticalityTypeName,
            Id: item.CriticalityId,
          };

          BaseUnitTag.Occupiable = {
            BId: item.OccupancyTypeId,
            Name: item.OccupancyTypeName,
          };

          setSelectOccupancy(BaseUnitTag.Occupiable);
          setLandMark(item.Landmark);
          setMakani(item.MakaniNo);
          setSelectCriticality(BaseUnitTag.Criticality);
          setTotAreaSQT(item.TotalSQFT);
          setIsCheckedPermit(item.IsPermitRequired === 'True' ? true : false);
          setIsCheckedTenant(item.IsRentable === 'True' ? true : false);

          LoadUnitSizeType(item.BusinessSubTypeId);
        }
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

  const UpdateBaseUnitCode = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      BaseUnitId: BaseUnitTag.BaseUnit.BaseUnitId,
      BaseUnitCode: ScanCode,
      SubZoneId: BaseUnitTag.SubZone.BId,
      BusinessSubTypeId: BaseUnitTag.FunctionalSubType.BusinessTypeId,
      Notes: !isNullOrEmpty(remark) ? remark.replace(/\n/g, ' ') : remark,
      UnitSizeId: !isNullOrEmpty(BaseUnitTag.UnitSizeType.BId)
        ? BaseUnitTag.UnitSizeType.BId
        : '0',
      LandMark: landMark,
      MakaniNo: makani,
      OccupancyTypeId: !isNullOrEmpty(selectOccupancy.BId)
        ? selectOccupancy.BId
        : '0',
      AreaId: selectArea.BId,
      ZoneId: selectBuilding.BId,
      PropertyId: selectLocality.BId,
      // Latitude: Config.latitude,
      // Longitude: Config.longitude,
    };
    ZConsole('load', params);
    const response = await apiUpdateBaseUnitCode(params);
    ZConsole(response);

    // {"data":{"Error":null,"Message":"BaseUnit Updated Successfully.","Status":"1"}}
    if (response && response?.Status === '1') {
      //setSuccessModel(true)
      navigation.pop();
      ZCommon.ShowSnack(response?.Message);
    } else {
      ZCommon.ShowSnack(response?.Message);
    }

    ZCommon.ShowLoading(false);
  };

  const Success = () => {
    return (
      <View>
        <ZText>Success</ZText>
      </View>
    );
  };

  const loadBUCriticality = async () => {
    const response = await apiAssetCriticality();
    if (response && response.AssetCriticality?.length) {
      setCriticality(response.AssetCriticality);
    }
  };

  /* --------------------------------------- */
  /* FMD Validations */

  const all_level_check = () => {
    level_property();
    level_zoneGroup();
    level_zone();
    level_subZone();
    level_baseUnit();
  };
  const level_property = () => {
    setPropertyEnable(true);
  };

  const level_zoneGroup = () => {
    setZoneGroupEnable(true);
    //setSelectZoneGroup("");
  };

  const level_zone = () => {
    setZoneEnable(true);
    // setSelectZone("");
  };

  const level_subZone = () => {
    setsubZoneEnable(true);
    //  setSelectSubZone("");
  };

  const level_baseUnit = () => {
    setBaseUnitEnable(true);
    //setSelectBaseUnit("");
  };

  const disable_zone_group = () => {
    setZoneGroupEnable(false);
    BaseUnitTag.ZoneGroup = {
      BId: '0',
      Name: '',
    };
    setSelectZoneGroup(BaseUnitTag.ZoneGroup);
  };
  const disable_zone = () => {
    setZoneEnable(false);
    BaseUnitTag.Zone = {
      BId: '0',
      Name: '',
    };
    setSelectBuilding(BaseUnitTag.Zone);
  };

  const disable_sub_zone = () => {
    setsubZoneEnable(false);
    BaseUnitTag.SubZone = {
      BId: '0',
      Name: '',
    };
    setSelectFloor(BaseUnitTag.SubZone);
  };

  const disable_base_unit = () => {
    setBaseUnitEnable(false);
    BaseUnitTag.BaseUnit = {
      BId: '0',
      Name: '',
    };
    setSelectBaseUnit({
      BId: '0',
      Name: '',
    });
  };

  const LocationLevelValidation = level => {
    all_level_check();
    if (level === '1') {
      disable_zone_group();
      disable_zone();
      disable_sub_zone();
      disable_base_unit();
    } else if (level === '2') {
      disable_zone();
      disable_sub_zone();
      disable_base_unit();
    } else if (level === '3') {
      disable_sub_zone();
      disable_base_unit();
    } else if (level === '4') {
      disable_base_unit();
    }
  };

  /* --------------------------------------- */

  /* initials the APi Call */
  const PageData = async () => {
    await LoadCity();
    await LoadOccupancy();

    await loadBUCriticality();
    //  await LoadUnitType()
    //await LoadFunctionalType()

    if (!isNullOrEmpty(Config.latitude) || !isNaN(Config.latitude)) {
      setShowMap(true);
    }
  };

  const Validation = () => {
    if (!checkValidString(ScanCode)) {
      ZCommon.ShowSnack('Please fill Location Code !');
      return;
    }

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
        ZCommon.ShowSnack('Please Enter  Facility / Property !');
        return;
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

    if (!selectBaseUnit || !checkValidString(selectBaseUnit.BaseUnitId)) {
      ZCommon.ShowSnack('Please fill Baseunit !');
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

    /*   if (!checkValidString(villano)) {
        ZCommon.ShowSnack('Please fill Villa / Apt No !')
        return
      }
  
      if (!checkValidString(remark)) {
        ZCommon.ShowSnack('Please fill Unit Remarks !')
        return
      }
  
      if (!checkValidString(landMark)) {
        ZCommon.ShowSnack('Please fill LandMark !')
        return
      }
  
      if (!selectOccupancy || !checkValidString(selectOccupancy.BId)) {
        ZCommon.ShowSnack('Please fill Occupancy Type !')
        return
      } 
     
      if (!selectUnitSizeType || !checkValidString(selectUnitSizeType.BId)) {
        ZCommon.ShowSnack('Please fill Unit Size Type !')
        return
      }
  
      if (!checkValidString(makani)) {
        ZCommon.ShowSnack('Please fill Makani !')
        return
      } */

    // SubmitForm()
    UpdateBaseUnitCode();
  };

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
                  //marginVertical: 10,
                  marginBottom: 10,
                }}
              >
                <ZText
                  style={{
                    color: colors.button,
                    fontFamily: Config.font.regular,
                  }}
                >
                  Location Code{' '}
                  <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText>
                </ZText>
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
                    placeholder={'Location Code'}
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
                          setScanCode('');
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
                label={'City'}
                mandatory={true}
                mb={5}
                mt={5}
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
                      LoadLocationLevel();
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
                onChange={(item) => {
                  BaseUnitTag.ReportingLevel = item;
                  LocationLevelValidation(item.Id);
                }}
              /> */}

              {propertyEnable ? (
                <>
                  <ZFormField
                    label={'Facility / Property'}
                    mandatory={true}
                    mb={5}
                    mt={5}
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
                            setSelectBuilding(item);
                            setSelectFloor(item);
                            setisLocality(true);
                            setisBuilding(true);
                            setisFloor(true);
                          } else {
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
                      placeholder={'Facility / Property'}
                      value={locality}
                      style={{
                        backgroundColor: colors.textbackgroundclr,
                        marginTop: -20,
                        color: colors.text1,
                      }}
                    />
                  ) : null}
                </>
              ) : null}

              {zoneGroupEnable ? (
                Config.CompanyType === 'FMD' ? (
                  <>
                    <ZFormField
                      label={'Zone Group'}
                      mandatory={true}
                      mb={5}
                      mt={5}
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
                        onChangeText={txt => setBuilding(txt)}
                        placeholder={'Zone Group'}
                        value={building}
                        style={{
                          backgroundColor: colors.textbackgroundclr,
                          marginTop: -20,
                          color: colors.text1,
                        }}
                      />
                    ) : null}
                  </>
                ) : null
              ) : null}

              {zoneEnable ? (
                <>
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
                        placeholder={'Building / Street'}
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
                </>
              ) : null}

              {subZoneEnable ? (
                <>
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
                        placeholder={'Substreet / Floor'}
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

                          LoadBaseUnit(item.BId);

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
                      placeholder={'Substreet / Floor'}
                      value={subStreet}
                      style={{
                        backgroundColor: colors.textbackgroundclr,
                        marginTop: -20,
                        color: colors.text1,
                      }}
                    />
                  ) : null}
                </>
              ) : null}

              {baseUnitEnable ? (
                <ZFormField
                  mt={5}
                  label={'Baseunit'}
                  mandatory={true}
                  valueField={
                    <Dropdown
                      selectedTextStyle={styles.selectedStyle}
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
                      labelField="BaseUnitName"
                      searchField="BaseUnitName"
                      valueField="BaseUnitId"
                      placeholder={'Select Baseunit'}
                      data={baseUnit}
                      value={selectBaseUnit}
                      onChange={item => {
                        //BaseUnit.BaseUnit = item
                        BaseUnitTag.BaseUnit = item;

                        setSelectBaseUnit(item);
                        LoadFunctionalType(item.BaseUnitId);

                        BaseUnitTag.FunctionalSubType = {
                          BusinessTypeCode: item.BusinessTypeCode,
                          BusinessTypeId: item.BusinessTypeId,
                          BusinessTypeName: item.BusinessTypeName,
                        };
                        setSelectFunctionType({
                          BusinessTypeCode: item.BusinessTypeCode,
                          BusinessTypeId: item.BusinessTypeId,
                          BusinessTypeName: item.BusinessTypeName,
                        });
                        LoadUnitType(item.BusinessTypeId);

                        BaseUnitTag.FunctionalType = {
                          BId: item.BusinessSubTypeId,
                          Name: item.BusinessSubTypeName,
                        };

                        setSelectUnitType({
                          BId: item.BusinessSubTypeId,
                          Name: item.BusinessSubTypeName,
                        });

                        BaseUnitTag.Criticality = {
                          AssetCriticality: item.CriticalityTypeName,
                          Id: item.CriticalityId,
                        };

                        BaseUnitTag.Occupiable = {
                          BId: item.OccupancyTypeId,
                          Name: item.OccupancyTypeName,
                        };

                        setSelectOccupancy(BaseUnitTag.Occupiable);
                        setLandMark(item.Landmark);
                        setMakani(item.MakaniNo);
                        setSelectCriticality(BaseUnitTag.Criticality);
                        setTotAreaSQT(item.TotalSQFT);
                        setIsCheckedPermit(
                          item.IsPermitRequired === 'True' ? true : false,
                        );
                        setIsCheckedTenant(
                          item.IsRentable === 'True' ? true : false,
                        );

                        LoadUnitSizeType(item.BusinessSubTypeId);
                      }}
                    />
                  }
                />
              ) : null}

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
                      //   AddNewAssetFormFMD.Criticality = item;
                      setSelectCriticality(item);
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
                onChangeText={setTotAreaSQT}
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

              {/*   {showMap ?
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
                        draggable={true}
                        coordinate={region}
                        onDragEnd={(e) => e.nativeEvent.coordinate}
                      />
                    </MapView>
                  </View>
                </View>
                : null}
 */}
            </ScrollView>
            <SeperatorLine
              style={{ marginHorizontal: -15, marginVertical: 10 }}
            />
            <View style={{ paddingBottom: insets.bottom }}>
              <ZAppButton
                style={{ marginVertical: 10 }}
                caption={'Tag Baseunit'}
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
                      style={{ width: '20%' }}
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
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
    fontFamily: Config.font.regular,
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
  buttonText: {
    fontSize: 21,
    fontWeight: 'bold',
    color: 'white',
  },
  selectedStyle: {
    color: colors.black,
    fontFamily: Config.font.regular,
  },
});
