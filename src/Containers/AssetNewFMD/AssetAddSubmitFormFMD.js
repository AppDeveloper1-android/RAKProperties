import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  BackHandler,
  Image,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Modal, Provider, Portal, Card } from 'react-native-paper';
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import moment from 'moment';
import { CommonActions } from '@react-navigation/native';
import {
  ZConsole,
  ZCommon,
  is_DeleteFile,
  isNullOrEmpty,
} from '@/Services/zFunctions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SectionTitle, ZAppButton } from '@/Components/appComps';

import { navigateAndSimpleReset } from '@/Navigators/utils';
import AddNewAssetFormFMD from './AddNewAssetFormFMD';
import {
  apiCreateAssetFMD,
  apiFMDAssetCreate,
  apisavePhotoDetails,
  apiUpdateReplacementAsset,
  apiUploadImageBlob,
} from '@/Services/getDBData';
import AsyncStorage from '@react-native-async-storage/async-storage';
var imgList = [];
var imgListWarranty = [];
var img_count_uploaded;
var img_count_uploaded_warranty;

//Change the URL for Live and Local

let NewAssetId;

const sectionList = {
  'Asset Info': 0,
  Location: 0,
  Categorization: 0,
  'Manufacturer Details': 0,
  'Asset Condition': 0,
  Photos: 0,
  'Warranty Documents': 0,
};
let assetCreatedFrom = '';
let categoryInfo = [];
export default AssetAddSubmitFormFMD = props => {
  const { navigation } = props;
  const { isEdit } = props.route?.params;
  const { isFrom } = props.route.params;
  const insets = useSafeAreaInsets();
  const [selectTitle, setSelectTitle] = React.useState({ name: '' });
  const [showedit, setShowEdit] = React.useState(false);
  const [IsPhoto, setIsPhoto] = useState('');
  const refScroll = React.useRef();

  const [reviewEnable, setReviewEnable] = useState(false);

  const [locationList, setLocationList] = useState([]);
  const [showBaseUnit, setShowBaseUnit] = useState(false);
  const [showAssetSimilar, setShowAssetSimilar] = useState(false);
  const [baseUnitCode, setBaseUnitCode] = useState(
    AddNewAssetFormFMD.ReportingLevelBaseUnit.BaseUnitCode,
  );
  const [disableBack, setDisableBack] = useState(false);
  const [categoryInfo_items, setCategoryInfo_Items] = useState('');

  const arrayVerification = [
    { title: 'Area', field: AddNewAssetFormFMD.community.AreaGroupName },
    { title: 'Client', field: AddNewAssetFormFMD.customer.ClientName },
    { title: 'Property', field: AddNewAssetFormFMD.building.PropertyName },
  //  { title: 'Zone Group', field: AddNewAssetFormFMD.zoneGroup.ZoneGroupName },
    { title: 'Zone', field: AddNewAssetFormFMD.zone.ZoneName },
    { title: 'Subzone', field: AddNewAssetFormFMD.subzone.SubZoneName },
    { title: 'Baseunit', field: AddNewAssetFormFMD.baseunit.BaseUnitName },
    { title: 'Subunit', field: AddNewAssetFormFMD.subunit.SubBaseUnitName },

    {
      title: 'Master Category',
      field: AddNewAssetFormFMD.mastercategory.AssetMasterCategoryName,
    },
    { title: 'Category', field: AddNewAssetFormFMD.category.AssetCategoryName },
    {
      title: 'Sub Category',
      field: AddNewAssetFormFMD.subcatogory.AssetSubCategoryName,
    },

    { title: 'OEM', field: AddNewAssetFormFMD.Oem.Name },
    { title: 'Make', field: AddNewAssetFormFMD.Make.BrandName },
    { title: 'Model', field: AddNewAssetFormFMD.Model.Model },
    { title: 'Serial Number', field: AddNewAssetFormFMD.SerialNumber },
    { title: 'Year of Manufacturing', field: AddNewAssetFormFMD.Year },

    {
      title: 'Functional Status',
      field: AddNewAssetFormFMD.FunctionalStatus.NAME,
    },
    {
      title: 'Asset Condition',
      field: AddNewAssetFormFMD.AssetCondition.AssetConditionName,
    },
    /*  { title: "Obsolete", field: AddNewAssetFormFMD.Obsolete.name }, */
    { title: 'Asset Tag Code', field: AddNewAssetFormFMD.AssetCode },
    { title: 'Asset Name', field: AddNewAssetFormFMD.Assetname },
    { title: 'Capacity', field: AddNewAssetFormFMD.Capacity },
    /*  { title: "Capacity Unit", field: AddNewAssetFormFMD.CapacityUnit }, */
    { title: 'Notes', field: AddNewAssetFormFMD.Note },
  ];

  const assetInfo = [
    { title: 'Asset Tag Code', field: AddNewAssetFormFMD.AssetCode },
    { title: 'Asset Name', field: AddNewAssetFormFMD.Assetname },
    { title: 'Ownership', field: AddNewAssetFormFMD.OwnerShip.OwnType },
    {
      title: 'Criticality',
      field: AddNewAssetFormFMD.Criticality.AssetCriticality,
    },
    {
      title: 'Direct  Access Available',
      field: AddNewAssetFormFMD.isCheckedAccess ? 'Yes' : 'No',
    },
    {
      title: 'Permit Required',
      field: AddNewAssetFormFMD.isCheckedPermit ? 'Yes' : 'No',
    },
    {
      title: 'Energy Asset Meter',
      field: AddNewAssetFormFMD.isCheckedEnergy ? 'Yes' : 'No',
    },
  ];

  const locationInfo = [
    { title: 'Client', field: AddNewAssetFormFMD.customer.ClientName },
    {
      title: 'Client Contract / Facility',
      field: AddNewAssetFormFMD.contract.ContractName,
    },
    {
      title: 'Asset Placement Level',
      field: AddNewAssetFormFMD.ReportingLevel.LocationTypeDescription,
    },
    { title: 'Property', field: AddNewAssetFormFMD.building.PropertyName },
    //{ title: 'Zone Group', field: AddNewAssetFormFMD.zoneGroup.ZoneGroupName },
    { title: 'Zone', field: AddNewAssetFormFMD.zone.ZoneName },
    { title: 'Subzone', field: AddNewAssetFormFMD.subzone.SubZoneName },
    { title: 'Baseunit', field: AddNewAssetFormFMD.baseunit.BaseUnitName },
    { title: 'Subunit', field: AddNewAssetFormFMD.subunit.SubBaseUnitName },
  ];

  const productInfo = [
    { title: 'OEM', field: AddNewAssetFormFMD.Oem.Name },
    { title: 'Make', field: AddNewAssetFormFMD.Make.BrandName },
    { title: 'Model', field: AddNewAssetFormFMD.Model.Model },
    { title: 'Serial Number', field: AddNewAssetFormFMD.SerialNumber },
    { title: 'Year of Manufacturing', field: AddNewAssetFormFMD.Year },
    { title: 'Warranty Start', field: AddNewAssetFormFMD.WarrantyStartDateTxt },
    { title: 'Warranty End', field: AddNewAssetFormFMD.WarrantyEndDateTxt },
  ];

  const assetConditioninfo = [
    {
      title: 'Functional Status',
      field: AddNewAssetFormFMD.FunctionalStatus.NAME,
    },
    {
      title: 'Asset Condition',
      field: AddNewAssetFormFMD.AssetCondition.AssetConditionName,
    },
    /* { title: "Obsolete", field: AddNewAssetFormFMD.Obsolete.name }, */
    { title: 'Notes', field: AddNewAssetFormFMD.Note },
  ];

  const title = [
    { name: 'Asset Info', onPress: null },
    { name: 'Location', onPress: null },
    {
      name: 'Categorization',
      onPress: () => props.navigation.navigate('Editcategory'),
    },
    { name: 'Manufacturer Details', onPress: null },
    { name: 'Asset Condition', onPress: null },
    { name: 'Photos', onPress: null },
  ];

  const SubmitAddNewAssetFormFMD = async () => {
    ZCommon.ShowLoading(true);
    disableBackOptions();
    try {
      img_count_uploaded = 0;
      img_count_uploaded_warranty = 0;
      imgList = AddNewAssetFormFMD.imgList;
      imgListWarranty = AddNewAssetFormFMD.imgListWarranty;

      const params = {
        Id: '0',
        AssetName: AddNewAssetFormFMD.Assetname,
        AssetSubCategoryId: AddNewAssetFormFMD.subcatogory.Id,
        // BaseUnitId: AddNewAssetFormFMD.baseunit.BaseUnitId,
        BaseUnitId: AddNewAssetFormFMD.ReportingLevelBaseUnit.BaseUnitId,
        Brand: AddNewAssetFormFMD.Make.Id,
        Model: AddNewAssetFormFMD.Model.Model,
        SerialNo: AddNewAssetFormFMD.SerialNumber,
        IsHired:
          AddNewAssetFormFMD.OwnerShip.OwnTypeId === '20' ? 'True' : 'False',
        AssetBarCode: AddNewAssetFormFMD.AssetCode,
        OEMDetailId: AddNewAssetFormFMD.Oem.Id,
        Notes: !isNullOrEmpty(AddNewAssetFormFMD.Note)
          ? AddNewAssetFormFMD.Note.replace(/\n/g, ' ')
          : AddNewAssetFormFMD.Note,
        ManufacturingYear: AddNewAssetFormFMD.Year,
        ModelId: AddNewAssetFormFMD.Model.Id,
        AssetConditionId: AddNewAssetFormFMD.AssetCondition.Id,
        IsEssentialServiceAsset:
          AddNewAssetFormFMD.EssentialService.IsEssentialServiceAsset,
        FunctionalStatusId: AddNewAssetFormFMD.FunctionalStatus.ID,
        ClientContractId: AddNewAssetFormFMD.contract.Id,
        IsAccessible: AddNewAssetFormFMD.isCheckedAccess ? 'True' : 'False',
        IsEnergyMeterAsset: AddNewAssetFormFMD.isCheckedEnergy
          ? 'True'
          : 'False',
        IsPermitRequired: AddNewAssetFormFMD.isCheckedPermit ? 'True' : 'False',
        AssetCriticalityId: AddNewAssetFormFMD.Criticality.Id,
        SubBaseUnitId: AddNewAssetFormFMD.subunit.SubBaseUnitId,
        ScopeTypeId: AddNewAssetFormFMD.ScopeType.Id,
        WarrantyDate: moment().format('yyyy-MM-DD'),
        WarrantyStartDate: AddNewAssetFormFMD.WarrantyStartDate,
        WarrantyEndDate: AddNewAssetFormFMD.WarrantyEndDate,
        Obsolete: AddNewAssetFormFMD.Obsolete.name === 'Yes' ? 'True' : 'False',
        Capacity: !isNullOrEmpty(AddNewAssetFormFMD.Capacity)
          ? AddNewAssetFormFMD.Capacity.replace(/\n/g, ' ')
          : AddNewAssetFormFMD.Capacity,
        Quantity: !isNullOrEmpty(AddNewAssetFormFMD.Quantity)
          ? AddNewAssetFormFMD.Quantity.replace(/\n/g, ' ')
          : AddNewAssetFormFMD.Quantity,
        ReportingLevel: AddNewAssetFormFMD.ReportingLevel.Id,
        NextApproverId: AddNewAssetFormFMD.ApprovalsId,
      };

      ZConsole('submitting ');
      ZConsole('Submit Add NewAssetForm params', params);
      const response = await apiFMDAssetCreate(params);

      ZConsole('Submit Add response ', response);
      if (response && response.Status === '1') {
        setReviewEnable(true);
        NewAssetId = response.AssetForFMDNew[0].AssetId;

        IsPhoto ? await submitMediaWithout() : await submitMedia();
      } else {
        ZCommon.ShowSnack(response.Message);
      }
    } catch (error) {
      ZConsole('New Asset Error ', error);
    }

    ZCommon.ShowLoading(false);
    //  ZConsole(JSON.stringify(response))
  };

  const submitMediaWithout = async () => {
    if (AddNewAssetFormFMD.imgListWarranty.length === 0) {
      ZConsole('submitMediaWithout ', '1');
      await Pops();
    } else {
      ZConsole('submitMediaWithout ', '2');
      await submitMediWarranty();
    }
  };

  const Pops = async () => {
    ZConsole('AddNewAssetFormFMD.AssetCreationFrom ', assetCreatedFrom);
    if (assetCreatedFrom === '101') {
      ZCommon.ShowSnack('Asset created successfully.');
      // Base Unit Asset Creation
      {
        isFrom === 6 ? null : setShowBaseUnit(true);
      }
      //  } else if (assetCreatedFrom === "201") {
    } else if (assetCreatedFrom === '303') {
      await UpdateReplacementAsset();
    } else {
      ZCommon.ShowSnack('Asset created successfully.');
      await clearDate();
    }
  };

  const UpdateReplacementAsset = async () => {
    const paramsFMD = {
      AssetId: NewAssetId,
      AssetReplacementId: AddNewAssetFormFMD.ReplacementId,
    };

    ZConsole('Update Replacement Asset ', paramsFMD);

    const response = await apiUpdateReplacementAsset(paramsFMD);
    ZConsole('Update Replacement response ', response);
    if (response && response.Status === '1') {
      ZCommon.ShowSnack(response.Message);

      await clearDateReplace();
    }
  };

  const clearDateReplace = async () => {
    AddNewAssetFormFMD.imgList = [];
    AddNewAssetFormFMD.imgListWarranty = [];
    (AddNewAssetFormFMD.ReportingLevelBaseUnit = ''),
      (AddNewAssetFormFMD.ReportingLevel = '');
    (AddNewAssetFormFMD.mastercategory = ''),
      (AddNewAssetFormFMD.category = ''),
      (AddNewAssetFormFMD.subcatogory = ''),
      (AddNewAssetFormFMD.Oem = '');
    AddNewAssetFormFMD.Make = '';
    AddNewAssetFormFMD.Model = '';

    AddNewAssetFormFMD.Note = '';
    AddNewAssetFormFMD.SerialNumber = '';
    AddNewAssetFormFMD.Year = '';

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
    AddNewAssetFormFMD.WarrantyStartDateTxt = '';
    AddNewAssetFormFMD.WarrantyEndDateTxt = '';
    AddNewAssetFormFMD.WarrantyStartDate = '';
    AddNewAssetFormFMD.WarrantyEndDate = '';
    setTimeout(() => {
      navigateAndSimpleReset('Main');
    }, 1000);
  };

  const clearDate = async () => {
    AddNewAssetFormFMD.imgList = [];
    AddNewAssetFormFMD.imgListWarranty = [];
    (AddNewAssetFormFMD.ReportingLevelBaseUnit = ''),
      (AddNewAssetFormFMD.ReportingLevel = '');
    (AddNewAssetFormFMD.mastercategory = ''),
      (AddNewAssetFormFMD.category = ''),
      (AddNewAssetFormFMD.subcatogory = ''),
      (AddNewAssetFormFMD.Oem = '');
    AddNewAssetFormFMD.Make = '';
    AddNewAssetFormFMD.Model = '';

    AddNewAssetFormFMD.Note = '';
    AddNewAssetFormFMD.SerialNumber = '';
    AddNewAssetFormFMD.Year = '';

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
    AddNewAssetFormFMD.WarrantyStartDateTxt = '';
    AddNewAssetFormFMD.WarrantyEndDateTxt = '';
    AddNewAssetFormFMD.WarrantyStartDate = '';
    AddNewAssetFormFMD.WarrantyEndDate = '';
    navigateAndSimpleReset('Main');
  };

  const ResetLocation = () => {
    AddNewAssetFormFMD.imgList = [];
    AddNewAssetFormFMD.imgListWarranty = [];
    (AddNewAssetFormFMD.ReportingLevelBaseUnit = ''),
      (AddNewAssetFormFMD.ReportingLevel = '');
    (AddNewAssetFormFMD.mastercategory = ''),
      (AddNewAssetFormFMD.category = ''),
      (AddNewAssetFormFMD.subcatogory = ''),
      (AddNewAssetFormFMD.Oem = '');
    AddNewAssetFormFMD.Make = '';
    AddNewAssetFormFMD.Model = '';

    AddNewAssetFormFMD.Note = '';
    AddNewAssetFormFMD.SerialNumber = '';
    AddNewAssetFormFMD.Year = '';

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

    AddNewAssetFormFMD.WarrantyStartDateTxt = '';
    AddNewAssetFormFMD.WarrantyEndDateTxt = '';
    AddNewAssetFormFMD.WarrantyStartDate = '';
    AddNewAssetFormFMD.WarrantyEndDate = '';

    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'AddLocationBaseScanFMD',
            params: {
              isFrom: 1,
              work_order_item: null,
              baseUnitCode: baseUnitCode,
            },
          },
        ],
      }),
    );
  };

  const ResetLocationWithCategory = () => {
    AddNewAssetFormFMD.imgList = [];
    AddNewAssetFormFMD.imgListWarranty = [];
    /* (AddNewAssetFormFMD.mastercategory = ""),
      (AddNewAssetFormFMD.category = ""),
      (AddNewAssetFormFMD.subcatogory = ""), */

    (AddNewAssetFormFMD.ReportingLevelBaseUnit = ''),
      (AddNewAssetFormFMD.ReportingLevel = '');
    AddNewAssetFormFMD.Oem = '';
    AddNewAssetFormFMD.Make = '';
    AddNewAssetFormFMD.Model = '';

    AddNewAssetFormFMD.Note = '';
    AddNewAssetFormFMD.SerialNumber = '';
    AddNewAssetFormFMD.Year = '';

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

    ZCommon.ShowSnack(
      'All the relevant data will be prepopulated by the system.Please modify the data If required',
    );
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'AddLocationBaseScanFMD',
            params: {
              isFrom: 2,
              work_order_item: null,
              baseUnitCode: baseUnitCode,
            },
          },
        ],
      }),
    );
  };

  const submitMedia = async () => {
    if (imgList.length < 1) {
      return 0;
    }

    if (imgList.length < 1) return;
    for (let i = 0; i < imgList.length; i++) {
      const img = imgList[i];
      const imageDateTime = img['imageDateTime'] + '.png';

      ZConsole('Image Upload ', img);
      ZConsole('Image Upload URI ', img.uri);

      const response = await apiUploadImageBlob(imageDateTime, img.uri);
      if (response) {
        await SavePhotoDetails(imageDateTime);
      }
    }

    if (img_count_uploaded === imgList.length) {
      for (let i = 0; i < imgList.length; i++) {
        is_DeleteFile(imgList[i]['uri']);
      }

      if (imgListWarranty.length === 0) {
        await Pops();
      } else {
        await submitMediWarranty();
      }
    }
    ZCommon.ShowLoading(false);
  };

  const SavePhotoDetails = async fName => {
    ZConsole('fName ', fName);
    const params = {
      WorkOrderId: NewAssetId,
      DocumentTypeId: 'AS',
      DocumentSource: 'Asset',
      DocumentSourceId: '12',
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: moment().format('yyyy-MM-DD'),
      AttachDate: moment().format('yyyy-MM-DD'),
      FileSize: '0',
      FileType: 'png',
      StatusId: '0',
      WOTaskId: '0',
    };
    ZConsole('Save Photo Data ', params);

    const response = await apisavePhotoDetails(params);
    if (response) {
      if (response.Status === '1') {
        img_count_uploaded = img_count_uploaded + 1;
      }
    }
  };

  const submitMediWarranty = async () => {
    if (imgListWarranty.length < 1) {
      return 0;
    }

    if (imgListWarranty.length < 1) return;
    for (let i = 0; i < imgListWarranty.length; i++) {
      const img = imgListWarranty[i];
      const imageDateTime = img['imageDateTime'] + '.png';
      const response = await apiUploadImageBlob(imageDateTime, img.uri);
      if (response) {
        await SavePhotoDetailsWarranty(imageDateTime);
      }
    }

    if (img_count_uploaded_warranty === imgListWarranty.length) {
      for (let i = 0; i < imgListWarranty.length; i++) {
        is_DeleteFile(imgListWarranty[i]['uri']);
      }
      await Pops();
    }
    ZCommon.ShowLoading(false);
  };

  const SavePhotoDetailsWarranty = async fName => {
    ZConsole('fName ', fName);
    const params = {
      WorkOrderId: NewAssetId,
      DocumentTypeId: 'WD',
      DocumentSource: 'Warranty Document',
      DocumentSourceId: Config.userInfo.WDSourceId,
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: moment().format('yyyy-MM-DD'),
      AttachDate: moment().format('yyyy-MM-DD'),
      FileSize: '0',
      FileType: 'png',
      StatusId: '0',
      WOTaskId: '0',
    };
    ZConsole('Save Photo Data ', params);
    const response = await apisavePhotoDetails(params);
    if (response) {
      if (response.Status === '1') {
        img_count_uploaded_warranty = img_count_uploaded_warranty + 1;
      }
    }
  };

  const renderTitle = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          refScroll.current.scrollTo({
            x: 0,
            y: sectionList[item] - 20,
            animated: true,
          });
          setSelectTitle(item);
        }}
        style={{ marginHorizontal: 10 }}
      >
        <ZText
          style={{
            color: selectTitle === item ? colors.black : 'silver',
            fontSize: 16,
            fontWeight: '600',
            textAlign: 'center',
          }}
        >
          {item}
        </ZText>
        <View
          style={{
            height: 2,
            backgroundColor:
              selectTitle === item ? colors.black : 'transparent',
            borderRadius: 5,
            marginTop: 10,
            width: '70%',
            alignSelf: 'center',
          }}
        />
      </TouchableOpacity>
    );
  };

  const renderVerify = ({ item }) => {
    return (
      <View style={{ marginTop: 5, paddingHorizontal: 15 }}>
        <ZText style={{ color: 'silver', fontSize: 13, fontWeight: '500' }}>
          {item.title}
        </ZText>
        <ZText
          bold
          style={{
            fontSize: 13,
            marginTop: 5,
          }}
        >
          {item.field}
        </ZText>
      </View>
    );
  };

  const renderPhotos = ({ item }) => {
    return (
      <Image
        style={{
          width: Config.devWidth * 0.18,
          height: Config.devHeight * 0.1,
          borderRadius: 5,
          marginLeft: 5,
        }}
        source={{ uri: item.uri }}
      />
    );
  };

  const Seperaterline = () => {
    return (
      <View
        style={{
          height: 1,
          backgroundColor: 'lightgray',
          marginVertical: 10,
          marginHorizontal: -15,
        }}
      />
    );
  };

  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={item.onPress}
        style={{
          paddingHorizontal: 10,
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 5,
          justifyContent: 'space-between',
        }}
      >
        <ZText
          color2="t2"
          style={
            {
              // color: colors.text1
            }
          }
        >
          {item.name}
        </ZText>
        <Ionicons name="chevron-forward-outline" size={20} color={'gray'} />
      </TouchableOpacity>
    );
  };

  const RenderPhoto = ({ uri }) => (
    <Image
      style={{
        width: Config.devWidth * 0.18,
        height: Config.devHeight * 0.1,
        borderRadius: 5,
        marginLeft: 5,
      }}
      source={{ uri: uri }}
    />
  );

  const Photos = () => {
    return (
      <View style={{ padding: 10 }}>
        <ZText
          style={{
            marginLeft: 10,
            // color: colors.black,
            fontWeight: '600',
            fontSize: 16,
          }}
        >
          {`Photos (${AddNewAssetFormFMD.imgList.length})`}
        </ZText>

        {/*     <View
          style={{
            flexDirection: "row",
            marginVertical: 10,
            marginHorizontal: 10,
            flexWrap: "wrap",
          }}
        >
          {AddNewAssetFormFMD.imgList.map((img, indx) => (
            <RenderPhoto uri={img.uri} key={"img_" + indx} />
          ))}
         
        </View> */}
      </View>
    );
  };

  const PageData = async () => {
    ZConsole(
      'AddNewAssetFormFMD.isCheckedAccess ',
      AddNewAssetFormFMD.isCheckedAccess,
    );
    ZConsole(
      'AddNewAssetFormFMD.isCheckedPermit ',
      AddNewAssetFormFMD.isCheckedPermit,
    );
    ZConsole(
      'AddNewAssetFormFMD.isCheckedEnergy ',
      AddNewAssetFormFMD.isCheckedEnergy,
    );

    assetCreatedFrom = await AsyncStorage.getItem('IsFromAC');
    /// AddNewAssetFormFMD.PhotoRestricted ? setIsPhoto(true) : setIsPhoto(false);

    categoryInfo = [
      {
        title: 'Asset Class',
        field: AddNewAssetFormFMD.AssetClass.AssetClassName,
      },
      {
        title: 'Master Category',
        field: AddNewAssetFormFMD.mastercategory.AssetMasterCategoryName,
      },
      {
        title: 'Category',
        field: AddNewAssetFormFMD.category.AssetCategoryName,
      },
      {
        title: 'Sub Category',
        field: AddNewAssetFormFMD.subcatogory.AssetSubCategoryName,
      },
      {
        title: 'Scope Type',
        field: AddNewAssetFormFMD.ScopeType.ScopeType,
      },
    ];

    if (AddNewAssetFormFMD.subcatogory?.IsCapacityApplicable === 'True') {
      const capacity_item = {
        title: 'Capacity',
        field:
          AddNewAssetFormFMD.Capacity +
          ' ' +
          AddNewAssetFormFMD.subcatogory.UnitName,
      };

      categoryInfo.push(capacity_item);
    }

    if (AddNewAssetFormFMD.subcatogory?.IsQuantityApplicable === 'True') {
      const quantity_item = {
        title: 'Quantity',
        field: AddNewAssetFormFMD.Quantity,
      };
      categoryInfo.push(quantity_item);
    }

    ZConsole('categoryInfo_items ', categoryInfo);
    setCategoryInfo_Items(categoryInfo);
    imgListWarranty = AddNewAssetFormFMD.imgListWarranty;
    ZConsole(
      'AddNewAssetFormFMD.imgListWarranty',
      AddNewAssetFormFMD.imgListWarranty.length,
    );
    ZConsole('imgListWarranty', imgListWarranty.length);
    ZConsole(
      'AddNewAssetFormFMD.PhotoRestricted ',
      ' ' + AddNewAssetFormFMD.PhotoRestricted,
    );
    setIsPhoto(AddNewAssetFormFMD.PhotoRestricted);
  };

  const handleBackPress = useCallback(() => {
    if (disableBack) {
      return true; // block physical back button
    }
    return false; // allow normal back
  }, [disableBack]);

  React.useEffect(() => {
    const sub = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress,
    );
    return () => sub.remove();
  }, [handleBackPress]);

  const disableBackOptions = () => {
    setDisableBack(true);
    navigation.setOptions({
      // Show arrow but make it not clickable
      headerLeft: null,
      gestureEnabled: false, // disables swipe back on iOS
    });
  };

  React.useEffect(() => {
    let all_arr = [];

    let level = AddNewAssetFormFMD.ReportingLevel.Id;

    if (level === '1') {
      all_arr = locationInfo.slice(0, -5);
    } else if (level === '2') {
      all_arr = locationInfo.slice(0, -4);
    } else if (level === '3') {
      all_arr = locationInfo.slice(0, -3);
    } else if (level === '4') {
      all_arr = locationInfo.slice(0, -2);
    } else if (level === '5') {
      if (AddNewAssetFormFMD.ReportingLevel_SubUnit) {
        all_arr = locationInfo;
      } else {
        all_arr = locationInfo.slice(0, -1);
      }
    }

    setLocationList(all_arr);

    PageData();
  }, []);

  return (
    <Provider>
      <View style={{ flex: 1, backgroundColor: 'white' }}>
        <FlatList
          data={Object.keys(sectionList)}
          renderItem={renderTitle}
          keyExtractor={(Item, index) => 'secLine_' + index}
          horizontal={true}
          contentContainerStyle={{ paddingVertical: 10 }}
        />
        <ScrollView
          keyboardShouldPersistTaps={'handled'}
          ref={refScroll}
          style={{ flexGrow: 1, backgroundColor: colors.pagebackground }}
        >
          <View
            onLayout={event =>
              (sectionList['Asset Info'] = event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
            }}
          >
            <SectionTitle style={styles.sectionTitle} title={'Asset Info'} />
            <FlatList
              data={assetInfo}
              renderItem={renderVerify}
              keyExtractor={(Item, index) => 'AssetInfo_Item' + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>

          <View
            onLayout={event =>
              (sectionList.Location = event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
              marginVertical: 10,
            }}
          >
            <SectionTitle style={styles.sectionTitle} title={'Location'} />
            <FlatList
              data={locationList}
              renderItem={renderVerify}
              keyExtractor={(Item, index) => 'Location_Item' + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
          <View
            onLayout={event =>
              (sectionList.Categorization = event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
            }}
          >
            <SectionTitle
              style={styles.sectionTitle}
              title={'Categorization'}
            />
            <FlatList
              onLayout={event =>
                (sectionList.Categorization = event.nativeEvent.layout.y)
              }
              data={categoryInfo_items}
              renderItem={renderVerify}
              keyExtractor={(Item, index) => 'Categorization_item' + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>

          <View
            onLayout={event =>
              (sectionList['Manufacturer Details'] = event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
              marginVertical: 10,
            }}
          >
            <SectionTitle
              style={styles.sectionTitle}
              title={'Manufacturer Details'}
            />
            <FlatList
              data={productInfo}
              renderItem={renderVerify}
              keyExtractor={(Item, index) => 'ProductDetails_Item' + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>

          <View
            onLayout={event =>
              (sectionList['Asset Condition'] = event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
            }}
          >
            <SectionTitle
              style={styles.sectionTitle}
              title={'Asset Condition'}
            />
            <FlatList
              data={assetConditioninfo}
              renderItem={renderVerify}
              keyExtractor={(Item, index) => 'AssetCondition_Item' + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>

          <View
            onLayout={event =>
              (sectionList['Photos'] = event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
              marginVertical: 10,
            }}
          >
            <SectionTitle
              style={styles.sectionTitle}
              title={`Photos (${AddNewAssetFormFMD.imgList.length})`}
            />

            <FlatList
              contentContainerStyle={{
                paddingHorizontal: 5,
                paddingVertical: 5,
              }}
              horizontal={true}
              data={AddNewAssetFormFMD.imgList}
              renderItem={renderPhotos}
              keyExtractor={(Item, index) => 'Photos_Item' + index}
            />
          </View>

          <View
            onLayout={event =>
              (sectionList['Warranty Documents'] = event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
              marginVertical: 10,
            }}
          >
            <SectionTitle
              style={styles.sectionTitle}
              title={`Warranty Documents (${AddNewAssetFormFMD.imgListWarranty.length})`}
            />

            <FlatList
              contentContainerStyle={{
                paddingHorizontal: 5,
                paddingVertical: 5,
              }}
              horizontal={true}
              data={AddNewAssetFormFMD.imgListWarranty}
              renderItem={renderPhotos}
              keyExtractor={(Item, index) => 'Photos_Item' + index}
            />
          </View>
        </ScrollView>
        <View style={{ paddingBottom: insets.bottom }}>
          <TouchableOpacity
            disabled={reviewEnable}
            onPress={() => SubmitAddNewAssetFormFMD()}
            //onPress={() => Pops()}
            style={{
              //  flexDirection: 'row',
              alignItems: 'center',
              //  backgroundColor: isEdit ? 'white' : colors.button,
              backgroundColor: reviewEnable ? colors.gray : colors.button,
              // alignSelf: 'center',
              // borderRadius: 30,
              paddingHorizontal: 20,
              paddingVertical: 10,
              // marginVertical: 10,
            }}
          >
            {/* <Ionicons name="pencil-outline" size={20} color={'white'} /> */}
            <ZText style={{ color: 'white', paddingLeft: 10 }}>
              Review and Confirm
            </ZText>
          </TouchableOpacity>
        </View>
      </View>
      <Portal>
        <Modal style={{ justifyContent: 'flex-end' }} visible={showedit}>
          <TouchableOpacity
            style={{
              alignItems: 'flex-end',
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setShowEdit(!showedit)}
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
            <ZText style={{ fontSize: 18, fontWeight: 'bold' }}>
              Edit Details
            </ZText>
            <FlatList
              data={title}
              renderItem={renderItem}
              keyExtractor={(Item, index) => 'EditPopup_Item' + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
        </Modal>

        {/* Another asset using the same base unit */}
        <Modal style={{ justifyContent: 'center' }} visible={showBaseUnit}>
          {/* <TouchableOpacity
            style={{
              alignItems: "flex-end",
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setShowBaseUnit(!showBaseUnit)}
          >
            <Ionicons name="close-circle" size={25} color={"white"} />
          </TouchableOpacity> */}
          <View
            style={{
              backgroundColor: 'white',
              paddingVertical: 20,
              paddingHorizontal: 10,
              borderRadius: 20,
              marginHorizontal: 20,
              alignItems: 'center',
              justifyContent: 'center',
              // marginHorizontal: 20,
              //  alignItems:'center'
            }}
          >
            <ZText style={{ fontSize: 20, textAlign: 'center' }}>
              Do you want to add another asset within the same Baseunit?
            </ZText>

            <ZText
              style={{
                fontSize: 14,
                //  fontWeight: 'bold',
                color: colors.button,
                marginVertical: 15,
                textAlign: 'center',
              }}
            >
              {AddNewAssetFormFMD.ReportingLevelBaseUnit.BaseUnitName}
            </ZText>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                marginVertical: 10,
              }}
            >
              <ZAppButton
                style={{ marginHorizontal: 10, paddingHorizontal: 10 }}
                caption={'No'}
                onPress={() => {
                  setDisableBack(false);

                  setTimeout(() => {
                    navigateAndSimpleReset('Main');
                  }, 1000);
                }}
              />
              <ZAppButton
                style={{ marginHorizontal: 10, paddingHorizontal: 10 }}
                caption={'Yes'}
                onPress={() => {
                  //  ResetLocation();
                  setShowBaseUnit(false);
                  setShowAssetSimilar(true);
                }}
              />
            </View>
          </View>
        </Modal>

        {/* Similar Asset */}
        <Modal style={{ justifyContent: 'center' }} visible={showAssetSimilar}>
          {/*  <TouchableOpacity
            style={{
              alignItems: "flex-end",
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setShowAssetSimilar(!showAssetSimilar)}
          >
            <Ionicons name="close-circle" size={25} color={"white"} />
          </TouchableOpacity> */}
          <View
            style={{
              backgroundColor: 'white',
              paddingVertical: 20,
              paddingHorizontal: 10,
              borderRadius: 20,
              marginHorizontal: 20,
              justifyContent: 'center',
              alignItems: 'center',
              // marginHorizontal: 20,
              //  alignItems:'center'
            }}
          >
            <ZText style={{ fontSize: 20, textAlign: 'center' }}>
              Do you want to add a similar asset?
            </ZText>

            <ZText
              style={{
                fontSize: 14,
                //  fontWeight: 'bold',
                color: colors.button,
                marginVertical: 15,
                textAlign: 'center',
              }}
            >
              {AddNewAssetFormFMD.Assetname}
            </ZText>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                marginVertical: 10,
              }}
            >
              <ZAppButton
                style={{ marginHorizontal: 10, paddingHorizontal: 10 }}
                caption={'No'}
                onPress={() => {
                  ResetLocation();
                }}
              />
              <ZAppButton
                style={{ marginHorizontal: 10, paddingHorizontal: 10 }}
                caption={'Yes'}
                onPress={() => {
                  ResetLocationWithCategory();
                }}
              />
            </View>
          </View>
        </Modal>
      </Portal>
    </Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.mainBackground,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginLeft: 15,
    marginVertical: 15,
    marginTop: 20,
  },
});
