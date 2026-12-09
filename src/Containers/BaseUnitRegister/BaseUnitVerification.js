import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  Image,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import {
  SeperatorLine,
  ZAppButton,
  ZAppButton2,
  ZFldTextBox,
  ZFldTextBox2,
  ZFormField,
} from '@/Components/appComps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import {
  apiGetBaseUnitCombo,
  apiFunctionalType,
  apiGetBaseUnit,
  apiUpdateBaseUnitCode,
  apiAssetContract,
  apiGetAssetDetails,
  apiTagReplacement,
  apiEditLocationUpdate,
  apiBaseUnitQRValidate,
  apiAssetCriticality,
} from '@/Services/getDBData';
import {
  checkValidString,
  isNullOrEmpty,
  isValidLatitude,
  ZCommon,
  ZConsole,
} from '@/Services/zFunctions';
import BarcodeQrScanner from '../QRScannerVesion';
import { Dropdown } from 'react-native-element-dropdown';
import MapView, { Marker } from 'react-native-maps';
import { Modal, Portal, Provider } from 'react-native-paper';
import { SwipeListView } from 'react-native-swipe-list-view';
import Ionicons from 'react-native-vector-icons/Ionicons';
import BaseUnit from './BaseUnit';
import BaseUnitTag from './BaseUnitTag';
import AddNewAssetForm from '../AssetNew/AddNewAssetForm';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AntDesigns from 'react-native-vector-icons/AntDesign';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

let assetDetails = {};

let scanFrom;
let AssetID;

const icBaseVerification = require('@/Assets/Images/baseunit_verification.png');

