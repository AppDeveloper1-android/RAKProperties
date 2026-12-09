import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Switch,
  TextInput,
  Image,
  Platform,
  PermissionsAndroid,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AntDesigns from 'react-native-vector-icons/AntDesign';
import BarcodeQrScanner from './QRScannerVesion';
import { ZText } from '@/Components/zComps';
import {
  ZConsole,
  ZCommon,
  mediaCamera,
  checkValidString,
  getRandomColor,
  isNullOrEmpty,
} from '@/Services/zFunctions';
import {
  SectionTitle,
  ZRowButton2,
  ZAppButton,
  ZAppButton2,
  ZFormField,
  ZFormRadioButtons,
  SeperatorLine,
  ZFldTextBox,
  ZFldDropDown,
  ZFldTextBox2,
} from '@/Components/appComps';
import {
  apiGetAssetStore,
  apiGetReasonForAssetReplacement,
  apiGetAssetLocationType,
  apiGetAssetDetails,
  apiSaveAssetReplacement,
  apiGetNewAssetReplacement,
  apiFMDReplacementAsset,
  apiGetAssetLocationTypeNew,
  apitAssetByStoreId,
  apiAssetByExistAssetId,
  apiSupervisorsListForAsset,
} from '@/Services/getDBData';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Config, colors, EndPoints } from '@/Config';
import { Dropdown } from 'react-native-element-dropdown';
import { navigate, navigateAndSimpleReset } from '@/Navigators/utils';
import Locationform from './Locationform';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Modal, Provider, Portal, RadioButton, Card } from 'react-native-paper';
import AddNewAssetFormFMD from './AssetNewFMD/AddNewAssetFormFMD';
let OutboundType = '';
let from_inBound = '0';

