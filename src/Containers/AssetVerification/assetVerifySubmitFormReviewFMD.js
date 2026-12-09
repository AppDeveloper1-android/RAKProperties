/**
 load details from api
 display detailsd
 go to editable section page
 come back and display edited details
 update latest info
 */

import React, { useState } from 'react';
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Image,
  Linking,
  TextInput,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Modal, Provider, Portal, List, Icon } from 'react-native-paper';

import moment from 'moment';
import { Dropdown } from 'react-native-element-dropdown';
import { ZRow, ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import {
  SectionTitle,
  ZAppButton,
  ZAppButton2,
  ZFormField,
  ZFldTextBox,
  ZFldTextBox2,
} from '@/Components/appComps';
import BarcodeQrScanner from '../QRScannerVesion';
import AssetEditForm from './assetVerifyEditForm';
import {
  apiUploadImageBlob,
  apisavePhotoDetails,
  apiAssetRMWOHistory,
  apiAssetPPMWOHistory,
  apiPhotoDetails,
  apiTagReplacementFMD,
  apiGetAssetPhotoDetails,
  apiGetReasonForAssetReplacement,
  apiAssetNotes,
  apiAssetDecommissionSave,
  apiGetAssetDetails,
} from '@/Services/getDBData';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  checkValidString,
  is_DeleteFile,
  isNullOrEmpty,
  ZCommon,
  ZConsole,
} from '@/Services/zFunctions';
import Zbox from '@/Config/Zbox';

const sectionLine = {
  'Approver Feedback': 0,
  'Asset Info': 0,
  Location: 0,
  Categorization: 0,
  'Manufacturer Details': 0,
  'Asset Condition': 0,
  Notes: 0,
  Photos: 0,
};

var imgList = [];
var img_count_uploaded = 0;
let assetInfo = [],
  locationInfo = [],
  categoryInfo = [],
  productInfo = [],
  assetConditioninfo = [],
  assetRejectInfo = [];