export default BaseUnitVerification = props => {
  const { navigation } = props;
  const { baseUnitVerify } = props.route.params;
  const [loading, setLoading] = useState(true);
  const [showMap, setShowMap] = useState(false);
  const [region, setRegion] = useState({});
  const insets = useSafeAreaInsets();
  const [editBaseUnit, setEditBaseUnit] = useState(true);
  const [editTI, setEditTI] = useState(false);

  const [assetList, setAssetList] = useState([]);

  const [successModel, setSuccessModel] = useState(false);
  const [showTagReplace, setshowTagReplace] = useState(false);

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

  const [unitSubTypeList, setUnitSubTypeList] = useState([]);
  const [selectUnitSubType, setSelectSubUnitType] = useState({});

  const [baseUnit, setBaseUnit] = useState([]);
  const [selectBaseUnit, setSelectBaseUnit] = useState({});

  const [functionalType, setFunctionalType] = useState([]);
  const [selectFunctionType, setSelectFunctionType] = useState({});

  const [unitSizeTypeList, setUnitSizeTypeList] = useState([]);
  const [selectUnitSizeType, setSelectUnitSizeType] = useState({});
  const [makani, setMakani] = useState('');

  const [locality, setLocality] = useState('');
  const [building, setBuilding] = useState('');
  const [subStreet, setSubStreet] = useState('');

  const [isLocality, setisLocality] = useState(false);
  const [isBuilding, setisBuilding] = useState(false);
  const [isFloor, setisFloor] = useState(false);

  const [enableCode, setEnableCode] = useState(true);

  const [showScanLocation, setShowScanLocation] = useState(false);

  const [criticality, setCriticality] = useState([]);
  const [selectCriticality, setSelectCriticality] = useState({});

  const [totAreaSQT, setTotAreaSQT] = useState('');

  const [isCheckedPermit, setIsCheckedPermit] = useState(false);
  const [isCheckedTenant, setIsCheckedTenant] = useState(false);
  const [resetEnable, setResetEnable] = useState(false);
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
  const [ScanCodeNew, setScanCodeNew] = useState('');

  const [showScaned, setshowScaned] = useState(false);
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
    if (response && response.UnitCombo[0]?.UnitComboList?.length) {
      const arr = response.UnitCombo[0].UnitComboList;
      setCityList(arr);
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
    if (response && response.UnitCombo[0]?.UnitComboList?.length) {
      const arr = response.UnitCombo[0].UnitComboList;
      setAreaList(arr);
    }
    ZCommon.ShowLoading(false);
  };

  const LoadLocality = async id => {
    setSelectLocality([]);
    setSelectBuilding([]);
    setSelectFloor([]);
    ZCommon.ShowLoading(true);
    const params = {
      Id: id,
      Type: 'Locality',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (response && response.UnitCombo[0]?.UnitComboList?.length) {
      const arr = response.UnitCombo[0].UnitComboList;
      setLocalityList(arr);
    }
    ZCommon.ShowLoading(false);
  };

  const LoadStreet = async id => {
    setSelectBuilding([]);
    setSelectFloor([]);
    ZCommon.ShowLoading(true);
    const params = {
      Id: id,
      Type: 'Building',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (response && response.UnitCombo[0]?.UnitComboList?.length) {
      const arr = response.UnitCombo[0].UnitComboList;
      setBuildingList(arr);
    }
    ZCommon.ShowLoading(false);
  };

  const LoadFloor = async id => {
    setSelectFloor([]);
    ZCommon.ShowLoading(true);
    const params = {
      Id: id,
      Type: 'Floor',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (response && response.UnitCombo[0]?.UnitComboList?.length) {
      const arr = response.UnitCombo[0].UnitComboList;
      setFloorList(arr);
    }
    ZCommon.ShowLoading(false);
  };

  const LoadOccupancy = async () => {
    //ZCommon.ShowLoading(true)
    const params = {
      Id: 0,
      Type: 'Occupancy',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (response && response.UnitCombo[0]?.UnitComboList?.length) {
      const arr = response.UnitCombo[0].UnitComboList;
      setOccupancyList(arr);
    }
    //ZCommon.ShowLoading(false)
  };

  const LoadUnitType = async id => {
    setUnitTypeList([]);
    setSelectUnitType('');
    ZCommon.ShowLoading(true);
    const params = {
      Id: id,
      Type: 'BusinessSubType',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (response && response.UnitCombo[0]?.UnitComboList?.length) {
      const arr = response.UnitCombo[0].UnitComboList;
      setUnitTypeList(arr);
    }

    ZCommon.ShowLoading(false);
  };

  const LoadUnitSizeType = async id => {
    setUnitSizeTypeList([]);
    setSelectUnitSizeType('');
    ZCommon.ShowLoading(true);
    const params = {
      Id: id,
      Type: 'BaseUnitSize',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (response && response.UnitCombo[0]?.UnitComboList?.length) {
      const arr = response.UnitCombo[0].UnitComboList;
      setUnitSizeTypeList(arr);
    }
    ZCommon.ShowLoading(false);
  };

  const initial_FunctionalType = async Id => {
    //ZCommon.ShowLoading(true)
    const params = {
      BaseUnitId: Id,
    };
    const response = await apiFunctionalType(params);
    if (response && response.FunctionalType.length) {
      const arr = response.FunctionalType;
      setFunctionalType(arr);
    }
  };

  const initial_UnitType = async id => {
    const params = {
      Id: id,
      Type: 'BusinessSubType',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (response && response.UnitCombo[0]?.UnitComboList?.length) {
      const arr = response.UnitCombo[0].UnitComboList;
      setUnitTypeList(arr);
    }
  };

  const initial_UnitSizeType = async id => {
    const params = {
      Id: id,
      Type: 'BaseUnitSize',
    };
    const response = await apiGetBaseUnitCombo(params);
    if (response && response.UnitCombo[0]?.UnitComboList?.length) {
      const arr = response.UnitCombo[0].UnitComboList;
      setUnitSizeTypeList(arr);
    }
    // ZCommon.ShowLoading(false)

    setLoading(false);
  };

  const loadAssetContract = async () => {
    setAssetList([]);

    const params = {
      UnitId: baseUnitVerify.baseunitid,
      ContracttId: baseUnitVerify.ClientContractId,
    };

    const response = await apiAssetContract(params);

    if (
      response &&
      response.Status === '1' &&
      response?.Assets[0]?.AssetList?.length
    ) {
      const arr = response?.Assets[0]?.AssetList;
      setAssetList(arr);
    }
  };

  const reloadAsset = async () => {
    setAssetList([]);
    ZCommon.ShowLoading(true);

    const params = {
      UnitId: baseUnitVerify.baseunitid,
      ContracttId: baseUnitVerify.ClientContractId,
    };

    const response = await apiAssetContract(params);

    if (response && response?.Assets[0]?.AssetList?.length) {
      const arr = response?.Assets[0]?.AssetList;

      setAssetList(arr);
    }
    ZCommon.ShowLoading(false);
  };

  const callTagReplacement = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: result,
      AssetId: AssetID,
    };

    ZConsole('Asset Updated', params);
    const response = await apiTagReplacement(params);
    ZConsole('Asset Updated response', JSON.stringify(response));
    if (response.Status === '1') {
      await reloadAsset();
    } else {
      ZCommon.ShowSnack(response.Message);
    }

    ZCommon.ShowLoading(false);
  };

  const EditLocation = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AreaId: BaseUnitTag.Area.BId,
      PropertyId: BaseUnitTag.Property.BId,
      ZoneId: BaseUnitTag.Zone.BId,
      SubZoneId: BaseUnitTag.SubZone.BId,
      BaseUnitId: BaseUnitTag.BaseUnit.BaseUnitId,
      BaseUnitCode: ScanCode,
      BusinessSubTypeId: BaseUnitTag.FunctionalSubType.BId,
      OccupancyTypeId: !isNullOrEmpty(selectOccupancy.BId)
        ? selectOccupancy.BId
        : '0',
      UnitSizeId: !isNullOrEmpty(BaseUnitTag.UnitSizeType.BId)
        ? BaseUnitTag.UnitSizeType.BId
        : '0',
      Notes: !isNullOrEmpty(remark) ? remark.replace(/\n/g, ' ') : remark,
      LandMark: landMark,
      MakaniNo: makani,
      Latitude: !isNullOrEmpty(region?.latitude.toString())
        ? region.latitude.toString()
        : '',
      Longitude: !isNullOrEmpty(region?.longitude.toString())
        ? region.longitude.toString()
        : '',
    };

    ZConsole('EditLocation ', params);
    const response = await apiEditLocationUpdate(params);
    if (response && response?.Status === '1') {
      navigation.pop();
      ZCommon.ShowSnack(response?.Message);
    } else {
      ZCommon.ShowSnack(response?.Message);
    }

    ZCommon.ShowLoading(false);
  };

  const UpdateBaseUnitCode = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AreaId: BaseUnitTag.Area.BId,
      PropertyId: BaseUnitTag.Property.BId,
      ZoneId: BaseUnitTag.Zone.BId,
      SubZoneId: BaseUnitTag.SubZone.BId,
      BaseUnitId: BaseUnitTag.BaseUnit.BaseUnitId,
      //aseUnitCode: ScanCodeNew,
      BaseUnitCode: result,
      BusinessSubTypeId: BaseUnitTag.FunctionalSubType.BId,
      UnitSizeId: !isNullOrEmpty(BaseUnitTag.UnitSizeType.BId)
        ? BaseUnitTag.UnitSizeType.BId
        : '0',
      OccupancyTypeId: !isNullOrEmpty(selectOccupancy.BId)
        ? selectOccupancy.BId
        : '0',
      // IsOccupied: params.IsOccupied,
      Notes: !isNullOrEmpty(remark) ? remark.replace(/\n/g, ' ') : remark,
      LandMark: landMark,
      MakaniNo: makani,
      Latitude: !isNullOrEmpty(region?.latitude.toString())
        ? region.latitude.toString()
        : '',
      Longitude: !isNullOrEmpty(region?.longitude.toString())
        ? region.longitude.toString()
        : '',
    };

    ZConsole('UpdateBaseUnitCode ', params);
    const response = await apiUpdateBaseUnitCode(params);
    if (response && response?.Status === '1') {
      navigation.pop();
      ZCommon.ShowSnack(response?.Message);
    } else {
      ZCommon.ShowSnack(response?.Message);
    }

    ZCommon.ShowLoading(false);
  };

  const RequestValidationLocation = async () => {
    setShowScanLocation(false);
    TagReplace();
  };

  const renderHiddenItem = (data, rowMap) => (
    <View style={styles.rowBack}>
      <TouchableOpacity
        style={[styles.backRightBtn, styles.backLeftBtnLeft]}
        onPress={() => {
          AssetID = data.item.Id;
          scanFrom = 'tag';
          setScan(true);
        }}
      >
        <ZText style={[styles.backTextWhite, { color: colors.button }]}>
          Replace Tag
        </ZText>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.backRightBtn, styles.backRightBtnRight]}
        onPress={() => {
          // ZConsole('Similar Asset ', data.item)

          props.navigation.navigate('CreateNewAsset', {
            screen: 'AddLocation',
            params: {
              isFrom: 4,
              work_order_item: data.item,
            },
          });
        }}
      >
        <ZText style={styles.backTextWhite}>Add Similar Asset</ZText>
      </TouchableOpacity>
    </View>
  );

  const renderHiddenItem_Hor = (data, rowMap) => (
    <View style={styles.rowBackHor}>
      <TouchableOpacity
        style={[styles.backBtn, styles.backLeftBtnLeft]}
        onPress={() => {
          AssetID = data.item.Id;
          scanFrom = 'tag';
          setScan(true);
        }}
      >
        <ZText style={[styles.backTextWhite, { color: colors.button }]}>
          Replace Tag
        </ZText>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.backBtn, styles.backRightBtnRight]}
        onPress={() => {}}
      >
        <ZText style={styles.backTextWhite}>Add Similer Asset</ZText>
      </TouchableOpacity>
    </View>
  );

  const BUVDetails = props => {
    return (
      <View
        style={{
          backgroundColor: '#ECEFF1',
          borderWidth: 0.5,
          borderRadius: 5,
          paddingHorizontal: 5,
          //    marginVertical: 5,
          flexDirection: 'row',
          borderColor: colors.borderclr,
          alignItems: 'center',
          height: 45,
        }}
      >
        <ZText
          style={{
            paddingLeft: 10,
            color: colors.text2,
            flex: 1,
            fontFamily: Config.font.regular,
          }}
        >
          {props.Value}
        </ZText>
      </View>
    );
  };

  const renderAsset = ({ item }) => {
    return (
      <View
        style={{
          paddingHorizontal: 10,
          paddingVertical: 10,
          backgroundColor: '#FFF',
          borderBottomColor: '#ccc',
          borderBottomWidth: 1,
        }}
      >
        <ZText style={{ fontSize: 15, fontWeight: '600', flex: 1 }}>
          {item.AssetName}
        </ZText>
        <ZText style={{ fontSize: 12, flex: 1, paddingVertical: 3 }}>
          {item.AssetCode}
        </ZText>
        <ZText style={{ fontSize: 12, flex: 1, paddingVertical: 3 }}>
          {item.AssetBarCode}
        </ZText>
        <ZText style={{ fontSize: 12, flex: 1, paddingVertical: 3 }}>
          {item.AssetMasterCategoryName +
            ' / ' +
            item.AssetCategoryName +
            ' / ' +
            item.AssetSubCategoryName}
        </ZText>
        <View
          style={{ flexDirection: 'row', flexWrap: 'wrap', paddingVertical: 3 }}
        >
          <ZText style={{ fontSize: 12 }}>
            {!isNullOrEmpty(item.OEM) ? item.OEM : null}
          </ZText>
          <ZText style={{ fontSize: 12 }}>
            {!isNullOrEmpty(item.make) ? ' / ' + item.make : null}
          </ZText>
          <ZText style={{ fontSize: 12 }}>
            {!isNullOrEmpty(item.Model) ? ' / ' + item.Model : null}
          </ZText>
        </View>
        <TouchableOpacity
          style={{ justifyContent: 'flex-end', alignItems: 'flex-end' }}
          onPress={() =>
            props.navigation.navigate('ViewAssetDetailsBaseUnit', {
              asset_items: item,
            })
          }
        >
          <ZText style={{ fontSize: 12, color: colors.button, flex: 1 }}>
            View Details
          </ZText>
        </TouchableOpacity>
      </View>
    );
  };

  const Success = () => {
    return (
      <View>
        <ZText>Success</ZText>
      </View>
    );
  };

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
      }
    }
    ZCommon.ShowLoading(false);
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

  const loadBUCriticality = async () => {
    const response = await apiAssetCriticality();
    if (response && response.AssetCriticality?.length) {
      setCriticality(response.AssetCriticality);
    }
  };

  /* initials the APi Call */
  const PageData = async () => {
    // await LoadCity()

    // ZCommon.ShowLoading(true)

    /* Location */
    const isLatitudeValid = isValidLatitude(baseUnitVerify.Latitude);
    // if (!isNullOrEmpty(baseUnitVerify.Latitude) || !isNaN(baseUnitVerify.Latitude)) {
    if (isLatitudeValid === true) {
      setShowMap(true);
      setRegion({
        latitude: parseFloat(baseUnitVerify.Latitude),
        longitude: parseFloat(baseUnitVerify.Longitude),
      });
    } else {
      setShowMap(true);
      setRegion({
        latitude: parseFloat(Config.latitude),
        longitude: parseFloat(Config.longitude),
      });
    }

    await LoadOccupancy();
    await initial_FunctionalType(baseUnitVerify.baseunitid);
    await initial_UnitType(baseUnitVerify.BusinessTypeId);
    await initial_UnitSizeType(baseUnitVerify.BusinessSubTypeId);
    await loadBUCriticality();

    BaseUnitTag.Criticality = {
      AssetCriticality: baseUnitVerify.CriticalityTypeName,
      Id: baseUnitVerify.CriticalityId,
    };

    BaseUnitTag.Occupiable = {
      BId: baseUnitVerify.OccupancyTypeId,
      Name: baseUnitVerify.OccupancyTypeName,
    };

    setSelectOccupancy(BaseUnitTag.Occupiable);
    setLandMark(baseUnitVerify.Landmark);
    setMakani(baseUnitVerify.MakaniNo);
    setSelectCriticality(BaseUnitTag.Criticality);
    setScanCode(baseUnitVerify.BaseUnitQrCode);
    setTotAreaSQT(baseUnitVerify.TotalSQFT);

    setIsCheckedPermit(
      baseUnitVerify.IsPermitRequired === 'True' ? true : false,
    );
    setIsCheckedTenant(baseUnitVerify.IsRentable === 'True' ? true : false);

    //if (!isNullOrEmpty(baseUnitVerify.CityId)) {

    /*   setCityList([{
        BId: baseUnitVerify.CityId,
        Name: baseUnitVerify.CityName,
      }])
  
      setSelectCity({
        BId: baseUnitVerify.CityId,
        Name: baseUnitVerify.CityName,
      }) */
    BaseUnitTag.City = {
      BId: baseUnitVerify.CityId,
      Name: baseUnitVerify.CityName,
    };
    //   }

    //  if (!isNullOrEmpty(baseUnitVerify.AreaId)) {
    /*  const params = {
       Id: baseUnitVerify.CityId,
       Type: 'Area',
     }
     const response = await apiGetBaseUnitCombo(params)
     if (response && response.UnitCombo[0]?.UnitComboList?.length) {
       const arr = response.UnitCombo[0].UnitComboList
       setAreaList(arr)
     } */
    /*  setAreaList([{
       BId: baseUnitVerify.AreaId,
       Name: baseUnitVerify.AreaName,
     }])
 
     setSelectArea({
       BId: baseUnitVerify.AreaId,
       Name: baseUnitVerify.AreaName,
     })
  */
    BaseUnitTag.Area = {
      BId: baseUnitVerify.AreaId,
      Name: baseUnitVerify.AreaName,
    };
    //  }

    //   if (!isNullOrEmpty(baseUnitVerify.propertyid)) {

    /*  setLocalityList([
       {
         BId: baseUnitVerify.propertyid,
         Name: baseUnitVerify.propertyname,
         order: '',
       },
     ])
     setSelectLocality({
       BId: baseUnitVerify.propertyid,
       Name: baseUnitVerify.propertyname,
       order: '',
     }) */

    // setLocality(baseUnitVerify.propertyname)

    BaseUnitTag.Property = {
      BId: baseUnitVerify.propertyid,
      Name: baseUnitVerify.propertyname,
      order: '',
    };
    //  }

    //  if (!isNullOrEmpty(baseUnitVerify.Zoneid)) {
    /*  setBuildingList([
       {
         BId: baseUnitVerify.Zoneid,
         Name: baseUnitVerify.Zonename,
         order: '',
       },
     ])
     setSelectBuilding({
       BId: baseUnitVerify.Zoneid,
       Name: baseUnitVerify.Zonename,
       order: '',
     })
 
     setBuilding(baseUnitVerify.Zonename) */

    BaseUnitTag.Zone = {
      BId: baseUnitVerify.Zoneid,
      Name: baseUnitVerify.Zonename,
      order: '',
    };
    //  }

    //  if (!isNullOrEmpty(baseUnitVerify.SubZoneId)) {
    /*  setFloorList([
       {
         BId: baseUnitVerify.SubZoneId,
         Name: baseUnitVerify.SubZoneName,
         order: '',
       },
     ])
     setSelectFloor({
       BId: baseUnitVerify.SubZoneId,
       Name: baseUnitVerify.SubZoneName,
       order: '',
     })
 
     setSubStreet(baseUnitVerify.SubZoneName) */

    BaseUnitTag.SubZone = {
      BId: baseUnitVerify.SubZoneId,
      Name: baseUnitVerify.SubZoneName,
      order: '',
    };
    //   }

    //  if (!isNullOrEmpty(baseUnitVerify.baseunitid)) {
    /*  setBaseUnit([{
       BaseUnitCode: baseUnitVerify.baseunitcode,
       BaseUnitId: baseUnitVerify.baseunitid,
       BaseUnitName: baseUnitVerify.baseunitname,
     }])
 
     setSelectBaseUnit({
       BaseUnitCode: baseUnitVerify.baseunitcode,
       BaseUnitId: baseUnitVerify.baseunitid,
       BaseUnitName: baseUnitVerify.baseunitname,
     })
  */
    BaseUnitTag.BaseUnit = {
      BaseUnitCode: baseUnitVerify.baseunitcode,
      BaseUnitId: baseUnitVerify.baseunitid,
      BaseUnitName: baseUnitVerify.baseunitname,
    };
    //   }

    setSelectFunctionType({
      BusinessTypeCode: '',
      BusinessTypeId: baseUnitVerify.BusinessTypeId,
      BusinessTypeName: baseUnitVerify.BusinessTypeName,
    });

    BaseUnitTag.FunctionalType = {
      BusinessTypeCode: '',
      BusinessTypeId: baseUnitVerify.BusinessTypeId,
      BusinessTypeName: baseUnitVerify.BusinessTypeName,
    };

    if (baseUnitVerify.OccupancyTypeId.length !== 0) {
      setSelectOccupancy({
        BId: baseUnitVerify.OccupancyTypeId,
        Name: baseUnitVerify.OccupancyTypeName,
      });

      BaseUnitTag.Occupiable = {
        BId: baseUnitVerify.OccupancyTypeId,
        Name: baseUnitVerify.OccupancyTypeName,
      };
    }

    setRemark(baseUnitVerify.Remarks);

    if (baseUnitVerify.BusinessSubTypeId.length !== 0) {
      setSelectUnitType({
        BId: baseUnitVerify.BusinessSubTypeId,
        Name: baseUnitVerify.BusinessSubTypeName,
      });

      BaseUnitTag.FunctionalSubType = {
        BId: baseUnitVerify.BusinessSubTypeId,
        Name: baseUnitVerify.BusinessSubTypeName,
      };
    }

    if (baseUnitVerify.UnitSizeTypeId.length !== 0) {
      setSelectUnitSizeType({
        BId: baseUnitVerify.UnitSizeTypeId,
        Name: baseUnitVerify.UnitSizeTypeName,
      });

      BaseUnitTag.UnitSizeType = {
        BId: baseUnitVerify.UnitSizeTypeId,
        Name: baseUnitVerify.UnitSizeTypeName,
      };
    }

    //setVillaNo(baseUnitVerify.baseunitname)

    //ZCommon.ShowLoading(false)
  };

  const Validation = () => {
    /*  if (!selectCity || !checkValidString(selectCity.BId)) {
       ZCommon.ShowSnack('Please fill City!')
       return
     }
 
     if (!selectArea || !checkValidString(selectArea.BId)) {
       ZCommon.ShowSnack('Please fill Area ')
       return
     }
 
     if (selectLocality.BId === '0') {
       if (!checkValidString(locality)) {
         ZCommon.ShowSnack('Please Enter Facility / Property !')
         return
       }
     } else {
       if (!selectLocality || !checkValidString(selectLocality.BId)) {
         ZCommon.ShowSnack('Please Enter  Facility / Property !')
         return
       }
     }
 
     if (selectBuilding.BId === '0') {
       if (!checkValidString(building)) {
         ZCommon.ShowSnack('Please Enter Zone !')
         return
       }
     } else {
       if (!selectBuilding || !checkValidString(selectBuilding.BId)) {
         ZCommon.ShowSnack('Please fill Zone !')
         return
       }
     }
 
     if (selectFloor.BId === '0') {
       if (!checkValidString(subStreet)) {
         ZCommon.ShowSnack('Please Enter Sub Zone !')
         return
       }
     } else {
       if (!selectFloor || !checkValidString(selectFloor.BId)) {
         ZCommon.ShowSnack('Please fill Sub Zone !')
         return
       }
     }
 
     if (!selectBaseUnit || !checkValidString(selectBaseUnit.BaseUnitId)) {
       ZCommon.ShowSnack('Please fill Baseunit !')
       return
     } */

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

    EditLocation();
  };

  const TagReplace = () => {
    /* if (!selectCity || !checkValidString(selectCity.BId)) {
      ZCommon.ShowSnack('Please fill City!')
      return
    }

    if (!selectArea || !checkValidString(selectArea.BId)) {
      ZCommon.ShowSnack('Please fill Area ')
      return
    }

    if (selectLocality.BId === '0') {
      if (!checkValidString(locality)) {
        ZCommon.ShowSnack('Please Enter Facility / Property !')
        return
      }
    } else {
      if (!selectLocality || !checkValidString(selectLocality.BId)) {
        ZCommon.ShowSnack('Please Enter  Facility / Property !')
        return
      }
    }

    if (selectBuilding.BId === '0') {
      if (!checkValidString(building)) {
        ZCommon.ShowSnack('Please Enter Zone !')
        return
      }
    } else {
      if (!selectBuilding || !checkValidString(selectBuilding.BId)) {
        ZCommon.ShowSnack('Please fill Zone !')
        return
      }
    }

    if (selectFloor.BId === '0') {
      if (!checkValidString(subStreet)) {
        ZCommon.ShowSnack('Please Enter Sub Zone !')
        return
      }
    } else {
      if (!selectFloor || !checkValidString(selectFloor.BId)) {
        ZCommon.ShowSnack('Please fill Sub Zone !')
        return
      }
    }

    if (!selectBaseUnit || !checkValidString(selectBaseUnit.BaseUnitId)) {
      ZCommon.ShowSnack('Please fill Baseunit !')
      return
    }
 */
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

    UpdateBaseUnitCode();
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
              latitude: region.latitude,
              longitude: region.longitude,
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
        </View>
      </View>
    );
  };

  const onSuccess = code => {
    let scanCode = code;
    setResult(code);
    setScan(false);

    if (scanFrom === 'tag') {
      // loadAssetDetails(code)
      setTimeout(() => {
        setshowTagReplace(true);
      }, 2000);
    } else {
      setScanCodeNew(code);
      setEnableCode(false);
      //  setshowScaned(true)
    }
  };

  const loadAssetDetails = async assetCode => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: assetCode,
    };

    const response = await apiGetAssetDetails(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      props.navigation.navigate('Assetverification', {
        screen: 'assetVerifySubmitForm',
        params: {
          assetItem: asset_item,
          isEdit: '1',
          tagReplacement: false,
        },
      });
    } else {
      ZCommon.ShowSnack('Invalid Asset Code! Try again!');
    }
    ZCommon.ShowLoading(false);
  };

  const BaseUnitScanned = code => {
    ZConsole('Scaned Code ', code);
  };

  useEffect(() => {
    PageData();
    const unsubscribe = navigation.addListener('focus', () => {
      loadAssetContract();
    });
    return unsubscribe;
  }, [navigation]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.button} />
        {/*   <ZText style={styles.loadingText}>Loading...</ZText> */}
      </View>
    );
  }

  return (
    <Provider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.mainBackground,
          //  paddingHorizontal: 15,
          //  paddingVertical: 10,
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
              {/*  <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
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
                <Ionicons
                  style={{ paddingLeft: 20 }}
                  name="search-outline"
                  size={20}
                  color={colors.button}
                />
              </View>

              <View style={{ flexDirection: "row" }}>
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
                    placeholder={"Baseunit Tag code Search"}
                    value={ScanCode}
                    placeholderTextColor={colors.placeholdertxt1}
                  />
                </View>
                <View
                  style={{
                    justifyContent: "center",
                    marginLeft: 10,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    <TouchableOpacity
                      style={{
                        padding: 5,
                        borderWidth: 1,
                        borderColor: colors.borderclr,
                        borderRadius: 5,

                        // marginTop: 43,
                        height: 45,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      onPress={async () => {
                        if (!ScanCode || !checkValidString(ScanCode)) {
                          ZCommon.ShowSnack("Please fill Baseunit Tag Code!");
                          return;
                        }

                        //loadScanBaseUnitDetails(ScanCode);
                      }}
                    >
                      <AntDesigns
                        name="enter"
                        size={30}
                        color={colors.button}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      disabled={enableCode}
                      style={{
                        padding: 5,
                        borderWidth: 1,
                        borderColor: colors.borderclr,
                        borderRadius: 5,
                        // marginTop: 43,
                        marginLeft: 5,
                        height: 45,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      onPress={async () => {
                        setScan(true);
                        setResult();
                      }}
                    >
                      <Ionicons
                        name="qr-code-outline"
                        size={30}
                        color={enableCode ? colors.bgColor : colors.button}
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
                          alignItems: "center",
                          justifyContent: "center",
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
              </View> */}

              <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                <View style={{ flex: 1 }}>
                  <ZFldTextBox
                    mt={10}
                    label={'Baseunit Tag Code'}
                    mandatory={true}
                    onChangeText={setScanCode}
                    placeholder={'Baseunit Tag Code'}
                    value={ScanCode}
                    style={{
                      backgroundColor: colors.textbackgroundclr,
                      color: colors.text1,
                      height: 45,
                    }}
                  />
                </View>
                <View
                  style={{
                    justifyContent: 'center',
                    marginLeft: 10,
                  }}
                >
                  <ZFormField
                    mandatory={false}
                    mt={10}
                    valueField={
                      <TouchableOpacity
                        disabled={enableCode}
                        style={{
                          padding: 5,
                          borderWidth: 1,
                          borderColor: colors.borderclr,
                          borderRadius: 5,
                          // marginTop: 43,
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
                          size={34}
                          color={enableCode ? colors.bgColor : colors.button}
                        />
                      </TouchableOpacity>
                    }
                  />
                </View>
              </View>

              <ZFormField
                mandatory={true}
                label={'City'}
                mt={5}
                valueField={<BUVDetails Value={baseUnitVerify.CityName} />}
              />

              {/*    <ZFormField
                label={'City'}
                mandatory={true}
                mb={10}
                valueField={
                  <Dropdown
                    //disable={editBaseUnit}
                    disable={true}
                    selectedTextStyle={[styles.selectedStyle, { color: colors.text2, }]}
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
                    itemTextStyle={styles.itemTextStyledisable}
                    searchPlaceholder="Search..."
                    data={cityList}
                    value={selectCity.BId}
                    onChange={item => {
                      BaseUnitTag.City = item
                      LoadArea(item.BId)
                      setSelectCity(item)
                    }}
                  />
                }
              /> */}

              <ZFormField
                mandatory={true}
                label={'Area'}
                mt={5}
                valueField={<BUVDetails Value={baseUnitVerify.AreaName} />}
              />

              {/*    <ZFormField
                label={'Area'}
                mandatory={true}
                mb={10}
                valueField={
                  <Dropdown
                    disable={true}
                    selectedTextStyle={[styles.selectedStyle, { color: colors.text2, }]}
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
                    itemTextStyle={styles.itemTextStyledisable}
                    searchPlaceholder="Search..."
                    data={areaList}
                    value={selectArea.BId}
                    onChange={item => {
                      BaseUnitTag.Area = item
                      LoadLocality(item.BId)

                      setSelectArea(item)
                    }}
                  />
                }
              /> */}

              <ZFormField
                mandatory={true}
                label={'Facility / Property'}
                mt={5}
                valueField={<BUVDetails Value={baseUnitVerify.propertyname} />}
              />

              {Config.CompanyType === 'FMD' ? (
                <ZFormField
                  mandatory={true}
                  label={'Zone Group'}
                  mt={5}
                  valueField={
                    <BUVDetails Value={baseUnitVerify.ZoneGroupName} />
                  }
                />
              ) : null}

              {/*    <ZFormField
                label={'Facility / Property'}
                mandatory={true}
                mb={10}
                valueField={
                  <Dropdown
                    disable={true}
                    selectedTextStyle={[styles.selectedStyle, { color: colors.text2, }]}
                    style={styles.dropdown}
                    search
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    labelField="Name"
                    searchField="Name"
                    valueField="BId"
                    placeholder={'Select Facility / Property'}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={styles.itemTextStyledisable}
                    searchPlaceholder="Search..."
                    data={localityList}
                    value={selectLocality.BId}
                    onChange={item => {
                      //  BaseUnit.LocalityBId = item.BId
                      BaseUnitTag.Property = item
                      ZConsole('Locality ', item)
                      if (item.BId === '0') {
                        setBuildingList(localityList)
                        setFloorList(localityList)
                        setSelectBuilding(item)
                        setSelectFloor(item)
                        setisLocality(true)
                        setisBuilding(true)
                        setisFloor(true)
                      } else {
                        setisLocality(false)
                        setisBuilding(false)
                        setisFloor(false)
                        LoadStreet(item.BId)
                      }

                      setSelectLocality(item)
                    }}
                  />
                }
              /> */}
              {isLocality ? (
                <ZFldTextBox
                  edit={editTI}
                  mb={10}
                  label={''}
                  mandatory={false}
                  onChangeText={setLocality}
                  placeholder={'Locality'}
                  value={locality}
                  style={{
                    backgroundColor: colors.textbackgroundclr,
                    marginTop: -20,
                    color: colors.text1,
                  }}
                />
              ) : null}

              <ZFormField
                mandatory={true}
                label={'Zone'}
                mt={5}
                valueField={<BUVDetails Value={baseUnitVerify.Zonename} />}
              />

              {/*   <ZFormField
                label={'Zone'}
                mandatory={true}
                mb={10}
                valueField={
                  <Dropdown
                    disable={true}
                    selectedTextStyle={[styles.selectedStyle, { color: colors.text2, }]}
                    style={styles.dropdown}
                    search
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    labelField="Name"
                    searchField="Name"
                    valueField="BId"
                    placeholder={
                      BaseUnit.LocalityBId === '0' ? 'Other' : 'Building / Street'
                    }
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={styles.itemTextStyledisable}
                    searchPlaceholder="Search..."
                    data={buildingList}
                    value={selectBuilding.BId}
                    onChange={item => {
                      BaseUnitTag.Zone = item

                      ZConsole('Building ', item)

                      if (item.BId === '0') {
                        setFloorList(localityList)
                        setSelectFloor(item)
                        setisBuilding(true)
                        setisFloor(true)
                      } else {
                        setisBuilding(false)
                        setisFloor(false)
                        LoadFloor(item.BId)
                      }
                      setSelectBuilding(item)
                    }}
                  />
                }
              /> */}
              {isBuilding ? (
                <ZFldTextBox
                  edit={editTI}
                  mb={10}
                  label={''}
                  mandatory={false}
                  onChangeText={setBuilding}
                  placeholder={'Building / Street'}
                  value={building}
                  style={{
                    backgroundColor: colors.textbackgroundclr,
                    marginTop: -20,
                    color: colors.text1,
                  }}
                />
              ) : null}

              <ZFormField
                mandatory={true}
                label={'Sub Zone'}
                mt={5}
                valueField={<BUVDetails Value={baseUnitVerify.SubZoneName} />}
              />

              {/*     <ZFormField
                label={'Sub Zone'}
                mandatory={true}
                mb={10}
                valueField={
                  <Dropdown
                    disable={true}
                    selectedTextStyle={[styles.selectedStyle, { color: colors.text2, }]}
                    style={styles.dropdown}
                    search
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    labelField="Name"
                    searchField="Name"
                    valueField="BId"
                    placeholder={
                      BaseUnit.BuildingBId === '0' ? 'Other' : 'Substreet / Floor'
                    }
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={styles.itemTextStyledisable}
                    searchPlaceholder="Search..."
                    data={floorList}
                    value={selectFloor.BId}
                    onChange={item => {
                      // BaseUnit.SubStreetBId = item.BId
                      BaseUnitTag.SubZone = item
                      setSelectFloor(item)

                      if (item.BId === '0') {
                        setisFloor(true)
                      } else {
                        setisFloor(false)
                      }

                      LoadBaseUnit(item.BId)
                    }}
                  />
                }
              /> */}
              {isFloor ? (
                <ZFldTextBox
                  edit={editTI}
                  mb={10}
                  label={''}
                  mandatory={false}
                  onChangeText={setSubStreet}
                  placeholder={'Substreet / Floor'}
                  value={subStreet}
                  style={{
                    backgroundColor: colors.textbackgroundclr,
                    marginTop: -20,
                    color: colors.text1,
                  }}
                />
              ) : null}
              {/*  <ZFldTextBox
            edit={editTI}
            mb={10}
            label={'Baseunit Name'}
            mandatory={true}
            onChangeText={setVillaNo}
            placeholder={'Office / Apt no. or name'}
            value={villano}
            style={{ backgroundColor: colors.textbackgroundclr, color: colors.text1 }}
          /> */}

              <ZFormField
                mandatory={true}
                label={'Baseunit'}
                mt={5}
                valueField={<BUVDetails Value={baseUnitVerify.baseunitname} />}
              />
              {/*  <ZFormField
                mt={5}
                label={'Baseunit'}
                mandatory={true}
                valueField={
                  <Dropdown
                    disable={true}
                    selectedTextStyle={[styles.selectedStyle, { color: colors.text2, }]}
                    style={styles.dropdown}
                    search
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    inputSearchStyle={styles.itemTextStyledisable}
                    searchPlaceholder="Search..."
                    labelField="BaseUnitName"
                    searchField="BaseUnitName"
                    valueField="BaseUnitId"
                    placeholder={'Select Baseunit'}
                    data={baseUnit}
                    value={selectBaseUnit.BaseUnitId}
                    onChange={item => {
                      //BaseUnit.BaseUnit = item
                      BaseUnitTag.BaseUnit = item

                      setSelectBaseUnit(item)
                      LoadFunctionalType(item.BaseUnitId)
                    }}
                  />
                }
              /> */}
              <ZFldTextBox2
                editable={editTI}
                mt={5}
                mb={5}
                label={'Baseunit Remarks'}
                mandatory={false}
                onChangeText={setRemark}
                placeholder={'Baseunit Remarks'}
                value={remark}
                style={{
                  backgroundColor: colors.textbackgroundclr,
                  color: colors.text1,
                }}
              />

              <ZFormField
                label={'Functional Type'}
                mandatory={true}
                mb={10}
                valueField={
                  <Dropdown
                    disable={editBaseUnit}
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
                    value={selectFunctionType.BusinessTypeId}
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
                mb={10}
                valueField={
                  <Dropdown
                    disable={editBaseUnit}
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
                    value={selectUnitType.BId}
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
                mb={10}
                valueField={
                  <Dropdown
                    disable={editBaseUnit}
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
                    disable={editBaseUnit}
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
                label={'Occupiable'}
                mandatory={false}
                mb={10}
                valueField={
                  <Dropdown
                    disable={editBaseUnit}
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
                editable={editTI}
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
              <TouchableOpacity
                disabled={editBaseUnit}
                style={{}}
                onPress={handlePressPermit}
              >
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

              <TouchableOpacity
                disabled={editBaseUnit}
                style={{}}
                onPress={handlePressTenant}
              >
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
                edit={editTI}
                mb={10}
                label={'Landmark'}
                mandatory={false}
                onChangeText={setLandMark}
                placeholder={'Landmark'}
                value={landMark}
                style={{
                  backgroundColor: colors.textbackgroundclr,
                  color: colors.text1,
                }}
              />

              <ZFldTextBox
                edit={editTI}
                mb={20}
                label={'Makani #'}
                mandatory={false}
                onChangeText={setMakani}
                placeholder={'Makani'}
                value={makani}
                style={{
                  backgroundColor: colors.textbackgroundclr,
                  color: colors.text1,
                }}
              />

              {showMap ? <LocationDetails /> : null}

              <View style={{ flexDirection: 'row', marginTop: 10 }}>
                <ZText
                  style={{
                    //  color: colors.black,
                    flex: 1,
                    fontSize: 16,
                    fontFamily: Config.font.bold,
                    marginVertical: 10,
                  }}
                >
                  {`Assets (${assetList?.length || 0})`}{' '}
                </ZText>

                <TouchableOpacity
                  style={{ marginVertical: 10 }}
                  onPress={() => {
                    AsyncStorage.setItem('IsFromAC', '101');
                    props.navigation.navigate('CreateNewAsset', {
                      screen: 'AddLocationBaseScan',
                      params: {
                        isFrom: 1,
                        work_order_item: null,
                        baseUnitCode: baseUnitVerify.BaseUnitQrCode,
                      },
                    });
                  }}
                >
                  <ZText style={{ color: colors.button }}>+ Add Asset</ZText>
                </TouchableOpacity>
              </View>

              <View
                style={{ backgroundColor: '#ecf0f1', flex: 1, marginTop: 15 }}
              >
                <SwipeListView
                  data={assetList}
                  renderItem={renderAsset}
                  renderHiddenItem={renderHiddenItem}
                  //renderHiddenItem={renderHiddenItem_Hor}
                  // leftOpenValue={75}
                  rightOpenValue={-150}
                  keyExtractor={item => item.id}
                />
              </View>
            </ScrollView>
            <SeperatorLine
              style={{ marginHorizontal: -15, marginVertical: 10 }}
            />
            <View style={{ paddingBottom: insets.bottom }}>
              <View
                style={
                  {
                    // flexDirection: "row",
                    //alignItems: 'center',
                    // justifyContent: "space-between",
                  }
                }
              >
                <ZAppButton
                  style={{ marginVertical: 10, width: '100%' }}
                  caption={editBaseUnit ? 'Edit Location' : 'Updated'}
                  onPress={() => {
                    editBaseUnit
                      ? (setEditBaseUnit(false), setEditTI(true))
                      : Validation();
                  }}
                />
                {/*  <View style={{ width: 5 }} />
              <ZAppButton
                style={{ marginVertical: 10, width: "50%" }}
                caption={"Link / Replace Code"}
                onPress={async () => {
                  // setScan(true)
                  //setResult()
                  setShowScanLocation(true);
                }}
              /> */}
              </View>
            </View>
            <Portal>
              {/* Scan Location Option */}

              <Modal
                style={{ justifyContent: 'flex-end' }}
                visible={showScanLocation}
              >
                <TouchableOpacity
                  style={{
                    alignItems: 'flex-end',
                    marginBottom: 15,
                    marginRight: 15,
                  }}
                  onPress={() => setShowScanLocation(!showScanLocation)}
                >
                  <Ionicons name="close-circle" size={25} color={'white'} />
                </TouchableOpacity>
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 20,
                    // paddingHorizontal: 15,
                    borderTopRightRadius: 20,
                    borderTopLeftRadius: 20,
                  }}
                >
                  <View
                    style={{
                      marginVertical: 10,
                      justifyContent: 'center',
                      alignItems: 'center',
                      paddingBottom: 10,
                    }}
                  >
                    <Image
                      //source={fromScan === 'Asset Code' ? icAssetVerification : icBaseVerification}
                      source={icBaseVerification}
                      style={{
                        width: 50,
                        height: 50,
                        tintColor: colors.iconcolor,
                      }}
                    />

                    <ZText
                      style={{ fontSize: 18, fontWeight: '600', marginTop: 5 }}
                    >
                      Please enter a new QR / Barcode to replace
                    </ZText>
                  </View>

                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingHorizontal: 15,
                    }}
                  >
                    <ZText style={{ fontSize: 16, fontWeight: '600' }}>
                      Baseunit Tag Code
                    </ZText>
                    <TouchableOpacity
                      onPress={() => {
                        // setShowScanLocation(false)
                        setScan(true);
                        setResult();
                      }}
                      style={{ flexDirection: 'row', alignItems: 'center' }}
                    >
                      <Ionicons
                        name="barcode-outline"
                        size={25}
                        color={colors.button}
                      />
                      <ZText style={{ color: colors.button, paddingLeft: 5 }}>
                        Direct Scan
                      </ZText>
                    </TouchableOpacity>
                  </View>
                  <TextInput
                    style={{
                      borderWidth: 1,
                      borderColor: 'lightgray',
                      paddingVertical: 10,
                      paddingHorizontal: 10,
                      backgroundColor: colors.textbackgroundclr,
                      color: colors.black,
                      marginHorizontal: 15,
                      borderRadius: 5,
                      marginVertical: 10,
                      fontFamily: Config.font.regular,
                    }}
                    placeholder={'Enter Code'}
                    placeholderTextColor={'gray'}
                    onChangeText={setResult}
                    value={result}
                  />

                  <View
                    style={{
                      height: 1,
                      backgroundColor: 'lightgray',
                      marginVertical: 5,
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                    }}
                  />

                  <View
                    style={{
                      flexDirection: 'row',
                      //alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingVertical: 10,
                      marginHorizontal: 10,
                    }}
                  >
                    <ZAppButton2
                      style={{ width: '45%' }}
                      caption={'Cancel'}
                      onPress={() => {
                        setShowScanLocation(false), setResult();
                      }}
                    />

                    <ZAppButton
                      style={{ width: '45%' }}
                      caption={'Submit'}
                      onPress={() => RequestValidationLocation()}
                    />
                  </View>
                </View>
              </Modal>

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
                    Baseunit Updated Successfully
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

              <Modal
                style={{ justifyContent: 'center', alignItems: 'center' }}
                visible={showScaned}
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
                    Do you want update the Scan Code
                  </ZText>
                  <ZText
                    style={{
                      fontSize: 18,
                      color: colors.button,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    {ScanCodeNew}
                  </ZText>
                  <View
                    style={{
                      alignItems: 'center',
                      marginVertical: 15,
                      flexDirection: 'row',
                      justifyContent: 'space-evenly',
                    }}
                  >
                    <ZAppButton
                      style={{ width: '20%' }}
                      caption={'No'}
                      onPress={() => {
                        setshowScaned(!showScaned);
                      }}
                    />
                    <ZAppButton
                      style={{ width: '20%' }}
                      caption={'Yes'}
                      onPress={() => {
                        setshowScaned(!showScaned);
                        TagReplace();
                      }}
                    />
                  </View>
                </View>
              </Modal>

              {/* Asset Tag Replacement */}
              <Modal
                style={{ justifyContent: 'flex-end' }}
                visible={showTagReplace}
              >
                <TouchableOpacity
                  style={{
                    alignItems: 'flex-end',
                    marginBottom: 15,
                    marginRight: 15,
                  }}
                  onPress={() => setshowTagReplace(!showTagReplace)}
                >
                  <Ionicons name="close-circle" size={25} color={'white'} />
                </TouchableOpacity>
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 20,
                    paddingHorizontal: 15,
                    borderTopLeftRadius: 20,
                    borderTopRightRadius: 20,
                    // marginHorizontal: 20,
                    //  alignItems:'center'
                  }}
                >
                  <ZText style={{ fontSize: 20 }}>
                    Do you want to replace with new Asset Tag ?
                  </ZText>

                  <ZText
                    style={{
                      fontSize: 18,
                      //  fontWeight: 'bold',
                      marginVertical: 10,
                    }}
                  >
                    {result}
                  </ZText>

                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'center',
                      marginVertical: 10,
                    }}
                  >
                    <ZAppButton
                      style={{ marginHorizontal: 15, paddingHorizontal: 15 }}
                      caption={'No'}
                      onPress={() => {
                        setshowTagReplace(!showTagReplace), setResult();
                      }}
                    />
                    <ZAppButton
                      style={{ marginHorizontal: 15, paddingHorizontal: 15 }}
                      caption={'Yes'}
                      onPress={() => {
                        // updateObject()
                        setshowTagReplace(false);
                        callTagReplacement();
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
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    fontFamily: Config.font.regular,
  },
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
  buttonText: {
    fontSize: 21,
    fontWeight: 'bold',
    color: 'white',
  },
  closebox: {
    alignItems: 'flex-end',
    alignContent: 'flex-end',
    justifyContent: 'flex-end',
    position: 'absolute',
  },
  formView: {
    flexDirection: 'row',
    marginVertical: 3,
    borderColor: 'silver',
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: 'red',
    paddingVertical: 2,
  },
  rowFront: {
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderBottomColor: '#ccc',
    borderBottomWidth: 1,
    justifyContent: 'center',
    height: 50,
  },
  rowBack: {
    alignItems: 'center',
    backgroundColor: '#DDD',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: 15,
  },
  rowBackHor: {
    alignItems: 'center',
    backgroundColor: '#DDD',
    flex: 1,
    // flexDirection: 'row',
    //justifyContent: 'space-between',
    paddingLeft: 15,
  },
  backRightBtn: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    position: 'absolute',
    top: 0,
    width: 75,
  },
  backBtn: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    position: 'absolute',
    top: 0,
    width: 100,
  },
  backLeftBtnLeft: {
    backgroundColor: colors.white,
    right: 75,
    borderColor: colors.button,
    borderWidth: 1,
  },
  backRightBtnRight: {
    backgroundColor: colors.button,
    right: 0,
  },
  backTextWhite: {
    color: '#FFF',
    alignContent: 'center',
    justifyContent: 'center',
  },
  selectedStyle: {
    color: colors.black,
    fontFamily: Config.font.regular,
  },
  itemTextStyledisable: {
    color: colors.text2,
    fontFamily: Config.font.regular,
  },
});