export default AssetReplacement = props => {
  const { assetItem } = props.route?.params;
  const insets = useSafeAreaInsets();
  const { navigation } = props;
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState('');
  const [resultPrevious, setResultPrevious] = useState('');
  const [reason, setReason] = useState([]);
  const [remark, setRemark] = useState('');
  const [store, setStore] = useState([]);
  const [assetStore, setAssetStore] = useState([]);
  const [selectStore, setSelectStore] = useState({});
  const [selectAssetStore, setSelectAssetStore] = useState({});
  const [selectReason, setSelectReason] = useState({});
  const [selectReplacement, setselectReplacement] = useState({});
  const [replacement, setReplacement] = useState([]);
  const [locationType, setLocationType] = useState([]);
  const [selectLocationType, setSelectLocationType] = useState({});
  const [locationId, setLocationId] = useState('');
  const [selectReplaceId, setselectReplaceId] = useState({});
  const [location, setLocation] = useState('');
  const [propertyAsset, setPropertyAsset] = useState('');
  const [allItem, setAllItem] = useState('');
  const [scrap, setScrap] = useState('');

  const [changeLocationId, setChangeLocationId] = useState('');

  const [OutboundAsset, setOutboundAsset] = useState([]);
  const [selectedOutboundAsset, setselectedOutboundAsset] = useState({});
  const [selectedOutboundTypeId, setselectedOutboundTypeId] = useState();

  const [IsEditable, setIsEditable] = useState(false);

  // const [assetItem, setAssetItem] = useState({});
  const [FMDReplaceAsset, setFMDReplaceAsset] = useState(assetItem);
  const [assetDetails, setAssetDetails] = useState(false);

  const [assetExsitingItem, setAssetExsitingItem] = useState({});
  const [assetExsitingDetails, setAssetExsitingDetails] = useState(false);

  const [assetColor, setAssetColor] = useState('lightgray');

  const [showMessage, setShowMessage] = useState(false);
  const [Mesaage, setMesaage] = useState('');

  const [isEnableReplace, setIsEnableReplace] = useState(false);
  const [locationInbound, setLocationInbound] = useState('');

  const [approvals, setApprovals] = useState([]);
  const [selectApprovals, setSelectApprovals] = useState({});

  const handleRemarks = text => {
    const filtered = text.replace(Config.IsTextInputRegex, '');
    setRemark(filtered);
  };

  const Validation = async () => {
    if (Object.keys(selectLocationType).length == 0) {
      ZCommon.ShowSnack('Please select Action for Outbound Asset');
      return;
    }

    if (OutboundType === '2') {
      if (Object.keys(selectStore).length == 0) {
        ZCommon.ShowSnack('Please fill Store !');
        return;
      }
    } else if (OutboundType === '3' || OutboundType === '7') {
      if (!location || !checkValidString(location)) {
        ZCommon.ShowSnack('Please fill Location !');
        return;
      }
    } /* else if (OutboundType === "5") {
      if (!scrap || !checkValidString(scrap)) {
        ZCommon.ShowSnack("Please fill Scrap !");
        return;
      }
    } */

    if (!selectReason || !checkValidString(selectReason.Id)) {
      ZCommon.ShowSnack('Please fill Reason !');
      return;
    }

    if (!remark || !checkValidString(remark)) {
      ZCommon.ShowSnack('Please fill Remarks !');
      return;
    }

    if (Object.keys(selectReplacement).length == 0) {
      ZCommon.ShowSnack('Please fill Type of Action for Inbound Asset !');
      return;
    }

    if (selectReplaceId === '1') {
      if (Object.keys(selectedOutboundAsset).length == 0) {
        ZCommon.ShowSnack('Please Action for Inbound Asset !');
        return;
      }
      if (selectedOutboundTypeId === '6') {
        if (Object.keys(selectAssetStore).length == 0) {
          ZCommon.ShowSnack('Please Action for Store !');
          return;
        }
      }
      if (selectedOutboundTypeId === '8') {
        if (!locationInbound || !checkValidString(locationInbound)) {
          ZCommon.ShowSnack('Please fill Location !');
          return;
        }
      }
      if (!resultPrevious || !checkValidString(resultPrevious)) {
        ZCommon.ShowSnack('Please fill Existing Asset Code !');
        return;
      }

      if (Config.IsMandatoryApprover) {
        if (Object.keys(selectApprovals).length == 0) {
          ZCommon.ShowSnack('Please Select Reviewer');
          return;
        }
      }

      if (assetExsitingDetails) {
        from_inBound = '1';

        ZConsole('AssetReplacementSubmit 1');
        await AssetReplacementSubmit();
      } else {
        ZCommon.ShowSnack('Invalid Asset Code! Try again!');
      }
    } else {
      ZConsole('AssetReplacementSubmit 2');
      from_inBound = '2';
      await AssetReplacementSubmit();
    }
  };

  const clearDateReplace = async () => {
    AddNewAssetFormFMD.imgList = [];
    AddNewAssetFormFMD.Oem = '';
    AddNewAssetFormFMD.Make = '';
    AddNewAssetFormFMD.Model = '';

    AddNewAssetFormFMD.Note = '';
    AddNewAssetFormFMD.SerialNumber = '';
    AddNewAssetFormFMD.Year = '';
    AddNewAssetFormFMD.YearMfg = '';
    AddNewAssetFormFMD.WarrantyTill = '';
    AddNewAssetFormFMD.WarrantyTillDate = '';

    AddNewAssetFormFMD.AssetCondition = '';
    AddNewAssetFormFMD.FunctionalStatus = '';
    AddNewAssetFormFMD.Obsolete = '';

    AddNewAssetFormFMD.AssetCode = '';
    AddNewAssetFormFMD.Assetname = '';
    AddNewAssetFormFMD.Capacity = '';
    AddNewAssetFormFMD.CapacityUnit = '';
    AddNewAssetFormFMD.Criticality = '';
    AddNewAssetFormFMD.OwnerShip = '';
    AddNewAssetFormFMD.isCheckedAccess = false;
    AddNewAssetFormFMD.isCheckedPermit = false;
    AddNewAssetFormFMD.isCheckedEnergy = false;

    setTimeout(() => {
      gotoCreateAsset();
    }, 1500);
  };

  const AssetReplacementSubmit = async () => {
    ZCommon.ShowLoading(false);

    ZConsole('from_inBound ', from_inBound);
    let OutboundAsset;
    if (Object.keys(selectedOutboundAsset).length == 0) {
      OutboundAsset = '0';
    } else {
      OutboundAsset = selectedOutboundAsset.LocationTypeId;
    }

    const params = {
      AssetId: assetItem.Id,
      AssetOutwardId: selectLocationType.LocationTypeId,
      AssetInwardId: selectReplacement.ReplacementId,
      StoreId:
        !selectStore || Object.keys(selectStore).length < 1
          ? '0'
          : selectStore.StoreId,
      LocationId: changeLocationId,
      ReasonId: selectReason ? selectReason.Id : ' ',
      Remarks: !isNullOrEmpty(remark) ? remark.replace(/\n/g, ' ') : remark,
      ScrapValue: !isNullOrEmpty(scrap) ? scrap : '0',
      StatusId: '0',
      ExistingAssetId: assetExsitingDetails ? assetExsitingItem.Id : '0',
      InwardActionId: OutboundAsset,
      NextApproverId: AddNewAssetFormFMD.ApprovalsId,
    };

    ZConsole('Asset Replacement Asset ', params);

    const response = await apiFMDReplacementAsset(params);
    ZConsole('Asset Replacement response ', response);

    if (response && response.Status === '1') {
      let InsertedID = response.ReplacementAssetHistory[0].InsertedID;

      assetItem.InsertedID = InsertedID;
      if (from_inBound === '1') {
        ZCommon.ShowSnack(response.Message);
        navigateAndSimpleReset('Main');
      } else {
        await clearDateReplace();
      }
    }

    ZCommon.ShowLoading(false);
  };

  const loadAssetReplacementReason = async () => {
    setReason([]);
    ZCommon.ShowLoading(true);
    const params = {};
    const response = await apiGetReasonForAssetReplacement(params);
    ZConsole('res1', response);

    if (response && response.ReasonForAssetReplacement?.length) {
      const arr = response.ReasonForAssetReplacement;
      setReason(arr);
    } else {
      ZCommon.ShowSnack('No Data!');
    }

    ZCommon.ShowLoading(false);
  };

  const loadAssetLocationType = async () => {
    setSelectLocationType({});
    setSelectReason({});
    const params = {};
    const response = await apiGetAssetLocationType(params);
    ZConsole('res1', response);

    if (response && response.AssetLocationType?.length) {
      const arr = response.AssetLocationType;
      setLocationType(arr);
    } else {
      ZCommon.ShowSnack('No Data!');
    }

    ZCommon.ShowLoading(false);
  };

  const loadLocationTypeNew = async () => {
    setselectedOutboundAsset({});

    const params = {};
    const response = await apiGetAssetLocationTypeNew(params);

    if (response && response.AssetLocationTypeNew?.length) {
      const arr = response.AssetLocationTypeNew;

      setOutboundAsset(arr);
    } else {
      ZCommon.ShowSnack('No Data!');
    }

    ZCommon.ShowLoading(false);
  };

  const loadAssetByStoreId = async () => {
    setSelectAssetStore({});

    const params = {};
    const response = await apitAssetByStoreId(params);

    /*  if (response && response.AssetLocationTypeNew?.length) {
      const arr = response.AssetLocationTypeNew;

      setAssetStore(arr);
    } else {
      ZCommon.ShowSnack("No Data!");
    } */

    ZCommon.ShowLoading(false);
  };

  const loadStore = async () => {
    const params = {};
    const response = await apiGetAssetStore(params);
    ZConsole('res1', response);

    if (response && response.Message === 'Success') {
      if (response.AssetStoreList?.length) {
        const arr = response.AssetStoreList;
        //
        const arr2 = arr.map(ele => {
          const obj = {
            ...ele,
            StoreNameLabel:
              ele.StoreName +
              ' / ' +
              ele.BaseUnitName +
              ' / ' +
              ele.BaseUnitCode,
          };
          return obj;
        });

        setStore(arr2);
      }
    }
  };

  const AssetVaildationCheck = async Id => {
    if (selectedOutboundTypeId === '6') {
      const params_store = {
        AssetId: assetItem.Id,
        ExistAssetId: Id,
        StoreId: selectAssetStore.StoreId,
      };
      const response_store = await apitAssetByStoreId(params_store);
      if (response_store && response_store.Status === '0') {
        setMesaage(response_store.Message);
        setShowMessage(true);
        setIsEnableReplace(true);
      } else {
        setIsEnableReplace(false);
      }
    } else if (selectedOutboundTypeId === '3') {
      const params_property = {
        AssetId: assetItem.Id,
        ExistAssetId: Id,
      };
      const response_property = await apiAssetByExistAssetId(params_property);
      if (response_property && response_property.Status === '1') {
        setMesaage(response_property.Message);
        setShowMessage(true);
        setIsEnableReplace(false);
      } else {
        setMesaage(response_property.Message);
        setShowMessage(true);
        setIsEnableReplace(true);
      }
    } else if (selectedOutboundTypeId === '8') {
      const params_property = {
        AssetId: assetItem.Id,
        ExistAssetId: Id,
      };
      const response_property = await apiAssetByExistAssetId(params_property);
      if (response_property && response_property.Status === '1') {
        //   setMesaage(response_property.Message);
        //   setShowMessage(true);
        setIsEnableReplace(false);
      } else {
        // setMesaage(response_property.Message);
        //  setShowMessage(true);
        setIsEnableReplace(false);
      }

      /*  if (selectedOutboundTypeId === "8") {
        const Cliend_Details =
          assetExsitingItem.ClientName + " / " + assetExsitingItem.ContractName;

        if (assetExsitingItem.LocationTypeId === "1") {
          const Locations =
            Cliend_Details + " / " + assetExsitingItem.PropertyName;

          setLocationInbound(Locations);
        } else if (assetExsitingItem.LocationTypeId === "2") {
          const Locations =
            Cliend_Details +
            " / " +
            assetExsitingItem.PropertyName +
            " / " +
            assetExsitingItem.ZoneGroupName;
          setLocationInbound(Locations);
        } else if (assetExsitingItem.LocationTypeId === "3") {
          const Locations =
            Cliend_Details +
            " / " +
            assetExsitingItem.PropertyName +
            " / " +
            assetExsitingItem.ZoneGroupName +
            " / " +
            assetExsitingItem.ZoneName;
          setLocationInbound(Locations);
        } else if (assetExsitingItem.LocationTypeId === "4") {
          const Locations =
            Cliend_Details +
            " / " +
            assetExsitingItem.PropertyName +
            " / " +
            assetExsitingItem.ZoneGroupName +
            " / " +
            assetExsitingItem.ZoneName +
            " / " +
            assetExsitingItem.SubZoneName;

          setLocationInbound(Locations);
        } else if (assetExsitingItem.LocationTypeId === "5") {
          var Locations_base = "";

          if (!checkValidString(assetExsitingItem.SubBaseUnitName)) {
            Locations_base =
              Cliend_Details +
              " / " +
              assetExsitingItem.PropertyName +
              " / " +
              assetExsitingItem.ZoneGroupName +
              " / " +
              assetExsitingItem.ZoneName +
              " / " +
              assetExsitingItem.SubZoneName +
              " / " +
              assetExsitingItem.BaseUnitName;
          } else {
            Locations_base =
              Cliend_Details +
              " / " +
              assetExsitingItem.PropertyName +
              " / " +
              assetExsitingItem.ZoneGroupName +
              " / " +
              assetExsitingItem.ZoneName +
              " / " +
              assetExsitingItem.SubZoneName +
              " / " +
              assetExsitingItem.BaseUnitName +
              " / " +
              Locationform.subunit.SubBaseUnitName;
          }

          setLocationInbound(Locations_base);
        }
      } */
    }
  };

  const loadAssetDetails = async Result => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: Result,
      TypeId: '1',
    };

    const response = await apiGetAssetDetails(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      setAssetItem(asset_item);
      setAssetDetails(true);
      ZConsole('asset', asset_item);
      await AssetVaildationCheck(asset_item.Id);
    } else {
      ZCommon.ShowSnack('Invalid Asset Code! Try again!');
      setAssetDetails(false);
      setIsEnableReplace(true);
    }

    ZCommon.ShowLoading(false);
  };

  const loadAssetDetails2 = async Result => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: Result,
      TypeId: '2',
    };

    const response = await apiGetAssetDetails(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      setAssetExsitingItem(asset_item);
      setAssetExsitingDetails(true);

      await AssetVaildationCheck(asset_item.Id);
    } else {
      setAssetExsitingItem('');
      setAssetExsitingDetails(false);
      ZCommon.ShowSnack('Invalid Asset Code! Try again!');
    }

    ZCommon.ShowLoading(false);
  };

  const loadReplacement = async () => {
    setReplacement([]);
    ZCommon.ShowLoading(true);
    const params = {};
    const response = await apiGetNewAssetReplacement(params);
    ZConsole('res1', response);
    if (response && response.NewAssetReplacement?.length) {
      const arr = response.NewAssetReplacement;
      setReplacement(arr);
    } else {
      ZCommon.ShowSnack('No Data!');
    }

    ZCommon.ShowLoading(false);
  };

  const onSuccess = code => {
    setResult(code);
    setResultPrevious(code);
    setScan(false);
    // loadAssetDetails(code);
  };

  const OpenScan = () => {
    setScan(true);
    setResult();
    setResultPrevious('');
  };
  const locationValidation = () => {
    /* if (!result) {
      ZCommon.ShowSnack("Please enter Asset Code !");
      return;
    } else if (!selectLocationType.LocationTypeId) {
      ZCommon.ShowSnack("Please select Location !");
      return;
    }
 */
    gotoLocation();
  };

  const locationInBound = () => {
    props.navigation.navigate('Assetverification', {
      screen: 'location',
      params: {
        assetItem: assetItem,
        isForm: 1,
        isAsset: true, // Asset Dropdown
        isFacilityFrom: selectedOutboundTypeId,
        onSuccessAllItem: UpdateAllItem,
      },
    });
  };

  const UpdateAllItem = all_Item => {
    setAllItem(all_Item);
  };

  const gotoLocation = () => {
    props.navigation.navigate('Assetverification', {
      screen: 'location',
      params: {
        assetItem: assetItem,
        isForm: 1,
        baseUnitDetails: '',
        isAsset: false,
        isFacilityFrom: locationId,
        onSuccessAllItem: UpdateAllItem,
      },
    });
  };

  const gotoLocationAsset = isStore => {
    props.navigation.navigate('Assetverification', {
      screen: 'location',
      params: {
        assetItem: assetItem,
        isForm: 1,
        isStore: isStore,
        baseUnitDetails: selectAssetStore,
        isAsset: true, // Asset Dropdown
        isFacilityFrom: selectedOutboundTypeId,
        onSuccessAllItem: UpdateAllItem,
      },
    });
  };

  const gotoCreateAsset = async () => {
    AsyncStorage.setItem('IsFromAC', '303');
    props.navigation.navigate('CreateNewAssetFMD', {
      //   screen: "AddLocationFMD",
      screen: 'AddProductDetailsFMD',
      params: {
        isFrom: 6,
        work_order_item: assetItem,
      },
    });
  };

  const Pagedata = () => {
    let AssetProperty =
      assetItem.ClientName +
      ' / ' +
      assetItem.ContractName +
      ' / ' +
      assetItem.PropertyName;

    setPropertyAsset(AssetProperty);
    loadAssetReplacementReason();
    loadAssetLocationType();
    loadStore();
    loadReplacement();
  };

  const CheckAssetCode = async code => {
    const params = {
      AssetCode: code,
      TypeId: '1',
    };

    const response = await apiGetAssetDetails(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      assetBorderColor = 'red';
      setAssetExsitingItem(asset_item);
      setAssetColor('green');
      setAssetExsitingDetails(true);
      setIsEnableReplace(true);

      await AssetVaildationCheck(asset_item.Id);
    } else {
      setAssetExsitingItem('');
      setAssetExsitingDetails(false);
      setAssetColor('red');
      setMesaage('');
    }
  };

  const formatAmount = value => {
    if (!value) {
      return '';
    }

    const [integerPart, decimalPart] = value.split('.');
    const formattedIntegerPart = integerPart
      .replace(/\D/g, '')
      .replace(/\B(?=(\d{3})+(?!\d))/g, ',');

    if (decimalPart === undefined) {
      return formattedIntegerPart;
    }

    if (decimalPart.length > 2) {
      return formattedIntegerPart + '.' + decimalPart.substring(0, 2);
    }

    return formattedIntegerPart + '.' + decimalPart;
  };

  const handleInputChange = text => {
    const cleanedText = text.replace(/[^0-9.]/g, ''); // Allow only numbers and decimal point
    const [integerPart, decimalPart] = cleanedText.split('.');

    if (integerPart.length > 16 && decimalPart === undefined) {
      return;
    }

    if (integerPart.length > 16 && decimalPart !== undefined) {
      return;
    }

    if (decimalPart !== undefined && decimalPart.length > 2) {
      return;
    }

    setScrap(cleanedText);
  };

  const LoadApprovals = async () => {
    const params = {};
    const response = await apiSupervisorsListForAsset(params);

    if (response && response.Status === '1') {
      setApprovals(response.SupervisorsListForAsset);
    }
  };

  React.useEffect(() => {
    if (resultPrevious.trim().length >= Config.DuplicateAssetVerifyLength) {
      const timeoutId = setTimeout(() => {
        CheckAssetCode(resultPrevious.trim());
      }, 500); // Adding a debounce of 500ms

      return () => clearTimeout(timeoutId);
    } else {
      setAssetColor('lightgray');
      setAssetExsitingItem('');
      setAssetExsitingDetails(false);
    }
  }, [resultPrevious]);

  React.useEffect(() => {
    ZConsole('assetItem For Replacement', assetItem);
    Pagedata();
    LoadApprovals();
  }, []);

  React.useEffect(() => {
    const willFocusSubscription = navigation.addListener('focus', () => {
      if (Locationform.isEnabled) {
        AddNewAssetFormFMD.ReportingLevelBaseUnit =
          Locationform.ReportingLevelBaseUnit;
        AddNewAssetFormFMD.ReplacementId = Locationform.ReportingLevel;
        const LOC_ID = !isNullOrEmpty(
          Locationform.ReportingLevelBaseUnit?.BaseUnitId,
        )
          ? Locationform.ReportingLevelBaseUnit?.BaseUnitId
          : '';

        setChangeLocationId(LOC_ID);

        const Cliend_Details =
          Locationform.customer.ClientName +
          ' / ' +
          Locationform.contract.ContractName;

        ZConsole(
          'Locationform.ReportingLevel ',
          Locationform.ReportingLevel.Id,
        );
        ZConsole('Cliend_Details ', Cliend_Details);
        ZConsole('Locationform.building ', Locationform.building.PropertyName);
        ZConsole(
          'Locationform.zoneGroup ',
          Locationform.zoneGroup.ZoneGroupName,
        );
        ZConsole('Locationform.zone ', Locationform.zone.ZoneName);
        ZConsole('Locationform.subzone ', Locationform.subzone.SubZoneName);
        ZConsole('Locationform.baseunit ', Locationform.baseunit.BaseUnitName);

        if (Locationform.ReportingLevel.Id === '1') {
          ZConsole('From 1');
          const Locations =
            Cliend_Details + ' / ' + Locationform.building.PropertyName;

          setLocation(Locations);
        } else if (Locationform.ReportingLevel.Id === '2') {
          ZConsole('From 2');
          const Locations =
            Cliend_Details +
            ' / ' +
            Locationform.building.PropertyName +
            ' / ' +
            Locationform.zoneGroup.ZoneGroupName;
          setLocation(Locations);
        } else if (Locationform.ReportingLevel.Id === '3') {
          ZConsole('From 3');
          const Locations =
            Cliend_Details +
            ' / ' +
            Locationform.building.PropertyName +
            ' / ' +
            Locationform.zoneGroup.ZoneGroupName +
            ' / ' +
            Locationform.zone.ZoneName;
          setLocation(Locations);
        } else if (Locationform.ReportingLevel.Id === '4') {
          ZConsole('From 4');
          const Locations =
            Cliend_Details +
            ' / ' +
            Locationform.building.PropertyName +
            ' / ' +
            Locationform.zoneGroup.ZoneGroupName +
            ' / ' +
            Locationform.zone.ZoneName +
            ' / ' +
            Locationform.subzone.SubZoneName;

          setLocation(Locations);
        } else if (Locationform.ReportingLevel.Id === '5') {
          var Locations_base = '';

          if (!checkValidString(Locationform.subunit.SubBaseUnitName)) {
            Locations_base =
              Cliend_Details +
              ' / ' +
              Locationform.building.PropertyName +
              ' / ' +
              Locationform.zoneGroup.ZoneGroupName +
              ' / ' +
              Locationform.zone.ZoneName +
              ' / ' +
              Locationform.subzone.SubZoneName +
              ' / ' +
              Locationform.baseunit.BaseUnitName;
          } else {
            Locations_base =
              Cliend_Details +
              ' / ' +
              Locationform.building.PropertyName +
              ' / ' +
              Locationform.zoneGroup.ZoneGroupName +
              ' / ' +
              Locationform.zone.ZoneName +
              ' / ' +
              Locationform.subzone.SubZoneName +
              ' / ' +
              Locationform.baseunit.BaseUnitName +
              ' / ' +
              Locationform.subunit.SubBaseUnitName;
          }

          setLocation(Locations_base);
        }

        Locationform.isEnabled = false;
      } /*  else {
        setLocation("");
      } */

      if (Locationform.isEnabledAsset) {
        ZConsole('Selected Asset Code ', Locationform.AssetCode);
        setResultPrevious(Locationform.AssetCode);
        //   loadAssetDetails2(Locationform.AssetCode);

        AddNewAssetFormFMD.ReportingLevelBaseUnit =
          Locationform.ReportingLevelBaseUnit;
        AddNewAssetFormFMD.ReplacementId = Locationform.ReportingLevel;

        const LOC_ID = !isNullOrEmpty(
          Locationform.ReportingLevelBaseUnit?.BaseUnitId,
        )
          ? Locationform.ReportingLevelBaseUnit?.BaseUnitId
          : '';

        setChangeLocationId(LOC_ID);

        const Cliend_Details =
          Locationform.customer.ClientName +
          ' / ' +
          Locationform.contract.ContractName;

        ZConsole(
          'Locationform.ReportingLevel ',
          Locationform.ReportingLevel.Id,
        );
        ZConsole('Cliend_Details ', Cliend_Details);
        ZConsole('Locationform.building ', Locationform.building.PropertyName);
        ZConsole(
          'Locationform.zoneGroup ',
          Locationform.zoneGroup.ZoneGroupName,
        );
        ZConsole('Locationform.zone ', Locationform.zone.ZoneName);
        ZConsole('Locationform.subzone ', Locationform.subzone.SubZoneName);
        ZConsole('Locationform.baseunit ', Locationform.baseunit.BaseUnitName);

        if (Locationform.ReportingLevel.Id === '1') {
          ZConsole('From 1');
          const Locations =
            Cliend_Details + ' / ' + Locationform.building.PropertyName;

          setLocationInbound(Locations);
        } else if (Locationform.ReportingLevel.Id === '2') {
          ZConsole('From 2');
          const Locations =
            Cliend_Details +
            ' / ' +
            Locationform.building.PropertyName +
            ' / ' +
            Locationform.zoneGroup.ZoneGroupName;
          setLocationInbound(Locations);
        } else if (Locationform.ReportingLevel.Id === '3') {
          ZConsole('From 3');
          const Locations =
            Cliend_Details +
            ' / ' +
            Locationform.building.PropertyName +
            ' / ' +
            Locationform.zoneGroup.ZoneGroupName +
            ' / ' +
            Locationform.zone.ZoneName;
          setLocationInbound(Locations);
        } else if (Locationform.ReportingLevel.Id === '4') {
          ZConsole('From 4');
          const Locations =
            Cliend_Details +
            ' / ' +
            Locationform.building.PropertyName +
            ' / ' +
            Locationform.zoneGroup.ZoneGroupName +
            ' / ' +
            Locationform.zone.ZoneName +
            ' / ' +
            Locationform.subzone.SubZoneName;

          setLocationInbound(Locations);
        } else if (Locationform.ReportingLevel.Id === '5') {
          var Locations_base = '';

          if (!checkValidString(Locationform.subunit.SubBaseUnitName)) {
            Locations_base =
              Cliend_Details +
              ' / ' +
              Locationform.building.PropertyName +
              ' / ' +
              Locationform.zoneGroup.ZoneGroupName +
              ' / ' +
              Locationform.zone.ZoneName +
              ' / ' +
              Locationform.subzone.SubZoneName +
              ' / ' +
              Locationform.baseunit.BaseUnitName;
          } else {
            Locations_base =
              Cliend_Details +
              ' / ' +
              Locationform.building.PropertyName +
              ' / ' +
              Locationform.zoneGroup.ZoneGroupName +
              ' / ' +
              Locationform.zone.ZoneName +
              ' / ' +
              Locationform.subzone.SubZoneName +
              ' / ' +
              Locationform.baseunit.BaseUnitName +
              ' / ' +
              Locationform.subunit.SubBaseUnitName;
          }

          setLocationInbound(Locations_base);
        }

        Locationform.isEnabledAsset = false;
      } /*  else {
        setLocationInbound("");
      } */
    });
    return willFocusSubscription;
  }, [navigation]);

  return (
    <Provider>
      {!scan && (
        <View style={{ flex: 1, backgroundColor: colors.mainBackground }}>
          <ScrollView>
            <View style={{}}>
              <Card
                style={{
                  backgroundColor: '#ffffff',
                  marginHorizontal: 10,
                  paddingVertical: 10,
                  marginVertical: 5,
                  borderRadius: 5,
                  paddingHorizontal: 5,
                }}
              >
                <ZFormField
                  mandatory={true}
                  mt={5}
                  label={'Action for Outbound Asset'}
                  valueField={
                    <Dropdown
                      style={styles.dropdown}
                      itemTextStyle={{
                        color: colors.text1,
                        fontFamily: Config.font.regular,
                      }}
                      search
                      inputSearchStyle={{
                        color: colors.text1,
                        fontFamily: Config.font.regular,
                        fontSize: 13,
                      }}
                      data={locationType}
                      labelField="LocationTypeName"
                      valueField="LocationTypeId"
                      placeholder="Select Action for Outbound Asset "
                      placeholderStyle={styles.placeholderStyles}
                      searchPlaceholder="Search..."
                      searchPlaceholderTextColor={colors.text1}
                      selectedTextStyle={{
                        color: colors.text1,
                        fontFamily: Config.font.regular,
                        fontSize: 13,
                      }}
                      value={selectLocationType}
                      onChange={item => {
                        Locationform.isEnabled = false;
                        setSelectLocationType(item);
                        OutboundType = item.LocationTypeId;
                        setLocationId(item.LocationTypeId);
                        setSelectReason({});
                        setRemark('');
                        setScrap('');
                        setselectReplacement({});
                        setselectReplaceId('');
                        setLocation('');
                        setLocationInbound('');
                        setSelectStore({});
                        setResultPrevious('');
                        setAssetExsitingItem('');
                        setAssetExsitingDetails(false);
                        setselectedOutboundAsset({});
                        setSelectAssetStore({});
                        setselectedOutboundTypeId('');
                        setIsEditable(false);
                        setChangeLocationId('');
                      }}
                    />
                  }
                />
              </Card>

              {locationId ? (
                <>
                  {locationId === '2' ? (
                    <>
                      <Card
                        style={{
                          backgroundColor: '#ffffff',
                          marginHorizontal: 10,
                          paddingVertical: 10,
                          marginVertical: 5,
                          borderRadius: 5,
                          paddingHorizontal: 5,
                        }}
                      >
                        <ZFormField
                          mandatory={true}
                          mt={5}
                          label={'Store'}
                          valueField={
                            <Dropdown
                              style={styles.dropdown}
                              itemTextStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                              }}
                              search
                              inputSearchStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                                fontSize: 13,
                              }}
                              data={store}
                              labelField="StoreNameLabel"
                              valueField="StoreId"
                              placeholder="Select Store"
                              placeholderStyle={styles.placeholderStyles}
                              selectedTextStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                                fontSize: 13,
                              }}
                              searchPlaceholder="Search..."
                              value={selectStore}
                              onChange={item => {
                                setSelectStore(item);
                              }}
                            />
                          }
                        />

                        <ZFormField
                          mandatory={true}
                          mt={5}
                          label={'Reason'}
                          valueField={
                            <Dropdown
                              style={styles.dropdown}
                              itemTextStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                              }}
                              search
                              inputSearchStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                                fontSize: 13,
                              }}
                              data={reason}
                              labelField="Reason"
                              valueField="Id"
                              placeholder="Select Reason"
                              placeholderStyle={styles.placeholderStyles}
                              selectedTextStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                                fontSize: 13,
                              }}
                              searchPlaceholder="Search..."
                              value={selectReason}
                              onChange={item => {
                                setSelectReason(item);
                              }}
                            />
                          }
                        />

                        <ZFldTextBox2
                          mt={5}
                          label={'Remarks'}
                          mandatory={true}
                          onChangeText={handleRemarks}
                          value={remark}
                          placeholder={'Enter Remarks'}
                          style={{ backgroundColor: colors.textbackgroundclr }}
                        />
                      </Card>
                      <Card
                        style={{
                          backgroundColor: '#ffffff',
                          marginHorizontal: 10,
                          paddingVertical: 10,
                          marginVertical: 5,
                          borderRadius: 5,
                          paddingHorizontal: 5,
                        }}
                      >
                        <ZFormField
                          mandatory={true}
                          mt={5}
                          label={'Inbound Asset Type'}
                          valueField={
                            <Dropdown
                              style={styles.dropdown}
                              itemTextStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                              }}
                              // search
                              inputSearchStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                                fontSize: 13,
                              }}
                              data={replacement}
                              labelField="ReplacementName"
                              valueField="ReplacementId"
                              placeholder="Select Replacement"
                              placeholderStyle={styles.placeholderStyles}
                              selectedTextStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                                fontSize: 13,
                              }}
                              searchPlaceholder="Search..."
                              value={selectReplacement}
                              onChange={item => {
                                Locationform.isEnabledAsset = false;
                                setAssetExsitingItem('');
                                setAssetExsitingDetails(false);
                                setselectReplacement(item);
                                setselectedOutboundTypeId('');
                                setLocationInbound('');
                                setselectReplaceId(item.ReplacementId);
                                if (item.ReplacementId === '1') {
                                  loadLocationTypeNew();
                                } else {
                                  setIsEnableReplace(false);
                                }
                              }}
                            />
                          }
                        />

                        {selectReplaceId === '1' ? (
                          <>
                            <ZFormField
                              mandatory={true}
                              mt={5}
                              label={'Action for Inbound Asset'}
                              valueField={
                                <Dropdown
                                  style={styles.dropdown}
                                  itemTextStyle={{
                                    color: colors.text1,
                                    fontFamily: Config.font.regular,
                                  }}
                                  //  search
                                  inputSearchStyle={{
                                    color: colors.text1,
                                    fontFamily: Config.font.regular,
                                    fontSize: 13,
                                  }}
                                  data={OutboundAsset}
                                  labelField="LocationTypeName"
                                  valueField="LocationTypeId"
                                  placeholder="Select Action for Inbound Asset "
                                  placeholderStyle={styles.placeholderStyles}
                                  searchPlaceholder="Search..."
                                  searchPlaceholderTextColor={colors.text1}
                                  selectedTextStyle={{
                                    color: colors.text1,
                                    fontFamily: Config.font.regular,
                                    fontSize: 13,
                                  }}
                                  value={selectedOutboundAsset}
                                  onChange={item => {
                                    setselectedOutboundAsset(item);
                                    setSelectAssetStore({});
                                    setselectedOutboundTypeId('');
                                    setResultPrevious('');
                                    setAssetExsitingItem('');
                                    setAssetExsitingDetails(false);
                                    setLocationInbound('');
                                    if (
                                      item.LocationTypeId === '3' ||
                                      item.LocationTypeId === '8'
                                    ) {
                                      setIsEditable(true);
                                    } else {
                                      setIsEditable(false);
                                    }
                                    setselectedOutboundTypeId(
                                      item.LocationTypeId,
                                    );
                                  }}
                                />
                              }
                            />

                            {selectedOutboundTypeId === '6' ? (
                              <ZFormField
                                mandatory={true}
                                mt={5}
                                label={'Store'}
                                valueField={
                                  <Dropdown
                                    style={styles.dropdown}
                                    itemTextStyle={{
                                      color: colors.text1,
                                      fontFamily: Config.font.regular,
                                    }}
                                    search
                                    inputSearchStyle={{
                                      color: colors.text1,
                                      fontFamily: Config.font.regular,
                                      fontSize: 13,
                                    }}
                                    data={store}
                                    labelField="StoreNameLabel"
                                    valueField="StoreId"
                                    placeholder="Select Store"
                                    placeholderStyle={styles.placeholderStyles}
                                    selectedTextStyle={{
                                      color: colors.text1,
                                      fontFamily: Config.font.regular,
                                      fontSize: 13,
                                    }}
                                    searchPlaceholder="Search..."
                                    value={selectAssetStore}
                                    onChange={item => {
                                      setSelectAssetStore(item);
                                      setIsEditable(true);
                                      setResultPrevious('');
                                      setAssetExsitingDetails(false);
                                      setAssetExsitingItem('');
                                    }}
                                  />
                                }
                              />
                            ) : selectedOutboundTypeId === '3' ? (
                              <ZFormField
                                mandatory={true}
                                label={'Property'}
                                mt={5}
                                valueField={
                                  <TextInput
                                    style={{
                                      borderWidth: 1,
                                      borderColor: 'lightgray',
                                      paddingVertical: 10,
                                      paddingHorizontal: 10,
                                      backgroundColor: colors.textbackgroundclr,
                                      color: colors.black,
                                      // marginHorizontal: 15,
                                      borderRadius: 5,
                                      // marginVertical: 10,
                                      fontFamily: Config.font.regular,
                                    }}
                                    multiline={true}
                                    placeholder={'Property'}
                                    placeholderTextColor={
                                      colors.placeholdertxt1
                                    }
                                    onChangeText={setPropertyAsset}
                                    value={propertyAsset}
                                    editable={false}
                                  />
                                }
                              />
                            ) : selectedOutboundTypeId === '8' ? (
                              <TouchableOpacity
                                onPress={() => locationInBound()}
                              >
                                <ZFormField
                                  mandatory={true}
                                  label={'Location'}
                                  mt={5}
                                  valueField={
                                    <TextInput
                                      style={{
                                        borderWidth: 1,
                                        borderColor: 'lightgray',
                                        paddingVertical: 10,
                                        paddingHorizontal: 10,
                                        backgroundColor:
                                          colors.textbackgroundclr,
                                        color: colors.black,
                                        // marginHorizontal: 15,
                                        borderRadius: 5,
                                        // marginVertical: 10,
                                        fontFamily: Config.font.regular,
                                      }}
                                      multiline={true}
                                      placeholder={'Location'}
                                      placeholderTextColor={
                                        colors.placeholdertxt1
                                      }
                                      onChangeText={setLocationInbound}
                                      value={locationInbound}
                                      editable={false}
                                    />
                                  }
                                />
                              </TouchableOpacity>
                            ) : null}

                            <View
                              style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                // paddingHorizontal: 15,
                              }}
                            >
                              <ZText
                                style={{ fontSize: 16, fontWeight: '600' }}
                              >
                                Existing Asset Code{' '}
                                <ZText style={{ color: colors.red }}>*</ZText>
                              </ZText>

                              <TouchableOpacity
                                disabled={!IsEditable}
                                style={{
                                  // padding: 5,
                                  // borderWidth: 1,
                                  //  borderColor: colors.borderclr,
                                  // borderRadius: 5,
                                  flexDirection: 'row',
                                  // marginTop: 43,
                                  height: 45,
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                                onPress={async () => {
                                  OpenScan();
                                }}
                              >
                                <Ionicons
                                  name="barcode-outline"
                                  size={25}
                                  color={
                                    !IsEditable ? colors.gray : colors.button
                                  }
                                ></Ionicons>

                                <ZText
                                  style={{
                                    color: !IsEditable
                                      ? colors.gray
                                      : colors.button,
                                    paddingLeft: 5,
                                  }}
                                >
                                  Direct Scan
                                </ZText>
                              </TouchableOpacity>
                            </View>

                            <View
                              style={{
                                flexDirection: 'row',
                                // marginHorizontal: 15,
                              }}
                            >
                              <View style={{ flex: 1 }}>
                                <TextInput
                                  style={{
                                    borderWidth: 1,
                                    paddingVertical: 10,
                                    paddingHorizontal: 10,
                                    backgroundColor: colors.textbackgroundclr,
                                    //  marginHorizontal: 15,
                                    borderRadius: 5,
                                    //  marginVertical: 10,
                                    fontFamily: Config.font.regular,
                                    borderColor: assetColor,
                                    color: colors.text1,
                                    height: 45,
                                  }}
                                  editable={IsEditable}
                                  placeholder={'Asset Code'}
                                  placeholderTextColor={colors.placeholdertxt1}
                                  onChangeText={setResultPrevious}
                                  value={resultPrevious}
                                />
                              </View>
                              <View
                                style={{
                                  justifyContent: 'center',
                                  marginLeft: 5,
                                }}
                              >
                                <View
                                  style={{
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                  }}
                                >
                                  <TouchableOpacity
                                    disabled={!IsEditable}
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
                                      if (selectedOutboundTypeId === '6') {
                                        if (
                                          Object.keys(selectAssetStore)
                                            .length == 0
                                        ) {
                                          ZCommon.ShowSnack(
                                            'Please Action for Store !',
                                          );
                                          return;
                                        }

                                        gotoLocationAsset(true);
                                      } else {
                                        gotoLocationAsset(false);
                                      }
                                    }}
                                  >
                                    <Ionicons
                                      name="search-outline"
                                      size={25}
                                      color={
                                        !IsEditable
                                          ? colors.gray
                                          : colors.button
                                      }
                                    />
                                  </TouchableOpacity>
                                  <TouchableOpacity
                                    disabled={!IsEditable}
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
                                      if (
                                        !resultPrevious ||
                                        !checkValidString(resultPrevious)
                                      ) {
                                        ZCommon.ShowSnack(
                                          'Please fill Asset Code!',
                                        );
                                        return;
                                      }

                                      loadAssetDetails2(resultPrevious);
                                    }}
                                  >
                                    <AntDesigns
                                      name="enter"
                                      size={30}
                                      color={
                                        !IsEditable
                                          ? colors.gray
                                          : colors.button
                                      }
                                    />
                                  </TouchableOpacity>
                                </View>
                              </View>
                            </View>

                            {assetExsitingDetails ? (
                              <View
                                style={{
                                  marginHorizontal: 15,
                                  marginVertical: 15,
                                  borderWidth: 0.5,
                                  borderRadius: 5,
                                  borderColor: 'gray',
                                  paddingVertical: 10,
                                  paddingHorizontal: 10,
                                }}
                              >
                                <View
                                  style={{
                                    flexDirection: 'row',
                                  }}
                                >
                                  <Ionicons
                                    name="map-outline"
                                    size={20}
                                    color={colors.text2}
                                  />
                                  <ZText
                                    style={{
                                      // color: colors.black,
                                      paddingLeft: 10,
                                      fontWeight: '500',
                                      fontSize: 13,
                                      width: '85%',
                                    }}
                                  >
                                    {assetExsitingItem.AssetMasterCategoryName +
                                      ' / ' +
                                      assetExsitingItem.AssetCategoryName +
                                      ' / ' +
                                      assetExsitingItem.AssetSubCategoryName}
                                  </ZText>
                                </View>
                                <View
                                  style={{
                                    flexDirection: 'row',
                                    marginTop: 10,
                                  }}
                                >
                                  <Ionicons
                                    name="location-outline"
                                    size={20}
                                    color={colors.text2}
                                  />
                                  <ZText
                                    style={{
                                      // color: colors.black,
                                      paddingLeft: 10,
                                      fontWeight: '500',
                                      width: '85%',
                                      fontSize: 13,
                                    }}
                                  >
                                    {assetExsitingItem.AreaName +
                                      ',' +
                                      assetExsitingItem.PropertyName +
                                      ',' +
                                      assetExsitingItem.ZoneGroupName +
                                      ',' +
                                      assetExsitingItem.ZoneName +
                                      ',' +
                                      assetExsitingItem.SubZoneName +
                                      ',' +
                                      assetExsitingItem.BaseUnitName}
                                  </ZText>
                                </View>
                              </View>
                            ) : null}

                            <ZFormField
                              label={'Reviewer'}
                              mandatory={Config.IsMandatoryApprover}
                              mt={Config.formField.mt}
                              valueField={
                                <Dropdown
                                  selectedTextStyle={{
                                    color: colors.black,
                                    fontFamily: Config.font.regular,
                                    fontSize: 13,
                                  }}
                                  style={styles.dropdown}
                                  search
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
                                  labelField="SupervisorName"
                                  searchField="SupervisorName"
                                  valueField="SupervisorId"
                                  placeholder={'Reviewer'}
                                  data={approvals}
                                  value={selectApprovals}
                                  dropdownPosition="top"
                                  onChange={item => {
                                    setSelectApprovals(item);
                                    AddNewAssetFormFMD.Approvals = item;
                                    AddNewAssetFormFMD.ApprovalsId =
                                      item.SupervisorId;
                                  }}
                                />
                              }
                            />
                          </>
                        ) : null}
                      </Card>
                    </>
                  ) : locationId === '3' || locationId === '7' ? (
                    <>
                      <Card
                        style={{
                          backgroundColor: '#ffffff',
                          marginHorizontal: 10,
                          paddingVertical: 10,
                          marginVertical: 5,
                          borderRadius: 5,
                          paddingHorizontal: 5,
                        }}
                      >
                        <TouchableOpacity onPress={() => locationValidation()}>
                          <ZFormField
                            mandatory={true}
                            label={'Location'}
                            mt={5}
                            valueField={
                              <TextInput
                                style={{
                                  borderWidth: 1,
                                  borderColor: 'lightgray',
                                  paddingVertical: 10,
                                  paddingHorizontal: 10,
                                  backgroundColor: colors.textbackgroundclr,
                                  color: colors.black,
                                  // marginHorizontal: 15,
                                  borderRadius: 5,
                                  // marginVertical: 10,
                                  fontFamily: Config.font.regular,
                                }}
                                multiline={true}
                                placeholder={'Location'}
                                placeholderTextColor={colors.placeholdertxt1}
                                onChangeText={setLocation}
                                value={location}
                                editable={false}
                              />
                            }
                          />
                        </TouchableOpacity>

                        <ZFormField
                          mandatory={true}
                          mt={5}
                          label={'Reason'}
                          valueField={
                            <Dropdown
                              style={styles.dropdown}
                              itemTextStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                              }}
                              search
                              inputSearchStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                                fontSize: 13,
                              }}
                              data={reason}
                              labelField="Reason"
                              valueField="Id"
                              placeholder="Select Reason"
                              placeholderStyle={styles.placeholderStyles}
                              selectedTextStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                                fontSize: 13,
                              }}
                              searchPlaceholder="Search..."
                              value={selectReason}
                              onChange={item => {
                                setSelectReason(item);
                              }}
                            />
                          }
                        />

                        <ZFldTextBox2
                          mt={5}
                          label={'Remarks'}
                          mandatory={true}
                          onChangeText={handleRemarks}
                          value={remark}
                          placeholder={'Enter Remarks'}
                          style={{ backgroundColor: colors.textbackgroundclr }}
                        />
                      </Card>
                      <Card
                        style={{
                          backgroundColor: '#ffffff',
                          marginHorizontal: 10,
                          paddingVertical: 10,
                          marginVertical: 5,
                          borderRadius: 5,
                          paddingHorizontal: 5,
                        }}
                      >
                        <ZFormField
                          mandatory={true}
                          mt={5}
                          label={'Inbound Asset Type'}
                          valueField={
                            <Dropdown
                              style={styles.dropdown}
                              itemTextStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                              }}
                              // search
                              inputSearchStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                                fontSize: 13,
                              }}
                              data={replacement}
                              labelField="ReplacementName"
                              valueField="ReplacementId"
                              placeholder="Select Replacement"
                              placeholderStyle={styles.placeholderStyles}
                              selectedTextStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                                fontSize: 13,
                              }}
                              searchPlaceholder="Search..."
                              value={selectReplacement}
                              onChange={item => {
                                Locationform.isEnabledAsset = false;
                                setAssetExsitingItem('');
                                setAssetExsitingDetails(false);
                                setselectReplacement(item);
                                setselectedOutboundTypeId('');
                                setselectReplaceId(item.ReplacementId);
                                if (item.ReplacementId === '1') {
                                  loadLocationTypeNew();
                                } else {
                                  setIsEnableReplace(false);
                                }
                              }}
                            />
                          }
                        />

                        {selectReplaceId === '1' ? (
                          <>
                            <ZFormField
                              mandatory={true}
                              mt={5}
                              label={'Action for Inbound Asset'}
                              valueField={
                                <Dropdown
                                  style={styles.dropdown}
                                  itemTextStyle={{
                                    color: colors.text1,
                                    fontFamily: Config.font.regular,
                                  }}
                                  //  search
                                  inputSearchStyle={{
                                    color: colors.text1,
                                    fontFamily: Config.font.regular,
                                    fontSize: 13,
                                  }}
                                  data={OutboundAsset}
                                  labelField="LocationTypeName"
                                  valueField="LocationTypeId"
                                  placeholder="Select Action for Inbound Asset "
                                  placeholderStyle={styles.placeholderStyles}
                                  searchPlaceholder="Search..."
                                  searchPlaceholderTextColor={colors.text1}
                                  selectedTextStyle={{
                                    color: colors.text1,
                                    fontFamily: Config.font.regular,
                                    fontSize: 13,
                                  }}
                                  value={selectedOutboundAsset}
                                  onChange={item => {
                                    setselectedOutboundAsset(item);
                                    setSelectAssetStore({});
                                    setResultPrevious('');
                                    setAssetExsitingItem('');
                                    setAssetExsitingDetails(false);
                                    setLocationInbound('');
                                    if (
                                      item.LocationTypeId === '3' ||
                                      item.LocationTypeId === '8'
                                    ) {
                                      setIsEditable(true);
                                    } else {
                                      setIsEditable(false);
                                    }
                                    setselectedOutboundTypeId(
                                      item.LocationTypeId,
                                    );
                                  }}
                                />
                              }
                            />

                            {selectedOutboundTypeId === '6' ? (
                              <ZFormField
                                mandatory={true}
                                mt={5}
                                label={'Store'}
                                valueField={
                                  <Dropdown
                                    style={styles.dropdown}
                                    itemTextStyle={{
                                      color: colors.text1,
                                      fontFamily: Config.font.regular,
                                    }}
                                    search
                                    inputSearchStyle={{
                                      color: colors.text1,
                                      fontFamily: Config.font.regular,
                                      fontSize: 13,
                                    }}
                                    data={store}
                                    labelField="StoreNameLabel"
                                    valueField="StoreId"
                                    placeholder="Select Store"
                                    placeholderStyle={styles.placeholderStyles}
                                    selectedTextStyle={{
                                      color: colors.text1,
                                      fontFamily: Config.font.regular,
                                      fontSize: 13,
                                    }}
                                    searchPlaceholder="Search..."
                                    value={selectAssetStore}
                                    onChange={item => {
                                      setSelectAssetStore(item);
                                      setIsEditable(true);
                                      setResultPrevious('');
                                      setAssetExsitingDetails(false);
                                      setAssetExsitingItem('');
                                    }}
                                  />
                                }
                              />
                            ) : selectedOutboundTypeId === '3' ? (
                              <ZFormField
                                mandatory={true}
                                label={'Property'}
                                mt={5}
                                valueField={
                                  <TextInput
                                    style={{
                                      borderWidth: 1,
                                      borderColor: 'lightgray',
                                      paddingVertical: 10,
                                      paddingHorizontal: 10,
                                      backgroundColor: colors.textbackgroundclr,
                                      color: colors.black,
                                      // marginHorizontal: 15,
                                      borderRadius: 5,
                                      // marginVertical: 10,
                                      fontFamily: Config.font.regular,
                                    }}
                                    multiline={true}
                                    placeholder={'Property'}
                                    placeholderTextColor={
                                      colors.placeholdertxt1
                                    }
                                    onChangeText={setPropertyAsset}
                                    value={propertyAsset}
                                    editable={false}
                                  />
                                }
                              />
                            ) : selectedOutboundTypeId === '8' ? (
                              <TouchableOpacity
                                onPress={() => locationInBound()}
                              >
                                <ZFormField
                                  mandatory={true}
                                  label={'Location'}
                                  mt={5}
                                  valueField={
                                    <TextInput
                                      style={{
                                        borderWidth: 1,
                                        borderColor: 'lightgray',
                                        paddingVertical: 10,
                                        paddingHorizontal: 10,
                                        backgroundColor:
                                          colors.textbackgroundclr,
                                        color: colors.black,
                                        // marginHorizontal: 15,
                                        borderRadius: 5,
                                        // marginVertical: 10,
                                        fontFamily: Config.font.regular,
                                      }}
                                      multiline={true}
                                      placeholder={'Location'}
                                      placeholderTextColor={
                                        colors.placeholdertxt1
                                      }
                                      onChangeText={setLocationInbound}
                                      value={locationInbound}
                                      editable={false}
                                    />
                                  }
                                />
                              </TouchableOpacity>
                            ) : null}

                            <View
                              style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                // paddingHorizontal: 15,
                              }}
                            >
                              <ZText
                                style={{ fontSize: 16, fontWeight: '600' }}
                              >
                                Existing Asset Code{' '}
                                <ZText style={{ color: colors.red }}>*</ZText>
                              </ZText>

                              <TouchableOpacity
                                disabled={!IsEditable}
                                style={{
                                  // padding: 5,
                                  // borderWidth: 1,
                                  //  borderColor: colors.borderclr,
                                  // borderRadius: 5,
                                  flexDirection: 'row',
                                  // marginTop: 43,
                                  height: 45,
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                                onPress={async () => {
                                  OpenScan();
                                }}
                              >
                                <Ionicons
                                  name="barcode-outline"
                                  size={25}
                                  color={
                                    !IsEditable ? colors.gray : colors.button
                                  }
                                ></Ionicons>

                                <ZText
                                  style={{
                                    color: !IsEditable
                                      ? colors.gray
                                      : colors.button,
                                    paddingLeft: 5,
                                  }}
                                >
                                  Direct Scan
                                </ZText>
                              </TouchableOpacity>
                            </View>

                            <View
                              style={{
                                flexDirection: 'row',
                                // marginHorizontal: 15,
                              }}
                            >
                              <View style={{ flex: 1 }}>
                                <TextInput
                                  style={{
                                    borderWidth: 1,
                                    paddingVertical: 10,
                                    paddingHorizontal: 10,
                                    backgroundColor: colors.textbackgroundclr,
                                    //  marginHorizontal: 15,
                                    borderRadius: 5,
                                    //  marginVertical: 10,
                                    fontFamily: Config.font.regular,
                                    borderColor: assetColor,
                                    color: colors.text1,
                                    height: 45,
                                  }}
                                  editable={IsEditable}
                                  placeholder={'Asset Code'}
                                  placeholderTextColor={colors.placeholdertxt1}
                                  onChangeText={setResultPrevious}
                                  value={resultPrevious}
                                />
                              </View>
                              <View
                                style={{
                                  justifyContent: 'center',
                                  marginLeft: 5,
                                }}
                              >
                                <View
                                  style={{
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                  }}
                                >
                                  <TouchableOpacity
                                    disabled={!IsEditable}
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
                                      if (selectedOutboundTypeId === '6') {
                                        if (
                                          Object.keys(selectAssetStore)
                                            .length == 0
                                        ) {
                                          ZCommon.ShowSnack(
                                            'Please Action for Store !',
                                          );
                                          return;
                                        }

                                        gotoLocationAsset(true);
                                      } else {
                                        gotoLocationAsset(false);
                                      }
                                    }}
                                  >
                                    <Ionicons
                                      name="search-outline"
                                      size={25}
                                      color={
                                        !IsEditable
                                          ? colors.gray
                                          : colors.button
                                      }
                                    />
                                  </TouchableOpacity>
                                  <TouchableOpacity
                                    disabled={!IsEditable}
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
                                      if (
                                        !resultPrevious ||
                                        !checkValidString(resultPrevious)
                                      ) {
                                        ZCommon.ShowSnack(
                                          'Please fill Asset Code!',
                                        );
                                        return;
                                      }

                                      loadAssetDetails2(resultPrevious);
                                    }}
                                  >
                                    <AntDesigns
                                      name="enter"
                                      size={30}
                                      color={
                                        !IsEditable
                                          ? colors.gray
                                          : colors.button
                                      }
                                    />
                                  </TouchableOpacity>
                                </View>
                              </View>
                            </View>

                            {assetExsitingDetails ? (
                              <View
                                style={{
                                  marginHorizontal: 15,
                                  marginVertical: 15,
                                  borderWidth: 0.5,
                                  borderRadius: 5,
                                  borderColor: 'gray',
                                  paddingVertical: 10,
                                  paddingHorizontal: 10,
                                }}
                              >
                                <View
                                  style={{
                                    flexDirection: 'row',
                                  }}
                                >
                                  <Ionicons
                                    name="map-outline"
                                    size={20}
                                    color={colors.text2}
                                  />
                                  <ZText
                                    style={{
                                      // color: colors.black,
                                      paddingLeft: 10,
                                      fontWeight: '500',
                                      fontSize: 13,
                                      width: '85%',
                                    }}
                                  >
                                    {assetExsitingItem.AssetMasterCategoryName +
                                      ' / ' +
                                      assetExsitingItem.AssetCategoryName +
                                      ' / ' +
                                      assetExsitingItem.AssetSubCategoryName}
                                  </ZText>
                                </View>
                                <View
                                  style={{
                                    flexDirection: 'row',
                                    marginTop: 10,
                                  }}
                                >
                                  <Ionicons
                                    name="location-outline"
                                    size={20}
                                    color={colors.text2}
                                  />
                                  <ZText
                                    style={{
                                      // color: colors.black,
                                      paddingLeft: 10,
                                      fontWeight: '500',
                                      width: '85%',
                                      fontSize: 13,
                                    }}
                                  >
                                    {assetExsitingItem.AreaName +
                                      ',' +
                                      assetExsitingItem.PropertyName +
                                      ',' +
                                      assetExsitingItem.ZoneGroupName +
                                      ',' +
                                      assetExsitingItem.ZoneName +
                                      ',' +
                                      assetExsitingItem.SubZoneName +
                                      ',' +
                                      assetExsitingItem.BaseUnitName}
                                  </ZText>
                                </View>
                              </View>
                            ) : null}
                            <ZFormField
                              label={'Reviewer'}
                              mandatory={Config.IsMandatoryApprover}
                              mt={Config.formField.mt}
                              valueField={
                                <Dropdown
                                  selectedTextStyle={{
                                    color: colors.black,
                                    fontFamily: Config.font.regular,
                                    fontSize: 13,
                                  }}
                                  style={styles.dropdown}
                                  search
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
                                  labelField="SupervisorName"
                                  searchField="SupervisorName"
                                  valueField="SupervisorId"
                                  placeholder={'Reviewer'}
                                  data={approvals}
                                  value={selectApprovals}
                                  dropdownPosition="top"
                                  onChange={item => {
                                    setSelectApprovals(item);
                                    AddNewAssetFormFMD.Approvals = item;
                                    AddNewAssetFormFMD.ApprovalsId =
                                      item.SupervisorId;
                                  }}
                                />
                              }
                            />
                          </>
                        ) : null}
                      </Card>
                    </>
                  ) : locationId === '5' ? (
                    <>
                      <Card
                        style={{
                          backgroundColor: '#ffffff',
                          marginHorizontal: 10,
                          paddingVertical: 10,
                          marginVertical: 5,
                          borderRadius: 5,
                          paddingHorizontal: 5,
                        }}
                      >
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            // marginHorizontal: 15,
                            marginTop: 5,
                          }}
                        >
                          <ZText
                            style={{
                              fontSize: 16,
                              fontWeight: '600',
                            }}
                          >
                            Salvage/ Scrap Value{' '}
                            <ZText
                              style={{
                                color: colors.black + 'df',
                                fontSize: 11,
                              }}
                            >
                              (Expected)
                            </ZText>
                          </ZText>
                          <ZText
                            style={{
                              marginLeft: 15,
                              color: colors.button,
                              fontSize: 12,
                            }}
                          >
                            AED{' '}
                          </ZText>
                        </View>
                        <TextInput
                          style={{
                            borderWidth: 1,
                            borderColor: 'lightgray',
                            paddingVertical: 10,
                            //   paddingHorizontal: 10,
                            backgroundColor: colors.textbackgroundclr,
                            color: colors.black,
                            // marginHorizontal: 15,
                            borderRadius: 5,
                            marginVertical: 10,
                            fontFamily: Config.font.regular,
                            fontSize: 13,
                          }}
                          //maxLength={8}
                          keyboardType="numeric"
                          placeholder={'Enter Salvage/ Scrap Value'}
                          placeholderTextColor={colors.placeholdertxt1}
                          onChangeText={handleInputChange}
                          value={formatAmount(scrap)}
                        />

                        <ZFormField
                          mandatory={true}
                          mt={5}
                          label={'Reason'}
                          valueField={
                            <Dropdown
                              style={styles.dropdown}
                              itemTextStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                              }}
                              search
                              inputSearchStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                                fontSize: 13,
                              }}
                              selectedTextStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                                fontSize: 13,
                              }}
                              data={reason}
                              labelField="Reason"
                              valueField="Id"
                              placeholder="Select Reason"
                              placeholderStyle={styles.placeholderStyles}
                              searchPlaceholder="Search..."
                              value={selectReason}
                              onChange={item => {
                                setSelectReason(item);
                              }}
                            />
                          }
                        />

                        <ZFldTextBox2
                          mt={5}
                          label={'Remarks'}
                          mandatory={true}
                          onChangeText={handleRemarks}
                          value={remark}
                          placeholder={'Enter Remarks'}
                          style={{ backgroundColor: colors.textbackgroundclr }}
                        />
                      </Card>
                      <Card
                        style={{
                          backgroundColor: '#ffffff',
                          marginHorizontal: 10,
                          paddingVertical: 10,
                          marginVertical: 5,
                          borderRadius: 5,
                          paddingHorizontal: 5,
                        }}
                      >
                        <ZFormField
                          mandatory={true}
                          mt={5}
                          label={'Inbound Asset Type'}
                          valueField={
                            <Dropdown
                              style={styles.dropdown}
                              itemTextStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                                fontSize: 13,
                              }}
                              //search
                              inputSearchStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                                fontSize: 13,
                              }}
                              data={replacement}
                              labelField="ReplacementName"
                              valueField="ReplacementId"
                              placeholder="Select Replacement"
                              placeholderStyle={styles.placeholderStyles}
                              selectedTextStyle={{
                                color: colors.text1,
                                fontFamily: Config.font.regular,
                                fontSize: 13,
                              }}
                              searchPlaceholder="Search..."
                              value={selectReplacement}
                              onChange={item => {
                                Locationform.isEnabledAsset = false;
                                setAssetExsitingItem('');
                                setAssetExsitingDetails(false);
                                setselectReplacement(item);
                                setselectedOutboundTypeId('');
                                setselectReplaceId(item.ReplacementId);
                                if (item.ReplacementId === '1') {
                                  loadLocationTypeNew();
                                } else {
                                  setIsEnableReplace(false);
                                }
                              }}
                            />
                          }
                        />

                        {selectReplaceId === '1' ? (
                          <>
                            <ZFormField
                              mandatory={true}
                              mt={5}
                              label={'Action for Inbound Asset'}
                              valueField={
                                <Dropdown
                                  style={styles.dropdown}
                                  itemTextStyle={{
                                    color: colors.text1,
                                    fontFamily: Config.font.regular,
                                  }}
                                  //  search
                                  inputSearchStyle={{
                                    color: colors.text1,
                                    fontFamily: Config.font.regular,
                                    fontSize: 13,
                                  }}
                                  data={OutboundAsset}
                                  labelField="LocationTypeName"
                                  valueField="LocationTypeId"
                                  placeholder="Select Action for Inbound Asset "
                                  placeholderStyle={styles.placeholderStyles}
                                  searchPlaceholder="Search..."
                                  searchPlaceholderTextColor={colors.text1}
                                  selectedTextStyle={{
                                    color: colors.text1,
                                    fontFamily: Config.font.regular,
                                    fontSize: 13,
                                  }}
                                  value={selectedOutboundAsset}
                                  onChange={item => {
                                    setselectedOutboundAsset(item);
                                    setSelectAssetStore({});
                                    setResultPrevious('');
                                    setAssetExsitingItem('');
                                    setAssetExsitingDetails(false);
                                    setLocationInbound('');
                                    if (
                                      item.LocationTypeId === '3' ||
                                      item.LocationTypeId === '8'
                                    ) {
                                      setIsEditable(true);
                                    } else {
                                      setIsEditable(false);
                                    }
                                    setselectedOutboundTypeId(
                                      item.LocationTypeId,
                                    );
                                  }}
                                />
                              }
                            />

                            {selectedOutboundTypeId === '6' ? (
                              <ZFormField
                                mandatory={true}
                                mt={5}
                                label={'Store'}
                                valueField={
                                  <Dropdown
                                    style={styles.dropdown}
                                    itemTextStyle={{
                                      color: colors.text1,
                                      fontFamily: Config.font.regular,
                                    }}
                                    search
                                    inputSearchStyle={{
                                      color: colors.text1,
                                      fontFamily: Config.font.regular,
                                      fontSize: 13,
                                    }}
                                    data={store}
                                    labelField="StoreNameLabel"
                                    valueField="StoreId"
                                    placeholder="Select Store"
                                    placeholderStyle={styles.placeholderStyles}
                                    selectedTextStyle={{
                                      color: colors.text1,
                                      fontFamily: Config.font.regular,
                                      fontSize: 13,
                                    }}
                                    searchPlaceholder="Search..."
                                    value={selectAssetStore}
                                    onChange={item => {
                                      setSelectAssetStore(item);
                                      setIsEditable(true);
                                      setResultPrevious('');
                                      setAssetExsitingDetails(false);
                                      setAssetExsitingItem('');
                                    }}
                                  />
                                }
                              />
                            ) : selectedOutboundTypeId === '3' ? (
                              <ZFormField
                                mandatory={true}
                                label={'Property'}
                                mt={5}
                                valueField={
                                  <TextInput
                                    style={{
                                      borderWidth: 1,
                                      borderColor: 'lightgray',
                                      paddingVertical: 10,
                                      paddingHorizontal: 10,
                                      backgroundColor: colors.textbackgroundclr,
                                      color: colors.black,
                                      // marginHorizontal: 15,
                                      borderRadius: 5,
                                      // marginVertical: 10,
                                      fontFamily: Config.font.regular,
                                    }}
                                    multiline={true}
                                    placeholder={'Property'}
                                    placeholderTextColor={
                                      colors.placeholdertxt1
                                    }
                                    onChangeText={setPropertyAsset}
                                    value={propertyAsset}
                                    editable={false}
                                  />
                                }
                              />
                            ) : selectedOutboundTypeId === '8' ? (
                              <TouchableOpacity
                                onPress={() => locationInBound()}
                              >
                                <ZFormField
                                  mandatory={true}
                                  label={'Location'}
                                  mt={5}
                                  valueField={
                                    <TextInput
                                      style={{
                                        borderWidth: 1,
                                        borderColor: 'lightgray',
                                        paddingVertical: 10,
                                        paddingHorizontal: 10,
                                        backgroundColor:
                                          colors.textbackgroundclr,
                                        color: colors.black,
                                        // marginHorizontal: 15,
                                        borderRadius: 5,
                                        // marginVertical: 10,
                                        fontFamily: Config.font.regular,
                                      }}
                                      multiline={true}
                                      placeholder={'Location'}
                                      placeholderTextColor={
                                        colors.placeholdertxt1
                                      }
                                      onChangeText={setLocationInbound}
                                      value={locationInbound}
                                      editable={false}
                                    />
                                  }
                                />
                              </TouchableOpacity>
                            ) : null}

                            <View
                              style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                // paddingHorizontal: 15,
                              }}
                            >
                              <ZText
                                style={{ fontSize: 16, fontWeight: '600' }}
                              >
                                Existing Asset Code{' '}
                                <ZText style={{ color: colors.red }}>*</ZText>
                              </ZText>

                              <TouchableOpacity
                                disabled={!IsEditable}
                                style={{
                                  // padding: 5,
                                  // borderWidth: 1,
                                  //  borderColor: colors.borderclr,
                                  // borderRadius: 5,
                                  flexDirection: 'row',
                                  // marginTop: 43,
                                  height: 45,
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                                onPress={async () => {
                                  OpenScan();
                                }}
                              >
                                <Ionicons
                                  name="barcode-outline"
                                  size={25}
                                  color={
                                    !IsEditable ? colors.gray : colors.button
                                  }
                                ></Ionicons>

                                <ZText
                                  style={{
                                    color: !IsEditable
                                      ? colors.gray
                                      : colors.button,
                                    paddingLeft: 5,
                                  }}
                                >
                                  Direct Scan
                                </ZText>
                              </TouchableOpacity>
                            </View>

                            <View
                              style={{
                                flexDirection: 'row',
                                // marginHorizontal: 15,
                              }}
                            >
                              <View style={{ flex: 1 }}>
                                <TextInput
                                  style={{
                                    borderWidth: 1,
                                    paddingVertical: 10,
                                    paddingHorizontal: 10,
                                    backgroundColor: colors.textbackgroundclr,
                                    //  marginHorizontal: 15,
                                    borderRadius: 5,
                                    //  marginVertical: 10,
                                    fontFamily: Config.font.regular,
                                    borderColor: assetColor,
                                    color: colors.text1,
                                    height: 45,
                                  }}
                                  editable={IsEditable}
                                  placeholder={'Asset Code'}
                                  placeholderTextColor={colors.placeholdertxt1}
                                  onChangeText={setResultPrevious}
                                  value={resultPrevious}
                                />
                              </View>
                              <View
                                style={{
                                  justifyContent: 'center',
                                  marginLeft: 5,
                                }}
                              >
                                <View
                                  style={{
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                  }}
                                >
                                  <TouchableOpacity
                                    disabled={!IsEditable}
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
                                      if (selectedOutboundTypeId === '6') {
                                        if (
                                          Object.keys(selectAssetStore)
                                            .length == 0
                                        ) {
                                          ZCommon.ShowSnack(
                                            'Please Action for Store !',
                                          );
                                          return;
                                        }

                                        gotoLocationAsset(true);
                                      } else {
                                        gotoLocationAsset(false);
                                      }
                                    }}
                                  >
                                    <Ionicons
                                      name="search-outline"
                                      size={25}
                                      color={
                                        !IsEditable
                                          ? colors.gray
                                          : colors.button
                                      }
                                    />
                                  </TouchableOpacity>
                                  <TouchableOpacity
                                    disabled={!IsEditable}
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
                                      if (
                                        !resultPrevious ||
                                        !checkValidString(resultPrevious)
                                      ) {
                                        ZCommon.ShowSnack(
                                          'Please fill Asset Code!',
                                        );
                                        return;
                                      }

                                      loadAssetDetails2(resultPrevious);
                                    }}
                                  >
                                    <AntDesigns
                                      name="enter"
                                      size={30}
                                      color={
                                        !IsEditable
                                          ? colors.gray
                                          : colors.button
                                      }
                                    />
                                  </TouchableOpacity>
                                </View>
                              </View>
                            </View>

                            {assetExsitingDetails ? (
                              <View
                                style={{
                                  marginHorizontal: 15,
                                  marginVertical: 15,
                                  borderWidth: 0.5,
                                  borderRadius: 5,
                                  borderColor: 'gray',
                                  paddingVertical: 10,
                                  paddingHorizontal: 10,
                                }}
                              >
                                <View
                                  style={{
                                    flexDirection: 'row',
                                  }}
                                >
                                  <Ionicons
                                    name="map-outline"
                                    size={20}
                                    color={colors.text2}
                                  />
                                  <ZText
                                    style={{
                                      // color: colors.black,
                                      paddingLeft: 10,
                                      fontWeight: '500',
                                      fontSize: 13,
                                      width: '85%',
                                    }}
                                  >
                                    {assetExsitingItem.AssetMasterCategoryName +
                                      ' / ' +
                                      assetExsitingItem.AssetCategoryName +
                                      ' / ' +
                                      assetExsitingItem.AssetSubCategoryName}
                                  </ZText>
                                </View>
                                <View
                                  style={{
                                    flexDirection: 'row',
                                    marginTop: 10,
                                  }}
                                >
                                  <Ionicons
                                    name="location-outline"
                                    size={20}
                                    color={colors.text2}
                                  />
                                  <ZText
                                    style={{
                                      // color: colors.black,
                                      paddingLeft: 10,
                                      fontWeight: '500',
                                      width: '85%',
                                      fontSize: 13,
                                    }}
                                  >
                                    {assetExsitingItem.AreaName +
                                      ',' +
                                      assetExsitingItem.PropertyName +
                                      ',' +
                                      assetExsitingItem.ZoneGroupName +
                                      ',' +
                                      assetExsitingItem.ZoneName +
                                      ',' +
                                      assetExsitingItem.SubZoneName +
                                      ',' +
                                      assetExsitingItem.BaseUnitName}
                                  </ZText>
                                </View>
                              </View>
                            ) : null}

                            <ZFormField
                              label={'Reviewer'}
                              mandatory={Config.IsMandatoryApprover}
                              mt={Config.formField.mt}
                              valueField={
                                <Dropdown
                                  selectedTextStyle={{
                                    color: colors.black,
                                    fontFamily: Config.font.regular,
                                    fontSize: 13,
                                  }}
                                  style={styles.dropdown}
                                  search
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
                                  labelField="SupervisorName"
                                  searchField="SupervisorName"
                                  valueField="SupervisorId"
                                  placeholder={'Reviewer'}
                                  data={approvals}
                                  value={selectApprovals}
                                  dropdownPosition="top"
                                  onChange={item => {
                                    setSelectApprovals(item);
                                    AddNewAssetFormFMD.Approvals = item;
                                    AddNewAssetFormFMD.ApprovalsId =
                                      item.SupervisorId;
                                  }}
                                />
                              }
                            />
                          </>
                        ) : null}
                      </Card>
                    </>
                  ) : null}
                </>
              ) : null}
            </View>

            <Portal>
              <Modal style={{ justifyContent: 'center' }} visible={showMessage}>
                <View
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 10,
                    borderRadius: 20,
                    marginHorizontal: 15,
                    backgroundColor: colors.white,
                  }}
                >
                  <View
                    style={{
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Ionicons
                      name="alert-circle-outline"
                      size={35}
                      color={colors.button}
                    />
                    <ZText
                      style={{
                        marginVertical: 10,
                        color: colors.black,
                        fontFamily: Config.font.regular,
                        fontSize: 20,
                      }}
                    >
                      Warning
                    </ZText>
                    <View style={{ marginVertical: 10 }}>
                      <ZText style={styles.loction}>{Mesaage}</ZText>
                    </View>
                    <View
                      style={{
                        height: 1,
                        backgroundColor: 'lightgray',
                        marginVertical: 5,
                      }}
                    />

                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-evenly',
                        marginVertical: 10,
                      }}
                    >
                      <ZAppButton2
                        style={{ width: (Config.devHeight * 0.4) / 2 }}
                        caption={'Cancel'}
                        onPress={() => {
                          setShowMessage(false);
                        }}
                      />
                      <ZAppButton
                        style={{
                          width: (Config.devHeight * 0.4) / 2,
                          marginLeft: 10,
                        }}
                        caption={'Ok'}
                        onPress={() => setShowMessage(false)}
                      />
                    </View>
                  </View>
                </View>
              </Modal>
            </Portal>
          </ScrollView>
          <View
            style={{
              height: 1,
              backgroundColor: 'lightgray',
              marginVertical: 5,
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}
          />
          {selectReplaceId ? (
            <View
              style={{
                // flexDirection: "row",
                //alignItems: 'center',
                // justifyContent: "space-between",
                paddingVertical: 10,
                marginHorizontal: 15,
                paddingBottom: insets.bottom,
              }}
            >
              <ZAppButton
                disabled={isEnableReplace}
                style={{
                  backgroundColor: isEnableReplace
                    ? colors.gray
                    : colors.button,
                }}
                caption={selectReplaceId === '1' ? 'Submit' : 'Continue'}
                onPress={() => Validation()}
              />
            </View>
          ) : null}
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
    </Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.pagebackground,
  },
  dropdown: {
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
    color: colors.placeholdertxt1,
    fontSize: 13,
    fontFamily: Config.font.regular,
  },

  buttonText: {
    fontSize: 21,
    fontWeight: 'bold',
    color: 'white',
  },
  buttonTouchable: {
    flex: 1,
    width: Config.devWidth,
    backgroundColor: colors.button,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: Config.devHeight - 120,
  },
  closebox: {
    alignItems: 'flex-end',
    alignContent: 'flex-end',
    justifyContent: 'flex-end',
    position: 'absolute',
  },
  loction: {
    color: colors.text2,
    fontFamily: Config.font.regular,
    alignItems: 'center',
    textAlign: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    fontSize: 15,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 5,
  },

  barChart: {
    height: 18,
  },
});