export default AssetVerifySubmitFormReviewFMD = props => {
  const { isEdit, assetItem, tagReplacement } = props.route?.params;
  const { navigation } = props;
  const [selectTitle, setSelectTitle] = useState('Approver Feedback');
  const [showedit, setShowEdit] = useState(false);
  const [loadedPageData, setLoadedPageData] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [arrayVerification, setArrayVerification] = useState([]);
  const insets = useSafeAreaInsets();
  const [tapReplace, settapReplace] = useState(tagReplacement);

  const refScroll = React.useRef();

  const [notesExpanded, setNotesExpanded] = useState(false);
  const [rmExpanded, setRmExpanded] = useState(false);
  const [ppmExpanded, setPpmExpanded] = useState(false);

  const [rawPhotos, setrawPhotos] = useState([]);
  const [listRmHistory, setlistRmHistory] = useState([]);
  const [listPpmHistory, setlistPpmHistory] = useState([]);
  const [rawData, setrawData] = useState([]);
  const [showScanLocation, setShowScanLocation] = useState(false);
  const [attachement, setAttachement] = useState([]);

  const [rawNotes, setRawNotes] = useState([]);

  /* Scanner  */
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();

  const [assetCode, setAssetCode] = useState('');
  const [assetColor, setAssetColor] = useState('lightgray');
  const [enableVerify, setEnableverify] = useState(false);

  const [enableSubmitForm, setEnableSubmitForm] = useState(false);

  const [showTagReplace, setshowTagReplace] = useState(false);
  const [remark, setRemark] = useState('');
  const [selectReason, setSelectReason] = useState({});
  const [reason, setReason] = useState([]);

  const [locationList, setLocationList] = useState([]);
  const [showDispose, setShowDispose] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [addNotes, setAddNotes] = useState('');
  const [scrap, setScrap] = useState('');

  const Rm_handlePress = () => {
    setRmExpanded(!rmExpanded);
    setPpmExpanded(false);
  };
  const Ppm_handlePress = () => {
    setPpmExpanded(!ppmExpanded);
    setRmExpanded(false);
  };

  const submitMedia = async () => {
    img_count_uploaded = 0;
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
        SavePhotoDetails(imageDateTime);
      }
    }
  };

  const SavePhotoDetails = async fName => {
    ZConsole('fName ', fName);
    const params = {
      WorkOrderId: assetItem.Id,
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

    //  //{"data":{"Error":null,"ImageDetails":{"Photo":[{"DocumentID":"228465"}]},"Message":"Success","Status":"1"}}

    const response = await apisavePhotoDetails(params);
    if (response) {
      if (response.Status === '1') {
        img_count_uploaded = img_count_uploaded + 1;
        ZConsole('img_count_uploaded ', img_count_uploaded);
        ZConsole(' imgList.length ', imgList.length);
        if (img_count_uploaded === imgList.length) {
          for (let i = 0; i < imgList.length; i++) {
            is_DeleteFile(imgList[i]['uri']);
          }
          ZCommon.ShowSnack('Asset updated successfully.');
          props.navigation.pop();
        }
      }
    }

    ZCommon.ShowLoading(false);
  };

  const renderTitle = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          refScroll.current.scrollTo({
            x: 0,
            y: sectionLine[item] - 20,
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
      <View style={{ paddingHorizontal: 15, marginTop: 10 }}>
        <ZText style={{ color: '#707070', fontSize: 13, fontWeight: '500' }}>
          {item.title}
        </ZText>
        <ZText
          bold
          style={{
            fontSize: 13,
            marginTop: 5,
            color: '#202020',
          }}
        >
          {item.field}
        </ZText>
      </View>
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
        onPress={null}
        style={{
          paddingHorizontal: 10,
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 5,
          justifyContent: 'space-between',
        }}
      >
        <ZText
          style={
            {
              // color: colors.text1
            }
          }
        >
          {item}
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
        marginRight: 10,
      }}
      source={{ uri: uri }}
    />
  );

  const Photos = () => {
    return (
      <View
        onLayout={e => (sectionLine.Photos = e.nativeEvent.layout.y)}
        style={{ padding: 5 }}
      >
        <View
          style={{
            flexDirection: 'row',
            marginVertical: 10,
            marginHorizontal: 10,
            flexWrap: 'wrap',
          }}
        >
          {AssetEditForm.imgList.map((img, indx) => (
            <RenderPhoto uri={img.uri} key={'img_' + indx} />
          ))}
        </View>
      </View>
    );
  };

  const renderImageItem = ({ item, index }) => {
    return (
      <TouchableOpacity
        style={{ padding: 5 }}
        onPress={() =>
          props.navigation.navigate('PhotoView', {
            Photos: rawPhotos,
            Page: '1',
            item_index: index,
          })
        }
      >
        {!item.photoBase64String && !item.Uri ? (
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
            }}
            source={require('@/Assets/Images/thumbnail.jpg')}
          />
        ) : (
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
            }}
            source={{
              uri:
                item.IsExit === 1
                  ? 'data:image/jpeg;base64,' + item.photoBase64String
                  : item.Uri,
            }}
          />
        )}
      </TouchableOpacity>
    );
  };

  const SectionHead = ({ title, onPress }) => {
    return (
      <ZRow space style={styles.sectionHead}>
        <SectionTitle style={styles.sectionTitle} title={title} />
        {isEdit === '1' ? (
          <TouchableOpacity style={{ padding: 5 }} onPress={onPress}>
            <ZText color={colors.button}>
              {title === 'Photos'
                ? 'Add'
                : title === 'Asset Info'
                ? 'Modify'
                : title === 'Notes'
                ? 'Add'
                : 'Modify'}
            </ZText>
          </TouchableOpacity>
        ) : null}
      </ZRow>
    );
  };

  const SectionHeadJust = ({ title, onPress }) => {
    return (
      <ZRow space style={[styles.sectionHead, { marginBottom: 10 }]}>
        <SectionTitle style={styles.sectionTitle} title={title} />
      </ZRow>
    );
  };

  const DisposeValidation = () => {
    if (!selectReason.Id) {
      ZCommon.ShowSnack('Please select Reason !');
      return;
    } else if (!remark) {
      ZCommon.ShowSnack('Please enter Remark !');
      return;
    } /* else if (!scrap) {
      ZCommon.ShowSnack("Please enter salvage/scrap value !");
      return;
    } */

    AssetdisposeSubmit();
  };

  const AssetdisposeSubmit = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      Id: 0,
      AssetId: assetItem.Id,
      Notes: remark,
      ReasonId: selectReason.Id,
      salvageValue: scrap,
      StatusId: 3,
      AuditTrialId: 0,
      ExistingAssetId: '0',
    };
    const response = await apiAssetDecommissionSave(params);
    ZConsole('res1', response);

    if (response && response.Status === '1') {
      setShowDispose(false);
      props.navigation.pop();
      ZCommon.ShowSnack('Successfully Asset has been dispose');
    } else {
      setRemark('');
      setScrap('');
      setSelectReason({});
      ZCommon.ShowSnack('Invalid asset. Unable to dispose the Asset.');
    }

    ZCommon.ShowLoading(false);
  };

  const loadPageData = async () => {
    for (const kee in AssetEditForm) {
      AssetEditForm[kee] = null;
    }
    AssetEditForm.imgList = [];

    // location info

    AssetEditForm.customer = {
      ClientName: assetItem.ClientName,
      Id: assetItem.ClientId,
    };
    AssetEditForm.community = {
      AreaGroupName: assetItem.AreaName,
      id: assetItem.AreaId,
    };
    AssetEditForm.building = {
      PropertyName: assetItem.PropertyName,
      Id: assetItem.PropertyId,
      BaseUnitCode: '',
      BaseUnitName: assetItem.BaseUnitName,
      BaseUnitId: assetItem.BaseUnitId,
    };
    AssetEditForm.zone = {
      ZoneName: assetItem.ZoneName,
      Id: assetItem.ZoneId,
      BaseUnitCode: '',
      BaseUnitName: assetItem.BaseUnitName,
      BaseUnitId: assetItem.BaseUnitId,
    };
    AssetEditForm.zonegroup = {
      ZoneGroupId: assetItem.ZoneGroupId,
      ZoneGroupName: assetItem.ZoneGroupName,
      BaseUnitCode: '',
      BaseUnitName: assetItem.BaseUnitName,
      BaseUnitId: assetItem.BaseUnitId,
    };
    AssetEditForm.subzone = {
      SubZoneName: assetItem.SubZoneName,
      SubZoneId: assetItem.SubZoneId,
      BaseUnitCode: '',
      BaseUnitName: assetItem.BaseUnitName,
      BaseUnitId: assetItem.BaseUnitId,
    };
    AssetEditForm.baseunit = {
      BaseUnitCode: '',
      BaseUnitName: assetItem.BaseUnitName,
      BaseUnitId: assetItem.BaseUnitId,
    };

    AssetEditForm.subunit = {
      SubBaseUnitName: assetItem.SubBaseUnitName,
      SubBaseUnitId: assetItem.SubBaseUnitId,
    };

    AssetEditForm.ReportingLevel = {
      ActiveFlag: 'True',
      DefaultSelected: 'True',
      Id: assetItem.LocationTypeId,
      LocationType: assetItem.LocationType,
      LocationTypeDescription: assetItem.LocationTypeDescription,
    };
    // category info

    AssetEditForm.contract = {
      Id: assetItem.ClientContractId,
      isPhotoRestricted: assetItem.isPhotoRestricted,
      ContractName: assetItem.ContractName,
      ContractCode: assetItem.ContractCode,
      ContractEndDate: assetItem.ContractEndDate,
    };

    AssetEditForm.AssetClass = {
      AssetClassName: assetItem.AssetClassName,
      ID: assetItem.AssetClassId,
    };

    AssetEditForm.mastercategory = {
      AssetMasterCategoryName: assetItem.AssetMasterCategoryName,
      Id: assetItem.AssetMasterCategoryId,
    };

    AssetEditForm.category = {
      AssetCategoryName: assetItem.AssetCategoryName,
      Id: assetItem.AssetCategoryId,
    };

    AssetEditForm.subcatogory = {
      AssetSubCategoryName: assetItem.AssetSubCategoryName,
      Id: assetItem.AssetSubCategoryId,
    };

    // Manufacturer Details
    AssetEditForm.Oem = {
      Name: assetItem.OEMName,
      Id: assetItem.OEMId,
    };
    AssetEditForm.Make = {
      BrandName: assetItem.BrandName,
      Id: assetItem.BrandId,
    };
    AssetEditForm.Model = {
      Model: assetItem.Model,
      Id: assetItem.ModelId,
    };
    AssetEditForm.SerialNumber = assetItem.SerialNo;
    AssetEditForm.Year = assetItem.ManufacturingYear;

    // Asset COndition
    AssetEditForm.FunctionalStatus = {
      NAME: assetItem.FunctionalStatusName,
      ID: assetItem.functionalStatusid,
    };
    AssetEditForm.AssetCondition = {
      AssetConditionName: assetItem.AssetConditionName,
      Id: assetItem.AssetConditionId,
    };
    AssetEditForm.Obsolete = { name: 'No' };

    AssetEditForm.Criticality = {
      AssetCriticality: assetItem.Criticality,
      Id: assetItem.AssetCriticalityId,
    };

    AssetEditForm.OwnerShip = {
      Id: assetItem.AssetTypeId,
      OwnType: assetItem.OwnType,
      OwnTypeId: assetItem.AssetTypeId === '1' ? '10' : '20',
    };

    AssetEditForm.ScopeType = {
      ScopeType: assetItem.ScopeType,
      Id: assetItem.ScopeTypeId,
    };

    AssetEditForm.isCheckedAccess =
      assetItem.IsAccessible === 'True' ? true : false;
    AssetEditForm.isCheckedEnergy =
      assetItem.IsEnergyMeteringAsset === 'True' ? true : false;
    AssetEditForm.isCheckedPermit =
      assetItem.IsPermitRequired === 'True' ? true : false;

    //  AssetEditForm.EssentialService = assetItem.IsEssentialServiceAsset;

    AssetEditForm.EssentialService = {
      AssetCategoryId: assetItem.AssetCategoryId,
      AssetSubCategoryName: assetItem.AssetSubCategoryName,
      Id: assetItem.AssetSubCategoryId,
      IsCriticalAsset: 'False',
      IsEssentialServiceAsset: assetItem.IsEssentialServiceAsset,
    };

    AssetEditForm.ReportingLevelBaseUnit = {
      BaseUnitCode: '',
      BaseUnitName: assetItem.BaseUnitName,
      BaseUnitId: assetItem.BaseUnitId,
    };

    // Asset Info
    AssetEditForm.AssetCode = assetItem.AssetCode;
    AssetEditForm.AssetBarCode = assetItem.AssetBarCode;
    AssetEditForm.Assetname = assetItem.AssetName;
    AssetEditForm.Capacity = assetItem.Capacity;
    AssetEditForm.CapacityUnit = assetItem.CapacityUnit;
    AssetEditForm.Notes = assetItem.Notes;

    /*  if (assetItem.WarrantyTill !== "1/1/1900 12:00:00 AM") {
      if (!checkValidString(assetItem.WarrantyTill)) {
        AssetEditForm.WarrantyTill = " ";
        AssetEditForm.WarrantyTillDate = "";
      } else {
        AssetEditForm.WarrantyTill = moment(
          assetItem.WarrantyTill,
          "MM/DD/YYYY h:mm:ss A"
        ).format("DD-MMM-YYYY");

        AssetEditForm.WarrantyTillDate = moment(
          assetItem.WarrantyTill,
          "MM/DD/YYYY h:mm:ss A"
        ).format("yyyy-MM-DD");
      }
    } */

    if (!checkValidString(assetItem.WarrentyStartDate)) {
      AssetEditForm.WarrantyStartDateTxt = '';
    } else {
      AssetEditForm.WarrantyStartDate = assetItem.WarrentyStartDate;
      AssetEditForm.WarrantyStartDateTxt = moment(
        assetItem.WarrentyStartDate,
        'MM/DD/YYYY h:mm:ss A',
      ).format('DD-MMM-YYYY');
    }

    if (!checkValidString(assetItem.WarrentyEndDate)) {
      AssetEditForm.WarrantyEndDateTxt = '';
    } else {
      AssetEditForm.WarrantyEndDate = assetItem.WarrentyEndDate;
      AssetEditForm.WarrantyEndDateTxt = moment(
        assetItem.WarrentyEndDate,
        'MM/DD/YYYY h:mm:ss A',
      ).format('DD-MMM-YYYY');
    }

    const arr = [
      /* { title: 'Master Community', field: AssetEditForm.community.AreaName },
       { title: 'Sub Community', field: AssetEditForm.building.PropertyName }, */
      { title: 'Area', field: AssetEditForm.community.AreaGroupName },
      { title: 'Customer', field: AssetEditForm.customer.ClientName },
      { title: 'Property', field: AssetEditForm.building.PropertyName },
      { title: 'Zone Group', field: AssetEditForm.building.PropertyName },
      { title: 'Zone', field: AssetEditForm.zone.ZoneName },
      { title: 'Subzone', field: AssetEditForm.subzone.SubZoneName },
      { title: 'Baseunit', field: AssetEditForm.baseunit.BaseUnitName },
      { title: 'Subunit', field: AssetEditForm.subunit.SubBaseUnitName },
      {
        title: 'Master Category',
        field: AssetEditForm.mastercategory.AssetMasterCategoryName,
      },
      { title: 'Category', field: AssetEditForm.category.AssetCategoryName },
      {
        title: 'Sub Category',
        field: AssetEditForm.subcatogory.AssetSubCategoryName,
      },
      { title: 'OEM', field: AssetEditForm.Oem.Name },
      { title: 'Make', field: AssetEditForm.Make.BrandName },
      { title: 'Model', field: AssetEditForm.Model.Model },
      { title: 'Serial Number', field: AssetEditForm.SerialNumber },
      { title: 'MFG Year', field: AssetEditForm.Year },
      {
        title: 'Functional Status',
        field: AssetEditForm.FunctionalStatus.NAME,
      },
      {
        title: 'Asset Condition',
        field: AssetEditForm.AssetCondition.AssetConditionName,
      },
      /*   { title: "Obsolete", field: AssetEditForm.Obsolete.name }, */
      { title: 'Asset Code', field: AssetEditForm.AssetCode },
      { title: 'Asset Tag', field: AssetEditForm.AssetBarCode },
      { title: 'Asset Name', field: AssetEditForm.Assetname },
      {
        title: 'Capacity',
        field: AssetEditForm.Capacity + ' ' + AssetEditForm.CapacityUnit,
      },
      /*       { title: "Capacity Unit", field: AssetEditForm.CapacityUnit }, */
      /*  { title: "Notes", field: AssetEditForm.Notes }, */
    ];

    setArrayVerification(arr);
    setLoadedPageData(true);

    // isEdit === "2" ? callAssetRMHistory() : null;

    loadWOPhoto();
    //callAttachment();
    //await loadReplacementReason();
  };

  const renderNotesItem = ({ item }) => {
    return (
      <View
        style={{
          backgroundColor: colors.white,
          borderColor: colors.textbackgroundclr,
          borderRadius: 5,
          borderWidth: 2,
          paddingVertical: 3,
          paddingHorizontal: 3,
        }}
      >
        <View style={{ marginVertical: 2, flexDirection: 'row' }}>
          <View style={{ flex: 1 }}>
            <ZText style={{ fontSize: 12 }}>{item.NoteType}</ZText>
          </View>
          <View>
            <ZText style={{ fontSize: 11 }}>
              {moment(item.EntryDate, 'YYYY-MM-DD HH:mm:ss').format(
                'DD-MMM-YYYY',
              )}
            </ZText>
          </View>
        </View>
        <View style={{ paddingVertical: 2 }}>
          <ZText style={{ fontSize: 12, color: colors.text2 }}>
            Submitted by :{' '}
            <ZText style={{ fontSize: 12 }}>{item.UserName}</ZText>
          </ZText>
        </View>
        <ZText style={{ fontSize: 12, color: colors.text2 }}>
          Notes : <ZText style={{ fontSize: 12 }}>{item.Description}</ZText>
        </ZText>
      </View>
    );
  };

  const callAssetRMHistory = async () => {
    setlistRmHistory([]);
    setlistPpmHistory([]);
    const params = {
      AssetId: assetItem.Id,
    };

    ZConsole('load Asset RM History', params);
    const response = await apiAssetRMWOHistory(params);
    ZConsole('Asset RM History response', JSON.stringify(response));
    if (response && response.WorkOrders[0]?.WorkOrderHistory?.length) {
      setlistRmHistory(response.WorkOrders[0].WorkOrderHistory);
    }

    await callAssetPPMHistory();
  };

  const callAssetPPMHistory = async () => {
    const params = {
      AssetId: assetItem.Id,
    };

    ZConsole('load Asset PPM History', params);
    const response = await apiAssetPPMWOHistory(params);
    ZConsole('Asset PPM History response', JSON.stringify(response));
    if (response && response.WorkOrders[0]?.PPMWorkOrderHistory?.length) {
      setlistPpmHistory(response.WorkOrders[0]?.PPMWorkOrderHistory);
    }
  };

  const callTagReplacement = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: assetCode,
      AssetId: assetItem.Id,
      ReasonId: selectReason.Id,
      Remarks: remark,
    };

    ZConsole('Asset Updated', params);
    const response = await apiTagReplacementFMD(params);
    ZConsole('Asset Updated response', JSON.stringify(response));
    if (response.Status === '1') {
      //response.AssetTagReplacement[0].AssetId
      updateObject(response.Message);
    } else {
      ZCommon.ShowSnack(response.Message);
    }

    ZCommon.ShowLoading(false);
  };

  const callAttachment = async () => {
    const params = {
      AssetId: assetItem.Id,
    };

    ZConsole('load', params);
    const response = await apiGetAssetPhotoDetails(params);
    ZConsole('Asset Photo response', JSON.stringify(response));

    let arrWebView = [];
    let arrAttchement = [];
    let arrfilter = [];
    if (response && response.Status === '1') {
      if (response?.AssetPhotos[0]?.WebViewer?.length) {
        const masterDataLinks = response?.AssetPhotos[0]?.WebViewer;

        const arr = [...masterDataLinks]; // api data
        arrWebView = arr.map(ele => {
          const obj = {
            ...ele,
            DocumentSource: 'Web Link',
            DocumentVideoDestination: '',
            VideoPath: '',
            fromAttchements: 'WebViewer',
          };
          return obj;
        });

        ZConsole('arr WebView ', arrWebView);
        // setAttachementPDF(arr2)
      }

      if (response?.AssetPhotos[0]?.AssetPhoto?.length) {
        var masterData = response?.AssetPhotos[0]?.AssetPhoto;

        const arr = [...masterData]; // api data
        arrAttchement = arr.map(ele => {
          const obj = {
            ...ele,
            fromAttchements: 'Attchement',
          };
          return obj;
        });

        ZConsole('arr Attchement ', arrAttchement);

        arrfilter = arrAttchement.filter(item => item.FileType !== 'png');

        const newarr = [...arrWebView, ...arrfilter];

        ZConsole('New List Attchement ', newarr);
        // setAttachement()
        setrawData(newarr);
      }
    }

    // if (response && response?.AssetPhotos[0]?.AssetPhoto) {
    //   setAttachement(response?.AssetPhotos[0]?.AssetPhoto);
    // } else {
    //   ZCommon.ShowSnack("No Data Found");
    // }
  };

  const loadReplacementReason = async Id => {
    const params = {};
    const response = await apiGetReasonForAssetReplacement(params);
    ZConsole('res1', response);

    if (response && response?.ReasonForAssetReplacement?.length) {
      setReason(response.ReasonForAssetReplacement);
    }
  };

  /* Notes  */

  const loadNotes = async Id => {
    const params = {
      AssetId: assetItem.Id,
    };
    const response = await apiAssetNotes(params);
    /// {"data":{"AssetNotesDetail":null,"Error":null,"Message":"","Status":"0"}}
    if (response && response?.AssetNotesDetail?.length) {
      setRawNotes(response.AssetNotesDetail);
    }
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

  const CheckingFileType = ele => {
    props.navigation.navigate('assetAttachmentViewer', {
      document: ele,
    });
  };
  const OpenWEB = url => {
    Linking.openURL(url);
  };

  const renderAttachment = ({ item }) => {
    return (
      <View
        style={{
          marginVertical: 5,
          backgroundColor: 'white',
          borderRadius: 5,
          borderWidth: 1,
          borderColor: colors.borderclr,
        }}
      >
        <TouchableOpacity
          onPress={() => {
            //CheckingFileType(item)
            if (item.fromAttchements === 'Attchement') {
              if (!isNullOrEmpty(item.DocumentVideoDestination)) {
                CheckingFileType(item);
              }
            } else {
              OpenWEB(item.DocumentDestination);
            }
          }}
          style={{ paddingHorizontal: 10, paddingVertical: 5 }}
        >
          <View style={{ marginVertical: 10 }}>
            <View style={{ flexDirection: 'row' }}>
              <ZText
                style={{
                  flex: 1,
                  fontSize: 15,
                  fontFamily: Config.font.bold,
                  color: colors.button,
                }}
              >
                Attached By
              </ZText>
              <ZText
                style={{
                  fontSize: 13,
                  fontFamily: Config.font.bold,
                }}
              >
                {item.AttachedBy}
              </ZText>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <ZText
                style={{
                  flex: 1,
                  fontSize: 15,
                  fontFamily: Config.font.bold,
                  color: colors.button,
                }}
              >
                Attach Date
              </ZText>
              <ZText
                style={{
                  fontSize: 13,
                  fontFamily: Config.font.bold,
                }}
              >
                {moment(item.AttachDate, 'YYYY-MM-DD hh:mm:ss A').format(
                  'DD MMM YYYY HH:mm A',
                )}
              </ZText>
            </View>

            {/*   {item.fromAttchements === 'Attchement' ? */}
            <View style={{ flexDirection: 'row', marginVertical: 2 }}>
              <View style={{ flex: 1 }}>
                <ItemRender
                  icon={'newspaper-outline'}
                  value={item.DocumentSource}
                />
                <ItemRender icon={'document-outline'} value={item.FileType} />
                <View style={{ flexDirection: 'row', marginVertical: 2 }}>
                  <Ionicons
                    style={{ justifyContent: 'center' }}
                    name={'eye-outline'}
                    size={15}
                    color={colors.text2}
                  />
                  <Text
                    style={{
                      flexShrink: 1,
                      textDecorationLine: 'underline',
                      textDecorationColor: colors.button,
                      fontSize: 14,
                      color: colors.button,
                      paddingLeft: 10,
                      fontFamily: Config.font.regular,
                      //  width: '70%',
                    }}
                  >
                    {/*  {item.DocumentDestination} */}
                    Click here
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const renderItemRM = ({ item }) => {
    return (
      <View
        style={{
          paddingHorizontal: 15,
          paddingVertical: 10,
          marginVertical: 5,
          borderWidth: 1,
          borderColor: colors.borderclr,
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
          <View>
            <ZText style={{ fontSize: 14, fontWeight: '500' }}>
              {item.CustomerContract}
            </ZText>
            <ZText style={{ fontSize: 12, paddingVertical: 5 }}>
              {item.AssignedToMobile}
            </ZText>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <ZText style={{ fontSize: 10 }}>WO#</ZText>
            <ZText style={{ paddingLeft: 10, fontWeight: '500' }}>
              {item.WONo}
            </ZText>
          </View>
        </View>
        <View
          style={{ height: 1, backgroundColor: 'lightgray', marginVertical: 5 }}
        />
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 5,
          }}
        >
          <Ionicons name="map-outline" size={13} color={'gray'} />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: '500' }}>
            {item.ScheduledDate}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: 'row',
            // alignItems: 'center',
            paddingVertical: 5,
          }}
        >
          <Ionicons
            style={{ marginTop: 5 }}
            name="location-outline"
            size={14}
            color={'gray'}
          />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: '500' }}>
            {item.Location}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 5,
          }}
        >
          <Ionicons name="map-outline" size={13} color={'gray'} />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: '500' }}>
            {item.FaultDescription}
          </ZText>
        </View>
        <TouchableOpacity
          onPress={() => {
            (Zbox.WorkOrder = 'RM'),
              props.navigation.navigate('RMHistoryDetails', {
                work_order_item: item,
              });
          }}
          style={{
            marginHorizontal: 15,
            paddingVertical: 10,
            borderRadius: 8,
            borderColor: colors.button,
            borderWidth: 1,
            alignItems: 'center',
            marginVertical: 10,
          }}
        >
          <ZText>View Info</ZText>
        </TouchableOpacity>
      </View>
    );
  };

  const renderItemPPM = ({ item }) => {
    return (
      <View
        style={{
          paddingHorizontal: 15,
          paddingVertical: 10,
          marginVertical: 5,
          borderWidth: 1,
          borderColor: colors.borderclr,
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
          <View>
            <ZText style={{ fontSize: 14, fontWeight: '500' }}>
              {item.CustomerContract}
            </ZText>
            <ZText style={{ fontSize: 12, paddingVertical: 5 }}>
              {item.AssignedToMobile}
            </ZText>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <ZText style={{ fontSize: 10 }}>WO#</ZText>
            <ZText style={{ paddingLeft: 10, fontWeight: '500' }}>
              {item.WONo}
            </ZText>
          </View>
        </View>
        <View
          style={{ height: 1, backgroundColor: 'lightgray', marginVertical: 5 }}
        />
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 5,
          }}
        >
          <Ionicons name="map-outline" size={13} color={'gray'} />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: '500' }}>
            {item.ScheduledDate}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: 'row',
            // alignItems: 'center',
            paddingVertical: 5,
          }}
        >
          <Ionicons
            style={{ marginTop: 5 }}
            name="location-outline"
            size={14}
            color={'gray'}
          />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: '500' }}>
            {item.Location}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 5,
          }}
        >
          <Ionicons name="map-outline" size={13} color={'gray'} />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: '500' }}>
            {item.FaultDescription}
          </ZText>
        </View>
        <TouchableOpacity
          onPress={() => {
            (Zbox.WorkOrder = 'PPM'),
              props.navigation.navigate('WOHistoryDetails', {
                work_order_item: item,
              });
          }}
          style={{
            marginHorizontal: 15,
            paddingVertical: 10,
            borderRadius: 8,
            borderColor: colors.button,
            borderWidth: 1,
            alignItems: 'center',
            marginVertical: 10,
          }}
        >
          <ZText>View Info</ZText>
        </TouchableOpacity>
      </View>
    );
  };

  /* Work Order Image */
  const loadWOPhoto = async () => {
    //  setLoadingnew(true)
    //ZCommon.ShowLoading(true)
    const params = {
      WorkOrderId: assetItem.Id,
      PhotoSource: 'AS',
    };
    ZConsole('calling WO Photo api');
    const response = await apiPhotoDetails(params);
    if (response && response.Status === '1' && response.Photos[0]?.Photo) {
      var arr = response.Photos[0]?.Photo;
      if (arr) {
        let i = 0;
        arr = arr.map(ele => {
          i += 1;
          return { ...ele, IsExit: 1, Uri: '', Id: i };
        });

        setrawPhotos(arr);
        //  AssetEditForm.imgList = arr
      }
    }

    ZConsole('calling WO Photo response ', rawPhotos.length);
  };

  const updateObject = msg => {
    const newData = [...arrayVerification];
    const index = newData.findIndex(item => item.title === 'Asset Tag');
    if (index !== -1) {
      newData[index] = { ...newData[index], field: assetCode };
      setArrayVerification(newData);
    }
    props.navigation.pop();
    ZCommon.ShowSnack(msg);
  };

  const OpenScan = () => {
    setScan(true);
    setResult();
    setAssetCode('');
  };

  const onSuccess = code => {
    setResult(code);
    setAssetCode(code);
    setScan(false);

    ZConsole('Asset Code ', code);

    /*  setTimeout(() => {
      //  setshowTagReplace(true)
      
      }, 2000); */

    //return
  };

  const RequestValidationLocation = async () => {
    if (!checkValidString(assetCode)) {
      ZCommon.ShowSnack('Please fill New Asset Tag Code !');
      return;
    }
    if (!selectReason.Id) {
      ZCommon.ShowSnack('Please select Reason !');
      return;
    }

    if (!remark) {
      ZCommon.ShowSnack('Please enter Remark !');
      return;
    }

    setShowScanLocation(false);
    callTagReplacement();
  };

  /*   React.useEffect(() => {
    if (assetCode.length >= Config.DuplicateAssetVerifyLength) {
      const timeoutId = setTimeout(() => {
        CheckAssetCode(assetCode.trim());
      }, 500); // Adding a debounce of 500ms

      return () => clearTimeout(timeoutId);
    } else {
      setEnableverify(false);
      setAssetColor("lightgray");
    }
  }, [assetCode]); */

  React.useEffect(() => {
    loadPageData();
  }, []);

  React.useEffect(() => {
    const willFocusSubscription = navigation.addListener('focus', () => {
      const arr = [
        /*  { title: 'Master Community', field: AssetEditForm.community.AreaName },
          { title: 'Sub Community', field: AssetEditForm.building.PropertyName }, */
        { title: 'Area', field: AssetEditForm.community.AreaGroupName },
        { title: 'Customer', field: AssetEditForm.customer.ClientName },
        { title: 'Property', field: AssetEditForm.building.PropertyName },
        { title: 'Zone Group', field: AssetEditForm.zone.ZoneName },
        { title: 'Zone', field: AssetEditForm.zone.ZoneName },
        { title: 'Subzone', field: AssetEditForm.subzone.SubZoneName },
        { title: 'Baseunit', field: AssetEditForm.baseunit.BaseUnitName },
        { title: 'Subunit', field: AssetEditForm.subunit.SubBaseUnitName },

        {
          title: 'Master Category',
          field: AssetEditForm.mastercategory.AssetMasterCategoryName,
        },
        { title: 'Category', field: AssetEditForm.category.AssetCategoryName },
        {
          title: 'Sub Category',
          field: AssetEditForm.subcatogory.AssetSubCategoryName,
        },

        { title: 'OEM', field: AssetEditForm.Oem.Name },
        { title: 'Make', field: AssetEditForm.Make.BrandName },
        { title: 'Model', field: AssetEditForm.Model.Model },
        { title: 'Serial Number', field: AssetEditForm.SerialNumber },
        { title: 'MFG Year', field: AssetEditForm.Year },

        {
          title: 'Functional Status',
          field: AssetEditForm.FunctionalStatus.NAME,
        },
        {
          title: 'Asset Condition',
          field: AssetEditForm.AssetCondition.AssetConditionName,
        },
        /*  { title: "Obsolete", field: AssetEditForm.Obsolete.name }, */

        { title: 'Asset Code', field: AssetEditForm.AssetCode },
        { title: 'Asset Tag', field: AssetEditForm.AssetBarCode },
        { title: 'Asset Name', field: AssetEditForm.Assetname },
        {
          title: 'Capacity',
          field: AssetEditForm.Capacity + ' ' + AssetEditForm.CapacityUnit,
        },
        /*    { title: "Capacity Unit", field: AssetEditForm.CapacityUnit }, */
        /* { title: "Notes", field: AssetEditForm.Notes }, */
      ];

      assetInfo = [
        { title: 'Asset Code', field: AssetEditForm.AssetCode },
        { title: 'Asset Tag', field: AssetEditForm.AssetBarCode },
        { title: 'Asset Name', field: AssetEditForm.Assetname },
        { title: 'Ownership', field: AssetEditForm.OwnerShip.OwnType },
        {
          title: 'Criticality',
          field: AssetEditForm?.Criticality.AssetCriticality,
        },

        {
          title: 'Direct  Access Available',
          field: AssetEditForm.isCheckedAccess ? 'Yes' : 'No',
        },
        {
          title: 'Permit Required',
          field: AssetEditForm.isCheckedPermit ? 'Yes' : 'No',
        },
        {
          title: 'Energy Asset Meter',
          field: AssetEditForm.isCheckedEnergy ? 'Yes' : 'No',
        },
      ];

      assetRejectInfo = [
        { title: 'Type', field: assetItem.ActionType },
        { title: 'Rejected By', field: assetItem.RejectedBy },
        { title: 'Rejected On', field: assetItem.RejectedOn },
        { title: 'Rejected Reason', field: assetItem.RejectedReason },
        { title: 'Rejected Remarks', field: assetItem.RejectedRemarks },
      ];

      locationInfo = [
        { title: 'Client', field: AssetEditForm.customer.ClientName },
        {
          title: 'Client Contract / Facility',
          field: AssetEditForm.contract.ContractName,
        },
        {
          title: 'Asset Placement Level',
          field: AssetEditForm.ReportingLevel.LocationTypeDescription,
        },
        { title: 'Property', field: AssetEditForm.building.PropertyName },
        { title: 'Zone Group', field: AssetEditForm.zonegroup.ZoneGroupName },
        { title: 'Zone', field: AssetEditForm.zone.ZoneName },
        { title: 'Subzone', field: AssetEditForm.subzone.SubZoneName },
        { title: 'Baseunit', field: AssetEditForm.baseunit.BaseUnitName },
        { title: 'Subunit', field: AssetEditForm.subunit.SubBaseUnitName },
      ];

      let all_arr = [];

      let level = AssetEditForm.ReportingLevel.Id;

      if (level === '1') {
        all_arr = locationInfo.slice(0, -5);
      } else if (level === '2') {
        all_arr = locationInfo.slice(0, -4);
      } else if (level === '3') {
        all_arr = locationInfo.slice(0, -3);
      } else if (level === '4') {
        all_arr = locationInfo.slice(0, -2);
      } else if (level === '5') {
        if (!isNullOrEmpty(AssetEditForm.subunit.SubBaseUnitName)) {
          all_arr = locationInfo;
        } else {
          all_arr = locationInfo.slice(0, -1);
        }
      }

      setLocationList(all_arr);

      categoryInfo = [
        {
          title: 'Asset Class',
          field: AssetEditForm.AssetClass.AssetClassName,
        },
        {
          title: 'Master Category',
          field: AssetEditForm.mastercategory.AssetMasterCategoryName,
        },
        { title: 'Category', field: AssetEditForm.category.AssetCategoryName },
        {
          title: 'Sub Category',
          field: AssetEditForm.subcatogory.AssetSubCategoryName,
        },
        {
          title: 'Scope Type',
          field: AssetEditForm.ScopeType.ScopeType,
        },
      ];

      if (AssetEditForm.subcatogory?.IsCapacityApplicable === 'True') {
        const capacity_item = {
          title: 'Capacity',
          field: AssetEditForm.Capacity + ' ' + AssetEditForm.CapacityUnit,
        };

        categoryInfo.push(capacity_item);
      }

      if (AssetEditForm.subcatogory?.IsQuantityApplicable === 'True') {
        const quantity_item = {
          title: 'Quantity',
          field: AssetEditForm.Quantity,
        };
        categoryInfo.push(quantity_item);
      }

      productInfo = [
        { title: 'OEM', field: AssetEditForm.Oem.Name },
        { title: 'Make', field: AssetEditForm.Make.BrandName },
        { title: 'Model', field: AssetEditForm.Model.Model },
        { title: 'Serial Number', field: AssetEditForm.SerialNumber },
        { title: 'Year of Manufacturing', field: AssetEditForm.Year },
        {
          title: 'Warranty Start',
          field: AssetEditForm.WarrantyStartDateTxt,
        },
        { title: 'Warranty End', field: AssetEditForm.WarrantyEndDateTxt },
      ];
      assetConditioninfo = [
        {
          title: 'Functional Status',
          field: AssetEditForm.FunctionalStatus.NAME,
        },
        {
          title: 'Asset Condition',
          field: AssetEditForm.AssetCondition.AssetConditionName,
        },
        /*  { title: "Obsolete", field: AssetEditForm.Obsolete.name }, */
        /*  { title: "Notes", field: AssetEditForm.Notes }, */
      ];

      ZConsole('New Photo Array ', AssetEditForm.imgList.length);
      setArrayVerification(arr);
      setRefresh(!refresh);
      setEnableSubmitForm(AssetEditForm.isModify);
      loadNotes();
    });
    return willFocusSubscription;
  }, [navigation]);

  const CheckAssetCode = async code => {
    const params = {
      AssetCode: code,
      TypeId: '1',
    };

    const response = await apiGetAssetDetails(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      assetBorderColor = 'red';
      setAssetColor('red');
      setEnableverify(false);
    } else {
      setEnableverify(true);
      setAssetColor('green');
    }
  };

  if (!loadedPageData) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: 'white',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ZText color2="t2">Loading Details . . .</ZText>
      </View>
    );
  }

  return (
    <Provider>
      {!scan && (
        <View style={{ flex: 1, backgroundColor: 'white' }}>
          <FlatList
            data={Object.keys(sectionLine)}
            renderItem={renderTitle}
            keyExtractor={(Item, index) => 'section_line_' + index}
            horizontal={true}
            contentContainerStyle={{ paddingVertical: 10 }}
          />
          <ScrollView
            keyboardShouldPersistTaps={'handled'}
            ref={refScroll}
            style={{ flexGrow: 1, backgroundColor: colors.pagebackground }}
          >
            <View
              onLayout={e =>
                (sectionLine['Approver Feedback'] = e.nativeEvent.layout.y)
              }
              style={{
                backgroundColor: colors.mainBackground,
                paddingVertical: 10,
              }}
            >
              <SectionHeadJust title={'Approver Feedback'} />
              <FlatList
                data={assetRejectInfo}
                renderItem={renderVerify}
                keyExtractor={(Item, index) => 'RejectInfo_Item' + index}
                ItemSeparatorComponent={Seperaterline}
              />
            </View>
            <View
              onLayout={e =>
                (sectionLine['Asset Info'] = e.nativeEvent.layout.y)
              }
              style={{
                backgroundColor: colors.mainBackground,
                paddingVertical: 10,
                marginVertical: 10,
              }}
            >
              <SectionHead
                onPress={() => {
                  props.navigation.navigate('assetVerifyAssetInfoFMD');
                }}
                title={'Asset Info'}
              />
              <FlatList
                data={assetInfo}
                renderItem={renderVerify}
                keyExtractor={(Item, index) => 'AssetInfo_Item' + index}
                ItemSeparatorComponent={Seperaterline}
              />
            </View>

            <View
              onLayout={e => (sectionLine.Location = e.nativeEvent.layout.y)}
              style={{
                backgroundColor: colors.mainBackground,
                paddingVertical: 10,
                marginVertical: 10,
              }}
            >
              <SectionHead
                onPress={() => {
                  props.navigation.navigate('assetVerifyLocationFMD');
                }}
                title={'Location'}
              />

              <FlatList
                data={locationList}
                renderItem={renderVerify}
                keyExtractor={(Item, index) => 'Location_Item' + index}
                ItemSeparatorComponent={Seperaterline}
              />
            </View>

            <View
              onLayout={e =>
                (sectionLine.Categorization = e.nativeEvent.layout.y)
              }
              style={{
                backgroundColor: colors.mainBackground,
                paddingVertical: 10,
              }}
            >
              <SectionHead
                onPress={() => {
                  // props.navigation.navigate("assetVerifyCategory");
                  props.navigation.navigate('assetVerifyCategoryFMD');
                }}
                title={'Categorization'}
              />

              <FlatList
                data={categoryInfo}
                renderItem={renderVerify}
                keyExtractor={(Item, index) => 'Categorization_item' + index}
                ItemSeparatorComponent={Seperaterline}
              />
            </View>
            <View
              onLayout={e =>
                (sectionLine['Manufacturer Details'] = e.nativeEvent.layout.y)
              }
              style={{
                backgroundColor: colors.mainBackground,
                paddingVertical: 10,
                marginVertical: 10,
              }}
            >
              <SectionHead
                onPress={() => {
                  props.navigation.navigate('assetVerifyProductDetails');
                }}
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
              onLayout={e =>
                (sectionLine['Asset Condition'] = e.nativeEvent.layout.y)
              }
              style={{
                backgroundColor: colors.mainBackground,
                paddingVertical: 10,
              }}
            >
              <SectionHead
                onPress={() => {
                  props.navigation.navigate('assetVerifyAssetCondition');
                }}
                title={'Asset Condition'}
              />
              <FlatList
                data={assetConditioninfo}
                renderItem={renderVerify}
                keyExtractor={(Item, index) => 'AssetCondition_Item' + index}
                ItemSeparatorComponent={Seperaterline}
              />
            </View>
            {isEdit === '1' ? (
              <>
                <SectionHead
                  onPress={() => {
                    props.navigation.navigate('assetAddNotes', {
                      assetItem: assetItem,
                    });
                  }}
                  title={`Notes`}
                />
                <View style={{ marginBottom: 10 }} />
              </>
            ) : null}

            <View onLayout={e => (sectionLine.Notes = e.nativeEvent.layout.y)}>
              <List.AccordionGroup>
                <List.Accordion
                  title={`Notes (${rawNotes?.length || 0})`}
                  titleStyle={
                    notesExpanded ? styles.selectedTitle : styles.normalTitle
                  }
                  style={styles.accordion}
                  id={'1'}
                >
                  <FlatList
                    data={rawNotes}
                    renderItem={renderNotesItem}
                    keyExtractor={(item, index) => '' + index}
                    style={{ paddingHorizontal: 10 }}
                  />
                </List.Accordion>
              </List.AccordionGroup>
            </View>
            {/* <Seperaterline /> */}
            <SectionHead
              onPress={() => {
                props.navigation.navigate('assetVerifyPhotos');
              }}
              title={`Photos`}
            />
            <View style={{ marginBottom: 10 }} />
            <FlatList
              onLayout={e => (sectionLine.Photos = e.nativeEvent.layout.y)}
              data={rawPhotos}
              renderItem={renderImageItem}
              numColumns={5}
              keyExtractor={item => item.DocumentFileName}
            />

            {AssetEditForm.imgList.length > 0 ? (
              <>
                <SectionHeadJust title={`Newly Added Photos`} />
                <Photos />
              </>
            ) : null}
          </ScrollView>
          <View style={{ paddingBottom: insets.bottom }}>
            {enableSubmitForm ? (
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <View style={{ flexDirection: 'row', paddingHorizontal: 5 }}>
                  <TouchableOpacity
                    onPress={() => {
                      props.navigation.navigate('Assetverification', {
                        screen: 'modifyResubmitFormReviewFMD',
                        params: {
                          assetItem: assetItem,
                          isEdit: '0',
                          tagReplacement: true,
                        },
                      });

                      props.navigation.pop();
                    }}
                    style={{
                      alignItems: 'center',
                      backgroundColor: colors.button,
                      flex: 1,
                      paddingHorizontal: 20,
                      paddingVertical: 10,
                      marginVertical: 10,
                      marginHorizontal: 15,
                      borderRadius: 5,
                    }}
                  >
                    <ZText style={{ color: 'white', paddingLeft: 10 }}>
                      Submit
                    </ZText>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}
          </View>
          <Portal></Portal>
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
    flexGrow: 1,
    backgroundColor: colors.mainBackground,
    //paddingHorizontal: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  sectionHead: {
    marginLeft: 15,
    marginRight: 5,
    marginTop: 10,
  },
  normalTitle: {
    color: colors.black, // Normal text color
    fontSize: 16,
  },
  selectedTitle: {
    color: colors.button, // Selected text color
    fontSize: 16,
    fontFamily: Config.font.regular,
  },
  accordion: {
    //height: 50, // Adjust the height according to your requirements
    backgroundColor: 'white',
    // marginBottom: 2,
  },
  buttonText: {
    color: 'white',
    fontSize: 13,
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
  dropdown: {
    height: 45,
    marginVertical: 3,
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
  selectedStyle: {
    color: colors.black,
    fontFamily: Config.font.regular,
  },
});
