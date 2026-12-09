import React, { useState, useEffect, useRef } from 'react';
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  DeviceEventEmitter,
  NativeEventEmitter,
  ActivityIndicator,
  Image,
  Linking,
} from 'react-native';
import { Modal, Provider, Portal, RadioButton } from 'react-native-paper';
import NetInfo from '@react-native-community/netinfo';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { ZText } from '@/Components/zComps';
import { useCounter } from '@/Components/useCounter';
import {
  ZAppButton,
  SeperatorLine,
  SectionTitle,
  ZFldTextBox2,
  ZFormField,
  ZFormRadioButtons,
  ZAppButton2,
} from '@/Components/appComps';
import {
  apiGetStatusListAPI,
  apisavePhotoDetails,
  apiSaveStatusChange,
  apiEstimationLineItems,
  apiQuotation,
  apiQuotationdetails,
  apiSpace,
  apiScanDetails,
  apiQuotationsByWO,
  apiGetQLWorkorderId,
  apiDeleteRCQ,
  apiDeleteQuotationById,
  apiGetStaffList,
  apiPTWType,
  apiSavePTW,
  apiVerifyWorkorderCount,
  apiHSECheckList,
  apiPTWChecklist,
  apiStatusReason,
  apiRootCause,
  apiResolution,
  apiWODetailsCount,
  apiAssetsByBaseUnit,
  apiUpdateAssetInWO,
  apiGetAssetDetails,
  apiValidateBaseUnitAsset,
  apiGetFunctionalStatusList,
  apiGetAssetConditionList,
  apiUpdateAssetContionsFMC,
} from '@/Services/getDBData';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dropdown } from 'react-native-element-dropdown';
import { Config, colors, EndPoints } from '@/Config';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import moment from 'moment';
import {
  ZConsole,
  mediaCamera,
  mediaGallery,
  mediaVideo,
  ZCommon,
  checkValidString,
  isNullOrEmpty,
  is_DeleteFile,
} from '@/Services/zFunctions';
import DateTimePicker from '@react-native-community/datetimepicker';
import ZPhotos from '@/Components/ZPhotos';
import SignatureScreens from 'react-native-signature-canvas';
//Image Upload
import ReactNativeBlobUtil from 'react-native-blob-util';
import RNFS from 'react-native-fs';
//Image Resize
import { useSelector } from 'react-redux';

import {
  insertEditingPhotoList,
  insertEditingWorkOrderList,
  fetchLocalWOMeta1,
  fetchLocalWOMeta2,
} from '../offlineBox';
import Zbox from '@/Config/Zbox';
import NewRequest from '../NewRequest';
import BarcodeQrScanner from '../QRScannerVesion';

const isAndroid = Platform.OS === 'android';

var data1 = null;
var Inscope;
let StatusID;
//Signature file name with WOId and Status Id
var Signature_File_Name;
let Status, device, IsScanRequired;
var NoofMandatoryPhotosApp;
let ImageDateAndTime, TodayDate, DateAndTime, ImageFileName;
var Status_params;
let TypeOfWorkOrder;
//Image and Details Uploaded count
var img_count_uploaded;
let SignatureUpdated;
let SignatureStatus = 0;
let SignatureTechStatus = 0;
let beaconMCA;
let beaconisVaild = false;
var signString = '';
let signTechString = '';
var itemName = '',
  itemNameCode = '',
  itemQty = '',
  itemPrice = 0,
  itemUnit = '',
  itemCode = '',
  itemUnitId = '',
  itemSubGroupName = '',
  itemMainGroupName = '',
  itemCategory = '',
  itemCategoryId = '',
  itemSpecification = '',
  itemSpace = '',
  itemSpaceId = 0,
  itemPayBy = '0';
itemCustomerAED = '';
itemTenantAED = '';

var RCItems = '';
let selfHoleEndDate = '';

let selfHoleDate = '';
var RateCardID = '';
var CountRC = 0;
var RCQenable = '0';
let statusArray = [];
let TechnicianIds = '';
//Change the URL for Live and Local
var HSEArray = [];
var PTWArray = [];
let statusMSG = '';
let CT_Booked = 0;
let IsScanFrom = '',
  AssetName,
  AssetTag;
const objOfflineStatusList = {
  RM: {
    3: ['5', '10', '11', '17', '401', '90'],
    4: ['7'],
    17: ['5', '7', '10', '908'],
    6: ['11', '17'],
    32: ['111', '112'],
    402: ['5', '10', '11', '17', '401', '90'],
    901: ['902', '903'],
    908: ['907'],
    907: ['17'],
  },

  PPM: {
    2: ['17'],
    3: ['17'],
    6: ['17'],
    7: ['111', '112'],
    17: ['6', '7'],
    17: ['6', '7', '908'],
    32: ['111', '112'],
    //  901: ["902", "903"],
    908: ['907'],
    907: ['17'],
  },

  SS: {
    2: ['17'],
    3: ['17'],
    6: ['17'],
    7: ['111', '112'],
    17: ['6', '7', '908'],
    // 17: ["6", "7", "908"],
    32: ['111', '112'],
    // 901: ["902", "903"],
    908: ['907'],
    907: ['17'],
  },
};
let TypeId;

let PTWFrom = 'WP Permit from',
  PTWTO = 'WP Permit to';
var PTW_params;

var SkipOption = false;

export default ChangeStatus = props => {
  const { offline } = useSelector(state => state.global);
  const insets = useSafeAreaInsets();
  //ZConsole('ChangeStatus wo triggers')
  const [IsPhoto, setIsPhoto] = useState(false);
  const { navigation } = props;
  const { work_order_item } = props.route.params;
  const { fromScreen } = props.route.params;
  /* Options save state */
  const [value, setValue] = useState('');
  const [selected, setSelected] = useState('');
  const [description, setDescription] = useState('');
  /* Work Order Status State */
  const [status, setStatus] = useState([]);
  const [IsEnableStatus, setIsEnableStatus] = useState(false);
  const [RcqEnable, setRcqEnable] = useState('0');
  //Pending for Signature
  const [isChecked, setIsChecked] = useState(false);
  const [isCheckedSignatureHold, setIsCheckedSignatureHold] = useState(false);
  const [isCheckedTech, setIsCheckedTech] = useState(false);
  const [isCheckedHSE, setIsCheckedHSE] = useState(false);
  const [isCheckedPTW, setIsCheckedPTW] = useState(false);

  const [showPPMLoading, setshowPPMLoading] = useState(false);
  const [techSignature, setTechSignature] = useState('');

  const [isHoldReason, setIsHoldReason] = useState(false);
  const [listHoldReason, setListHoldReason] = useState([]);
  const [selectHoldReason, setSelectHoldReason] = useState('');

  const [submitEnable, setSubmitEnable] = useState(false);
  const [assetName, setAssetName] = useState(work_order_item.Asset);
  const [showAsset, setshowAsset] = useState(false);
  const [assetList, setAssetList] = useState([]);

  const [service, setService] = useState([]);
  const [conditionStatus, setConditionStatus] = useState([]);
  const [showAssetFunctional, setshowAssetFunctional] = useState(false);
  const [serviceType, setServiceType] = useState({});
  const [conditionType, setConditionType] = useState({});

  const [reportedBy, setReportedBy] = useState([]);
  const [selectedReportedBy, setSelectedReportedBy] = useState({});

  const [selectedAsset, setSelectedAsset] = useState({
    Id: '',
    AssetCode: '',
    Barcode: '',
    AssetName: '',
    AssetCategorization: '',
  });

  /* Rate Card Pay By */
  const [payBy, setPayBy] = useState([
    {
      payBy: 'Tenant',
      id: 1,
    },
    {
      payBy: 'Customer',
      id: 2,
    },
  ]);
  const [valueCheck, setValueCheck] = useState('');
  /* Check Type */
  const [checkBy, setCheckBy] = useState([
    {
      checkBy: 'Bulk customer review',
      id: 1,
    },
    {
      checkBy: 'Requestor not available',
      id: 2,
    },
  ]);

  /* Image */
  const [imgList, setIMGList] = useState([]);
  /* Photo and Video*/
  const [photosList, setPhotosList] = useState([]);
  const [videosList, setVideosList] = useState([]);
  /* Completed Status */
  const [showComplete, setShowComplete] = useState(false);
  /* Complete remarks State */
  const [completeRemarks, setCompleteRemarks] = useState('');
  /* Rating */
  const [rating, setRating] = useState(0);
  /* Rate Card InfoState*/
  const [showRCInfo, setShowRCInfo] = useState(false);
  /* Rate Card Items Add*/
  const [showRCIAdd, setShowRCIAdd] = useState(false);
  /* Item Count from custom hooks*/
  const { count, increment, decrement, zero } = useCounter(0);
  /* rate card remarks */
  const [rCRemarks, setRCRemarks] = useState('');
  /* rare card category and item name state array */
  const [rCCategory, setRCCategory] = useState([]);
  const [rCItem, setRCItem] = useState([]);
  const [rCSpace, setRCSpace] = useState([]);
  /* rare card category and item name selected state */
  const [rCCategorySelect, setRCCategorySelect] = useState('');
  const [rCItemSelect, setRCItemSelect] = useState('');
  const [rCSpaceSelect, setRCSpaceSelect] = useState('');
  const [rCSpecification, setRCSpecification] = useState('');
  const [rCCategoryName, setRCCategoryName] = useState([]);
  const [rCItemName, setRCItemName] = useState([]);
  /* Beacon Array List */
  const [beaconArray, setBeaconArray] = useState([]);
  /* Bar or QR Scanner  */
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();
  /* Rate Card Items added */
  const [rateCardList, setRateCardList] = useState([]);
  const [rateCardTotal, setRateCardTotal] = useState('');
  /* Sub and Vat Total */
  const [rateSubTotal, setRateSubTotal] = useState('');
  const [rateVatdTotal, setRateVatTotal] = useState('');
  const [rateTenant, setRateTenant] = useState('0');
  const [rateCustomer, setRateCustomer] = useState('0');
  /* Qutotation Info*/
  const [showQutoInfo, setShowQutoInfo] = useState(false);
  /* Qutotation Save Info*/
  const [showSaveQutoInfon, setshowSaveQutoInfon] = useState(false);
  /* PTW  */
  const [showPTW, setShowPTW] = useState(false);
  const [ptwCustomerName, setptwCustomerName] = useState('');
  const [ptwCustomerMob, setptwCustomerMob] = useState('');
  const [ptwEqu, setptwEqu] = useState('');
  const [ptwLocation, setptwLocation] = useState('');

  /* Staus Popup*/
  const [showStatus, setShowStatus] = useState(false);

  const [date, setDate] = useState(new Date());
  const [mode, setMode] = useState('date');
  const [showFrom, setShowFrom] = useState(false);
  const [showTo, setShowTo] = useState(false);

  const [ptwFrom, setptwFrom] = useState('WP Permit from');
  const [ptwTo, setptwTo] = useState('WP Permit to');

  const [ptwTypeList, setptwTypeList] = useState([]);
  const [ptwSelectedType, setptwSelectedType] = useState('');

  const [showMember, setShowMember] = useState(false);
  const [MemberList, setMemberList] = useState([]);
  const [addedMember, setAddedMember] = useState([]);

  const [sqryAdd, setSqryAdd] = useState('');
  const [listRawAdd, setListRawAdd] = useState([]);
  const [listRawHSE, setListRawHSE] = useState([]);
  const [listRawPTW, setListRawPTW] = useState([]);

  const [hseCheckList, setHseCheckList] = useState([]);
  const [ptwCheckList, setPtwCheckList] = useState([]);

  const [ptwChecks, setptwChecks] = useState(false);
  const [showTechModel, setshowTechModel] = useState(false);
  const [isTech, setIsTech] = useState(false);
  const [isTechAdded, setIsTechAdded] = useState(false);

  const [showCustomerModel, setshowCustomerModel] = useState(false);
  const [isCustomer, setIsCustomer] = useState(false);

  const [clearSignature, setClearSignature] = useState(false);

  const [showPhotoProgress, setshowPhotoProgress] = useState(false);

  const [skip, setSkip] = useState(false);

  const [resolutionList, setResolutionList] = useState([]);
  const [selectResolution, setSelectResolution] = useState('');

  const [isRCA, setisRCA] = useState(false);
  const [rootCauseList, setRootCauseList] = useState([]);
  const [selectRootCause, setSelectRootCause] = useState('');

  const [isRootCause, setIsRootCause] = useState(false);
  const [descriptionRoot, setDescriptionRoot] = useState('');
  const [descriptionResolution, setDescriptionResolution] = useState('');
  const [isConnected, setIsConnected] = useState(true);

  /* Self Hold */

  const [isSelfHold, setIsSelfHold] = useState(false);

  const [selfHoldDate, setSelfHoldDate] = useState(new Date());
  const [showSHDate, setShowSHDate] = useState(false);

  const [selfHoldTime, setSelfHoldTime] = useState(new Date());
  const [showSHTime, setShowSHTime] = useState(false);

  const [modeDate, setModeDate] = useState('date');
  const [modetime, setModeTime] = useState('time');

  const [SHDateEnable, setSHDateEnable] = useState(false);
  const [SHTimeEnable, setSHTimeEnable] = useState(false);

  const [SHValueDate, setSHValueDate] = useState('Pick Date');
  const [SHValueTime, setSHValueTime] = useState('Pick Time');

  const [SHValueEndDate, setSHValueEndDate] = useState('Pick Date');
  const [SHValueEndTime, setSHValueEndTime] = useState('Pick Time');

  const [SHEndDateEnable, setSHEndDateEnable] = useState(false);
  const [SHEndTimeEnable, setSHEndTimeEnable] = useState(false);

  const [selfHoldEndDate, setSelfHoldEndDate] = useState(new Date());
  const [showSHEndDate, setShowSHEndDate] = useState(false);

  const [selfHoldEndTime, setSelfHoldEndTime] = useState(new Date());
  const [showSHEndTime, setShowSHEndTime] = useState(false);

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

  /* Work Order Type */
  const arrWOType = [
    { woType: 'Reactive Maintenance', value: 'RM' },
    { woType: 'Preventive Maintenance', value: 'PPM' },
    { woType: 'Soft Services', value: 'SS' },
  ];
  /* Rate Card Information */
  const from_info = [
    { item: '1. Material quoted are available.' },
    {
      item: '2. The quotation will be approved/paid by the customer immediately.',
    },
    { item: '3. Sufficient time is available to attend the next job on time.' },
  ];

  const from_info2 = [
    {
      item: '1. The quotation will be sent to customer if the payable amount exceeds the pre-approval limit',
    },
    {
      item: '2. Threshold conditions may apply based on the customer contract terms.',
    },
    {
      item: '3. If customer approval is required, the WO will be removed from the Technician Queue.',
    },
  ];

  /* Signature Scroll enable state and reference */
  const refCustomer = useRef();
  const refTech = useRef();
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [scrollEnabledFrom, setScrollEnabledFrom] = useState(true);

  const handleRating = value => {
    setRating(value);
  };

  /* Rating Compoundent */
  const Star = ({ filled, onPress }) => (
    <TouchableOpacity style={{ marginLeft: 15 }} onPress={onPress}>
      <Ionicons
        name={filled ? 'star' : 'star-outline'}
        size={25}
        color="#00838F"
      />
    </TouchableOpacity>
  );

  /* Work Order Details Count */
  const loadWODetailsCount = async () => {
    if (offline) {
      /* Material Booking */
      ZConsole('fetchLocalWOMeta1  MaterialBookingList');
      var arrMB = fetchLocalWOMeta1(
        'MaterialBookingList',
        'WorkOrderId',
        work_order_item.WOId,
      );
      if (arrMB) {
        var stocks = arrMB;

        let booking = [];
        let estimate = [];

        // Material booking
        const booking_filtered = stocks.filter(ele => {
          return ele.VoucherId === '30' || ele.VoucherId === '40';
        });

        //Count
        CT_Booked = Number(booking_filtered.length);
        ZConsole('Booked Material Count Offline ' + CT_Booked);
      } else {
        CT_Booked = 0;
      }
      return;
    }

    try {
      const params = {
        WorkOrderId: work_order_item.WOId,
        PhotoSource: Zbox.WorkOrder,
        ClientContractId: work_order_item.ClientContractId,
        AssetId: work_order_item.AssetId,
      };
      ZConsole('calling WO Details api');
      const response = await apiWODetailsCount(params);
      if (
        response &&
        response.Status === '1' &&
        response.WODetailsCount?.length
      ) {
        let allCount = response.WODetailsCount[0];

        CT_Booked = Number(allCount.BookedMaterialsCount);
        ZConsole('Booked Material Count ' + CT_Booked);
      }
    } catch (err) {
      // handle rejection
      console.error(err);
    }
  };

  const loadWOStatusList = async () => {
    if (StatusID === '901') {
      await loadWODetailsCount();
    }

    if (offline) {
      ZCommon.ShowLoading(true);
      var arr = fetchLocalWOMeta2('StatusListWithPhoto', '', '');
      if (arr) {
        const arr2 = objOfflineStatusList[TypeOfWorkOrder][StatusID];
        arr = arr.filter(ele => arr2.includes(ele.Id));

        if (StatusID === '901') {
          var arr3 = [];
          if (CT_Booked > 0) {
            arr3 = arr.filter(ele => ele.Id !== '903');
            ZConsole('Status Array have', arr3);
            setStatus(arr3);
          } else {
            arr3 = arr.filter(ele => ele.Id !== '902');
            setStatus(arr3);
            ZConsole('Status Array not', arr3);
          }
        } else {
          setStatus(arr);
        }
        ZConsole('StatusListWithPhoto loading from offline');
      }

      ZCommon.ShowLoading(false);
      return;
    }

    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: work_order_item.WOId,
      Inscope: work_order_item.inscope === 'True' ? '1' : '0',
      Status: StatusID,
    };
    ZConsole('calling WO Status api');
    const response = await apiGetStatusListAPI(params);

    if (response && response.Message === 'Success') {
      if (response && response.Status[0]?.WOStatus) {
        statusArray = response.Status[0]?.WOStatus;
        if (StatusID === '901') {
          var arr3 = [];
          if (CT_Booked > 0) {
            arr3 = statusArray.filter(ele => ele.Id !== '903');
            ZConsole('Status Array have', arr3);
            setStatus(arr3);
          } else {
            arr3 = statusArray.filter(ele => ele.Id !== '902');
            setStatus(arr3);
            ZConsole('Status Array not', arr3);
          }
        } else {
          setStatus(response.Status[0]?.WOStatus);
        }
      }
    }

    ZCommon.ShowLoading(false);

    await QuotationsByWO();
    await PTWTypes();
  };

  // Quotations by WO
  const QuotationsByWO = async () => {
    ZConsole('calling Quotations Details api');
    const params = {
      WorkorderId: work_order_item.WOId,
      QuotationId: '',
    };
    ZConsole('Quotations Details Data ', params);
    const response = await apiQuotationsByWO(params);
    //{"Quotation": [{}]}
    //{"Quotation":[{"QuotationList":[{"Id":"1329"}]}]}
    if (response.Quotation[0]?.QuotationList?.length) {
      RateCardID = response.Quotation[0]?.QuotationList[0].Id;

      if (
        work_order_item.IsEOL === 'YES' &&
        work_order_item.EOLQTNRevision === 'YES'
      ) {
        // EOL Selection

        ZConsole('work_order_item.IsEOL ', work_order_item.IsEOL);
        ZConsole(
          'work_order_item.EOLQTNRevision ',
          work_order_item.EOLQTNRevision,
        );

        for (let i = 0; i < statusArray.length; i++) {
          ZConsole('Selected Item ', statusArray[i]);

          if (statusArray[i].Id === '401') {
            StatusID = '401';
            ZConsole('Selected Item ', statusArray[i]);
            setSelected(statusArray[i]);
          }
        }

        await loadWOQuotation();
      } else {
        setShowQutoInfo(!showQutoInfo);
      }
    } else {
      // ZConsole('Quotations No Data ')
      RCQenable = '1';
      setRcqEnable('1');
      ZConsole('Quotations No Data RCQenable ', RCQenable);
    }
  };

  // PTW Type
  const PTWTypes = async () => {
    ZConsole('calling PTW api');

    const response = await apiPTWType();
    if (response && response?.PTWTypes[0]?.PTWTypeList.length) {
      const arr = response?.PTWTypes[0]?.PTWTypeList;
      setptwTypeList(arr);
    }
    ZConsole('PTW response ', response);
  };

  // Status Reson
  const loadStatusReason = async Id => {
    ZCommon.ShowLoading(true);
    ZConsole('calling Status Reason api');
    const params = {
      StatusId: Id,
    };
    const response = await apiStatusReason(params);
    if (response && response?.StatusReasonList?.length) {
      setListHoldReason(response.StatusReasonList);
    }
    ZConsole('Status Reason response ', response);
    ZCommon.ShowLoading(false);
  };

  /* {
  "Error": null,
  "Message": "Success",
  "RootCauseList": [
    {
      "Cause": "Extreme Heat",
      "Id": "10",
      "Subtaskid": "26"
    }
  ],
  "Status": "1"
} */

  //RootCause
  const loadRootCause = async () => {
    setRootCauseList([]);
    ZCommon.ShowLoading(true);
    ZConsole('calling RootCause api');
    const params = {
      SubTaskId: work_order_item.FaultCodeId,
    };
    const response = await apiRootCause(params);
    if (
      response &&
      response.Status === '1' &&
      response?.RootCauseList?.length
    ) {
      setRootCauseList(response.RootCauseList);
    }
    ZConsole('RootCause response ', response);
    ZCommon.ShowLoading(false);
  };

  //Resolution

  const loadResolution = async Id => {
    ZCommon.ShowLoading(true);
    ZConsole('calling Resolution api');
    const params = {
      RootCauseId: Id,
    };
    const response = await apiResolution(params);
    if (
      response &&
      response.Status === '1' &&
      response?.ResolutionList?.length
    ) {
      setResolutionList(response.ResolutionList);
    }

    ZCommon.ShowLoading(false);
  };

  // OnPress No
  const IsQWONo = async () => {
    setShowQutoInfo(!showQutoInfo);

    // status
    for (let i = 0; i < status.length; i++) {
      if (status[i].Id === '401') {
        StatusID = '401';
        ZConsole('Selected Item ', status[i]);
        setSelected(status[i]);
      }
    }
    setIsEnableStatus(true);

    await loadWOQuotation();
  };

  const IsQWOYes = async () => {
    setShowQutoInfo(!showQutoInfo);
    await DeleteQuotationById();
  };

  // Quotations by WO
  const DeleteQuotationById = async () => {
    ZCommon.ShowLoading(true);
    ZConsole('calling Quotations Details api');
    const params = {
      WorkorderId: work_order_item.WOId,
      QuotationId: RateCardID,
    };
    ZConsole('Quotations Details Data ', params);
    const response = await apiDeleteQuotationById(params);

    // {"DeleteQuotation": {"Id": "1331", "ResponseStatus": "Success", "Status": "true"}}
    ZConsole('Response ', response);
    if (response.DeleteQuotation.ResponseStatus === 'Success') {
      setRcqEnable('1');
    }

    ZCommon.ShowLoading(false);
    ZCommon.ShowSnack('Quotation Deleted Successfully');
  };

  /* Quotation Line Items */
  const loadWOQuotation = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    const response = await apiGetQLWorkorderId(params);

    if (response && response.QuotationLines[0]?.QuotationLineslist) {
      var temparr = response.QuotationLines[0]?.QuotationLineslist;

      temparr = temparr.map(ele => {
        var TenantAED = 0;
        var CustomerAED = 0;
        var PayBy = 0;
        var Amount = 0;
        var Price = 0;

        Amount = ele.Qty * ele.Price;

        if (ele.PayByName === 'TENANT') {
          CustomerAED = 0;
          TenantAED = Amount;
        } else {
          CustomerAED = Amount;
          TenantAED = 0;
        }

        Price = Number(ele.Price);
        ZConsole('Price ', Price.toFixed(2));

        return {
          ...ele,
          itemName: ele.LineDescription,
          itemNameCode: ele.ItemId,
          itemDescription: ele.LineDescription,
          itemCategory: ele.LineType,
          qty: ele.Qty,
          price: Price,
          unit: ele.UnitName,
          unitId: ele.UnitId,
          remarks: ele.Remarks,
          specification: ele.Specification,
          spaceName: ele.SpaceName,
          spaceId: ele.SpaceId,
          amount: Amount,
          tenantPayable: TenantAED,
          customerPayable: CustomerAED,
          payBy: PayBy,
        };
      });

      var tot = 0;
      var AED_Tenant = 0;
      var AED_Customer = 0;
      temparr.map(ele => (tot = tot + ele.amount));
      ZConsole(tot);

      let temp = tot.toFixed(2);
      let sub_total = (temp / 1.05).toFixed(2);
      let vat_total = ((sub_total * 5) / 100).toFixed(2);

      temparr.map(ele => (AED_Tenant = AED_Tenant + ele.tenantPayable));
      temparr.map(ele => (AED_Customer = AED_Customer + ele.customerPayable));
      let temp_TAed = AED_Tenant.toFixed(2);
      let temp_CAed = AED_Customer.toFixed(2);

      setRateSubTotal(sub_total);
      setRateVatTotal(vat_total);
      setRateTenant(temp_TAed);
      setRateCustomer(temp_CAed);

      ZConsole('Sub Total ', sub_total);
      ZConsole('Vat Total ', vat_total);
      ZConsole('CAED Total ', temp_CAed);
      ZConsole('TAED Total ', temp_TAed);
      setRateCardTotal(temp);
      setRateCardList(temparr);
    }

    ZCommon.ShowLoading(false);
  };

  /* Member List */
  const loadStaffList = async () => {
    ZCommon.ShowLoading(true);
    setMemberList([]);
    const params = {
      WorkOrderId: work_order_item.WOId,
    };
    const response = await apiGetStaffList(params);

    if (response && response.Message === 'Success') {
      var arrStaff = response.Team[0]?.Members;
      if (arrStaff) {
        arrStaff = arrStaff.map(ele => {
          return { ...ele, DeleteFlag: 'false' };
        });
        ZConsole('Members ', arrStaff);
        setMemberList(arrStaff);
        setListRawAdd(arrStaff);
      } else {
      }
    }
    ZCommon.ShowLoading(false);
    setShowMember(true);
  };

  //Signature Pad Size and style
  const imgWidth = Config.devWidth * 0.9;
  const imgHeight = 140;
  const style = `.m-signature-pad {box-shadow: none; border: none; } 
      .m-signature-pad--body {border: none;background-color: white;}
      .m-signature-pad--footer {display: none; margin: 0px;}
      body,html {
      width: ${imgWidth}px; height: ${imgHeight}px;}`;

  const offlineSaveSignature = () => {
    const fs = ReactNativeBlobUtil.fs;
    const dirs = ReactNativeBlobUtil.fs.dirs;
    //const file_path = dirs.CacheDir + "/Signature.png";
    const file_path =
      dirs.CacheDir +
      '/' +
      moment().format('DDMMYYYYHHmmssA') +
      '_signature_customer.png';
    ZConsole('dirs.CacheDir', dirs.CacheDir);

    ZConsole('file_path', file_path);
    var image_data = signString.split('data:image/png;base64,');
    image_data = image_data[1];
    // ZConsole('image_data ', image_data)

    return RNFS.writeFile(file_path, image_data, 'base64')
      .then(success => {
        ZConsole('FILE WRITTEN!\n' + file_path, success);
        //   onResize(file_path)
        return file_path;
      })
      .catch(error => {
        ZConsole(' RNFS.writeFile error', JSON.stringify(error));
        return null;
      });
  };

  const offlineSaveTechnSignature = () => {
    const fs = ReactNativeBlobUtil.fs;
    const dirs = ReactNativeBlobUtil.fs.dirs;
    // const file_path = dirs.CacheDir + "/Signature_Tech.png";
    const file_path =
      dirs.CacheDir +
      '/' +
      moment().format('DDMMYYYYHHmmssA') +
      '_signature_tech.png';
    ZConsole('dirs.CacheDir', dirs.CacheDir);
    ZConsole('file_path', file_path);
    var image_data = signTechString.split('data:image/png;base64,');
    image_data = image_data[1];
    // ZConsole('image_data ', image_data)

    return RNFS.writeFile(file_path, image_data, 'base64')
      .then(success => {
        ZConsole('FILE WRITTEN!\n' + file_path, success);
        // onResizeTech(file_path)
        return file_path;
      })
      .catch(error => {
        ZConsole(' RNFS.writeFile erro Tech', JSON.stringify(error));
        return null;
      });
  };

  const FilePath = () => {
    // ZConsole('FilePath ', ref.current.readSignature())
    const fs = ReactNativeBlobUtil.fs;
    const dirs = ReactNativeBlobUtil.fs.dirs;
    const file_path =
      dirs.CacheDir +
      '/' +
      moment().format('DDMMYYYYHHmmssA') +
      '_signature_customer.png';

    ZConsole('dirs.CacheDir', dirs.CacheDir);
    ZConsole('file_path', file_path);
    var image_data = signString.split('data:image/png;base64,');
    image_data = image_data[1];
    // ZConsole('image_data ', image_data)

    RNFS.writeFile(file_path, image_data, 'base64')
      .then(success => {
        ZConsole('FILE WRITTEN!\n' + file_path, success);
        onResize(file_path);
      })
      .catch(error => {
        ZConsole(JSON.stringify(error));
      });
  };

  // Resizing the Signature Image
  const onResize = async file_path => {
    ZConsole('Path', file_path);
    Signature_File_Name =
      work_order_item.WOId + StatusID + '_' + 'signature.png';
    ZConsole('Signature_File_Name ', Signature_File_Name);
    ReactNativeBlobUtil.fetch(
      'POST',
      Config.baseURLLocal + EndPoints.postImageAPI,
      {
        FileName: Signature_File_Name,
        SessionId: Config.deviceID,
        Token: Config.Token,
        DeviceName: Config.DeviceName,
        IPAddress: Config.IpAddress,
        UniqueReferenceKey: Config.deviceID,
        Accept: 'application/json',
        'Content-Type': 'application/octet-stream',
      },
      ReactNativeBlobUtil.wrap(file_path),
    )
      .then(res => {
        const json1 = res.json();
        ZConsole('Submit Media ', json1);
        if (
          json1 &&
          json1.Project?.Message === 'Recieved the image on server'
        ) {
          ZConsole('Upload success');
          const params = {
            WorkOrderId: work_order_item.WOId,
            DocumentTypeId: TypeOfWorkOrder,
            DocumentSource: 'Status Change',
            DocumentSourceId: '2',
            DocumentFileName: Signature_File_Name,
            AttachedBy: Config.userInfo.ID,
            IssueDate: moment().format('yyyy-MM-DD'),
            AttachDate: moment().format('yyyy-MM-DD'),
            FileSize: '0',
            FileType: 'png',
            StatusId: StatusID,
            WOTaskId: '0',
          };
          ZConsole('Save Photo Data ', params);

          //{"data":{"Error":null,"ImageDetails":{"Photo":[{"DocumentID":"228465"}]},"Message":"Success","Status":"1"}}
          const responseImg = apisavePhotoDetails(params);
          ZConsole('Successfully updated SavePhotosInfo');

          if (fromScreen === '1') {
            navigation.pop();
          } /* else if (fromScreen === '2') {
            props.navigation.navigate('homeStack', {
              screen: 'calendar',
            })
          } */ else {
            backToBack();
          }
          ZCommon.ShowSnack('Status Updated');
          if (responseImg) {
            //{"Id":"17","IsScanRequired":"False","NoofMandatoryPhotosApp":"0","Status":"Work Started"}
            if (responseImg.Message === 'Success') {
            }
          }
        }
      })
      .catch(err => {
        ZConsole('Submit Media Error', err);
      });
    // ZCommon.ShowLoading(false)

    if (StatusID === '7') {
      setshowPPMLoading(true);
    } else {
      ZCommon.ShowLoading(true);
    }
  };

  const FilePathTech = () => {
    // ZConsole('FilePath ', ref.current.readSignature())
    const fs = ReactNativeBlobUtil.fs;
    const dirs = ReactNativeBlobUtil.fs.dirs;
    // const file_path = dirs.CacheDir + "/Signature_Tech.png";
    const file_path =
      dirs.CacheDir +
      '/' +
      moment().format('DDMMYYYYHHmmssA') +
      '_signature_tech.png';

    ZConsole('dirs.CacheDir', dirs.CacheDir);
    ZConsole('file_path', file_path);
    var image_data = signTechString.split('data:image/png;base64,');
    image_data = image_data[1];
    // ZConsole('image_data ', image_data)

    RNFS.writeFile(file_path, image_data, 'base64')
      .then(success => {
        ZConsole('FILE WRITTEN!\n' + file_path, success);
        onResizeTech(file_path);
      })
      .catch(error => {
        ZConsole(JSON.stringify(error));
      });
  };

  // Resizing the Signature Image
  const onResizeTech = async file_path => {
    ZConsole('Path', file_path);
    Signature_File_Name =
      work_order_item.WOId + StatusID + '_' + 'signature_tech.png';
    ZConsole('Signature_File_Name ', Signature_File_Name);
    ReactNativeBlobUtil.fetch(
      'POST',
      Config.baseURLLocal + EndPoints.postImageAPI,
      {
        FileName: Signature_File_Name,
        SessionId: Config.deviceID,
        Token: Config.Token,
        DeviceName: Config.DeviceName,
        IPAddress: Config.IpAddress,
        UniqueReferenceKey: Config.deviceID,
        Accept: 'application/json',
        'Content-Type': 'application/octet-stream',
      },
      ReactNativeBlobUtil.wrap(file_path),
    )
      .then(res => {
        const json1 = res.json();
        ZConsole('Submit Media ', json1);
        if (
          json1 &&
          json1.Project?.Message === 'Recieved the image on server'
        ) {
          ZConsole('Upload success');
          const params = {
            WorkOrderId: work_order_item.WOId,
            DocumentTypeId: TypeOfWorkOrder,
            DocumentSource: 'Status Change',
            DocumentSourceId: '2',
            DocumentFileName: Signature_File_Name,
            AttachedBy: Config.userInfo.ID,
            IssueDate: moment().format('yyyy-MM-DD'),
            AttachDate: moment().format('yyyy-MM-DD'),
            FileSize: '0',
            FileType: 'png',
            StatusId: StatusID,
            WOTaskId: '0',
          };
          ZConsole('Save Photo Data ', params);

          //{"data":{"Error":null,"ImageDetails":{"Photo":[{"DocumentID":"228465"}]},"Message":"Success","Status":"1"}}
          const responseImg = apisavePhotoDetails(params);
          ZConsole('Successfully updated SavePhotosInfo');

          if (responseImg) {
            //{"Id":"17","IsScanRequired":"False","NoofMandatoryPhotosApp":"0","Status":"Work Started"}
            if (responseImg.Message === 'Success') {
            }
          }

          if (SkipOption) {
            StatusUpdateSkip();
          } else {
            if (work_order_item.IsCustomerSignature) {
              if (isChecked) {
                if (fromScreen === '1') {
                  navigation.pop();
                } /* else if (fromScreen === '2') {
                  props.navigation.navigate('homeStack', {
                    screen: 'calendar',
                  })
                }  */ else {
                  backToBack();
                }
                ZCommon.ShowSnack('Status Updated');
              } else {
                FilePath();
              }
            } else {
              if (fromScreen === '1') {
                navigation.pop();
              } /* else if (fromScreen === '2') {
                props.navigation.navigate('homeStack', {
                  screen: 'calendar',
                })
              } */ else {
                backToBack();
              }
              ZCommon.ShowSnack('Status Updated');
            }
          }
        }
      })
      .catch(err => {
        ZConsole('Submit Media Error', err);
      });
    ZCommon.ShowLoading(false);
  };

  const openVideo = async () => {
    ZConsole('Open Camera video');
    const pictures = await mediaVideo();
    if (pictures) {
      ZConsole('response', JSON.stringify(pictures));
      const img = pictures[0];

      ImageFileName =
        work_order_item.WOId +
        '_' +
        moment().format('DDMMYYYYHHmmssA') +
        StatusID +
        '.mp4';

      ZConsole('File Name ', ImageFileName);

      if (imgList.find(ele => ele.uri === img.uri)) {
        ZCommon.ShowSnack('it seems video already exists');
        return;
      }
      const arr = [...imgList];
      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        ftype: 'mp4',
        DocumentDestination: img.uri,
        imageDateTime: ImageFileName,
        Id: Math.floor(Math.random() * 100) + 1,
      };
      arr.push(new_Item);
      var videos = arr.filter(item => item.type.startsWith('v'));
      setVideosList(videos);
      setIMGList(arr);
    }
  };

  const openCamera = async () => {
    ZConsole('Open Camera photo');
    var pictures = await mediaCamera();
    if (pictures) {
      ZConsole('response', JSON.stringify(pictures));
      const img = pictures[0];

      ImageFileName =
        work_order_item.WOId +
        '_' +
        moment().format('DDMMYYYYHHmmssA') +
        StatusID +
        '.png';

      ZConsole('File Name ', ImageFileName);

      if (imgList.find(ele => ele.uri === img.uri)) {
        ZCommon.ShowSnack('it seems image already exists');
        return;
      }

      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        imageDateTime: ImageFileName,
        DocumentDestination: img.uri,
        ftype: 'png',
        Id: Math.floor(Math.random() * 100) + 1,
      };

      props.navigation.navigate('imageTimeStamp', {
        image_obj: new_Item,
        onTimeStampAdded: OnTimeStampAdded,
      });

      return;

      const arr = [...imgList];

      const new_Item1 = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        ftype: 'png',
        imageDateTime: ImageFileName,
        Id: Math.floor(Math.random() * 100) + 1,
      };
      arr.push(new_Item);
      var photos = arr.filter(item => item.type.startsWith('i'));
      setPhotosList(photos);
      setIMGList(arr);

      if (StatusID === '401') {
        const fileUri = img.uri;
        const imageDateTime = ImageFileName;
        const fileName = img.fileName;
        const fileTypes = img.type;

        ZConsole('fileTypes ', fileTypes);
        ZConsole('imageDateTime ', imageDateTime);
        ZConsole('fileUri ', fileUri);
        ZConsole('fileName ', fileName);
        // const ext2 = fileTypes.substring(fileTypes.lastIndexOf('.') + 1)

        ZConsole('ReactNativeBlobUtil');
        ZConsole('FileName ', imageDateTime);
        ReactNativeBlobUtil.fetch(
          'POST',
          Config.baseURLLocal + EndPoints.postImageAPI,
          {
            FileName: imageDateTime,
            SessionId: Config.deviceID,
            Token: Config.Token,
            DeviceName: Config.DeviceName,
            IPAddress: Config.IpAddress,
            UniqueReferenceKey: Config.deviceID,
            Accept: 'application/json',
            'Content-Type': 'application/octet-stream',
          },
          ReactNativeBlobUtil.wrap(fileUri),
        )
          .then(res => {
            const json1 = res.json();

            ZConsole('RCQ PostImage ', json1);
            if (
              json1 &&
              json1.Project?.Message === 'Recieved the image on server'
            ) {
              ZConsole('Upload success');
              RCQImage(imageDateTime, fileTypes);
            }
          })
          .catch(err => {
            ZConsole('Submit Media Error', err);
          });
      }
    }
  };

  const OnTimeStampAdded = new_Item => {
    ZConsole('Added Item ', new_Item);
    const arr = [...imgList];
    arr.push(new_Item);
    var photos = arr.filter(item => item.type.startsWith('i'));
    setPhotosList(photos);
    setIMGList(arr);

    if (StatusID === '401') {
      const fileUri = new_Item.uri;
      const imageDateTime = ImageFileName;
      const fileName = new_Item.fileName;
      const fileTypes = new_Item.ftype;

      ZConsole('fileTypes ', fileTypes);
      ZConsole('imageDateTime ', imageDateTime);
      ZConsole('fileUri ', fileUri);
      ZConsole('fileName ', fileName);
      // const ext2 = fileTypes.substring(fileTypes.lastIndexOf('.') + 1)

      ZConsole('ReactNativeBlobUtil');
      ZConsole('FileName ', imageDateTime);
      ReactNativeBlobUtil.fetch(
        'POST',
        Config.baseURLLocal + EndPoints.postImageAPI,
        {
          FileName: imageDateTime,
          SessionId: Config.deviceID,
          Token: Config.Token,
          DeviceName: Config.DeviceName,
          IPAddress: Config.IpAddress,
          UniqueReferenceKey: Config.deviceID,
          Accept: 'application/json',
          'Content-Type': 'application/octet-stream',
        },
        ReactNativeBlobUtil.wrap(fileUri),
      )
        .then(res => {
          const json1 = res.json();

          ZConsole('RCQ PostImage ', json1);
          if (
            json1 &&
            json1.Project?.Message === 'Recieved the image on server'
          ) {
            ZConsole('Upload success');
            RCQImage(imageDateTime, fileTypes);
          }
        })
        .catch(err => {
          ZConsole('Submit Media Error', err);
        });
    }
  };

  const RCQImage = async (fName, fType) => {
    const params = {
      WorkOrderId: work_order_item.WOId,
      DocumentTypeId: TypeOfWorkOrder,
      DocumentSource: 'Status Change',
      DocumentSourceId: '2',
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: moment().format('yyyy-MM-DD'),
      AttachDate: moment().format('yyyy-MM-DD'),
      FileSize: '0',
      FileType: fType,
      StatusId: StatusID,
      WOTaskId: '0',
    };
    ZConsole('Save Photo Data ', params);

    //  //{"data":{"Error":null,"ImageDetails":{"Photo":[{"DocumentID":"228465"}]},"Message":"Success","Status":"1"}}

    const response = await apisavePhotoDetails(params);

    ZConsole('RCQImage  ', response);
  };

  const deleteAlert = name => {
    Alert.alert('Warning!', 'Are you sure want to delete photo!', [
      {
        text: 'No',
        onPress: () => ZConsole('Cancel Pressed'),
        style: 'cancel',
      },
      { text: 'Yes', onPress: () => delete2(name) },
    ]);
  };

  const PhotoView = index => {
    props.navigation.navigate('PhotoView', {
      Photos: photosList,
      Page: '2',
      item_index: index,
    });
  };

  const VideoView = index => {
    props.navigation.navigate('PhotoView', {
      Photos: videosList,
      Page: '2',
      item_index: index,
    });
  };

  const delete2 = name => {
    const temparr = imgList.slice();
    const index = temparr.findIndex(ele => ele.fileName === name);
    ZConsole('File Name  ' + name + ' ' + index);
    ZConsole('File Name URL ' + imgList[index].uri);
    is_DeleteFile(imgList[index].uri);
    temparr.splice(index, 1);
    setIMGList(temparr);

    var videos = temparr.filter(item => item.type.startsWith('v'));
    setVideosList(videos);
    var photos = temparr.filter(item => item.type.startsWith('i'));
    setPhotosList(photos);

    //setCount(temparr.length)
  };

  const Vaildation2 = () => {
    setShowComplete(!showComplete);
  };

  const VaildationCompletedSkip = () => {
    // FilePath()
    //setSkip(!skip)
    SkipOption = true;
    ZConsole('Rating', rating);

    // if (rating == 0) {
    //   ZCommon.ShowSnack('Please provide the Customer Rating details')
    //   return
    // }

    ZConsole('IsCheck Pending ', isChecked ? '1' : '0');

    ZConsole('Complete Validation done success');
    setShowComplete(!showComplete);
    StatusUpdate();
  };

  const VaildationCompleted = () => {
    // FilePath()

    ZConsole('Rating', rating);

    ZConsole('IsCheck Pending ', isChecked ? '1' : '0');

    if (!isChecked) {
      if (rating == 0) {
        ZCommon.ShowSnack('Please provide the Customer Rating details');
        return;
      }

      if (completeRemarks.trim().length == 0) {
        ZCommon.ShowSnack('Please give your feedback');
        return;
      }

      if (SignatureStatus == 0) {
        ZCommon.ShowSnack('Please collect the Customer Signature');
        return;
      }
    }

    ZConsole('Complete Validation done success');
    setShowComplete(!showComplete);
    StatusUpdate();
  };

  const VaildationCompletedMandatory = () => {
    if (Config.CompanyType === 'FMD') {
      if (Object.keys(selectedReportedBy).length == 0) {
        ZCommon.ShowSnack('Please fill Reviewed By !');
        return;
      }
    }

    if (rating == 0) {
      ZCommon.ShowSnack('Please provide the Customer Rating details');
      return;
    }

    if (completeRemarks.trim().length == 0) {
      ZCommon.ShowSnack('Please give your feedback');
      return;
    }

    if (SignatureStatus == 0) {
      ZCommon.ShowSnack('Please collect the Customer Signature');
      return;
    }

    ZConsole('Complete Validation done success');
    setShowComplete(!showComplete);
    StatusUpdate();
  };

  const ImgVaildation = () => {
    if (imgList.length < 1) {
      ZCommon.ShowSnack(
        'Minimum mandatory photographs restriction applicable for this action. Please attach the photographs.',
      );
      return 0;
    }
  };

  const Vaildation = () => {
    IsPhoto ? VaildationwithOutPhoto() : VaildationwithPhoto();
  };

  const IsTech = () => {
    if (!isTechAdded) {
      ZCommon.ShowSnack('Please give the Technician Signature');
      return;
    }
  };
  const VaildationwithOutPhoto = () => {
    ZConsole('Photo and Video List ', JSON.stringify(imgList));
    try {
      if (!selected || Object.keys(selected).length < 1) {
        ZCommon.ShowSnack('Please select the Status change');
        return;
      }

      if (StatusID === '908') {
        if (SHValueDate.length === 0 || SHValueDate === 'Pick Date') {
          ZCommon.ShowSnack('Please select the Appointment Date');
          return 0;
        }
        if (SHValueTime.length === 0 || SHValueTime === 'Pick Time') {
          ZCommon.ShowSnack('Please select the Appointment Time');
          return 0;
        }

        if (SHValueEndDate.length === 0 || SHValueEndDate === 'Pick Date') {
          ZCommon.ShowSnack('Please select the End Date');
          return 0;
        }
        if (SHValueEndTime.length === 0 || SHValueEndTime === 'Pick Time') {
          ZCommon.ShowSnack('Please select the End Time');
          return 0;
        }
      }

      if (StatusID === '5') {
        if (!selectHoldReason || Object.keys(selectHoldReason).length < 1) {
          ZCommon.ShowSnack('Please select the Reason for Change');
          return 0;
        }
      }

      if (!checkValidString(description)) {
        ZCommon.ShowSnack('Please enter the description');
        return;
      }

      if (StatusID === '17') {
        if (!isCheckedHSE) {
          ZCommon.ShowSnack('Please Select all HSE Check List');
          return;
        }
        if (!isCheckedPTW) {
          ZCommon.ShowSnack('Please Select all PTW Check List');
          return;
        }
      }

      if (StatusID === '7') {
        if (work_order_item.RCAApplicability === '2') {
          if (!selectRootCause || Object.keys(selectRootCause).length < 1) {
            ZCommon.ShowSnack('Please select the Root Cause');
            return;
          }

          if (!checkValidString(descriptionRoot)) {
            ZCommon.ShowSnack('Please enter the description for root cause');
            return;
          }

          if (!selectResolution || Object.keys(selectResolution).length < 1) {
            ZCommon.ShowSnack('Please select the Resolution');
            return;
          }

          if (!checkValidString(descriptionResolution)) {
            ZCommon.ShowSnack('Please enter the description for resolution');
            return;
          }
        }

        if (work_order_item.IsTechnicianSignature) {
          if (!isTechAdded) {
            ZCommon.ShowSnack('Please give the Technician Signature');
            return 0;
          }
        }

        if (!isCheckedHSE) {
          ZCommon.ShowSnack('Please Select all HSE Check List');
          return;
        }
        if (!isCheckedPTW) {
          ZCommon.ShowSnack('Please Select all PTW Check List');
          return;
        }

        if (work_order_item.IsCustomerSignature) {
          if (offline) {
            setShowComplete(true);
          } else {
            if (work_order_item.IsAssetFunctionalStatus === '1') {
              setShowComplete(true);
            } else if (
              work_order_item.IsAssetFunctionalStatus === '2' ||
              work_order_item.IsAssetFunctionalStatus === '3'
            ) {
              setshowAssetFunctional(true);
            }
          }
        } else {
          StatusUpdate();
        }
      } else if (StatusID === '90') {
        if (offline) {
          ZCommon.ShowSnack('This functionality only available in online !');
        } else {
          setShowPTW(!showPTW);
        }
      } else {
        if (StatusID === '401') {
          ZConsole('Validation done success');

          if (rateCardList && rateCardList.length) {
            setshowSaveQutoInfon(true);
          } else {
            ZCommon.ShowSnack('Please add the Estimation');
          }
        } else {
          StatusUpdate();
        }
      }
    } catch (err) {
      ZConsole('Status Change Vaildation Error ', err);
      alert('Status Change Vaildation Error  ' + err);
    }
  };
  const VaildationwithPhoto = () => {
    ZConsole('Photo and Video List ', JSON.stringify(imgList));
    try {
      if (!selected || Object.keys(selected).length < 1) {
        ZCommon.ShowSnack('Please select the Status change');
        return;
      }

      if (StatusID === '5') {
        if (!selectHoldReason || Object.keys(selectHoldReason).length < 1) {
          ZCommon.ShowSnack('Please select the Reason for Change');
          return 0;
        }
      }
      if (StatusID === '908') {
        if (SHValueDate.length === 0 || SHValueDate === 'Pick Date') {
          ZCommon.ShowSnack('Please select the Appointment Date');
          return 0;
        }
        if (SHValueTime.length === 0 || SHValueTime === 'Pick Time') {
          ZCommon.ShowSnack('Please select the Appointment Time');
          return 0;
        }

        if (SHValueEndDate.length === 0 || SHValueEndDate === 'Pick Date') {
          ZCommon.ShowSnack('Please select the End Date');
          return 0;
        }
        if (SHValueEndTime.length === 0 || SHValueEndTime === 'Pick Time') {
          ZCommon.ShowSnack('Please select the End Time');
          return 0;
        }
      }

      if (!checkValidString(description)) {
        ZCommon.ShowSnack('Please enter the description');
        return;
      }

      if (StatusID === '17') {
        if (!isCheckedHSE) {
          ZCommon.ShowSnack('Please Select all HSE Check List');
          return;
        }
        if (!isCheckedPTW) {
          ZCommon.ShowSnack('Please Select all PTW Check List');
          return;
        }
      }

      if (NoofMandatoryPhotosApp !== '0') {
        if (imgList.length < parseInt(NoofMandatoryPhotosApp)) {
          ZCommon.ShowSnack(
            `Minimum mandatory photographs restriction applicable for this action. Please attach minimum ${NoofMandatoryPhotosApp} photographs`,
          );
          return 0;
        }
      } else {
        if (imgList.length < 1) {
          ZCommon.ShowSnack(
            'Minimum mandatory photographs restriction applicable for this action. Please attach the photographs.',
          );
          return 0;
        }
      }

      if (StatusID === '7') {
        if (work_order_item.RCAApplicability === '2') {
          if (!selectRootCause || Object.keys(selectRootCause).length < 1) {
            ZCommon.ShowSnack('Please select the Root Cause');
            return;
          }

          if (!checkValidString(descriptionRoot)) {
            ZCommon.ShowSnack('Please enter the description for root cause');
            return;
          }

          if (!selectResolution || Object.keys(selectResolution).length < 1) {
            ZCommon.ShowSnack('Please select the Resolution');
            return;
          }

          if (!checkValidString(descriptionResolution)) {
            ZCommon.ShowSnack('Please enter the description for resolution');
            return;
          }
        }

        if (work_order_item.IsTechnicianSignature) {
          if (!isTechAdded) {
            ZCommon.ShowSnack('Please give the Technician Signature');
            return 0;
          }
        }

        if (!isCheckedHSE) {
          ZCommon.ShowSnack('Please Select all HSE Check List');
          return;
        }
        if (!isCheckedPTW) {
          ZCommon.ShowSnack('Please Select all PTW Check List');
          return;
        }

        if (work_order_item.IsCustomerSignature) {
          if (offline) {
            setShowComplete(true);
          } else {
            if (work_order_item.IsAssetFunctionalStatus === '1') {
              setShowComplete(true);
            } else if (
              work_order_item.IsAssetFunctionalStatus === '2' ||
              work_order_item.IsAssetFunctionalStatus === '3'
            ) {
              setshowAssetFunctional(true);
            }
          }
        } else {
          StatusUpdate();
        }
      } else if (StatusID === '90') {
        if (offline) {
          ZCommon.ShowSnack('This functionality only available in online !');
        } else {
          setShowPTW(!showPTW);
        }
      } else {
        if (StatusID === '401') {
          ZConsole('Validation done success');

          if (rateCardList && rateCardList.length) {
            setshowSaveQutoInfon(true);
          } else {
            ZCommon.ShowSnack('Please add the Estimation');
          }
        } else {
          StatusUpdate();
        }
      }
    } catch (err) {
      ZConsole('Status Change Vaildation Error ', err);
      alert('Status Change Vaildation Error  ' + err);
    }
  };

  // Work Order Status Change API Call
  const StatusUpdateRCQ = async () => {
    ZCommon.ShowLoading(true);

    Status_params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: StatusID,
      StaffId: '0',
      MobileNumber: Config.userInfo.MobileNumber,
      StatusTime: moment().format('yyyy-MM-DD hh:mm:ss'),
      Notes: !isNullOrEmpty(description)
        ? description.replace(/\n/g, ' ')
        : description,
      Latitude: Config.latitude,
      Longitude: Config.longitude,
      SignatureHold: isCheckedSignatureHold ? '1' : '0',
      ServiceReportRequested: '0',
      ServiceReportEmailId: '',
      Rating: rating,
      Remarks: !isNullOrEmpty(completeRemarks)
        ? completeRemarks.replace(/\n/g, ' ')
        : completeRemarks,
      AppVersion: Config.AppVersion,
      ExtendDate: '',
      DurationTime: '',
      HoldReasonId: '',
      causeID: '0',
      ResolutionID: '0',
      rootCauseRemark: !isNullOrEmpty(descriptionRoot)
        ? descriptionRoot.replace(/\n/g, ' ')
        : descriptionRoot,
      ResolutionRemark: !isNullOrEmpty(descriptionResolution)
        ? descriptionResolution.replace(/\n/g, ' ')
        : descriptionResolution,
      SelfHoldDate: isSelfHold ? selfHoleDate + ' ' + SHValueTime : '',
      SelfHoldEndDate: isSelfHold ? selfHoleEndDate + ' ' + SHValueEndTime : '',
      ReviewedBy: '0',
    };
    ZConsole('StatusUpdate Data ', Status_params);
    if (offline) {
      Status_params.Status = Status;
      Status_params.savedInServerStatus = false;
      insertEditingWorkOrderList(Status_params);
      return;
    }

    ZConsole('calling Updated Status api');
    //{"Error":null,"MRRequest":{"Status":"true"},"Message":"Success","Status":"true"}
    const response = await apiSaveStatusChange(Status_params);

    if (
      response &&
      response?.MRRequestStatus === 'true' &&
      response?.Status === 'true'
    ) {
      //Out of Scope - RCQ
      await QuotationCall();
    } else {
      ZCommon.ShowLoading(false);
      statusMSG = response?.Message;
      setshowPPMLoading(false);
      setShowStatus(true);
    }
  };

  // Work Order Status Change API Call
  const StatusUpdate = async () => {
    if (StatusID === '7') {
      setshowPPMLoading(true);
    } else {
      ZCommon.ShowLoading(true);
    }
    if (offline) {
      ZConsole('From Offline');
      await StatusUpdateNew();
    } else {
      ZConsole('From OnLine call...');
      IsPhoto ? PostImageWithout() : PostImageCall();
    }
  };

  const StatusUpdateNew = async () => {
    if (StatusID === '7') {
      setshowPPMLoading(true);
    } else {
      ZCommon.ShowLoading(true);
    }

    img_count_uploaded = 0;
    Status_params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: StatusID,
      StaffId: '0',
      MobileNumber: Config.userInfo.MobileNumber,
      StatusTime: moment().format('yyyy-MM-DD hh:mm:ss'),
      Notes: !isNullOrEmpty(description)
        ? description.replace(/\n/g, ' ')
        : description,
      Latitude: Config.latitude,
      Longitude: Config.longitude,
      SignatureHold: isCheckedSignatureHold ? '1' : '0',
      ServiceReportRequested: '0',
      ServiceReportEmailId: '',
      Rating: rating,
      Remarks: !isNullOrEmpty(completeRemarks)
        ? completeRemarks.replace(/\n/g, ' ')
        : completeRemarks,
      AppVersion: Config.AppVersion,
      ExtendDate: '',
      DurationTime: '',
      HoldReasonId:
        !selectHoldReason || Object.keys(selectHoldReason).length < 1
          ? '0'
          : selectHoldReason.id,

      causeID:
        !selectRootCause || Object.keys(selectRootCause).length < 1
          ? '0'
          : selectRootCause.Id,
      ResolutionID:
        !selectResolution || Object.keys(selectResolution).length < 1
          ? '0'
          : selectResolution.Id,
      rootCauseRemark: !isNullOrEmpty(descriptionRoot)
        ? descriptionRoot.replace(/\n/g, ' ')
        : descriptionRoot,
      ResolutionRemark: !isNullOrEmpty(descriptionResolution)
        ? descriptionResolution.replace(/\n/g, ' ')
        : descriptionResolution,
      SelfHoldDate: isSelfHold ? selfHoleDate + ' ' + SHValueTime : '',
      SelfHoldEndDate: isSelfHold ? selfHoleEndDate + ' ' + SHValueEndTime : '',
      ReviewedBy:
        Config.CompanyType === 'FMD'
          ? NewRequest.isEnabled
            ? selectedReportedBy.ContactId
            : '0'
          : '0',
    };
    ZConsole('StatusUpdate Data ', Status_params);
    if (offline) {
      Status_params.Status = Status;
      Status_params.savedInServerStatus = false;
      insertEditingWorkOrderList(Status_params);
      // submitMedia()
      IsPhoto ? submitMediaWithout() : submitMedia();

      return;
    }

    ZConsole('calling Updated Status api');
    //{"Error":null,"MRRequest":{"Status":"true"},"Message":"Success","Status":"true"}
    const response = await apiSaveStatusChange(Status_params);

    if (
      response &&
      response?.MRRequestStatus === 'true' &&
      response?.Status === 'true'
    ) {
      IsPhoto ? submitMediaWithout() : submitMedia();
    } else {
      ZCommon.ShowLoading(false);
      statusMSG = response?.Message;
      setshowPPMLoading(false);
      setShowStatus(true);
    }
  };

  // Work Order Status Change API Call
  const StatusUpdateSkip = async () => {
    ZCommon.ShowLoading(true);

    img_count_uploaded = 0;

    let skip_tech = '  Technician Skip the Customer Signature';
    Status_params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: StatusID,
      StaffId: '0',
      MobileNumber: Config.userInfo.MobileNumber,
      StatusTime: moment().format('yyyy-MM-DD hh:mm:ss'),
      // Notes: "Technician Skip the Customer Signature",
      Notes: !isNullOrEmpty(description)
        ? description.replace(/\n/g, ' ') + skip_tech
        : description + skip_tech,
      Latitude: Config.latitude,
      Longitude: Config.longitude,
      SignatureHold: isCheckedSignatureHold ? '1' : '0',
      ServiceReportRequested: '0',
      ServiceReportEmailId: '',
      Rating: rating,
      Remarks: !isNullOrEmpty(completeRemarks)
        ? completeRemarks.replace(/\n/g, ' ')
        : completeRemarks,
      AppVersion: Config.AppVersion,
      ExtendDate: '',
      DurationTime: '',
      HoldReasonId:
        !selectHoldReason || Object.keys(selectHoldReason).length < 1
          ? '0'
          : selectHoldReason.id,

      causeID:
        !selectRootCause || Object.keys(selectRootCause).length < 1
          ? '0'
          : selectRootCause.Id,
      ResolutionID:
        !selectResolution || Object.keys(selectResolution).length < 1
          ? '0'
          : selectResolution.Id,
      rootCauseRemark: !isNullOrEmpty(descriptionRoot)
        ? descriptionRoot.replace(/\n/g, ' ')
        : descriptionRoot,
      ResolutionRemark: !isNullOrEmpty(descriptionResolution)
        ? descriptionResolution.replace(/\n/g, ' ')
        : descriptionResolution,
      SelfHoldDate: isSelfHold ? selfHoleDate + ' ' + SHValueTime : '',
      SelfHoldEndDate: isSelfHold ? selfHoleEndDate + ' ' + SHValueEndTime : '',
      ReviewedBy:
        Config.CompanyType === 'FMD'
          ? NewRequest.isEnabled
            ? selectedReportedBy.ContactId
            : '0'
          : '0',
    };
    ZConsole('StatusUpdate SKIP Data ', Status_params);
    if (offline) {
      Status_params.Status = Status;
      Status_params.savedInServerStatus = false;
      insertEditingWorkOrderList(Status_params);

      if (fromScreen === '1') {
        navigation.pop();
      } else if (fromScreen === '2') {
        props.navigation.navigate('homeStack', {
          screen: 'calendar',
        });
      } else {
        backToBack();
      }
      ZCommon.ShowSnack('Status Updated');

      return;
    }

    ZConsole('calling Updated Status api');
    //{"Error":null,"MRRequest":{"Status":"true"},"Message":"Success","Status":"true"}
    const response = await apiSaveStatusChange(Status_params);

    if (
      response &&
      response?.MRRequestStatus === 'true' &&
      response?.Status === 'true'
    ) {
      if (fromScreen === '1') {
        navigation.pop();
      } else if (fromScreen === '2') {
        props.navigation.navigate('homeStack', {
          screen: 'calendar',
        });
      } else {
        backToBack();
      }
      ZCommon.ShowSnack('Status Updated');
    } else {
      ZCommon.ShowLoading(false);
      statusMSG = response?.Message;
      setshowPPMLoading(false);
      setShowStatus(true);
    }
  };

  const onlineSignatureValaidation = async () => {
    if (work_order_item.IsTechnicianSignature) {
      FilePathTech();
    } else {
      if (work_order_item.IsCustomerSignature) {
        if (isChecked) {
          if (fromScreen === '1') {
            navigation.pop();
          } /* else if (fromScreen === '2') {
            props.navigation.navigate('homeStack', {
              screen: 'calendar',
            })
          }  */ else {
            backToBack();
          }
          ZCommon.ShowSnack('Status Updated');
        } else {
          FilePath();
        }
      } else {
        if (fromScreen === '1') {
          navigation.pop();
        } else if (fromScreen === '2') {
          props.navigation.navigate('homeStack', {
            screen: 'calendar',
          });
        } else {
          backToBack();
        }
        ZCommon.ShowSnack('Status Updated');
      }
    }
  };

  const offlineSignature = async () => {
    if (work_order_item.IsTechnicianSignature) {
      const signFilePath = await offlineSaveTechnSignature();
      if (signFilePath) {
        const sfName = work_order_item.WOId + StatusID + '_' + 'signature_tech';
        const sfName2 =
          work_order_item.WOId + StatusID + '_' + 'signature_tech.png';

        const signImg = {
          uri: signFilePath,
          fileName: sfName,
          type: 'image/png',
          imageDateTime: sfName,
        };
        const signMetaParams = {
          WorkOrderId: work_order_item.WOId,
          DocumentTypeId: TypeOfWorkOrder,
          DocumentSource: 'Status Change',
          DocumentSourceId: '2',
          DocumentFileName: sfName2,
          AttachedBy: Config.userInfo.ID,
          IssueDate: moment().format('yyyy-MM-DD'),
          AttachDate: moment().format('yyyy-MM-DD'),
          FileSize: '0',
          FileType: 'png',
          StatusId: StatusID,
          WOTaskId: '0',
        };
        ZConsole('Save Photo Data 1840 ', signMetaParams);
        const obj = {
          signatureTech: {
            image: signImg,
            imageMeta: signMetaParams,
            savedInServerSignatureTech: false,
          },
        };
        ZConsole('Save Photo Data 1840 obj ', obj);
        await insertEditingPhotoList(work_order_item.WOId, obj);
      }
      if (SkipOption) {
        await StatusUpdateSkip();
      } else {
        if (work_order_item.IsCustomerSignature) {
          const signFilePath = await offlineSaveSignature();
          if (signFilePath) {
            const sfName = work_order_item.WOId + StatusID + '_' + 'signature';
            const sfName2 =
              work_order_item.WOId + StatusID + '_' + 'signature.png';

            const signImg = {
              uri: signFilePath,
              fileName: sfName,
              type: 'image/png',
              imageDateTime: sfName,
            };

            const signMetaParams = {
              WorkOrderId: work_order_item.WOId,
              DocumentTypeId: TypeOfWorkOrder,
              DocumentSource: 'Status Change',
              DocumentSourceId: '2',
              DocumentFileName: sfName2,
              AttachedBy: Config.userInfo.ID,
              IssueDate: moment().format('yyyy-MM-DD'),
              AttachDate: moment().format('yyyy-MM-DD'),
              FileSize: '0',
              FileType: 'png',
              StatusId: StatusID,
              WOTaskId: '0',
            };

            ZConsole('Save Photo Data 1883 ', signMetaParams);
            const obj = {
              signature: {
                image: signImg,
                imageMeta: signMetaParams,
                savedInServerSignature: false,
              },
            };

            ZConsole('Save Photo Data 1883 obj ', obj);

            await insertEditingPhotoList(work_order_item.WOId, obj);

            backToBack();
          }
        } else {
          if (isChecked) {
            if (fromScreen === '1') {
              navigation.pop();
            } /* else if (fromScreen === '2') {
              props.navigation.navigate('homeStack', {
                screen: 'calendar',
              })
            }  */ else {
              backToBack();
            }
            ZCommon.ShowSnack('Status Updated');
          } else {
            if (fromScreen === '1') {
              navigation.pop();
            } /*  else if (fromScreen === '2') {
              props.navigation.navigate('homeStack', {
                screen: 'calendar',
              })
            } */ else {
              backToBack();
            }
            ZCommon.ShowSnack('Status Updated');
          }
        }
      }
    } else {
      if (work_order_item.IsCustomerSignature) {
        const signFilePath = await offlineSaveSignature();
        if (signFilePath) {
          const sfName = work_order_item.WOId + StatusID + '_' + 'signature';
          const sfName2 =
            work_order_item.WOId + StatusID + '_' + 'signature.png';

          const signImg = {
            uri: signFilePath,
            fileName: sfName,
            type: 'image/png',
            imageDateTime: sfName,
          };

          const signMetaParams = {
            WorkOrderId: work_order_item.WOId,
            DocumentTypeId: TypeOfWorkOrder,
            DocumentSource: 'Status Change',
            DocumentSourceId: '2',
            DocumentFileName: sfName2,
            AttachedBy: Config.userInfo.ID,
            IssueDate: moment().format('yyyy-MM-DD'),
            AttachDate: moment().format('yyyy-MM-DD'),
            FileSize: '0',
            FileType: 'png',
            StatusId: StatusID,
            WOTaskId: '0',
          };

          ZConsole('Save Photo Data 1952 ', signMetaParams);
          const obj = {
            signature: {
              image: signImg,
              imageMeta: signMetaParams,
              savedInServerSignature: false,
            },
          };
          ZConsole('Save Photo Data 1952 obj ', obj);
          await insertEditingPhotoList(work_order_item.WOId, obj);
        }
      } else {
        if (isChecked) {
          if (fromScreen === '1') {
            navigation.pop();
          } /*  else if (fromScreen === '2') {
            props.navigation.navigate('homeStack', {
              screen: 'calendar',
            })
          } */ else {
            backToBack();
          }
          ZCommon.ShowSnack('Status Updated');
        } else {
          if (fromScreen === '1') {
            navigation.pop();
          } /* else if (fromScreen === '2') {
            props.navigation.navigate('homeStack', {
              screen: 'calendar',
            })
          } */ else {
            backToBack();
          }
          ZCommon.ShowSnack('Status Updated');
        }
      }
    }
  };

  const submitMediaWithout = async () => {
    ZCommon.ShowLoading(false);
    if (img_count_uploaded === imgList.length) {
      ZConsole('Successfully updated SavePhotosInfo');

      //Work Started status
      if (StatusID === '17') {
        PopNav();
      } else if (StatusID === '6') {
        //Client Hold
        if (fromScreen === '1') {
          navigation.pop();
        } else {
          backToBack();
        }
        ZCommon.ShowSnack('Status Updated');
      } else if (StatusID === '5') {
        //Hold
        if (fromScreen === '1') {
          navigation.pop();
        } else {
          navigation.goBack();
          navigation.goBack();
        }
        ZCommon.ShowSnack('Status Updated');
      } else if (StatusID === '11' || StatusID === '10') {
        //Out of Scope – To be Quoted || Out of Scope - Declined

        if (fromScreen === '1') {
          navigation.pop();
        } else {
          backToBack();
        }

        ZCommon.ShowSnack('Status Updated');
      } else if (StatusID === '7') {
        //Completed status

        ZConsole('calling FilePathTech 2');

        if (offline) {
          await offlineSignature();
        } else {
          onlineSignatureValaidation();
        }
      } else if (StatusID === '401') {
        //Out of Scope - RCQ
        //  QuotationCall()
      } else if (StatusID === '90') {
        //PTW
        SavePTW();
      } else {
        if (fromScreen === '1') {
          navigation.pop();
        } else {
          backToBack();
        }
        ZCommon.ShowSnack('Status Updated');
      }
    }
  };

  const uploadImage = async (fileUri, fileName) => {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: fileUri,
        type: 'image/jpeg',
        name: 'image.jpg',
      });

      ZConsole('Form Data ', formData);
      /*       const response = await axios.post(Config.baseURLLocal + EndPoints.postImageAPI, formData, {
              headers: {
                SessionId: Config.deviceID,
                Token: Config.Token,
                FileName: fileName,
                Accept: 'application/json',
                'Content-Type': 'multipart/form-data',
              },
            });
            ZConsole(response.data); */
    } catch (error) {
      ZConsole(error);
    }
  };

  const submitMedia = async () => {
    if (imgList.length < 1) {
      return 0;
    }
    if (offline) {
      const imgMetaData = {
        WorkOrderId: work_order_item.WOId,
        DocumentTypeId: TypeOfWorkOrder,
        DocumentSource: 'Status Change',
        DocumentSourceId: '2',
        DocumentFileName: 'fileName',
        AttachedBy: Config.userInfo.ID,
        IssueDate: moment().format('yyyy-MM-DD'),
        AttachDate: moment().format('yyyy-MM-DD'),
        FileSize: '0',
        FileType: 'png',
        StatusId: StatusID,
        WOTaskId: '0',
      };

      const obj = {
        imgList: imgList,
        imgMetaData: imgMetaData,
        savedInServerStatusImg: false,
      };

      if (StatusID === '7') {
        await offlineSignature();
      }

      if (StatusID === '401') {
        const qtParams = {
          WorkOrderId: work_order_item.WOId,
          ClientId: work_order_item.ClientId,
          ClientContractId: work_order_item.ClientContractId,
          NetAmount: rateCardTotal,
          SubTotal: rateSubTotal,
          VatAmount: rateVatdTotal,
          TenantPayableAED: rateCardTotal,
          woIsEOL: work_order_item.IsEOL,
        };

        obj.quotation = qtParams;
        obj.savedInServerQuotation = false;

        if (rateCardList && rateCardList.length) {
          let rateCardParams,
            lstCard = [];
          for (let i = 0; i < rateCardList.length; i++) {
            rateCardParams = {
              quotationid: 'RateCardID',
              unitid: rateCardList[i]['unitId'],
              unitprice: rateCardList[i]['price'],
              qty: rateCardList[i]['qty'],
              linetotal: rateCardList[i]['amount'],
              itemid: rateCardList[i]['itemNameCode'],
              itemname: rateCardList[i]['itemName'],
              PayById: rateCardList[i]['payBy'],
              SpaceId: rateCardList[i]['spaceId'],
              WorkOrderId: work_order_item.WOId,
            };
            lstCard.push(rateCardParams);
          }

          obj.rateCardListParams = lstCard;
          obj.savedInServerRateCard = false;
        }
      }

      await insertEditingPhotoList(work_order_item.WOId, obj);

      ZCommon.ShowLoading(false);
      if (StatusID === '17') {
        //  ZCommon.ShowLoading(false)
        props.route.params.onPhoto(imgList.length);
        props.route.params.onStatusUpdate(StatusID);
        navigation.pop();
        ZCommon.ShowSnack('Please Proceed with maintenance work');
        //Work Started status
      } else if (StatusID === '6') {
        //Client Hold
        navigation.pop();
        ZCommon.ShowSnack('Status Updated');
      } else if (StatusID === '7') {
        //Completed status
        // FilePath()
      } else if (StatusID === '401') {
        //Out of Scope - RCQ
        //  QuotationCall()
      } else if (StatusID === '5') {
        //Hold
        if (fromScreen === '1') {
          navigation.pop();
        } else {
          navigation.goBack();
          navigation.goBack();
        }
        ZCommon.ShowSnack('Status Updated');
      } else {
        navigation.pop();
        ZCommon.ShowSnack('Status Updated');
      }

      return;
    }

    if (imgList.length < 1) return;
    for (let i = 0; i < imgList.length; i++) {
      //formatDate()

      //   ZConsole('Path File ', imgList[i]['uri'], 'Postions ', i)

      const fileUri = imgList[i]['uri'];
      const imageDateTime = imgList[i]['imageDateTime'];
      const fileName = imgList[i]['fileName'];
      const fileTypes = imgList[i]['type'];
      const ftype = imgList[i]['ftype'];

      ZConsole('fileTypes ', fileTypes);
      ZConsole('imageDateTime ', imageDateTime);
      ZConsole('fileUri ', fileUri);
      ZConsole('fileName ', fileName);
      //  const ext2 = fileTypes.substring(fileTypes.lastIndexOf('.') + 1)

      ZConsole('ReactNativeBlobUtil');
      ZConsole('FileName ', imageDateTime);
      ReactNativeBlobUtil.fetch(
        'POST',
        Config.baseURLLocal + EndPoints.postImageAPI,
        {
          FileName: imageDateTime,
          SessionId: Config.deviceID,
          Token: Config.Token,
          DeviceName: Config.DeviceName,
          IPAddress: Config.IpAddress,
          UniqueReferenceKey: Config.deviceID,
          Accept: 'application/json',
          'Content-Type': 'application/octet-stream',
        },
        ReactNativeBlobUtil.wrap(fileUri),
      )
        .then(res => {
          const json1 = res.json();
          ZConsole('Submit Media ', json1);
          if (
            json1 &&
            json1.Project?.Message === 'Recieved the image on server'
          ) {
            ZConsole('Upload success');
            SavePhotoDetails(imageDateTime, ftype);
          }
        })
        .catch(err => {
          ZConsole('Submit Media Error', err);
        });
    }
  };
  /* --------------------------Online---------------------------------- */

  /* Post Image without */

  const PostImageWithout = async () => {
    ZCommon.ShowLoading(false);

    ZConsole('Successfully updated SavePhotosInfo');
    if (StatusID === '7') {
      //Completed status
      await SignatureValidation();
    } else if (StatusID === '401') {
      //Out of Scope - RCQ
      QuotationCall();
    } else if (StatusID === '90') {
      //PTW
      await SavePTW();
    } else {
      await ChangeStatus();
    }
  };

  /* Change Status  */

  const ChangeStatus = async () => {
    ZConsole('Change Status Call...');
    img_count_uploaded = 0;
    Status_params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: StatusID,
      StaffId: '0',
      MobileNumber: Config.userInfo.MobileNumber,
      StatusTime: moment().format('yyyy-MM-DD hh:mm:ss'),
      Notes: !isNullOrEmpty(description)
        ? description.replace(/\n/g, ' ')
        : description,
      Latitude: Config.latitude,
      Longitude: Config.longitude,
      SignatureHold: isCheckedSignatureHold ? '1' : '0',
      ServiceReportRequested: '0',
      ServiceReportEmailId: '',
      Rating: rating,
      Remarks: !isNullOrEmpty(completeRemarks)
        ? completeRemarks.replace(/\n/g, ' ')
        : completeRemarks,
      AppVersion: Config.AppVersion,
      ExtendDate: '',
      DurationTime: '',
      HoldReasonId:
        !selectHoldReason || Object.keys(selectHoldReason).length < 1
          ? '0'
          : selectHoldReason.id,

      causeID:
        !selectRootCause || Object.keys(selectRootCause).length < 1
          ? '0'
          : selectRootCause.Id,
      ResolutionID:
        !selectResolution || Object.keys(selectResolution).length < 1
          ? '0'
          : selectResolution.Id,
      rootCauseRemark: !isNullOrEmpty(descriptionRoot)
        ? descriptionRoot.replace(/\n/g, ' ')
        : descriptionRoot,
      ResolutionRemark: !isNullOrEmpty(descriptionResolution)
        ? descriptionResolution.replace(/\n/g, ' ')
        : descriptionResolution,
      SelfHoldDate: isSelfHold ? selfHoleDate + ' ' + SHValueTime : '',
      SelfHoldEndDate: isSelfHold ? selfHoleEndDate + ' ' + SHValueEndTime : '',
      ReviewedBy:
        Config.CompanyType === 'FMD'
          ? NewRequest.isEnabled
            ? selectedReportedBy.ContactId
            : '0'
          : '0',
    };
    ZConsole('StatusUpdate Data ', Status_params);

    ZConsole('calling Updated Status api');

    //{"Error":null,"MRRequest":{"Status":"true"},"Message":"Success","Status":"true"}
    const response = await apiSaveStatusChange(Status_params);

    if (
      response &&
      response?.MRRequestStatus === 'true' &&
      response?.Status === 'true'
    ) {
      for (let i = 0; i < imgList.length; i++) {
        is_DeleteFile(imgList[i]['uri']);
      }

      //Work Started status
      if (StatusID === '17') {
        ZCommon.ShowLoading(false);

        PopNav();
      } else if (StatusID === '6') {
        //Client Hold
        if (fromScreen === '1') {
          navigation.pop();
        } else {
          backToBack();
        }
        ZCommon.ShowSnack('Status Updated');
      } else if (StatusID === '5') {
        //Hold
        if (fromScreen === '1') {
          navigation.pop();
        } else {
          backToBack();
        }
        ZCommon.ShowSnack('Status Updated');
      } else if (StatusID === '11' || StatusID === '10') {
        //Out of Scope – To be Quoted || Out of Scope - Declined

        if (fromScreen === '1') {
          navigation.pop();
        } else {
          backToBack();
        }

        ZCommon.ShowSnack('Status Updated');
      } else if (StatusID === '7') {
        if (fromScreen === '1') {
          navigation.pop();
        } else {
          backToBack();
        }
        ZCommon.ShowSnack('Status Updated');
      } else if (StatusID === '401') {
        //Out of Scope - RCQ
        QuotationCall();
      } else if (StatusID === '90') {
        //PTW
        SavePTW();
      } else {
        if (fromScreen === '1') {
          navigation.pop();
        } else {
          backToBack();
        }
        ZCommon.ShowSnack('Status Updated');
      }
    } else {
      ZCommon.ShowLoading(false);
      statusMSG = response?.Message;
      setshowPPMLoading(false);
      setShowStatus(true);
    }
  };

  /* PostImage */

  const PostImageCall = async () => {
    if (imgList.length < 1) {
      return 0;
    }

    if (imgList.length < 1) return;
    for (let i = 0; i < imgList.length; i++) {
      const fileUri = imgList[i]['uri'];
      const imageDateTime = imgList[i]['imageDateTime'];
      const fileName = imgList[i]['fileName'];
      const fileTypes = imgList[i]['type'];
      const ftype = imgList[i]['ftype'];
      ReactNativeBlobUtil.fetch(
        'POST',
        Config.baseURLLocal + EndPoints.postImageAPI,
        {
          FileName: imageDateTime,
          SessionId: Config.deviceID,
          Token: Config.Token,
          DeviceName: Config.DeviceName,
          IPAddress: Config.IpAddress,
          UniqueReferenceKey: Config.deviceID,
          Accept: 'application/json',
          'Content-Type': 'application/octet-stream',
        },
        ReactNativeBlobUtil.wrap(fileUri),
      )
        .then(res => {
          const json1 = res.json();
          ZConsole('Submit Media ', json1);
          ZConsole('Post Image call...');
          if (
            json1 &&
            json1.Project?.Message === 'Recieved the image on server'
          ) {
            PostImageDetailsCall(imageDateTime, ftype);
          }
        })
        .catch(err => {
          ZConsole('Submit Media Error', err);
        });
    }
  };

  /* Save Photo Details */

  const PostImageDetailsCall = async (fName, ftype) => {
    ZConsole('fName ', fName);
    ZConsole('ftype ', ftype);
    const params = {
      WorkOrderId: work_order_item.WOId,
      DocumentTypeId: TypeOfWorkOrder,
      DocumentSource: 'Status Change',
      DocumentSourceId: '2',
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: moment().format('yyyy-MM-DD'),
      AttachDate: moment().format('yyyy-MM-DD'),
      FileSize: '0',
      FileType: ftype,
      StatusId: StatusID,
      WOTaskId: '0',
    };
    ZConsole('Save Photo Data ', params);

    //  //{"data":{"Error":null,"ImageDetails":{"Photo":[{"DocumentID":"228465"}]},"Message":"Success","Status":"1"}}

    const response = await apisavePhotoDetails(params);
    if (response) {
      if (response.Status === '1') {
        ZConsole('Photo Details call...');
        img_count_uploaded = img_count_uploaded + 1;
        ZConsole('img_count_uploaded ', img_count_uploaded);
        ZConsole(' imgList.length ', imgList.length);

        if (img_count_uploaded === imgList.length) {
          ZConsole('Successfully updated SavePhotosInfo');

          //Work Started status
          /*   if (StatusID === "17") {
            await ChangeStatus();
          } else */ if (StatusID === '7') {
            ZConsole('calling Signature Validation');
            SignatureValidation();
          } else if (StatusID === '90') {
            //PTW
            SavePTW();
          } else {
            await ChangeStatus();
          }
        }
      }
    }
  };

  const SignatureValidation = async () => {
    // Technician Signature
    ZConsole('Technician Signature  Call...');
    if (work_order_item.IsTechnicianSignature) {
      Tech_FilePath();
    } else {
      ZConsole('Customer Signature  Call...');
      if (work_order_item.IsCustomerSignature) {
        if (isChecked) {
          // Bulk customer review
          await ChangeStatus();
        } else {
          Customer_FilePath();
        }
      } else {
        await ChangeStatus();
      }
    }
  };

  /* Tech Signature */

  const Tech_FilePath = () => {
    const fs = ReactNativeBlobUtil.fs;
    const dirs = ReactNativeBlobUtil.fs.dirs;

    const file_path =
      dirs.CacheDir +
      '/' +
      moment().format('DDMMYYYYHHmmssA') +
      '_signature_tech.png';

    ZConsole('dirs.CacheDir', dirs.CacheDir);
    ZConsole('file_path', file_path);
    var image_data = signTechString.split('data:image/png;base64,');
    image_data = image_data[1];
    RNFS.writeFile(file_path, image_data, 'base64')
      .then(success => {
        ZConsole('FILE WRITTEN!\n' + file_path, success);
        Tech_onResize(file_path);
      })
      .catch(error => {
        ZConsole(JSON.stringify(error));
      });
  };

  // Resizing the Signature Image
  const Tech_onResize = async file_path => {
    ZConsole('Path', file_path);
    Signature_File_Name =
      work_order_item.WOId + StatusID + '_' + 'signature_tech.png';
    ZConsole('Signature_File_Name ', Signature_File_Name);
    ReactNativeBlobUtil.fetch(
      'POST',
      Config.baseURLLocal + EndPoints.postImageAPI,
      {
        FileName: Signature_File_Name,
        SessionId: Config.deviceID,
        Token: Config.Token,
        DeviceName: Config.DeviceName,
        IPAddress: Config.IpAddress,
        UniqueReferenceKey: Config.deviceID,
        Accept: 'application/json',
        'Content-Type': 'application/octet-stream',
      },
      ReactNativeBlobUtil.wrap(file_path),
    )
      .then(res => {
        const json1 = res.json();
        ZConsole('Submit Media ', json1);
        if (
          json1 &&
          json1.Project?.Message === 'Recieved the image on server'
        ) {
          ZConsole('Upload success');
          const params = {
            WorkOrderId: work_order_item.WOId,
            DocumentTypeId: TypeOfWorkOrder,
            DocumentSource: 'Status Change',
            DocumentSourceId: '2',
            DocumentFileName: Signature_File_Name,
            AttachedBy: Config.userInfo.ID,
            IssueDate: moment().format('yyyy-MM-DD'),
            AttachDate: moment().format('yyyy-MM-DD'),
            FileSize: '0',
            FileType: 'png',
            StatusId: StatusID,
            WOTaskId: '0',
          };
          ZConsole('Save Photo Data ', params);

          //{"data":{"Error":null,"ImageDetails":{"Photo":[{"DocumentID":"228465"}]},"Message":"Success","Status":"1"}}
          const responseImg = apisavePhotoDetails(params);
          ZConsole('Successfully updated SavePhotosInfo');

          if (responseImg) {
            //{"Id":"17","IsScanRequired":"False","NoofMandatoryPhotosApp":"0","Status":"Work Started"}
            if (responseImg.Message === 'Success') {
            }
          }

          if (SkipOption) {
            StatusUpdateSkip();
          } else {
            if (work_order_item.IsCustomerSignature) {
              if (isChecked) {
                ChangeStatus();
              } else {
                Customer_FilePath();
              }
            } else {
              ChangeStatus();
            }
          }
        }
      })
      .catch(err => {
        ZConsole('Submit Media Error', err);
      });
    ZCommon.ShowLoading(false);
  };

  /* Customer Siganture */

  const Customer_FilePath = () => {
    // ZConsole('FilePath ', ref.current.readSignature())
    const fs = ReactNativeBlobUtil.fs;
    const dirs = ReactNativeBlobUtil.fs.dirs;
    const file_path =
      dirs.CacheDir +
      '/' +
      moment().format('DDMMYYYYHHmmssA') +
      '_signature_customer.png';

    ZConsole('dirs.CacheDir', dirs.CacheDir);
    ZConsole('file_path', file_path);
    var image_data = signString.split('data:image/png;base64,');
    image_data = image_data[1];
    // ZConsole('image_data ', image_data)

    RNFS.writeFile(file_path, image_data, 'base64')
      .then(success => {
        ZConsole('FILE WRITTEN!\n' + file_path, success);
        Customer_onResize(file_path);
      })
      .catch(error => {
        ZConsole(JSON.stringify(error));
      });
  };

  // Resizing the Signature Image
  const Customer_onResize = async file_path => {
    ZConsole('Path', file_path);
    Signature_File_Name =
      work_order_item.WOId + StatusID + '_' + 'signature.png';
    ZConsole('Signature_File_Name ', Signature_File_Name);
    ReactNativeBlobUtil.fetch(
      'POST',
      Config.baseURLLocal + EndPoints.postImageAPI,
      {
        FileName: Signature_File_Name,
        SessionId: Config.deviceID,
        Token: Config.Token,
        DeviceName: Config.DeviceName,
        IPAddress: Config.IpAddress,
        UniqueReferenceKey: Config.deviceID,
        Accept: 'application/json',
        'Content-Type': 'application/octet-stream',
      },
      ReactNativeBlobUtil.wrap(file_path),
    )
      .then(res => {
        const json1 = res.json();
        ZConsole('Submit Media ', json1);
        if (
          json1 &&
          json1.Project?.Message === 'Recieved the image on server'
        ) {
          ZConsole('Upload success');
          const params = {
            WorkOrderId: work_order_item.WOId,
            DocumentTypeId: TypeOfWorkOrder,
            DocumentSource: 'Status Change',
            DocumentSourceId: '2',
            DocumentFileName: Signature_File_Name,
            AttachedBy: Config.userInfo.ID,
            IssueDate: moment().format('yyyy-MM-DD'),
            AttachDate: moment().format('yyyy-MM-DD'),
            FileSize: '0',
            FileType: 'png',
            StatusId: StatusID,
            WOTaskId: '0',
          };
          ZConsole('Save Photo Data ', params);

          //{"data":{"Error":null,"ImageDetails":{"Photo":[{"DocumentID":"228465"}]},"Message":"Success","Status":"1"}}
          const responseImg = apisavePhotoDetails(params);
          ZConsole('Successfully updated SavePhotosInfo');

          ChangeStatus();
          if (responseImg) {
            //{"Id":"17","IsScanRequired":"False","NoofMandatoryPhotosApp":"0","Status":"Work Started"}
            if (responseImg.Message === 'Success') {
            }
          }
        }
      })
      .catch(err => {
        ZConsole('Submit Media Error', err);
      });
    // ZCommon.ShowLoading(false)

    if (StatusID === '7') {
      setshowPPMLoading(true);
    } else {
      ZCommon.ShowLoading(true);
    }
  };

  /* Skip */

  /* ------------------------------------------------------------ */

  const backToBack = async () => {
    /*  navigation.goBack();
    navigation.goBack(); */
    navigation.pop(2);
  };

  const SavePhotoDetails = async (fName, ftype) => {
    ZConsole('fName ', fName);
    ZConsole('ftype ', ftype);
    const params = {
      WorkOrderId: work_order_item.WOId,
      DocumentTypeId: TypeOfWorkOrder,
      DocumentSource: 'Status Change',
      DocumentSourceId: '2',
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: moment().format('yyyy-MM-DD'),
      AttachDate: moment().format('yyyy-MM-DD'),
      FileSize: '0',
      FileType: ftype,
      StatusId: StatusID,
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
          ZConsole('Successfully updated SavePhotosInfo');

          for (let i = 0; i < imgList.length; i++) {
            is_DeleteFile(imgList[i]['uri']);
          }
          //Work Started status
          if (StatusID === '17') {
            ZCommon.ShowLoading(false);

            PopNav();
          } else if (StatusID === '6') {
            //Client Hold
            if (fromScreen === '1') {
              navigation.pop();
            } else {
              backToBack();
            }
            ZCommon.ShowSnack('Status Updated');
          } else if (StatusID === '5') {
            //Hold
            if (fromScreen === '1') {
              navigation.pop();
            } else {
              backToBack();
            }
            ZCommon.ShowSnack('Status Updated');
          } else if (StatusID === '11' || StatusID === '10') {
            //Out of Scope – To be Quoted || Out of Scope - Declined

            if (fromScreen === '1') {
              navigation.pop();
            } else {
              backToBack();
            }

            ZCommon.ShowSnack('Status Updated');
          } else if (StatusID === '7') {
            //Completed status
            ZConsole('calling FilePathTech 1');
            onlineSignatureValaidation();
          } else if (StatusID === '401') {
            //Out of Scope - RCQ
            // QuotationCall()
          } else if (StatusID === '90') {
            //PTW
            SavePTW();
          } else {
            if (fromScreen === '1') {
              navigation.pop();
            } else {
              backToBack();
            }
            ZCommon.ShowSnack('Status Updated');
          }
        }
      }
    }
  };

  // {"SavePTW": {"Id": "50", "ResponseStatus": "Success", "Status": "true"}}
  const SavePTW = async () => {
    const response = await apiSavePTW(PTW_params);

    if (response && response?.SavePTW?.ResponseStatus === 'Success') {
      ZConsole('SavePTW ', response);
      if (fromScreen === '1') {
        navigation.pop();
      } else {
        backToBack();
      }
    }

    ZCommon.ShowLoading(false);
    ZCommon.ShowSnack('Status Updated');
  };

  const PopNav = () => {
    if (fromScreen === '1') {
      navigation.pop();
      ZCommon.ShowSnack('Please Proceed with maintenance work');
    } else {
      props.route.params.onPhoto(imgList.length);
      props.route.params.onStatusUpdate(StatusID);
      navigation.pop();
      ZCommon.ShowSnack('Status Updated');
    }
  };

  /* Rate Card Item Category */
  const RCCategory = async () => {
    if (offline) {
      const arr = fetchLocalWOMeta1(
        'QuotationLineType',
        '',
        work_order_item.WOId,
      );
      if (arr) {
        setRCCategory(arr);
        ZConsole('QuotationLineType loading from offline');
      }

      return;
    }

    ZCommon.ShowLoading(true);
    const RDC_params = {
      WorkOrderId: work_order_item.WOId,
      // WorkOrderId: '145136',
      LineTypeId: '2',
    };
    ZConsole('Esitmate Data ', RDC_params);

    ZConsole('calling Esitmate Data api');

    const response = await apiEstimationLineItems(RDC_params);

    ZConsole('Esitmate Data Response  ', JSON.stringify(response));
    if (response && response.EstimationItems?.EstimationItems[0]) {
      setRCCategory(
        response?.EstimationItems?.EstimationItems[0]?.QuotationLineType,
      );
      // ZConsole('Esitmate Data Response  ', JSON.stringify(response?.EstimationItems.EstimationItems[0]))
    }

    ZCommon.ShowLoading(false);
  };
  // Rate Card Item Name
  const RCName = async id => {
    if (offline) {
      const arr = fetchLocalWOMeta1('EstimationLineItems', 'QtnLineTypeId', id);
      if (arr) {
        setRCItem(arr);
        ZConsole('QuotationLineType loading from offline');
      }

      return;
    }
    ZConsole('ID Data ', id);

    ZCommon.ShowLoading(true);
    const RDN_params = {
      WorkOrderId: work_order_item.WOId,
      // WorkOrderId: '145136',
      LineTypeId: id,
    };
    const response = await apiEstimationLineItems(RDN_params);
    ZConsole('Esitmate Item Name Data Response  ', JSON.stringify(response));
    if (
      response &&
      response.EstimationItems.EstimationItems[0]?.EstimationLineItems?.length
    ) {
      RCItems =
        response.EstimationItems?.EstimationItems[0]?.EstimationLineItems;
      setRCItem(
        response.EstimationItems?.EstimationItems[0]?.EstimationLineItems,
      );
    } else {
      setRCItem([]);
      setRCSpecification('');
      ZCommon.ShowSnack('No Data Found for Item Name');
    }
    ZCommon.ShowLoading(false);
    await RCSpace();
  };

  // Rate Card Item Name
  const RCSpace = async () => {
    const response = await apiSpace();
    ZConsole('Space Item Data Response  ', JSON.stringify(response));
    if (response && response.SpaceList[0]?.Space) {
      setRCSpace(response.SpaceList[0]?.Space);
    }
  };

  /*  {
              "Id": "15028",
              "Code": "TGCL132",
              "Name": "HOLLOW CONCRETE BLOCK, 100X200MM",
              "ShortName": "",
              "Rate": "6.160000000",
              "Unit": "No.",
              "UnitId": "27",
              "SubGroupName": "Adaptor",
              "MainGroupName": "Plumbing",
              "Specification": "Justified to cost"
            },    
  */

  const RateCardSubmit = async Vcount => {
    ZConsole(typeof count);
    if (Object.keys(rCCategorySelect).length == 0) {
      ZCommon.ShowSnack('Please fill the Item Category');
      return;
    }

    if (Object.keys(rCItemSelect).length == 0) {
      ZCommon.ShowSnack('Please fill the Item Name ');
      return;
    }

    if (count === 0) {
      ZCommon.ShowSnack('Please enter the Booking Quantity!');
      return;
    }

    if (work_order_item.IsEOL === 'YES') {
      if (value.length == 0) {
        ZCommon.ShowSnack('Please select the Pay By');
        return;
      }
    }

    /*     rCCategoryName.map((prop, key) => {
      itemCategory = prop.QuotationLineTypename
      ZConsole('Category', prop.QuotationLineTypename + prop.Id)
    })
    rCItemName.map((prop, key) => {
      itemName = prop.Name
      itemNameCode = prop.Id
      itemPrice = prop.Rate
      itemCode = prop.Code
      itemUnit = prop.Unit
      itemUnitId = prop.UnitId
      itemSubGroupName = prop.SubGroupName
      itemMainGroupName = prop.MainGroupName
      itemSpecification = prop.Specification
    }) */

    /* Item Category */
    itemCategory = rCCategorySelect.QuotationLineTypename;
    itemCategoryId = rCCategorySelect.Id;

    /* Item Name */
    itemName = rCItemSelect.Name;
    itemNameCode = rCItemSelect.Id;
    itemPrice = rCItemSelect.Rate;
    itemCode = rCItemSelect.Code;
    itemUnit = rCItemSelect.Unit;
    itemUnitId = rCItemSelect.UnitId;
    itemSubGroupName = rCItemSelect.SubGroupName;
    itemMainGroupName = rCItemSelect.MainGroupName;
    itemSpecification = rCItemSelect.Specification;

    /* Space */
    itemSpace = rCSpaceSelect.SpaceName;
    itemSpaceId = rCSpaceSelect.Id;
    /* Pay By */

    /*  {
      payBy: 'Tenant',
      id: 1,
    },
    {
      payBy: 'Customer',
      id: 2,
    }, */

    if (TypeOfWorkOrder === 'RM') {
      if (work_order_item.IsEOL === 'YES') {
        if (value === 'Tenant') {
          itemTenantAED = Vcount * itemPrice;
          itemCustomerAED = 0;
          itemPayBy = '1';
        } else {
          itemTenantAED = 0;
          itemCustomerAED = Vcount * itemPrice;
          itemPayBy = '2';
        }
      } else {
        itemTenantAED = '0';
        itemCustomerAED = '0';
        itemPayBy = '0';
      }
    } else {
      itemTenantAED = '0';
      itemCustomerAED = '0';
      itemPayBy = '0';
    }

    ZConsole(rCRemarks);

    ZCommon.ShowLoading(true);

    if (RcqEnable === '1') {
      const params = {
        WorkOrderId: work_order_item.WOId,
        ClientId: work_order_item.ClientId,
        ClientContractId: work_order_item.ClientContractId,
        Id: '0',
        NetAmount: '0',
        SubTotal: '0',
        VatAmount: '0',
        TenantPayableAED: '0',
        CustomerPayableAED: '0',
      };
      ZConsole('apiQuotation Data ', params);

      const response = await apiQuotation(params);

      // ZConsole('apiQuotation Data ', response.Expense[0].Id)

      if (response && response?.Expense[0]?.ResponseStatus === 'Success') {
        ZConsole('apiQuotation Data ', response.Expense[0].Id);
        RateCardID = response.Expense[0].Id;
        ZConsole('apiQuotation Data ', RateCardID);

        const params = {
          quotationid: RateCardID,
          unitid: itemUnitId,
          unitprice: itemPrice,
          qty: Vcount,
          linetotal: Vcount * itemPrice,
          itemid: itemNameCode,
          itemname: itemName,
          PayById: itemPayBy,
          SpaceId: itemSpaceId,
          WorkOrderId: work_order_item.WOId,
        };
        ZConsole('apiQuotationdetails Data ', params);
        const rcq = await apiQuotationdetails(params);
        ZConsole('apiQuotationdetails Data ', rcq);
        if (rcq && rcq?.Expense[0]?.ResponseStatus === 'Success') {
          //  CountRC = CountRC + 1
          RCQenable = '0';
          setRcqEnable('0');
          var ID = rcq?.Expense[0].Id;
          RCQCall(ID);
        }
      }
    } else {
      const params = {
        quotationid: RateCardID,
        unitid: itemUnitId,
        unitprice: itemPrice,
        qty: Vcount,
        linetotal: Vcount * itemPrice,
        itemid: itemNameCode,
        itemname: itemName,
        PayById: itemPayBy,
        SpaceId: itemSpaceId,
        WorkOrderId: work_order_item.WOId,
      };
      ZConsole('Save Qutotation Data ', params);

      const response = await apiQuotationdetails(params);
      ZConsole('RCQ ', response);
      if (response?.Expense[0].ResponseStatus === 'Success') {
        RCQCall(response?.Expense[0].Id);
      }
    }
  };

  const RCQCall = LineId => {
    const temparr = rateCardList.slice();

    var tot = 0;
    var AED_Tenant = 0;
    var AED_Customer = 0;

    const new_Item = {
      Id: LineId,
      QuotationId: RateCardID,
      itemName: itemName,
      itemNameCode: itemNameCode,
      itemDescription: itemName,
      itemCategory: itemCategory,
      qty: count,
      price: itemPrice,
      unit: itemUnit,
      unitId: itemUnitId,
      remarks: !isNullOrEmpty(rCRemarks)
        ? rCRemarks.replace(/\n/g, ' ')
        : rCRemarks,
      specification: itemSpecification,
      spaceName: itemSpace,
      spaceId: itemSpaceId,
      amount: count * itemPrice,
      tenantPayable: itemTenantAED,
      customerPayable: itemCustomerAED,
      payBy: itemPayBy,
    };

    ZConsole('Rate Card Item ', new_Item);
    temparr.push(new_Item);

    temparr.map(ele => (tot = tot + ele.amount));
    ZConsole(tot);

    let temp = tot.toFixed(2);
    let sub_total = (temp / 1.05).toFixed(2);
    let vat_total = ((sub_total * 5) / 100).toFixed(2);

    if (TypeOfWorkOrder === 'RM') {
      if (work_order_item.IsEOL === 'YES') {
        temparr.map(ele => (AED_Tenant = AED_Tenant + ele.tenantPayable));
        temparr.map(ele => (AED_Customer = AED_Customer + ele.customerPayable));
        ZConsole('AED_Tenant ', AED_Tenant);
        ZConsole('AED_Customer ', AED_Customer);
        let temp_TAed = AED_Tenant.toFixed(2);
        let temp_CAed = AED_Customer.toFixed(2);
        setRateTenant(temp_TAed);
        setRateCustomer(temp_CAed);
      }
    }

    setRateSubTotal(sub_total);
    setRateVatTotal(vat_total);

    setRateCardTotal(temp);
    zero();
    setRCRemarks('');

    //setRCCategorySelect('')
    setRateCardList(temparr);
    setValue('');
    setRCSpecification('');
    setRCItemSelect({});
    setRCSpaceSelect({});

    ZCommon.ShowLoading(false);
    ZCommon.ShowSnack('Item Added Succssfully !');
  };

  const QuotationCall = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
      ClientId: work_order_item.ClientId,
      ClientContractId: work_order_item.ClientContractId,
      Id: RateCardID,
      NetAmount: rateCardTotal,
      SubTotal: rateSubTotal,
      VatAmount: rateVatdTotal,
      TenantPayableAED: rateTenant,
      CustomerPayableAED: rateCustomer,
    };
    ZConsole('Save Qutotation Data ', params);

    const response = await apiQuotation(params);
    if (response && response?.Expense[0]?.ResponseStatus === 'Success') {
      if (work_order_item.IsEOL === 'YES') {
        backToBack();
        ZCommon.ShowSnack('EOL Quotation submitted successfully');
      } else {
        backToBack();
        ZCommon.ShowSnack('Quotation has been submitted for customer review.');
      }
    }

    ZCommon.ShowLoading(false);
  };

  /* Delete Quotation */
  const delect = async item => {
    ZCommon.ShowLoading(true);
    var name = item.itemName;
    ZConsole('Item ', item);

    ZConsole('calling Quotations Delete api');
    const params = {
      LineItemId: item.Id,
      QuotationId: item.QuotationId,
    };
    ZConsole('Quotations Delete ', params);
    const response = await apiDeleteRCQ(params);

    ZConsole('Quotations Res ', response);
    //{"DeleteRateCardLinedetails":{"Status":"true","ResponseStatus":"Success","Id":"66985"}}

    if (response?.DeleteRateCardLinedetails.ResponseStatus === 'Success') {
      const temparr = rateCardList.slice();
      const index = temparr.findIndex(ele => ele.itemName === name);
      ZConsole('Name  ' + name + ' ' + index);
      temparr.splice(index, 1);
      var tot = 0;
      var AED_Tenant = 0;
      var AED_Customer = 0;

      temparr.map(ele => (tot = tot + ele.amount));
      temparr.map(ele => (AED_Tenant = AED_Tenant + ele.tenantPayable));
      temparr.map(ele => (AED_Customer = AED_Customer + ele.customerPayable));
      let temp_TAed = AED_Tenant.toFixed(2);
      let temp_CAed = AED_Customer.toFixed(2);

      let temp = tot.toFixed(2);
      let sub_total = (temp / 1.05).toFixed(2);
      let vat_total = ((sub_total * 5) / 100).toFixed(2);
      ZConsole('Sub Total ', sub_total);
      ZConsole('Vat Total ', vat_total);
      setRateSubTotal(sub_total);
      setRateVatTotal(vat_total);
      setRateTenant(temp_TAed);
      setRateCustomer(temp_CAed);
      setRateCardTotal(temp);
      setRateCardList(temparr);
    }

    ZCommon.ShowLoading(false);
    ZCommon.ShowSnack('Rate Card Item Removed!');
  };

  /*   NetAmount: params.NetAmount,
    SubTotal: params.SubTotal,
    VatAmount: params.VatAmount,
    TenantPayableAED: params.NetAmount,
    CustomerPayableAED: '0', */

  /*  Save RateCard Qutotation */

  /* {
  "Expense": [
    {
      "Id": 260,
      "ResponseStatus": "Success",
      "Message": "message",
      "Caption": "caption",
      "CaptionColor": "#FF0000"
    }
  ]
} */

  /* {
  "amount": 212.8,
  "customerPayable": 0,
  "itemCategory": "Material",
  "itemDescription": "Bathroom mirror Size 80X60",
  "itemName": "Bathroom mirror Size 80X60",
  "itemNameCode": "14899",
  "payBy": "1",
  "price": "106.400000000",
  "qty": 2,
  "remarks": "Welcome ",
  "spaceId": "29",
  "spaceName": "Common Bathroom upstairs",
  "specification": "Justified to cost",
  "tenantPayable": 212.8,
  "unit": "No.",
  "unitId": "27"
} */
  /*  Save RateCard Qutotation Details */
  /* 
{
  "Expense": [
    {
      "Id": 65980,
      "ResponseStatus": "Success",
      "Message": null,
      "Caption": null,
      "CaptionColor": null
    }
  ]
}
 */

  const renderRateCard = ({ item }) => {
    return (
      <View
        style={{
          marginTop: 10,
          paddingHorizontal: 10,
          paddingVertical: 10,
          borderWidth: 1,
          borderColor: 'silver',
          borderRadius: 5,
          backgroundColor: '#F4F8FB',
        }}
      >
        <ZText style={styles.rateLable}>Item Category</ZText>
        <ZText style={styles.rateValue}>{item.itemCategory}</ZText>

        <View
          style={{
            height: 1,
            backgroundColor: 'lightgray',
            marginVertical: 10,
          }}
        />

        <ZText style={styles.rateLable}>Item Name</ZText>
        <ZText style={styles.rateValue}>{item.itemName}</ZText>

        <View
          style={{
            height: 1,
            backgroundColor: 'lightgray',
            marginVertical: 10,
          }}
        />
        <View style={{ flexDirection: 'row' }}>
          <View style={{ marginRight: 10 }}>
            <ZText style={styles.rateLable}>Item Qty/Rate</ZText>
            <ZText style={styles.rateValue}>
              {item.qty} X AED {item.price}
            </ZText>
          </View>
          <View>
            <ZText style={styles.rateLable}>Item Total</ZText>
            <ZText style={styles.rateValue}>
              AED. {item.amount} (VAT Inclusive)
            </ZText>
          </View>
        </View>

        <View
          style={{
            height: 1,
            backgroundColor: 'lightgray',
            marginVertical: 10,
          }}
        />

        <View style={{ flexDirection: 'row' }}>
          {item.payBy === '1' || item.payBy === '2' ? (
            <View style={{ marginRight: 10 }}>
              <ZText style={styles.rateLable}>Pay By</ZText>
              <ZText style={styles.rateValue}>
                {item.payBy === '1'
                  ? 'Tenant'
                  : item.payBy === '2'
                  ? 'Customer'
                  : null}
              </ZText>
            </View>
          ) : null}

          <View>
            <ZText style={styles.rateLable}>Space</ZText>
            <ZText style={styles.rateValue}>{item.spaceName}</ZText>
          </View>
        </View>
        <View
          style={{
            height: 1,
            backgroundColor: 'lightgray',
            marginVertical: 10,
          }}
        />
        <View style={{ flexDirection: 'row' }}>
          <View style={{ marginRight: 10 }}>
            <ZText style={styles.rateLable}>Specification</ZText>
            <ZText style={styles.rateValue}>{item.specification}</ZText>
          </View>
          <View>
            <ZText style={styles.rateLable}>Remarks</ZText>
            <ZText style={styles.rateValue}>{item.remarks}</ZText>
          </View>
        </View>

        <View
          style={{
            height: 1,
            backgroundColor: 'lightgray',
            marginVertical: 10,
          }}
        />
        <TouchableOpacity
          style={{
            flexDirection: 'row',
            alignItems: 'center',
          }}
          onPress={() => delect(item)}
        >
          <Ionicons name={'trash-outline'} size={18} color={colors.button} />
          <ZText
            style={{
              color: colors.button,
              fontSize: 16,
              fontWeight: 'bold',
              marginLeft: 5,
            }}
          >
            Remove
          </ZText>
        </TouchableOpacity>
      </View>
    );
  };

  /* Check Box Handler */
  const handlePress = () => {
    setIsChecked(!isChecked);
  };

  //Signature Image Capture
  const handleOK = signature => {
    ZConsole('handleOK ' + signature);
    signString = signature;
    setClearSignature(true);
  };

  const handleCustomerClear = () => {
    refCustomer.current.clearSignature();
    SignatureStatus = 0;
    setClearSignature(false);
  };

  //Signature Image Capture
  const handleOKTech = signature => {
    ZConsole('handleOKTech ' + signature);
    signTechString = signature;
    setTechSignature(signature);
  };

  const handleClear = () => {
    setIsTech(false);
    refTech.current.clearSignature();
    SignatureTechStatus = 0;
    setIsTechAdded(false);
  };

  const handleConfirm = () => {
    //  setScrollEnabledFrom(true)

    refTech.current.readSignature();

    setTimeout(() => {
      if (!isNullOrEmpty(signTechString)) {
        SignatureTechStatus = 1;
        setshowTechModel(false);
        setIsTech(true);
        setIsTechAdded(true);
      } else {
        ZCommon.ShowSnack('Add Technician Signature');
      }
    }, 500);
  };

  const BeaconCall = async () => {
    if (isAndroid) {
      try {
        await Linking.openURL(Config.appUrl);
      } catch (error) {
        Alert.alert(
          'Beacon Scanner Missing',
          'Please install the ‘Reflexion Beacon Scanner’ app. Tap Install to download and continue.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Install App',
              onPress: () => Linking.openURL(Config.playStoreUrl),
            },
          ],
          { cancelable: true },
        );
      }
    }
  };

  const requestLocationPermission = async () => {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message:
            'This example app needs to access your location in order to use bluetooth beacons.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        return true;
      } else {
        // permission denied
        return false;
      }
    } catch (err) {
      console.warn(err);
      return false;
    }
  };

  const BeaconFliter = async bleArray => {
    beaconisVaild = false;
    if (!Array.isArray(bleArray) || !bleArray.length) {
      ZConsole('No beacons found');
      return;
    }

    beaconisVaild = bleArray.some(
      beacon =>
        beacon.macAddress?.toLowerCase() ===
        work_order_item.MACAddress?.toLowerCase(),
    );

    const beaconMCA = bleArray.map(b => b.macAddress).join(',');

    IsScanDetails(beaconMCA, Config.userInfo.BeaconTypeId);

    if (beaconisVaild) {
      ZCommon.ShowSnack('Beacon Found !!');
    } else {
      ZCommon.ShowSnack('Invalid Beacon. Scan Again');
    }
  };

  const onSuccess = code => {
    ZConsole('Data ' + code);

    let scanCode = code;
    setResult(code);
    setScan(false);
    if (IsScanFrom === '2') {
      if (
        work_order_item.AssetCode === scanCode ||
        work_order_item.BaseUnitCode === scanCode ||
        work_order_item.ExternalRefNo === scanCode
      ) {
        ZCommon.ShowSnack('Valid Barcode/QR Code !! ');
      } else {
        ZCommon.ShowSnack('Invalid Barcode/QR Code. Scan Again ');
      }
      IsScanDetails(code);
    } else {
      ValidateBaseUnitAsset(code);
    }
  };

  // Is Scan DetailsAPI Call
  const IsScanDetails = async ScanCode => {
    ZConsole('calling Scan Details api');
    const params = {
      ScanType: WOTypeId,
      ScanCode: ScanCode,
      DeviceDateTime: moment().format('yyyy-MM-DD hh:mm:ss'),
      AppScreen: 'Workorder List',
    };
    ZConsole('Scan Details Data ', params);

    const response = await apiScanDetails(params);
    ZConsole('Scan Details response ', response);
  };

  const showModelFrom = () => {
    setShowFrom(true);
  };
  const showModelTo = () => {
    setShowTo(true);
  };
  const onChangeFrom = (event, selectedDate) => {
    ZConsole('selectedDate ', selectedDate);
    const currentDate = selectedDate || date;
    setShowFrom(Platform.OS === 'ios');
    setDate(currentDate);

    let tempDate = new Date(currentDate);

    //yyyy-MM-DD
    let ptwDate =
      tempDate.getFullYear() +
      '-' +
      tempDate.getMonth() +
      '-' +
      tempDate.getDate();

    setptwFrom(ptwDate);
  };

  const onChangeTo = (event, selectedDate) => {
    ZConsole('selectedDate ', selectedDate);
    const currentDate = selectedDate || date;
    setShowTo(Platform.OS === 'ios');
    setDate(currentDate);

    let tempDate = new Date(currentDate);

    let ptwDate =
      tempDate.getFullYear() +
      '-' +
      tempDate.getMonth() +
      '-' +
      tempDate.getDate();

    setptwTo(ptwDate);
  };

  const updateObject_Add = (name, updatedObject) => {
    const updateArray = MemberList.map(item => {
      if (item.EmployeeName === name) {
        return { ...item, ...updatedObject };
      }
      return item;
    });

    setMemberList(updateArray);
    //  setListRawAdd(updateArray)
  };

  const searchInListAdd = txt => {
    setSqryAdd(txt);

    if (txt.trim().length < 1) {
      setMemberList(listRawAdd);
      return;
    }

    txt = txt.toLowerCase();

    const arr = listRawAdd.filter(ele =>
      ele.EmployeeName.toLowerCase().includes(txt),
    );
    setMemberList(arr);
  };

  const SubmitAddMemeber = () => {
    setShowMember(!showMember);
    let tech_ids = '';
    let arr_ = [];
    for (let i = 0; i < MemberList.length; i++) {
      if (MemberList[i].DeleteFlag === 'true') {
        if (tech_ids === '') {
          tech_ids = MemberList[i]['EmployeeId'];
        } else {
          tech_ids = tech_ids + ',' + MemberList[i]['EmployeeId'];
        }
        arr_.push({
          DeleteFlag: MemberList[i]['DeleteFlag'],
          EmployeeId: MemberList[i]['EmployeeId'],
          EmployeeName: MemberList[i]['EmployeeName'],
          PunchInRequired: MemberList[i]['PunchInRequired'],
        });
      }
    }

    TechnicianIds = tech_ids;
    ZConsole('tech_ids ', TechnicianIds);
    setAddedMember(arr_);
  };

  const renderStaffListItem = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          item.DeleteFlag === 'true'
            ? updateObject_Add(item.EmployeeName, { DeleteFlag: 'false' })
            : updateObject_Add(item.EmployeeName, { DeleteFlag: 'true' });
        }}
        style={{
          paddingHorizontal: 10,
          marginVertical: 10,
          flexDirection: 'row',
          //  justifyContent: 'space-between',
        }}
      >
        <Ionicons
          style={{ marginRight: 5 }}
          name={
            item.DeleteFlag === 'true'
              ? 'checkmark-circle'
              : 'radio-button-off-outline'
          }
          size={20}
          color={item.DeleteFlag === 'true' ? colors.button : colors.black}
        />
        <ZText style={{ fontSize: 12, fontWeight: '600' }}>
          {item.EmployeeName}
        </ZText>
      </TouchableOpacity>
    );
  };

  const renderStaffs = ({ item }) => {
    return (
      <View
        style={{
          paddingHorizontal: 10,
          marginVertical: 10,
          flexDirection: 'row',
          //  justifyContent: 'space-between',
        }}
      >
        <ZText style={{ fontSize: 12, fontWeight: '600' }}>
          {item.EmployeeName}
        </ZText>
      </View>
    );
  };

  const PTW_Save = () => {
    if (ptwSelectedType.length === 0) {
      ZCommon.ShowSnack('Please Select PTW Type');
      return;
    }

    if (ptwCustomerName.length === 0) {
      ZCommon.ShowSnack('Please enter customer name');
      return;
    }

    if (ptwCustomerMob.length === 0) {
      ZCommon.ShowSnack('Please enter customer mobile no');
      return;
    }

    if (ptwEqu.length === 0) {
      ZCommon.ShowSnack('Please enter Equipment / System');
      return;
    }

    if (ptwFrom.length === 0 || ptwFrom === 'WP Permit from') {
      ZCommon.ShowSnack('Please select the WP Permit from date');
      return;
    }
    if (ptwTo.length === 0 || ptwTo === 'WP Permit to') {
      ZCommon.ShowSnack('Please select the WP Permit to date');
      return;
    }

    if (ptwLocation.length === 0) {
      ZCommon.ShowSnack('Please enter Location');
      return;
    }

    if (addedMember.length === 0) {
      ZCommon.ShowSnack('Please add Technician');
      return;
    }

    PTW_params = {
      WorkorderId: work_order_item.WOId,
      PermitTypeId: ptwSelectedType.Id,
      ContactName: ptwCustomerName,
      ContactNo: ptwCustomerMob,
      EquipmentsSystem: ptwEqu,
      WPApplicableFrom: ptwFrom,
      WPApplicableTo: ptwTo,
      TechnicianIds: TechnicianIds,
      Id: '0',
    };

    ZConsole('PTW_Save  ', PTW_params);
    StatusUpdate();
  };

  const VerifyWorkorder = async () => {
    ZCommon.ShowLoading(true);

    if (!offline) {
      const params = {
        WorkOrderId: work_order_item.WOId,
        ClientId: work_order_item.ClientId,
        ContracttId: work_order_item.ClientContractId,
      };
      ZConsole('Verify Work Order Data ', params);

      const response = await apiVerifyWorkorderCount(params);
      if (response && response?.Status === '1') {
        ZCommon.ShowSnack('Verification Workorder is Pending');
      }
      ZConsole('Verify Work Order ', response);
    }

    await HSECheckList();
  };

  const HSECheckList = async () => {
    setHseCheckList([]);

    if (offline) {
      try {
        var arr = fetchLocalWOMeta1('HSECHeckList', '', '');

        if (arr) {
          arr = arr.map(ele => {
            return { ...ele, CheckFlag: 'false' };
          });

          ZConsole('HSECHeckList arr', arr);
          HSEArray = arr;
          setHseCheckList(arr);
        } else {
          setIsCheckedHSE(true);
        }
      } catch (error) {
        ZConsole('loadEditingItems error', error);
      }

      ZCommon.ShowLoading(false);

      await PTWChecklist();

      return;
    }
    const params = {
      WorkOrderTypeId: work_order_item.WorkOrderTypeId,
      StatusId: StatusID,
      WOID: work_order_item.WOId,
    };

    ZConsole('HSE Check List Data ', params);

    const response = await apiHSECheckList(params);

    ZConsole('HSE Check List ', JSON.stringify(response));

    if (response && response.HSEChecklist?.GetHSEChecklist?.length) {
      var arr = response.HSEChecklist?.GetHSEChecklist;
      HSEArray = arr;
      if (arr) {
        arr = arr.map(ele => {
          return { ...ele, CheckFlag: 'false' };
        });
        setHseCheckList(arr);
      }
    } else {
      ZConsole('HSE Check List No data ');
      setIsCheckedHSE(true);
    }
    ZConsole('HSE Check List ', response);

    await PTWChecklist();
  };

  const PTWChecklist = async () => {
    setPtwCheckList([]);

    if (offline) {
      try {
        var arr = fetchLocalWOMeta1('PTWCheckList', '', '');
        if (arr) {
          arr = arr.map(ele => {
            return { ...ele, CheckFlag: 'false' };
          });
          ZConsole('PTWCheckList arr', arr);
          PTWArray = arr;
          setPtwCheckList(arr);
        } else {
          setIsCheckedPTW(true);
        }
      } catch (error) {
        ZConsole('loadEditingItems error', error);
      }

      return;
    }

    const params = {
      WorkOrderTypeId: work_order_item.WorkOrderTypeId,
      StatusId: StatusID,
      WorkOrderId: work_order_item.WOId,
      PTWId: work_order_item.WOId,
    };

    ZConsole('PTW Check List Data ', params);

    const response = await apiPTWChecklist(params);
    ZConsole('PTW Check List ', response);

    if (response.PTWChecklists[0]?.PTWChecklist?.length) {
      var arr = response.PTWChecklists[0]?.PTWChecklist;
      PTWArray = arr;
      if (arr) {
        arr = arr.map(ele => {
          return { ...ele, CheckFlag: 'false' };
        });
        setPtwCheckList(arr);
      }
    } else {
      ZConsole('PTW Check List No data');
      setIsCheckedPTW(true);
    }

    ZCommon.ShowLoading(false);
  };

  /* Check Box Handler HSE*/
  const handlePressHSE = () => {
    setIsCheckedHSE(!isCheckedHSE);

    ZConsole('HSEArray ', HSEArray);
    if (isCheckedHSE) {
      HSEArray = HSEArray.map(ele => {
        return { ...ele, CheckFlag: 'false' };
      });
    } else {
      HSEArray = HSEArray.map(ele => {
        return { ...ele, CheckFlag: 'true' };
      });
    }

    setHseCheckList(HSEArray);
    setListRawHSE(HSEArray);
  };

  /* Check Box Handler PTW*/
  const handlePressPTW = () => {
    setIsCheckedPTW(!isCheckedPTW);

    ZConsole('PTWArray ', PTWArray);
    if (isCheckedPTW) {
      PTWArray = PTWArray.map(ele => {
        return { ...ele, CheckFlag: 'false' };
      });
    } else {
      PTWArray = PTWArray.map(ele => {
        return { ...ele, CheckFlag: 'true' };
      });
    }

    setPtwCheckList(PTWArray);
    setListRawPTW(PTWArray);
  };

  const updateObject_HSE = (name, updatedObject) => {
    ZConsole('updatedObject ', updatedObject);
    const updateArray = hseCheckList.map(item => {
      if (item.Checklist === name) {
        return { ...item, ...updatedObject };
      }
      return item;
    });

    const ble = updateArray.findIndex(ele => ele.CheckFlag === 'false') < 0;
    setIsCheckedHSE(ble);

    setHseCheckList(updateArray);
    setListRawHSE(updateArray);
  };

  const updateObject_PTW = (name, updatedObject) => {
    const updateArray = ptwCheckList.map(item => {
      if (item.Description === name) {
        return { ...item, ...updatedObject };
      }
      return item;
    });

    const ble = updateArray.findIndex(ele => ele.CheckFlag === 'false') < 0;
    setIsCheckedPTW(ble);

    setPtwCheckList(updateArray);
    setListRawPTW(updateArray);
  };

  const renderHSECheck = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          item.CheckFlag === 'true'
            ? updateObject_HSE(item.Checklist, { CheckFlag: 'false' })
            : updateObject_HSE(item.Checklist, { CheckFlag: 'true' });
        }}
        style={{
          paddingVertical: 5,
          //   marginVertical: 15,
          flexDirection: 'row',
        }}
      >
        <Icon
          style={{ marginRight: 5 }}
          name={
            item.CheckFlag === 'true'
              ? 'checkbox-marked-outline'
              : 'checkbox-blank-outline'
          }
          size={25}
          color={item.CheckFlag === 'true' ? colors.button : colors.black}
        />

        {/*  <Ionicons
          style={{ marginRight: 5 }}
          name={
            item.CheckFlag === 'true'
              ? 'checkbox-marked-outline'
              : 'checkbox-blank-outline'
          }
          size={20}
          color={item.CheckFlag === 'true' ? colors.button : colors.black}
        /> */}
        <ZText style={{ fontSize: 13, fontWeight: '600' }}>
          {item.Checklist}
        </ZText>
      </TouchableOpacity>
    );
  };

  const renderPTWCheck = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          item.CheckFlag === 'true'
            ? updateObject_PTW(item.Description, { CheckFlag: 'false' })
            : updateObject_PTW(item.Description, { CheckFlag: 'true' });
        }}
        style={{
          paddingVertical: 5,
          //   marginVertical: 15,
          flexDirection: 'row',
        }}
      >
        <Icon
          style={{ marginRight: 5 }}
          name={
            item.CheckFlag === 'true'
              ? 'checkbox-marked-outline'
              : 'checkbox-blank-outline'
          }
          size={25}
          color={item.CheckFlag === 'true' ? colors.button : colors.black}
        />

        <ZText style={{ fontSize: 13, fontWeight: '600' }}>
          {item.Description}
        </ZText>
      </TouchableOpacity>
    );
  };

  const ClosingLoading = async () => {
    setshowPPMLoading(true);
    ZCommon.ShowLoading(false);
  };

  const onChangeSHDate = (event, selectedDate) => {
    const currentDate = selectedDate || selfHoldDate;
    setShowSHDate(Platform.OS === 'ios');

    let tempDate = new Date(currentDate);
    setSelfHoldDate(tempDate);
    ZConsole('Date Start', tempDate);

    selfHoleDate = moment(tempDate).format('yyyy-MM-DD');
    setSHDateEnable(true);
    setSHValueDate(moment(tempDate).format('DD-MMM-YYYY'));

    // If current end date is before new start date, update end date
    if (selfHoldEndDate < tempDate) {
      setSelfHoldEndDate(tempDate);
      selfHoleEndDate = moment(tempDate).format('yyyy-MM-DD');
      setSHEndDateEnable(true);
      setSHValueEndDate(moment(tempDate).format('DD-MMM-YYYY'));
    }
  };

  const onChangeSHEndDate = (event, selectedDate) => {
    const currentDate = selectedDate || selfHoldEndDate;
    setShowSHEndDate(Platform.OS === 'ios');

    let tempDate = new Date(currentDate);

    if (tempDate >= selfHoldDate) {
      setSelfHoldEndDate(tempDate);

      ZConsole('Date End', tempDate);

      selfHoleEndDate = moment(tempDate).format('yyyy-MM-DD');

      ZConsole('Self Hold Date ', selfHoleEndDate);

      setSHEndDateEnable(true);
      setSHValueEndDate(moment(tempDate).format('DD-MMM-YYYY'));
    }
  };

  const onChangeSHTime = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowSHTime(Platform.OS === 'ios');
    setSelfHoldTime(currentDate);
    //    setDate(currentDate);
    setSHTimeEnable(true);

    const select_time = currentDate.toLocaleString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });

    setSHValueTime(select_time);
  };

  /* ----------------Asset------------------ */
  const LoadAsset = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: work_order_item.AssetCode,
      TypeId: '2',
      //AssetCode: 'EDC-BU1000003',
    };
    ZConsole('load Asset', params);
    const response = await apiGetAssetDetails(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      ZConsole('asset_item', asset_item);

      props.navigation.navigate('Assetverification', {
        screen: 'assetVerifySubmitForm',
        params: {
          assetItem: asset_item,
          isEdit: '2',
          tagReplacement: false,
        },
      });
    } else {
      ZCommon.ShowSnack('Invalid Asset Code! Try again!');
    }
    ZCommon.ShowLoading(false);
  };

  // Assets By BaseUnit
  const AssetsByBaseUnit = async () => {
    ZCommon.ShowLoading(true);
    ZConsole('calling Asset List api');
    const params = {
      BaseUnitId: work_order_item.BaseUnitId,
    };

    const response = await apiAssetsByBaseUnit(params);
    if (response && response?.AssetDetails[0]?.Asset?.length) {
      const arr = response?.AssetDetails[0]?.Asset;
      setAssetList(arr);

      setshowAsset(true);
    } else {
      ZCommon.ShowSnack('No Data Found');
    }
    ZConsole('Asset List response ', response);
    ZCommon.ShowLoading(false);
  };

  const Seperaterline = () => {
    return (
      <View
        style={{
          height: 1,
          backgroundColor: 'lightgray',
          marginVertical: 12,
          marginHorizontal: -15,
        }}
      />
    );
  };

  const renderAssetList = ({ item }) => {
    const bl = selectedAsset.AssetCode === item.AssetCode;
    return (
      <TouchableOpacity
        onPress={() => {
          setSelectedAsset(item);
        }}
        style={{
          paddingHorizontal: 10,
          marginVertical: 5,
          flexDirection: 'row',
        }}
      >
        <View style={{ flex: 0.1 }}>
          <Ionicons
            style={{ marginRight: 10 }}
            name={bl ? 'radio-button-on-outline' : 'radio-button-off-outline'}
            size={20}
            color={bl ? colors.button : colors.black}
          />
        </View>

        <View style={{ flex: 1 }}>
          <ZText
            style={{
              color: 'silver',
              fontSize: 13,
              fontWeight: '500',
            }}
          >
            Name
          </ZText>
          <ZText
            bold
            style={{
              fontSize: 13,
            }}
          >
            {item.AssetName}
          </ZText>
          <ZText
            style={{
              color: 'silver',
              fontSize: 13,
              fontWeight: '500',
            }}
          >
            Asset Tag
          </ZText>
          <ZText
            bold
            style={{
              fontSize: 13,
            }}
          >
            {item.AssetTag}
          </ZText>
          <ZText
            style={{
              color: 'silver',
              fontSize: 13,
              fontWeight: '500',
            }}
          >
            Asset Code
          </ZText>
          <ZText
            bold
            style={{
              fontSize: 13,
            }}
          >
            {item.AssetCode}
          </ZText>
          <ZText
            style={{
              color: 'silver',
              fontSize: 13,
              fontWeight: '500',
            }}
          >
            Asset Categorization
          </ZText>
          <ZText
            bold
            style={{
              fontSize: 13,
            }}
          >
            {item.AssetCategorization}
          </ZText>
        </View>
      </TouchableOpacity>
    );
  };

  const AssetValidation = async () => {
    if (!selectedAsset.AssetCode) {
      ZCommon.ShowSnack('Select an Asset to Update..!');
      return;
    } else {
      await UpdateAssetInWO();
    }
  };

  // Update Assets
  const UpdateAssetInWO = async () => {
    ZCommon.ShowLoading(true);
    ZConsole('calling Updated Asset api');
    const params = {
      AssetId: selectedAsset.Id,
      WOId: work_order_item.WOId,
    };
    const response = await apiUpdateAssetInWO(params);
    if (response && response.AssetUpdateWO?.Status === 'true') {
      ZConsole('Asset List response ', response);
      work_order_item.Asset =
        selectedAsset.AssetCode + ' - ' + selectedAsset.AssetName;
      work_order_item.AssetId = selectedAsset.Id;
      work_order_item.AssetCode = selectedAsset.AssetCode;
      work_order_item.AssetTag = selectedAsset.AssetTag;

      const asset_details = {
        AssetId: selectedAsset.Id,
        AssetCode: selectedAsset.AssetCode,
        AssetName: selectedAsset.AssetName,
        AssetTag: selectedAsset.AssetTag,
      };
      AsyncStorage.setItem('AssetAdded', '1');
      AsyncStorage.setItem('AssetDetails', JSON.stringify(asset_details));

      setAssetName(selectedAsset.AssetCode + ' - ' + selectedAsset.AssetName);
      setSubmitEnable(false);
      ZCommon.ShowSnack('Asset Updated Successfully');
    } else {
      ZCommon.ShowSnack('Asset not updated..!');
    }
    ZCommon.ShowLoading(false);
    setshowAsset(false);
  };

  // Validate BaseUnit Asset
  const ValidateBaseUnitAsset = async code => {
    ZCommon.ShowLoading(true);
    ZConsole('calling Validate BaseUnit api');
    const params = {
      BaseUnitId: work_order_item.BaseUnitId,
      AssetBarcode: code,
    };

    ZConsole('ValidateBaseUnitAsset ', params);
    const response = await apiValidateBaseUnitAsset(params);
    if (response && response?.AssetDetails[0]?.Asset.length) {
      if (response?.AssetDetails[0]?.Asset[0].Status === 'True') {
        ID = response.AssetDetails[0].Asset[0].AssetId;
        AssetCode = response.AssetDetails[0].Asset[0].AssetCode;
        AssetName = response.AssetDetails[0].Asset[0].AssetName;
        AssetTag = response.AssetDetails[0].Asset[0].AssetTagCode;
        await UpdateAsset(ID, AssetCode, AssetName, AssetTag);
      } else {
        ZCommon.ShowSnack(response?.AssetDetails[0]?.Asset[0].Status);
      }
    }
    ZConsole('Validate BaseUnit Asset response ', response);
    ZCommon.ShowLoading(false);
  };

  const UpdateAsset = async (ID, AssetCode, AssetName, AssetTag) => {
    const asset_params = {
      AssetId: ID,
      WOId: work_order_item.WOId,
    };
    ZConsole('apiUpdateAssetInWO ', asset_params);

    const response_asset = await apiUpdateAssetInWO(asset_params);
    ZConsole('apiUpdateAssetInWO response_asset ', response_asset);
    if (response_asset.AssetUpdateWO?.Status === 'true') {
      work_order_item.Asset = AssetCode + ' - ' + AssetName;
      work_order_item.AssetId = ID;
      work_order_item.AssetCode = AssetCode;
      work_order_item.AssetTag = AssetTag;
      const asset_details = {
        AssetId: ID,
        AssetCode: AssetCode,
        AssetName: AssetName,
        AssetTag: AssetTag,
      };
      AsyncStorage.setItem('AssetAdded', '1');
      AsyncStorage.setItem('AssetDetails', JSON.stringify(asset_details));

      setAssetName(work_order_item.Asset);
      setSubmitEnable(false);
      ZCommon.ShowSnack('Asset Updated Successfully');
    }
  };

  /* --------------------------------- */

  const onChangeSHEndTime = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowSHEndTime(Platform.OS === 'ios');
    setSelfHoldEndTime(currentDate);
    // setDate(currentDate);
    setSHEndTimeEnable(true);
    const select_end_time = currentDate.toLocaleString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });

    setSHValueEndTime(select_end_time);
  };

  const LoadFunction = async () => {
    const params = {};
    const response = await apiGetFunctionalStatusList(params);
    if (response) {
      const arr = response.FunctionalStatusList[0].FunctionalStatus;
      setService(arr);
    }
  };

  const LoadCondition = async () => {
    const params = {};
    const response = await apiGetAssetConditionList(params);
    if (response) {
      const arr = response.AssetConditionList[0].AssetCondition;
      setConditionStatus(arr);
    }
  };

  const UpdateAssetFMC = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
      AssetId: work_order_item.AssetId,
      FunctionalStatusId: serviceType.ID,
      AssetConditionId: conditionType.Id,
    };
    const response = await apiUpdateAssetContionsFMC(params);
    if (response.UpdateAssetConditionAndFunctionalStatus[0]?.Id) {
      setshowAssetFunctional(false);
      setShowComplete(true);
    }
  };

  useEffect(() => {
    // Subscribe to network state updates
    const unsubscribe = NetInfo.addEventListener(state => {
      // setIsConnected(state.isConnected);
      ZConsole('NetInfo', state.isConnected);
      if (state.isConnected === false) {
        setshowPPMLoading(false);
        setShowStatus(false);
        ZCommon.ShowLoading(false);
      }
    });

    return () => {
      // Unsubscribe to prevent memory leaks
      unsubscribe();
    };
  }, []);

  React.useEffect(() => {
    const willFocusSubscription = navigation.addListener('focus', () => {
      if (Config.CompanyType === 'FMD') {
        if (NewRequest.isEnabled) {
          setReportedBy([NewRequest.ReportedBy]);
          setSelectedReportedBy(NewRequest.ReportedBy);
        }
      }
    });
    return willFocusSubscription;
  }, [navigation]);

  useEffect(() => {
    ZConsole('StatusID current Status ', StatusID);
  }, [StatusID]);

  React.useEffect(() => {
    const handleDeepLink = ({ url }) => {
      ZConsole('🔗 Deep link received: from Change status', url);
      try {
        const parsedUrl = new URL(url);
        const params = Object.fromEntries(parsedUrl.searchParams.entries());
        ZConsole('📦 Parsed params: from Change status', params);
        const payloadString = params.payload;
        const beaconArray = JSON.parse(payloadString);

        ZConsole(beaconArray);
        BeaconFliter(beaconArray);
      } catch (e) {
        ZConsole('Invalid URL:', e);
      }
    };

    Linking.getInitialURL().then(url => {
      if (url) handleDeepLink({ url });
    });

    const sub = Linking.addEventListener('url', handleDeepLink);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    ZConsole('WO Change Status  ', work_order_item);
    StatusID = work_order_item.StatusId;
    TypeId = work_order_item.TypeId;
    SkipOption = false;
    signTechString = '';

    Config.isPhotoRestricted
      ? setIsPhoto(true)
      : work_order_item.isPhotoRestricted
      ? setIsPhoto(true)
      : setIsPhoto(false);

    ZConsole(' Config.isPhotoRestricted ', Config.isPhotoRestricted);
    ZConsole(
      ' work_order_item.isPhotoRestricted ',
      work_order_item.isPhotoRestricted,
    );

    ZConsole('Current Status ', StatusID);
    ZConsole('DeviceName ', StatusID);
    ZConsole('From Screen From Status', fromScreen);

    ZConsole(typeof StatusID);
    img_count_uploaded = 0;
    if (StatusID === '402') {
      StatusID = '3';
      Status = 'site attended';
      // setDescription('Customer not available.')
    } else {
      Status = work_order_item.Status;
      StatusID = work_order_item.StatusId;
    }

    if (work_order_item.RCAApplicability === '2') {
      setisRCA(true);
    }

    ZConsole('Current Status New ', StatusID);
    // Base on the WO type for the soucre Id
    for (let i = 0; i < arrWOType.length; i++) {
      if (arrWOType[i].woType === work_order_item.WorkorderType) {
        TypeOfWorkOrder = arrWOType[i].value;
      }
    }

    loadWOStatusList();
    LoadFunction();
    LoadCondition();
  }, []);

  try {
    return (
      <Provider>
        {/*    {isConnected ? null
          :
          ClosingLoading()
        } */}
        {!scan && (
          <View style={{ flex: 1, backgroundColor: colors.mainBackground }}>
            <ScrollView
              keyboardShouldPersistTaps={'handled'}
              scrollEnabled={scrollEnabledFrom}
              nestedScrollEnabled={true}
              contentContainerStyle={{ flexGrow: 1 }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: 15,
                  paddingVertical: 15,
                  backgroundColor: '#F4F8FB',
                }}
              >
                <ZText style={{ fontSize: 12 }}>Current Status</ZText>
                <ZText
                  style={{
                    fontSize: 12,
                    color: '#FFAB00',
                    textTransform: 'uppercase',
                  }}
                >
                  {Status}
                </ZText>
              </View>

              <View style={{ paddingHorizontal: 15, marginTop: 10 }}>
                <ZFormField
                  label={'Change Status'}
                  mandatory={true}
                  valueField={
                    <Dropdown
                      selectedTextStyle={{
                        color: colors.black,
                        fontFamily: Config.font.regular,
                      }}
                      style={styles.dropdown}
                      search
                      disable={IsEnableStatus}
                      data={status}
                      searchField={'Status'}
                      labelField="Status"
                      inputSearchStyle={{
                        color: colors.text1,
                        fontFamily: Config.font.regular,
                      }}
                      valueField="Id"
                      placeholder={'Select Status'}
                      placeholderStyle={styles.placeholderStyles}
                      itemTextStyle={{
                        color: colors.black,
                        fontFamily: Config.font.regular,
                      }}
                      searchPlaceholder="Search..."
                      value={selected.Id}
                      onChange={item => {
                        StatusID = item.Id;
                        Status = item.Status;
                        IsScanRequired = item.IsScanRequired;
                        NoofMandatoryPhotosApp = item.NoofMandatoryPhotosApp;

                        ZConsole(typeof StatusID);
                        ZConsole('Selected Status ', StatusID);
                        ZConsole(
                          'parseInt(NoofMandatoryPhotosApp) ',
                          parseInt(NoofMandatoryPhotosApp),
                        );
                        ZConsole('IsScanRequired ', IsScanRequired);
                        setSelected(item);

                        if (StatusID === '401') {
                          if (offline) {
                            ZCommon.ShowSnack(
                              'This functionality only available in online !',
                            );
                          } else {
                            setShowRCInfo(true);
                          }

                          return;
                        }

                        if (StatusID === '90') {
                          if (offline) {
                            ZCommon.ShowSnack(
                              'This functionality only available in online !',
                            );
                          }
                          return;
                        }

                        if (StatusID === '5') {
                          setIsHoldReason(true);
                          loadStatusReason(StatusID);
                        } else {
                          setIsHoldReason(false);
                        }

                        if (StatusID === '908') {
                          setIsSelfHold(true);
                        } else {
                          selfHoleDate = '';
                          selfHoleEndDate = '';
                          setIsSelfHold(false);
                          setSHValueDate('Pick Date');
                          setSHValueTime('Pick Time');
                          setSHDateEnable(false);
                          setSHTimeEnable(false);
                          setSHValueEndDate('Pick Date');
                          setSHValueEndTime('Pick Time');
                          setSHEndDateEnable(false);
                          setSHEndTimeEnable(false);
                        }

                        if (StatusID === '7') {
                          setDescription('Completed');
                        } else if (StatusID === '17') {
                          setDescription('Work Started');
                        } else {
                          setDescription('');
                        }

                        if (StatusID === '7') {
                          setIsCheckedTech(true);

                          HSECheckList();
                          if (work_order_item.IsBasedWOId === '2') {
                            !isNullOrEmpty(assetName)
                              ? setSubmitEnable(false)
                              : (setSubmitEnable(true),
                                ZCommon.ShowSnack(
                                  'Asset is mandatory for this workorder',
                                ));
                          }

                          if (
                            work_order_item.RCAApplicability === '1' ||
                            work_order_item.RCAApplicability === '2'
                          ) {
                            setIsRootCause(true);
                            loadRootCause();
                          }
                        } else {
                          setIsCheckedTech(false);
                          setIsRootCause(false);
                          setSubmitEnable(false);
                        }

                        if (StatusID === '17') {
                          setDescription('Work Started');
                          VerifyWorkorder();

                          return;
                        } else {
                          setDescription('');
                        }
                        if (
                          Zbox.WorkOrder === 'PPM' ||
                          Zbox.WorkOrder === 'SS'
                        ) {
                          if (StatusID === '7') {
                            PTWChecklist();

                            if (offline) {
                              return;
                            }

                            if (IsScanRequired === 'True') {
                              if (TypeId === Config.userInfo.BeaconTypeId) {
                                BeaconCall();
                              } else if (
                                TypeId === Config.userInfo.BarCodeTypeId
                              ) {
                                IsScanFrom = '2';
                                setScan(true);
                                setResult();
                              } else if (TypeId === Config.userInfo.QRTypeId) {
                                IsScanFrom = '2';
                                setScan(true);
                                setResult();
                              } else if (
                                TypeId === Config.userInfo.RFIDTypeId
                              ) {
                              }
                            } else {
                              ZConsole('Scan No Need..!');
                            }
                          }
                        }
                      }}
                    />
                  }
                />

                {isSelfHold ? (
                  <>
                    <ZFormField
                      label={'Appointment Date and Time'}
                      mandatory={true}
                      mb={5}
                      valueField={
                        <View
                          style={{
                            flexDirection: 'row',
                            //  justifyContent: "space-between",
                          }}
                        >
                          <TouchableOpacity
                            onPress={() => setShowSHDate(true)}
                            style={{
                              flex: 1,
                              alignItems: 'center',
                              //justifyContent:'center',
                              flexDirection: 'row',
                              height: 45,
                              backgroundColor: colors.textbackgroundclr,
                              borderWidth: 1,
                              borderColor: colors.borderclr,
                              borderRadius: 5,
                              color: colors.black,
                              //   marginTop: 10,
                              paddingVertical: 5,
                              paddingHorizontal: 5,
                              marginRight: 5,
                            }}
                          >
                            <Ionicons
                              name="calendar-outline"
                              size={25}
                              color={colors.button}
                            />
                            <ZText
                              style={{
                                fontSize: 12,
                                fontFamily: Config.font.regular,

                                paddingLeft: 10,
                                color: SHDateEnable
                                  ? colors.black
                                  : colors.text2,
                              }}
                            >
                              {SHValueDate}
                            </ZText>
                          </TouchableOpacity>

                          <TouchableOpacity
                            onPress={() => setShowSHTime(true)}
                            style={{
                              flex: 1,
                              alignItems: 'center',
                              //justifyContent:'center',
                              flexDirection: 'row',
                              height: 45,
                              backgroundColor: colors.textbackgroundclr,
                              borderWidth: 1,
                              borderColor: colors.borderclr,
                              borderRadius: 5,
                              color: colors.black,
                              //   marginTop: 10,
                              paddingVertical: 5,
                              paddingHorizontal: 5,
                            }}
                          >
                            <Ionicons
                              name="time-outline"
                              size={25}
                              color={colors.button}
                            />
                            <ZText
                              style={{
                                fontSize: 12,
                                fontFamily: Config.font.regular,

                                paddingLeft: 10,
                                color: SHTimeEnable
                                  ? colors.black
                                  : colors.text2,
                              }}
                            >
                              {SHValueTime}
                            </ZText>
                          </TouchableOpacity>
                        </View>
                      }
                    />

                    {showSHDate && (
                      <DateTimePicker
                        value={selfHoldDate}
                        mode={modeDate}
                        display="default"
                        minimumDate={new Date()}
                        onChange={onChangeSHDate}
                      />
                    )}

                    {showSHTime && (
                      <DateTimePicker
                        value={selfHoldTime}
                        mode={modetime}
                        is24Hour={true}
                        display="default"
                        onChange={onChangeSHTime}
                      />
                    )}

                    <ZFormField
                      label={'End Date and Time'}
                      mandatory={true}
                      mb={5}
                      valueField={
                        <View
                          style={{
                            flexDirection: 'row',
                            //  justifyContent: "space-between",
                          }}
                        >
                          <TouchableOpacity
                            onPress={() => setShowSHEndDate(true)}
                            style={{
                              flex: 1,
                              alignItems: 'center',
                              //justifyContent:'center',
                              flexDirection: 'row',
                              height: 45,
                              backgroundColor: colors.textbackgroundclr,
                              borderWidth: 1,
                              borderColor: colors.borderclr,
                              borderRadius: 5,
                              color: colors.black,
                              // marginTop: 10,
                              paddingVertical: 5,
                              paddingHorizontal: 5,
                              marginRight: 5,
                            }}
                          >
                            <Ionicons
                              name="calendar-outline"
                              size={25}
                              color={colors.button}
                            />
                            <ZText
                              style={{
                                fontSize: 12,
                                fontFamily: Config.font.regular,

                                paddingLeft: 10,
                                color: SHEndDateEnable
                                  ? colors.black
                                  : colors.text2,
                              }}
                            >
                              {SHValueEndDate}
                            </ZText>
                          </TouchableOpacity>

                          <TouchableOpacity
                            onPress={() => setShowSHEndTime(true)}
                            style={{
                              flex: 1,
                              alignItems: 'center',
                              //justifyContent:'center',
                              flexDirection: 'row',
                              height: 45,
                              backgroundColor: colors.textbackgroundclr,
                              borderWidth: 1,
                              borderColor: colors.borderclr,
                              borderRadius: 5,
                              color: colors.black,
                              // marginTop: 10,
                              paddingVertical: 5,
                              paddingHorizontal: 5,
                            }}
                          >
                            <Ionicons
                              name="time-outline"
                              size={25}
                              color={colors.button}
                            />
                            <ZText
                              style={{
                                fontSize: 12,
                                fontFamily: Config.font.regular,

                                paddingLeft: 10,
                                color: SHEndTimeEnable
                                  ? colors.black
                                  : colors.text2,
                              }}
                            >
                              {SHValueEndTime}
                            </ZText>
                          </TouchableOpacity>
                        </View>
                      }
                    />
                  </>
                ) : null}

                {showSHEndDate && (
                  <DateTimePicker
                    value={selfHoldEndDate}
                    mode={modeDate}
                    display="default"
                    minimumDate={selfHoldDate}
                    onChange={onChangeSHEndDate}
                  />
                )}

                {showSHEndTime && (
                  <DateTimePicker
                    value={selfHoldEndTime}
                    mode={modetime}
                    is24Hour={true}
                    display="default"
                    onChange={onChangeSHEndTime}
                  />
                )}

                {isHoldReason ? (
                  <ZFormField
                    label={'Reason for Change'}
                    mandatory={true}
                    valueField={
                      <Dropdown
                        selectedTextStyle={{
                          color: colors.black,
                          fontFamily: Config.font.regular,
                        }}
                        style={styles.dropdown}
                        search={false}
                        data={listHoldReason}
                        searchField={'reason'}
                        inputSearchStyle={{
                          color: colors.text1,
                          fontFamily: Config.font.regular,
                        }}
                        labelField="reason"
                        valueField="id"
                        placeholder={'Select Reason for Change'}
                        placeholderStyle={styles.placeholderStyles}
                        itemTextStyle={{
                          color: colors.black,
                          fontFamily: Config.font.regular,
                        }}
                        searchPlaceholder="Search..."
                        value={selectHoldReason.id}
                        onChange={item => {
                          ZConsole('Selected Item ', item);
                          setSelectHoldReason(item);
                        }}
                      />
                    }
                  />
                ) : null}

                <ZFldTextBox2
                  style={{
                    backgroundColor: colors.textbackgroundclr,
                    color: colors.text1,
                  }}
                  label={'Description'}
                  mandatory={true}
                  onChangeText={setDescription}
                  value={description}
                  placeholder={'Type Description'}
                />

                {/* Root Cause and Resolution */}
                {isRootCause ? (
                  <>
                    <ZFormField
                      mt={10}
                      label={'Root Cause'}
                      mandatory={isRCA}
                      valueField={
                        <Dropdown
                          selectedTextStyle={{
                            color: colors.black,
                            fontFamily: Config.font.regular,
                          }}
                          style={styles.dropdown2}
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
                          searchField={'Cause'}
                          labelField="Cause"
                          valueField="Id"
                          placeholder={'Select Root Cause'}
                          data={rootCauseList}
                          value={selectRootCause}
                          onChange={item => {
                            setSelectRootCause(item);
                            loadResolution(item.Id);
                          }}
                        />
                      }
                    />

                    <ZFldTextBox2
                      mt={10}
                      style={{ backgroundColor: colors.textbackgroundclr }}
                      label={'Root Cause Remarks'}
                      mandatory={isRCA}
                      onChangeText={setDescriptionRoot}
                      value={descriptionRoot}
                      placeholder={'Type Root Cause Remarks'}
                    />

                    <ZFormField
                      mt={10}
                      label={'Resolution'}
                      mandatory={isRCA}
                      valueField={
                        <Dropdown
                          selectedTextStyle={{
                            color: colors.black,
                            fontFamily: Config.font.regular,
                          }}
                          style={styles.dropdown2}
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
                          searchField={'Resolution'}
                          labelField="Resolution"
                          valueField="Id"
                          placeholder={'Select Resolution'}
                          data={resolutionList}
                          value={selectResolution}
                          onChange={item => {
                            setSelectResolution(item);
                          }}
                        />
                      }
                    />

                    <ZFldTextBox2
                      mt={10}
                      style={{ backgroundColor: colors.textbackgroundclr }}
                      label={'Resolution Remarks'}
                      mandatory={isRCA}
                      onChangeText={setDescriptionResolution}
                      value={descriptionResolution}
                      placeholder={'Type Resolution Remarks'}
                    />
                  </>
                ) : null}

                {work_order_item.IsTechnicianSignature ? (
                  isCheckedTech ? (
                    <TouchableOpacity
                      style={{
                        backgroundColor: 'transparent',
                        padding: 5,
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginTop: 10,
                        justifyContent: 'space-between',
                      }}
                      onPress={() => {
                        setshowTechModel(true);
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 16,

                          color: colors.button,
                        }}
                      >
                        Add Technician Signature
                        <ZText style={{ color: colors.red, marginLeft: 3 }}>
                          *
                        </ZText>
                      </ZText>
                      {isTech ? (
                        <Icon
                          style={{ marginRight: 5 }}
                          name={'checkbox-marked-outline'}
                          size={20}
                          color={colors.green}
                        />
                      ) : null}
                    </TouchableOpacity>
                  ) : null
                ) : null}

                {StatusID === '7' && work_order_item.IsBasedWOId === '2' ? (
                  <View
                    pointerEvents={offline ? 'none' : 'auto'}
                    style={{
                      flexDirection: 'row',
                      paddingHorizontal: 10,
                      paddingVertical: 10,
                      borderWidth: 1,
                      borderStyle: 'dashed',
                      borderColor: colors.button,
                      marginVertical: 10,
                      borderRadius: 5,
                    }}
                  >
                    <TouchableOpacity
                      disabled={work_order_item.isEnableWO}
                      style={{
                        flex: 1,
                        paddingVertical: 5,
                        opacity: work_order_item.isEnableWO ? 0.5 : 1,
                      }}
                      onPress={() => {
                        if (!isNullOrEmpty(assetName)) {
                          LoadAsset();
                        } else {
                          ZCommon.ShowSnack('No Asset Linked');
                        }
                      }}
                    >
                      <ZText
                        bold
                        style={{
                          fontSize: 12,
                          textDecorationLine: offline
                            ? 'none'
                            : !isNullOrEmpty(assetName)
                            ? 'underline'
                            : 'none',
                          color: !isNullOrEmpty(assetName)
                            ? colors.button
                            : colors.black,
                        }}
                      >
                        {!isNullOrEmpty(assetName)
                          ? assetName
                          : 'No Asset Linked'}
                      </ZText>
                    </TouchableOpacity>

                    <View
                      style={{
                        flexDirection: 'row',
                        flex: 0.3,
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <TouchableOpacity
                        disabled={work_order_item.isEnableWO}
                        style={{
                          padding: 5,
                          borderWidth: 1,
                          borderColor: colors.borderclr,
                          borderRadius: 5,
                          alignItems: 'center',
                          justifyContent: 'center',
                          opacity: work_order_item.isEnableWO ? 0.5 : 1,
                        }}
                        onPress={() => {
                          IsScanFrom = '1';
                          setScan(true);
                          setResult();
                        }}
                      >
                        <Ionicons
                          name="qr-code-outline"
                          size={25}
                          color={offline ? colors.offline : colors.button}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        disabled={work_order_item.isEnableWO}
                        style={{
                          padding: 5,
                          borderWidth: 1,
                          borderColor: colors.borderclr,
                          borderRadius: 5,
                          marginLeft: 10,
                          alignItems: 'center',
                          justifyContent: 'center',
                          opacity: work_order_item.isEnableWO ? 0.5 : 1,
                        }}
                        onPress={async () => {
                          await AssetsByBaseUnit();
                        }}
                      >
                        <Ionicons
                          name="list-outline"
                          size={25}
                          color={offline ? colors.offline : colors.button}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : null}

                {/*       {isCheckedTech ? (
                  <>
                    <ZText
                      style={{
                        fontSize: 16,
                        marginTop: 10,
                        // color: colors.text1,
                        //width: '70%',
                      }}
                    >
                      Technician Signature
                      <ZText style={{ color: colors.red, marginLeft: 3 }}>
                        *
                      </ZText>
                    </ZText>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginVertical: 10,
                        // paddingHorizontal: 15,
                      }}
                    >
                      <View
                        style={{
                          borderRadius: 4,
                          borderWidth: 2,
                          borderColor: colors.fldBorder,
                          height: 140,
                          width: '100%',
                        }}
                      >
                        <SignatureScreens
                         backgroundColor="#ffffff" 
                          ref={refTech}
                          onBegin={() => setScrollEnabledFrom(false)}
                          onEnd={() => {
                            setScrollEnabledFrom(true)
                            SignatureTechStatus = 1
                            refTech.current.readSignature()
                          }}
                          onOK={handleOKTech}
                          webStyle={style}
                        />
                      </View>
                    </View>
                  </>
                ) : null} */}
                {StatusID === '401' && !offline ? (
                  <View>
                    <View style={{ flexDirection: 'row', marginVertical: 10 }}>
                      <ZText
                        style={{
                          flex: 1,
                          //  color: colors.black,
                          fontSize: 16,
                          fontWeight: 'bold',
                        }}
                      >
                        Rate card Items*
                      </ZText>
                      <TouchableOpacity
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                        }}
                        onPress={() => {
                          setShowRCIAdd(!showRCIAdd);
                          RCCategory();
                        }}
                      >
                        <Ionicons
                          name={'add-outline'}
                          size={25}
                          color={colors.button}
                        />
                        <ZText
                          style={{
                            color: colors.button,
                            fontSize: 16,
                            fontWeight: 'bold',
                            marginLeft: 5,
                          }}
                        >
                          Add
                        </ZText>
                      </TouchableOpacity>
                    </View>

                    <ZText
                      style={{
                        flex: 1,
                        color: colors.button,
                        fontSize: 12,
                        // marginBottom: 10,
                        // fontWeight: 'bold',
                      }}
                    >
                      Total AED {rateCardTotal} (VAT Inclusive)
                    </ZText>

                    {work_order_item.IsEOL === 'YES' ? (
                      rateCardTotal ? (
                        <View>
                          <ZText
                            style={{
                              flex: 1,
                              // color: colors.black,
                              fontSize: 12,
                              paddingVertical: 5,
                            }}
                          >
                            Tenant Payable AED. {rateTenant}
                          </ZText>
                          <ZText
                            style={{
                              flex: 1,
                              // color: colors.black,
                              fontSize: 12,
                            }}
                          >
                            Customer Payable AED. {rateCustomer}
                          </ZText>
                        </View>
                      ) : null
                    ) : null}

                    <FlatList
                      data={rateCardList}
                      renderItem={renderRateCard}
                      keyExtractor={(item, index) => ' ' + index}
                    />
                  </View>
                ) : null}

                {/*   <ZText
              style={{
                color: colors.black,
                fontSize: 16,
                fontWeight: 'bold',
                marginTop: 10,
              }}
            >
              {`Photos / Videos (${imgList?.length || 0})`}
            </ZText>
 */}

                {hseCheckList.length > 0 ? (
                  <View>
                    <View style={{ paddingVertical: 10 }}>
                      <ZText
                        style={{
                          // color: colors.black,
                          fontSize: 16,
                          fontWeight: 'bold',
                          marginTop: 10,
                          marginBottom: 5,
                        }}
                      >
                        {`HSE Tasks (${hseCheckList?.length || 0})`}
                      </ZText>
                      <TouchableOpacity
                        style={{ paddingVertical: 5 }}
                        onPress={handlePressHSE}
                      >
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                          }}
                        >
                          <Icon
                            name={
                              isCheckedHSE
                                ? 'checkbox-marked-outline'
                                : 'checkbox-blank-outline'
                            }
                            size={25}
                            color={isCheckedHSE ? colors.button : colors.black}
                          />
                          <ZText
                            color2="t2"
                            style={{
                              fontSize: 13,
                              fontWeight: '400',
                              paddingLeft: 10,
                              // color: colors.black
                            }}
                          >
                            Select All
                          </ZText>
                        </View>
                      </TouchableOpacity>
                    </View>

                    <FlatList
                      data={hseCheckList}
                      renderItem={renderHSECheck}
                      keyExtractor={(item, index) => '' + index}
                    />
                  </View>
                ) : null}

                {ptwCheckList.length > 0 ? (
                  <View>
                    <View style={{ paddingVertical: 10 }}>
                      <ZText
                        style={{
                          // color: colors.black,
                          fontSize: 16,
                          fontWeight: 'bold',
                          marginTop: 10,
                          marginBottom: 5,
                        }}
                      >
                        {`PTW Tasks (${ptwCheckList?.length || 0})`}
                      </ZText>
                      <TouchableOpacity
                        style={{ paddingVertical: 5 }}
                        onPress={handlePressPTW}
                      >
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                          }}
                        >
                          <Icon
                            name={
                              isCheckedPTW
                                ? 'checkbox-marked-outline'
                                : 'checkbox-blank-outline'
                            }
                            size={25}
                            color={isCheckedPTW ? colors.button : colors.black}
                          />
                          <ZText
                            color2="t2"
                            style={{
                              fontSize: 13,
                              fontWeight: '400',
                              paddingLeft: 10,
                              // color: colors.black
                            }}
                          >
                            Select All
                          </ZText>
                        </View>
                      </TouchableOpacity>
                    </View>

                    <FlatList
                      data={ptwCheckList}
                      renderItem={renderPTWCheck}
                      keyExtractor={(item, index) => '' + index}
                    />
                  </View>
                ) : null}

                <View>
                  <ZText
                    style={{
                      // color: colors.black,
                      fontSize: 16,
                      fontWeight: 'bold',
                      marginTop: 10,
                      fontFamily: Config.font.regular,
                      opacity: IsPhoto ? 0.5 : 1,
                    }}
                  >
                    {`Photos (${photosList?.length || 0})`}

                    {!IsPhoto ? (
                      <ZText style={{ color: colors.red, marginLeft: 3 }}>
                        *
                      </ZText>
                    ) : null}
                  </ZText>
                  <ZPhotos
                    // rawdata={imgList}
                    rawdata={photosList}
                    //  getImageList={null}
                    OnPhotoPress={PhotoView}
                    enableClose={StatusID === '401' ? false : true}
                    OnDelectPress={deleteAlert}
                  />
                  <TouchableOpacity
                    disabled={IsPhoto}
                    onPress={() => openCamera()}
                    style={{
                      borderWidth: 1,
                      opacity: IsPhoto ? 0.5 : 1,
                      borderStyle: 'dashed',
                      borderColor: colors.button,
                      paddingVertical: 20,
                      marginVertical: 20,
                      borderRadius: 5,
                      alignItems: 'center',
                    }}
                  >
                    <Ionicons
                      name="camera-outline"
                      size={30}
                      color={colors.button}
                    />
                    <ZText
                      style={{
                        paddingVertical: 10,
                        // color: colors.black,
                        fontWeight: 'bold',
                      }}
                    >
                      Add new photo
                    </ZText>
                    <ZText
                      color2="t2"
                      style={{
                        //color: 'gray',
                        fontSize: 10,
                      }}
                    >
                      Click thumbnail to view photo
                    </ZText>
                  </TouchableOpacity>
                </View>

                <View>
                  <ZText
                    style={{
                      //  color: colors.black,
                      fontSize: 16,
                      fontWeight: 'bold',
                      marginTop: 10,
                      opacity: IsPhoto ? 0.5 : 1,
                    }}
                  >
                    {`Videos (${videosList?.length || 0})`}
                    {/*  <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText> */}
                  </ZText>
                  <ZPhotos
                    // rawdata={imgList}
                    rawdata={videosList}
                    //  getImageList={null}
                    OnPhotoPress={VideoView}
                    enableClose={StatusID === '401' ? false : true}
                    OnDelectPress={deleteAlert}
                  />
                  <TouchableOpacity
                    onPress={() => openVideo()}
                    disabled={IsPhoto}
                    style={{
                      borderWidth: 1,
                      borderStyle: 'dashed',
                      opacity: IsPhoto ? 0.5 : 1,
                      borderColor: colors.button,
                      paddingVertical: 20,
                      marginVertical: 20,
                      borderRadius: 5,
                      alignItems: 'center',
                    }}
                  >
                    <Ionicons
                      name="videocam-outline"
                      size={30}
                      color={colors.button}
                    />
                    <ZText
                      style={{
                        paddingVertical: 10,
                        // color: colors.black,
                        fontWeight: 'bold',
                      }}
                    >
                      Add new video
                    </ZText>
                    <ZText
                      color2="t2"
                      style={{
                        //color: 'gray',
                        fontSize: 10,
                      }}
                    >
                      Click thumbnail to view video
                    </ZText>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
            <SeperatorLine
              style={{ marginHorizontal: -15, marginVertical: 10 }}
            />
            <View style={{ paddingBottom: insets.bottom }}>
              <ZAppButton
                disabled={submitEnable}
                style={{
                  marginVertical: 10,
                  marginHorizontal: 15,
                  backgroundColor: submitEnable ? colors.gray : colors.button,
                }}
                caption={'Submit'}
                //     onPress={() => submitMedia()}
                //onPress={() => StatusUpdate()}
                onPress={() => Vaildation()}
                //  onPress={() => QuotationCall()}
                // onPress={() => setshowPPMLoading(true)}
              />
            </View>

            <Portal>
              {/* Qutotation Info */}
              <Modal
                style={{ justifyContent: 'flex-end' }}
                visible={showQutoInfo}
              >
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 20,
                    paddingHorizontal: 10,
                    borderTopRightRadius: 20,
                    borderTopLeftRadius: 20,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <View
                    style={{
                      justifyContent: 'center',
                      alignItems: 'center',
                      flexDirection: 'row',
                    }}
                  >
                    <ZText
                      style={{
                        fontSize: 18,
                        fontWeight: '600',
                        marginVertical: 10,
                        marginRight: 15,
                      }}
                    >
                      Warning
                    </ZText>
                    <Ionicons name="warning-outline" size={25} color={'red'} />
                  </View>

                  <ZText
                    style={{
                      fontSize: 16,
                      fontWeight: '600',
                      marginVertical: 5,
                      fontWeight: 'bold',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    Do you want to delete the quotation that is currently in
                    Draft and create a new one
                  </ZText>

                  <View
                    style={{
                      height: 1,
                      backgroundColor: 'lightgray',
                      marginVertical: 10,
                    }}
                  />

                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-around',
                    }}
                  >
                    <ZAppButton
                      style={{ width: '40%', marginRight: 10 }}
                      caption={'No'}
                      onPress={() => IsQWONo()}
                    />
                    <ZAppButton
                      style={{ width: '40%' }}
                      caption={'Yes'}
                      onPress={() => IsQWOYes()}
                    />
                  </View>
                </View>
              </Modal>

              {/* Qutotation Save Info */}
              <Modal
                style={{ justifyContent: 'flex-end' }}
                visible={showSaveQutoInfon}
              >
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 20,
                    paddingHorizontal: 10,
                    borderTopRightRadius: 20,
                    borderTopLeftRadius: 20,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <View
                    style={{
                      justifyContent: 'center',
                      alignItems: 'center',
                      flexDirection: 'row',
                    }}
                  >
                    <ZText
                      style={{
                        fontSize: 18,
                        fontFamily: Config.font.bold,
                        marginVertical: 10,
                        marginRight: 15,
                      }}
                    >
                      Info
                    </ZText>
                  </View>

                  <ZText
                    style={{
                      fontSize: 16,
                      //  fontWeight: '600',
                      marginVertical: 5,
                      fontFamily: Config.font.bold,
                      // fontWeight: 'bold',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    This action will automatically prepare the quotation based
                    on the customer's contractual rate card conditions.
                  </ZText>

                  <View
                    style={{
                      height: 1,
                      backgroundColor: 'lightgray',
                      marginVertical: 10,
                    }}
                  />

                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-around',
                    }}
                  >
                    <ZAppButton
                      style={{ width: '40%', marginRight: 10 }}
                      caption={'No'}
                      onPress={() => setshowSaveQutoInfon(!showSaveQutoInfon)}
                    />
                    <ZAppButton
                      style={{ width: '40%' }}
                      caption={'Yes'}
                      onPress={() => {
                        StatusUpdateRCQ();
                      }}
                    />
                  </View>
                </View>
              </Modal>
              {/* Rate Card Info */}
              <Modal
                style={{ justifyContent: 'flex-end' }}
                visible={showRCInfo}
              >
                <TouchableOpacity
                  style={{
                    alignItems: 'flex-end',
                    marginBottom: 15,
                    marginRight: 15,
                  }}
                  onPress={() => setShowRCInfo(!showRCInfo)}
                >
                  <Ionicons name="close-circle" size={25} color={'white'} />
                </TouchableOpacity>
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 20,
                    paddingHorizontal: 10,
                    borderTopRightRadius: 20,
                    borderTopLeftRadius: 20,
                  }}
                >
                  <ZText
                    style={{
                      fontSize: 18,
                      fontWeight: '600',
                      marginVertical: 10,
                    }}
                  >
                    Information
                  </ZText>

                  <ZText
                    style={{
                      fontSize: 16,
                      fontWeight: '600',
                      marginVertical: 5,
                      fontWeight: 'bold',
                    }}
                  >
                    Please check the following to proceed:
                  </ZText>

                  <View>
                    {from_info.map((text, index) => (
                      <ZText
                        style={{
                          marginLeft: 5,
                          fontSize: 13,
                          marginTop: 3,
                        }}
                        key={index}
                      >
                        {text.item}
                      </ZText>
                    ))}
                  </View>
                  <ZText
                    style={{
                      fontSize: 16,
                      fontWeight: '600',
                      marginVertical: 5,
                      fontWeight: 'bold',
                    }}
                  >
                    Notes:
                  </ZText>

                  <View>
                    {from_info2.map((text, index) => (
                      <ZText
                        style={{
                          marginLeft: 5,
                          fontSize: 13,
                          marginTop: 3,
                        }}
                        key={index}
                      >
                        {text.item}
                      </ZText>
                    ))}
                  </View>
                  <View
                    style={{
                      height: 1,
                      backgroundColor: 'lightgray',
                      marginVertical: 10,
                    }}
                  />
                  <ZAppButton
                    style={{ marginHorizontal: 15 }}
                    caption={'Okay'}
                    onPress={() => setShowRCInfo(!showRCInfo)}
                  />
                </View>
              </Modal>
              {/* Rate Card Items Add */}
              <Modal
                style={{ justifyContent: 'flex-end' }}
                visible={showRCIAdd}
              >
                <ScrollView>
                  <View
                    style={{
                      backgroundColor: 'white',
                      paddingVertical: 15,
                      paddingHorizontal: 10,
                      // borderTopRightRadius: 20,
                      //borderTopLeftRadius: 20,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        backgroundColor: 'lightgray',
                        justifyContent: 'center',
                        alignItems: 'center',
                        paddingVertical: 10,
                      }}
                    >
                      <ZText
                        style={{
                          flex: 1,
                          fontSize: 18,
                          fontWeight: '600',
                          marginLeft: 3,
                        }}
                      >
                        Rate Card Items
                      </ZText>
                      <TouchableOpacity
                        style={{
                          marginRight: 15,
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}
                        onPress={() => setShowRCIAdd(!showRCIAdd)}
                      >
                        <Ionicons
                          name="close-circle"
                          size={30}
                          color={colors.button}
                        />
                      </TouchableOpacity>
                    </View>

                    <View style={{ paddingVertical: 10 }}>
                      <ZFormField
                        label={'Item Category'}
                        mandatory={true}
                        valueField={
                          <Dropdown
                            selectedTextStyle={{ color: colors.black }}
                            style={styles.dropdown2}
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
                            searchField={'QuotationLineTypename'}
                            labelField="QuotationLineTypename"
                            valueField="Id"
                            placeholder={'Select Item Category'}
                            data={rCCategory}
                            value={rCCategorySelect}
                            onChange={item => {
                              setRCCategorySelect(item);
                              setRCCategoryName([item]);
                              setRCItem([]);
                              setRCSpecification('');
                              RCName(item.Id);
                            }}
                          />
                        }
                      />

                      {/*    <ZFldDropDown
                    ddSearchProp={'QuotationLineTypename'}
                    ddLabelProp={'QuotationLineTypename'}
                    ddValueProp={'Id'}
                    label={'Item Category'}
                    mandatory={true}
                    list={rCCategory}
                    value={rCCategorySelect.QuotationLineTypename}
                    placeholder={'Select Item Category'}
                    onChange={item => {
                      setRCCategorySelect(item)
                      setRCCategoryName([item])

                      RCName(item.Id)
                    }}
                  /> */}
                    </View>
                    <View style={{ paddingVertical: 2 }}>
                      <ZFormField
                        label={'Item Name'}
                        mandatory={true}
                        valueField={
                          <Dropdown
                            selectedTextStyle={{ color: colors.black }}
                            style={styles.dropdown2}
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
                            searchField={'Name'}
                            labelField="Name"
                            valueField="Id"
                            placeholder={'Select Item Name'}
                            data={rCItem}
                            value={rCItemSelect}
                            onChange={item => {
                              setRCItemSelect(item);
                              //  ZConsole('Specification ', item.Specification)
                              //   rate_Specification = item.Specification
                              setRCSpecification(item.Specification);
                            }}
                          />
                        }
                      />

                      {/*  <ZFldDropDown
                    ddLabelProp={'Name'}
                    ddSearchProp={'Name'}
                    ddValueProp={'Id'}
                    label={'Item Name'}
                    mandatory={true}
                    list={rCItem}
                    value={rCItemSelect.Name}
                    placeholder={'Select Item'}
                    onChange={item => {
                      setRCItemSelect(item)
                      //  ZConsole('Specification ', item.Specification)
                      rate_Specification = item.Specification
                    }}
                  />
                  */}
                    </View>
                    <View
                      style={{
                        backgroundColor: colors.mainBackground,
                        paddingVertical: 5,
                        // paddingHorizontal: 15,
                      }}
                    >
                      <SectionTitle
                        style={{
                          fontSize: 16,
                          fontWeight: '600',
                          paddingVertical: 5,
                        }}
                        title={'Specification'}
                      />
                      <View
                        style={{
                          borderColor: 'silver',
                          borderWidth: 0.5,
                          borderRadius: 5,
                          paddingHorizontal: 5,
                          backgroundColor: colors.textbackgroundclr,

                          paddingVertical: 5,
                        }}
                      >
                        <ZText
                          style={{
                            fontSize: 14,
                            //  color: 'black',
                            marginVertical: 5,
                          }}
                        >
                          {rCSpecification}
                        </ZText>
                      </View>
                    </View>

                    <ZText
                      style={{
                        fontSize: 16,
                        fontWeight: '600',
                        marginVertical: 5,
                      }}
                    >
                      Booking Quantity{' '}
                      <ZText style={{ color: colors.red, marginLeft: 3 }}>
                        *
                      </ZText>
                    </ZText>
                    <View style={{ flexDirection: 'row', marginVertical: 5 }}>
                      <TouchableOpacity
                        disabled={count === 0 ? true : false}
                        onPress={decrement}
                        style={{
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 45,
                          height: 45,
                          borderWidth: 0.5,
                          borderColor: 'silver',
                          borderRadius: 5,
                        }}
                      >
                        <Ionicons
                          name={'remove-outline'}
                          size={30}
                          color={colors.button}
                        />
                      </TouchableOpacity>
                      <View
                        style={{
                          marginHorizontal: 10,
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 60,
                          height: 45,
                          borderWidth: 0.5,
                          borderColor: 'silver',
                          borderRadius: 5,
                          backgroundColor: colors.bgColor,
                        }}
                      >
                        <ZText>{count}</ZText>
                      </View>
                      <TouchableOpacity
                        onPress={increment}
                        style={{
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 45,
                          height: 45,
                          borderWidth: 0.5,
                          borderColor: 'silver',
                          borderRadius: 5,
                        }}
                      >
                        <Ionicons
                          name={'add-outline'}
                          size={30}
                          color={colors.button}
                        />
                      </TouchableOpacity>
                    </View>

                    {work_order_item.IsEOL === 'YES' ? (
                      <>
                        <ZText
                          style={{
                            fontSize: 16,
                            fontWeight: '600',
                            marginVertical: 5,
                          }}
                        >
                          Pay By
                        </ZText>

                        <View
                          style={{
                            alignContent: 'center',
                            justifyContent: 'center',
                            // paddingTop: 10,
                          }}
                        >
                          <RadioButton.Group
                            onValueChange={newValue => setValue(newValue)}
                            value={value}
                          >
                            <View style={{ flexDirection: 'row' }}>
                              {payBy.map((text, index) => (
                                <TouchableOpacity
                                  key={index}
                                  style={{
                                    alignItems: 'center',
                                    flexDirection: 'row',
                                  }}
                                  onPress={() => setValue(text.payBy)}
                                >
                                  <RadioButton.Android
                                    value={text.payBy}
                                    uncheckedColor={colors.text2}
                                    color={colors.button}
                                  />
                                  <Text style={{ marginLeft: 5 }} key={index}>
                                    {text.payBy}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                            </View>
                          </RadioButton.Group>
                        </View>
                      </>
                    ) : null}

                    <View style={{ paddingVertical: 2 }}>
                      <ZFormField
                        label={'Space Name'}
                        mandatory={false}
                        valueField={
                          <Dropdown
                            selectedTextStyle={{ color: colors.black }}
                            style={styles.dropdown2}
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
                            searchField={'SpaceName'}
                            searchPlaceholder="Search..."
                            labelField="SpaceName"
                            valueField="Id"
                            placeholder={'Select Space'}
                            data={rCSpace}
                            value={rCSpaceSelect}
                            onChange={item => {
                              setRCSpaceSelect(item);
                            }}
                          />
                        }
                      />

                      {/* 
                  <ZFldDropDown
                    ddLabelProp={'SpaceName'}
                    ddSearchProp={'SpaceName'}
                    ddValueProp={'Id'}
                    label={'Space Name'}
                    mandatory={false}
                    list={rCSpace}
                    value={rCSpaceSelect.Id}
                    placeholder={'Select Space'}
                    onChange={item => {
                      setRCSpaceSelect(item)
                    }}
                  /> */}
                    </View>
                    <ZText
                      style={{
                        fontSize: 14,
                        fontWeight: '600',
                        paddingVertical: 5,
                      }}
                    >
                      Remarks
                    </ZText>
                    <TextInput
                      textAlignVertical="top"
                      placeholder={'Write Remarks'}
                      placeholderTextColor={'gray'}
                      multiline={true}
                      numberOfLines={2}
                      onChangeText={setRCRemarks}
                      value={rCRemarks}
                      style={{
                        marginBottom: 5,
                        marginTop: 5,
                        paddingHorizontal: 8,
                        borderWidth: 0.5,
                        borderColor: 'silver',
                        borderRadius: 5,
                        color: colors.black,
                        backgroundColor: colors.textbackgroundclr,
                        height: 100,
                        fontFamily: Config.font.regular,
                      }}
                    />
                  </View>
                </ScrollView>

                {/*  <View style={{ marginHorizontal: 15, marginVertical: 10,backgroundColor:'white'}}> */}
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                  }}
                >
                  <View
                    style={{
                      height: 1,
                      // backgroundColor: 'lightgray',
                    }}
                  />
                  <ZAppButton
                    caption={'Add Item'}
                    onPress={() => {
                      RateCardSubmit(count);
                    }}
                  />
                </View>
              </Modal>

              {/* Completed Popup */}
              <Modal
                propagateSwipe={true}
                style={{ justifyContent: 'flex-end' }}
                visible={showComplete}
              >
                <ScrollView
                  scrollEnabled={scrollEnabled}
                  style={
                    {
                      // alignItems: 'center',
                      // justifyContent: 'center',
                    }
                  }
                >
                  <TouchableOpacity
                    style={{
                      alignItems: 'flex-end',
                      marginBottom: 15,
                      marginRight: 15,
                    }}
                    onPress={() => {
                      NewRequest.isEnabled = false;
                      setReportedBy([]);
                      setSelectedReportedBy({});
                      setShowComplete(!showComplete),
                        setValueCheck(''),
                        setIsChecked(false);
                      setRating(0);
                    }}
                  >
                    <Ionicons name="close-circle" size={25} color={'white'} />
                  </TouchableOpacity>
                  <View
                    style={{
                      backgroundColor: 'white',
                      paddingVertical: 20,
                      paddingHorizontal: 10,
                      borderTopRightRadius: 20,
                      borderTopLeftRadius: 20,
                    }}
                  >
                    <ZText
                      style={{
                        fontSize: 18,
                        fontWeight: '600',
                        marginVertical: 10,
                      }}
                    >
                      Customer Confirmation
                    </ZText>
                    <View
                      style={{
                        //flexDirection: 'row',
                        paddingVertical: 10,
                        paddingHorizontal: 15,
                        backgroundColor: colors.textDetails,
                        borderRadius: 4,
                        borderWidth: 1,
                        borderColor: colors.fldBorder,
                      }}
                    >
                      <View style={{ flexDirection: 'row', flex: 1 }}>
                        <ZText
                          style={{
                            flex: 1,
                            fontSize: 10,
                            // color: colors.text1,
                            //width: '70%',
                          }}
                        >
                          WO# {work_order_item.WONo}
                        </ZText>
                        <ZText
                          style={{
                            fontSize: 10,
                            //  color: colors.text1,
                            //width: '70%',
                          }}
                        >
                          Completed
                        </ZText>
                      </View>

                      <View
                        style={{
                          height: 1,
                          backgroundColor: 'lightgray',
                          marginVertical: 5,
                        }}
                      />
                      <ZText
                        color2="t2"
                        style={{
                          fontSize: 10,
                          // color: 'gray',
                          //width: '70%',
                        }}
                      >
                        Customer
                      </ZText>

                      <ZText
                        style={{
                          fontSize: 10,
                          // color: colors.text1,
                          //width: '70%',
                        }}
                      >
                        {work_order_item.CustomerContract}
                      </ZText>

                      <View
                        style={{
                          height: 1,
                          backgroundColor: 'lightgray',
                          marginVertical: 5,
                        }}
                      />

                      <ZText
                        color2="t2"
                        style={{
                          fontSize: 10,
                          //  color: 'gray',
                          //width: '70%',
                        }}
                      >
                        {work_order_item.Location}
                      </ZText>
                      <ZText
                        style={{
                          fontSize: 10,
                          // color: colors.text1,
                          //width: '70%',
                        }}
                      >
                        {work_order_item.BaseUnitName}
                      </ZText>

                      <View
                        style={{
                          height: 1,
                          backgroundColor: 'lightgray',
                          marginVertical: 5,
                        }}
                      />
                      <ZText
                        color2="t2"
                        style={{
                          fontSize: 13,
                          // color: 'gray',
                          //width: '70%',
                        }}
                      >
                        Service
                      </ZText>

                      <ZText
                        style={{
                          fontSize: 10,
                          //color: colors.text1,
                          //width: '70%',
                        }}
                      >
                        {/* {work_order_item.FaultCategoryName}
                        {work_order_item.FaultCode} */}

                        {Zbox.WorkOrder === 'RM'
                          ? work_order_item.FaultCategoryName +
                            work_order_item.FaultCode
                          : work_order_item.WorkDescription}
                      </ZText>
                    </View>

                    {/*   <TouchableOpacity
                      style={{ paddingVertical: 5 }}
                      onPress={handlePress}
                    >
                      <View
                        style={{ flexDirection: 'row', alignItems: 'center' }}
                      >
                        <Icon
                          name={
                            isChecked
                              ? 'checkbox-marked-outline'
                              : 'checkbox-blank-outline'
                          }
                          size={25}
                          color={isChecked ? 'green' : 'gray'}
                        />
                        <ZText
                          color2="t2"
                          style={{
                            fontSize: 12,
                            fontWeight: '400',
                            paddingLeft: 10,
                            // color: colors.black
                          }}
                        >
                          Bulk customer review
                        </ZText>
                      </View>
                    </TouchableOpacity>
 */}

                    <View style={styles.radioGroup}>
                      {work_order_item.IsBulkSignature ? (
                        <View style={styles.radioButton}>
                          <RadioButton.Android
                            uncheckedColor={colors.text2}
                            color={colors.button}
                            value="Bulk customer review"
                            status={
                              valueCheck === 'Bulk customer review'
                                ? 'checked'
                                : 'unchecked'
                            }
                            onPress={() => {
                              setValueCheck('Bulk customer review'),
                                setIsChecked(true),
                                setIsCheckedSignatureHold(true),
                                setCompleteRemarks('');
                            }}
                          />
                          <Text style={styles.label}>Bulk customer review</Text>
                        </View>
                      ) : null}
                      {work_order_item.IsRequesterNotAvailable ? (
                        <View style={styles.radioButton}>
                          <RadioButton.Android
                            uncheckedColor={colors.text2}
                            color={colors.button}
                            value="Requestor not available"
                            status={
                              valueCheck === 'Requestor not available'
                                ? 'checked'
                                : 'unchecked'
                            }
                            onPress={() => {
                              setValueCheck('Requestor not available');
                              setIsChecked(true);
                            }}
                          />
                          <Text style={styles.label}>
                            Requestor not available
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    {/*   {
      checkBy: 'Bulk customer review',
      id: 1,
    },
    {
      checkBy: 'Requestor not available',
      id: 2,
    }, */}
                    {/*    <View
                      style={{
                        flexDirection: 'row',
                        //  alignContent: 'center',
                        //  justifyContent: 'center',
                        // paddingTop: 10,
                      }}
                    >
                      <RadioButton.Group
                        onValueChange={newValue => setValueCheck(newValue)}
                        value={valueCheck}
                      >
                        <View style={{ flexDirection: 'row' }}>
                          {checkBy.map((text, index) => (
                            <TouchableOpacity
                              key={index}
                              style={{
                                alignItems: 'center',
                                flexDirection: 'row',
                              }}
                              onPress={() => {
                                setValueCheck(text.checkBy),
                                  setIsChecked(true)
                              }}
                            >
                              <RadioButton.Android
                                value={text.checkBy}
                                uncheckedColor={colors.text2}
                                color={colors.button}
                              />
                              <Text style={{ marginLeft: 5, fontFamily: Config.font.regular, }} key={index}>
                                {text.checkBy}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </RadioButton.Group>
                    </View> */}

                    {isChecked ? null : (
                      <>
                        {Config.CompanyType === 'FMD' ? (
                          <TouchableOpacity
                            onPress={() => {
                              props.navigation.navigate('ReportedBySearch', {
                                reportFrom: '2',
                                ClientContractId:
                                  work_order_item.ClientContractId,
                              });
                            }}
                          >
                            <ZFormField
                              mt={5}
                              label={'Reviewed By'}
                              mandatory={true}
                              valueField={
                                <Dropdown
                                  disable={true}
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
                                  labelField="ContactName"
                                  searchField="ContactName"
                                  valueField="ContactId"
                                  placeholder={'Select Reviewed By'}
                                  data={reportedBy}
                                  value={selectedReportedBy}
                                  onChange={item => {
                                    NewRequest.ReportedBy = item;
                                    setSelectedReportedBy(item);
                                  }}
                                />
                              }
                            />
                          </TouchableOpacity>
                        ) : null}

                        <ZText
                          style={{
                            marginTop: 10,
                            fontSize: 14,
                            // color: colors.text1,

                            //width: '70%',
                          }}
                        >
                          Rate Us{' '}
                          <ZText style={{ color: colors.red, marginLeft: 3 }}>
                            *
                          </ZText>
                        </ZText>
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            paddingVertical: 8,
                          }}
                        >
                          <Star
                            filled={rating >= 1}
                            onPress={() => handleRating(1)}
                          />
                          <Star
                            filled={rating >= 2}
                            onPress={() => handleRating(2)}
                          />
                          <Star
                            filled={rating >= 3}
                            onPress={() => handleRating(3)}
                          />
                          <Star
                            filled={rating >= 4}
                            onPress={() => handleRating(4)}
                          />
                          <Star
                            filled={rating >= 5}
                            onPress={() => handleRating(5)}
                          />
                        </View>
                        <ZText
                          style={{
                            marginTop: 10,
                            fontSize: 14,
                          }}
                        >
                          Feedback{' '}
                          <ZText style={{ color: colors.red, marginLeft: 3 }}>
                            *
                          </ZText>
                        </ZText>
                        <TextInput
                          textAlignVertical="top"
                          placeholder={'Write your feedback'}
                          multiline={true}
                          numberOfLines={2}
                          onChangeText={setCompleteRemarks}
                          placeholderTextColor={'gray'}
                          value={completeRemarks}
                          style={{
                            marginBottom: 10,
                            marginTop: 15,
                            paddingHorizontal: 8,
                            borderWidth: 0.5,
                            borderColor: 'silver',
                            borderRadius: 5,
                            color: colors.black,
                            backgroundColor: colors.textbackgroundclr,
                            height: 80,
                            fontFamily: Config.font.regular,
                          }}
                        />

                        <View style={{ flexDirection: 'row' }}>
                          <ZText
                            style={{
                              fontSize: 13,
                              // color: colors.text1,
                              //width: '70%',
                              flex: 1,
                              fontWeight: '700',
                            }}
                          >
                            Customer Signature{' '}
                            <ZText style={{ color: colors.red, marginLeft: 3 }}>
                              *
                            </ZText>
                          </ZText>

                          {clearSignature ? (
                            <TouchableOpacity
                              style={{
                                backgroundColor: colors.button,
                                borderRadius: 5,
                                paddingHorizontal: 10,
                                paddingVertical: 3,
                                elevation: 1,
                              }}
                              onPress={() => handleCustomerClear()}
                            >
                              <ZText style={{ color: colors.white }}>
                                Clear
                              </ZText>
                            </TouchableOpacity>
                          ) : null}
                        </View>

                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginVertical: 10,
                            // paddingHorizontal: 15,
                          }}
                        >
                          <View
                            style={{
                              borderRadius: 4,
                              borderWidth: 2,
                              borderColor: colors.fldBorder,
                              height: 140,
                              width: '100%',
                            }}
                          >
                            <SignatureScreens
                              backgroundColor="#ffffff"
                              ref={refCustomer}
                              onBegin={() => setScrollEnabled(false)}
                              onEnd={() => {
                                setScrollEnabled(true);
                                SignatureStatus = 1;
                                // ZConsole('On End ', refCustomer.current.readSignature())
                                refCustomer.current.readSignature();
                              }}
                              onOK={handleOK}
                              webStyle={style}
                            />
                          </View>
                        </View>
                      </>
                    )}

                    {/*   <ZText
                    style={{
                      fontSize: 13,
                      // color: colors.text1,
                      //width: '70%',
                    }}
                  >
                    Technician Signature
                  </ZText>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginVertical: 10,
                      // paddingHorizontal: 15,
                    }}
                  >
                    <View
                      style={{
                        borderRadius: 4,
                        borderWidth: 2,
                        borderColor: colors.fldBorder,
                        height: 140,
                        width: '100%',
                      }}
                    >
                      <SignatureScreens
                       backgroundColor="#ffffff" 
                        ref={refTech}
                        onBegin={() => setScrollEnabled(false)}
                        onEnd={() => {
                          setScrollEnabled(true)
                          SignatureTechStatus = 1
                          ZConsole('On End ', refTech.current.readSignature())
                          //  ref.current.readSignature()
                        }}
                        onOK={handleOKTech}
                        webStyle={style}
                      />
                    </View>
                  </View> */}

                    <View
                      style={{
                        height: 1,
                        backgroundColor: 'lightgray',
                        marginVertical: 10,
                      }}
                    />

                    <View
                      style={{
                        justifyContent: 'center',
                        alignContent: 'center',
                      }}
                    >
                      {/*    {work_order_item.IsSkip ?
                        <TouchableOpacity style={{
                          borderColor: colors.button,
                          borderWidth: 1,
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: 5,
                          paddingVertical: 12,
                          paddingHorizontal: 15,
                        }}
                          onPress={() => VaildationCompletedSkip()}>
                          <ZText style={{ fontSize: 13, color: colors.button, fontFamily: Config.font.bold }}>Skip</ZText>
                        </TouchableOpacity> : null
                      } */}
                      <ZAppButton
                        style={{
                          borderColor: colors.button,
                          borderWidth: 1,
                        }}
                        caption={'Submit'}
                        onPress={() => {
                          if (valueCheck === 'Bulk customer review') {
                            ZConsole('valueCheck ', valueCheck);
                            ZConsole('VaildationCompleted');
                            VaildationCompleted();
                          } else if (valueCheck === 'Requestor not available') {
                            ZConsole('valueCheck ', valueCheck);
                            ZConsole('VaildationCompletedSkip');
                            VaildationCompletedSkip();
                          } else {
                            ZConsole('VaildationCompletedMandatory');
                            VaildationCompletedMandatory();
                          }
                        }}
                      />
                    </View>
                  </View>
                </ScrollView>
              </Modal>

              {/* PTW  */}
              <Modal style={{ justifyContent: 'flex-end' }} visible={showPTW}>
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 10,
                    paddingHorizontal: 10,
                  }}
                >
                  <ScrollView
                    contentContainerStyle={{ flexGrow: 1 }}
                    style={
                      {
                        //   flexGrow: 1,
                      }
                    }
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingVertical: 10,
                      }}
                    >
                      <ZText
                        style={{
                          //  marginTop: 10,
                          // fontWeight: "bold",
                          fontSize: 20,
                          fontFamily: Config.font.bold,
                        }}
                      >
                        PTW Submission
                      </ZText>
                    </View>
                    <ZFormField
                      mt={5}
                      label={'PTW Type'}
                      mandatory={true}
                      valueField={
                        <Dropdown
                          selectedTextStyle={{ color: colors.black }}
                          style={[styles.dropdown, { marginTop: 0 }]}
                          search
                          data={ptwTypeList}
                          searchField={'Type'}
                          labelField="Type"
                          valueField="Id"
                          placeholder="PTW Type"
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
                          value={ptwSelectedType}
                          onChange={item => {
                            setptwSelectedType(item);
                          }}
                        />
                      }
                    />

                    <View style={{}}>
                      <ZText
                        style={{
                          fontSize: 16,
                          fontWeight: '500',
                          //paddingVertical: 5,
                        }}
                      >
                        Customer Name{' '}
                        <ZText
                          style={{
                            fontSize: 16,
                            fontWeight: 'bold',
                            color: 'red',
                          }}
                        >
                          *
                        </ZText>
                      </ZText>
                      <TextInput
                        textAlignVertical="top"
                        placeholder={'Customer Name'}
                        placeholderTextColor={'gray'}
                        numberOfLines={1}
                        onChangeText={setptwCustomerName}
                        value={ptwCustomerName}
                        style={{
                          //  marginBottom: 10,
                          marginTop: 3,
                          paddingHorizontal: 8,
                          borderWidth: 0.5,
                          borderColor: 'silver',
                          borderRadius: 5,
                          color: colors.black,
                          backgroundColor: colors.textbackgroundclr,
                          height: 40,
                          fontFamily: Config.font.regular,
                        }}
                      />
                    </View>

                    <View style={{}}>
                      <ZText
                        style={{
                          fontSize: 16,
                          fontWeight: '500',
                          paddingVertical: 5,
                        }}
                      >
                        Customer Mobile{' '}
                        <ZText
                          style={{
                            fontSize: 16,
                            fontWeight: 'bold',
                            color: 'red',
                          }}
                        >
                          *
                        </ZText>
                      </ZText>
                      <TextInput
                        textAlignVertical="top"
                        placeholder={'Customer Mobile'}
                        placeholderTextColor={'gray'}
                        numberOfLines={1}
                        onChangeText={setptwCustomerMob}
                        value={ptwCustomerMob}
                        style={{
                          //  marginBottom: 10,
                          marginTop: 3,
                          paddingHorizontal: 8,
                          borderWidth: 0.5,
                          borderColor: 'silver',
                          borderRadius: 5,
                          color: colors.black,
                          backgroundColor: colors.textbackgroundclr,
                          height: 40,
                          fontFamily: Config.font.regular,
                        }}
                      />
                    </View>

                    <View style={{ marginBottom: 5 }}>
                      <ZText
                        style={{
                          fontSize: 16,
                          fontWeight: '500',
                          paddingVertical: 5,
                        }}
                      >
                        Equipment / System{' '}
                        <ZText
                          style={{
                            fontSize: 16,
                            fontWeight: 'bold',
                            color: 'red',
                          }}
                        >
                          *
                        </ZText>
                      </ZText>
                      <TextInput
                        textAlignVertical="top"
                        placeholder={'Equipment / System'}
                        placeholderTextColor={'gray'}
                        numberOfLines={1}
                        onChangeText={setptwEqu}
                        value={ptwEqu}
                        style={{
                          //  marginBottom: 10,
                          marginTop: 3,
                          paddingHorizontal: 8,
                          borderWidth: 0.5,
                          borderColor: 'silver',
                          borderRadius: 5,
                          color: colors.black,
                          backgroundColor: colors.textbackgroundclr,
                          height: 80,
                          fontFamily: Config.font.regular,
                        }}
                      />
                    </View>

                    {showFrom && (
                      <DateTimePicker
                        testId="dateTimePicker"
                        value={date}
                        mode={mode}
                        is24Hour={true}
                        display="default"
                        onChange={onChangeFrom}
                      />
                    )}

                    {showTo && (
                      <DateTimePicker
                        testId="dateTimePicker"
                        value={date}
                        mode={mode}
                        is24Hour={true}
                        display="default"
                        onChange={onChangeTo}
                      />
                    )}

                    <View
                      style={{
                        marginBottom: 3,
                        flexDirection: 'row',
                        paddingVertical: 5,
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <ZText
                          style={{
                            fontSize: 14,
                            fontWeight: '500',
                            flex: 0.6,
                          }}
                        >
                          WP Permit From{' '}
                          <ZText
                            style={{
                              fontSize: 14,
                              fontWeight: 'bold',
                              color: 'red',
                            }}
                          >
                            *
                          </ZText>
                        </ZText>
                      </View>
                      <View
                        style={{
                          flex: 1,
                          justifyContent: 'center',
                          alignItems: 'center',
                          paddingHorizontal: 8,
                          borderWidth: 0.5,
                          borderColor: 'silver',
                          borderRadius: 5,
                          color: colors.black,
                          backgroundColor: colors.textbackgroundclr,
                          height: 30,
                          fontFamily: Config.font.regular,
                        }}
                      >
                        <TouchableOpacity onPress={() => showModelFrom()}>
                          <ZText
                            bold
                            style={{
                              fontSize: 16,
                            }}
                          >
                            {ptwFrom}
                          </ZText>
                        </TouchableOpacity>
                      </View>
                    </View>

                    <View
                      style={{
                        marginBottom: 3,
                        flexDirection: 'row',
                        paddingVertical: 5,
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <ZText
                          style={{
                            fontSize: 14,
                            fontWeight: '500',
                            flex: 0.6,
                          }}
                        >
                          WP Permit To{' '}
                          <ZText
                            style={{
                              fontSize: 14,
                              fontWeight: 'bold',
                              color: 'red',
                            }}
                          >
                            *
                          </ZText>
                        </ZText>
                      </View>
                      <View
                        style={{
                          flex: 1,
                          justifyContent: 'center',
                          alignItems: 'center',
                          paddingHorizontal: 8,
                          borderWidth: 0.5,
                          borderColor: 'silver',
                          borderRadius: 5,
                          color: colors.black,
                          backgroundColor: colors.textbackgroundclr,
                          height: 30,
                          fontFamily: Config.font.regular,
                        }}
                      >
                        <TouchableOpacity onPress={() => showModelTo()}>
                          <ZText
                            bold
                            style={{
                              fontSize: 16,
                            }}
                          >
                            {ptwTo}
                          </ZText>
                        </TouchableOpacity>
                      </View>
                    </View>

                    <View style={{ marginBottom: 5 }}>
                      <ZText
                        style={{
                          fontSize: 16,
                          fontWeight: '500',
                          paddingVertical: 10,
                        }}
                      >
                        Location Details{' '}
                        <ZText
                          style={{
                            fontSize: 16,
                            fontWeight: 'bold',
                            color: 'red',
                          }}
                        >
                          *
                        </ZText>
                      </ZText>

                      <TextInput
                        textAlignVertical="top"
                        placeholder={'Location Details'}
                        placeholderTextColor={'gray'}
                        numberOfLines={1}
                        onChangeText={setptwLocation}
                        value={ptwLocation}
                        style={{
                          //  marginBottom: 10,
                          marginTop: 3,
                          paddingHorizontal: 8,
                          borderWidth: 0.5,
                          borderColor: 'silver',
                          borderRadius: 5,
                          color: colors.black,
                          backgroundColor: colors.textbackgroundclr,
                          height: 80,
                          fontFamily: Config.font.regular,
                        }}
                      />
                    </View>

                    <TouchableOpacity
                      onPress={() => {
                        loadStaffList();
                      }}
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        backgroundColor: colors.bgColor,
                        paddingLeft: 5,
                        borderRadius: 5,
                        paddingVertical: 5,
                        marginVertical: 5,
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 16,
                          fontWeight: 'bold',
                        }}
                      >
                        Technician{' '}
                        <ZText
                          style={{
                            fontSize: 16,
                            fontWeight: 'bold',
                            color: 'red',
                          }}
                        >
                          *
                        </ZText>
                      </ZText>
                      <TouchableOpacity>
                        <Ionicons
                          name={'add-outline'}
                          size={30}
                          color={colors.button}
                        />
                      </TouchableOpacity>
                    </TouchableOpacity>

                    {/*   <View style={{height:100}}>
                    <Text>TEstt</Text>
                  </View> */}

                    <FlatList
                      data={addedMember}
                      renderItem={renderStaffs}
                      keyExtractor={(item, index) => '' + index}
                      // ItemSeparatorComponent={Seperaterline}
                    />

                    <View
                      style={{
                        height: 1,
                        backgroundColor: 'lightgray',
                        //marginVertical: 10,
                      }}
                    />
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-evenly',
                        marginVertical: 10,
                      }}
                    >
                      <ZAppButton
                        style={{ width: (Config.devHeight * 0.4) / 2 }}
                        caption={'Cancel'}
                        onPress={() => {
                          setShowPTW(!showPTW);
                        }}
                      />
                      <ZAppButton
                        style={{ width: (Config.devHeight * 0.4) / 2 }}
                        caption={'Submit'}
                        onPress={() => {
                          PTW_Save();
                        }}
                      />
                    </View>
                  </ScrollView>
                </View>
              </Modal>

              {/* PTW Member */}
              <Modal
                style={{ justifyContent: 'flex-end' }}
                visible={showMember}
              >
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 10,
                    paddingHorizontal: 10,
                    borderTopLeftRadius: 20,
                    borderTopRightRadius: 20,
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingVertical: 10,
                    }}
                  >
                    <ZText
                      style={{
                        //  marginTop: 10,
                        fontWeight: 'bold',
                        fontSize: 20,
                      }}
                    >
                      Add Member
                    </ZText>

                    <TouchableOpacity
                      onPress={() => setShowMember(!showMember)}
                    >
                      <Ionicons
                        name="close-circle"
                        size={25}
                        color={colors.button}
                      />
                    </TouchableOpacity>
                  </View>

                  <ScrollView
                    contentContainerStyle={{ flexGrow: 1, height: 600 }}
                  >
                    <View
                      style={{
                        paddingHorizontal: 15,
                        backgroundColor: 'white',
                      }}
                    >
                      <View
                        style={{
                          borderWidth: 1,
                          borderColor: 'lightgray',
                          borderRadius: 5,
                          flexDirection: 'row',
                          alignItems: 'center',
                          paddingLeft: 10,
                          marginTop: 15,
                          marginBottom: 10,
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
                            fontFamily: Config.font.regular,
                            color: colors.black,
                          }}
                          value={sqryAdd}
                          onChangeText={searchInListAdd}
                          placeholderTextColor={'grey'}
                          placeholder={'Search Technician to Add'}
                        />
                      </View>
                    </View>
                    <FlatList
                      data={MemberList}
                      renderItem={renderStaffListItem}
                      keyExtractor={(item, index) => '' + index}
                      // ItemSeparatorComponent={Seperaterline}
                    />
                  </ScrollView>

                  <ZAppButton
                    caption={'Submit'}
                    onPress={() => SubmitAddMemeber()}
                  />
                </View>
              </Modal>

              {/* Technician Signature */}
              <Modal
                style={{ justifyContent: 'center' }}
                visible={showTechModel}
              >
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 10,
                    paddingHorizontal: 10,
                    borderTopLeftRadius: 20,
                    borderTopRightRadius: 20,
                  }}
                >
                  {/* {isCheckedTech ? ( */}
                  <>
                    <ZText
                      style={{
                        fontSize: 16,
                        marginTop: 10,
                        // color: colors.text1,
                        //width: '70%',
                      }}
                    >
                      Technician Signature
                      <ZText style={{ color: colors.red, marginLeft: 3 }}>
                        *
                      </ZText>
                    </ZText>
                    <View
                      style={{
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginVertical: 10,
                        // paddingHorizontal: 15,
                      }}
                    >
                      {isTech ? (
                        <View>
                          <View
                            style={{
                              borderRadius: 4,
                              borderWidth: 2,
                              borderColor: colors.fldBorder,
                              //  height: 140,
                              width: '100%',
                            }}
                          >
                            <Image
                              style={{
                                width: imgWidth,
                                height: imgHeight,
                              }}
                              source={{
                                uri: signTechString,
                              }}
                            />
                          </View>

                          <View
                            style={{
                              marginTop: 20,
                              flexDirection: 'row',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <TouchableOpacity
                              style={{
                                backgroundColor: colors.button,
                                borderRadius: 5,
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                                elevation: 1,
                              }}
                              onPress={() => {
                                setIsTech(false);
                                signTechString = '';
                              }}
                            >
                              <ZText style={{ color: colors.white }}>
                                Clear
                              </ZText>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={{
                                backgroundColor: colors.button,
                                borderRadius: 5,
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                                elevation: 1,
                              }}
                              onPress={() => setshowTechModel(false)}
                            >
                              <ZText style={{ color: colors.white }}>
                                Confirm
                              </ZText>
                            </TouchableOpacity>
                          </View>
                        </View>
                      ) : (
                        <View
                          style={{
                            height: 200,
                            width: '100%',
                          }}
                        >
                          <View
                            style={{
                              borderRadius: 4,
                              borderWidth: 2,
                              borderColor: colors.fldBorder,
                              height: 140,
                            }}
                          >
                            <SignatureScreens
                              backgroundColor="#ffffff"
                              ref={refTech}
                              onOK={handleOKTech}
                              webStyle={style}
                            />
                          </View>
                          <View
                            style={{
                              marginTop: 20,
                              flexDirection: 'row',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <TouchableOpacity
                              style={{
                                backgroundColor: colors.button,
                                borderRadius: 5,
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                                elevation: 1,
                              }}
                              onPress={() => handleClear()}
                            >
                              <ZText style={{ color: colors.white }}>
                                Clear
                              </ZText>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={{
                                backgroundColor: colors.button,
                                borderRadius: 5,
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                                elevation: 1,
                              }}
                              onPress={() => handleConfirm()}
                            >
                              <ZText style={{ color: colors.white }}>
                                Confirm
                              </ZText>
                            </TouchableOpacity>
                          </View>
                        </View>
                      )}
                    </View>
                  </>
                  {/*   ) : null} */}
                </View>
              </Modal>

              <Modal
                style={{ justifyContent: 'center' }}
                visible={showPhotoProgress}
              >
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 10,
                    paddingHorizontal: 10,
                    borderTopLeftRadius: 20,
                    borderTopRightRadius: 20,
                  }}
                ></View>
              </Modal>
              {/* Status  Popup */}
              <Modal
                style={{ justifyContent: 'flex-end' }}
                visible={showStatus}
              >
                <View>
                  <TouchableOpacity
                    style={{
                      alignItems: 'flex-end',
                      marginBottom: 15,
                      marginRight: 15,
                    }}
                    onPress={() => setShowStatus(!showStatus)}
                  >
                    <Ionicons name="close-circle" size={25} color={'white'} />
                  </TouchableOpacity>
                  <View
                    style={{
                      backgroundColor: 'white',
                      justifyContent: 'center',
                      alignItems: 'center',
                      paddingVertical: 20,
                      paddingHorizontal: 10,
                      borderTopRightRadius: 20,
                      borderTopLeftRadius: 20,
                    }}
                  >
                    <ZText
                      style={{
                        fontSize: 13,
                        //fontWeight: '600',
                        marginVertical: 20,
                      }}
                    >
                      {statusMSG}
                    </ZText>

                    <View style={{ flexDirection: 'row' }}>
                      <ZAppButton
                        style={{ marginHorizontal: 15, fontSize: 12 }}
                        caption={'Ok'}
                        onPress={() => {
                          setShowStatus(!showStatus);
                        }}
                      />
                    </View>
                  </View>
                </View>
              </Modal>

              {/* Loading popup*/}
              <Modal
                animationType="slide"
                transparent={true}
                style={{ paddingHorizontal: 20 }}
                visible={showPPMLoading}
              >
                <View
                  style={{
                    //margin: 15,
                    backgroundColor: 'white',
                    borderRadius: 20,
                    paddingHorizontal: 15,
                    paddingVertical: 20,
                    alignItems: 'center',

                    shadowColor: '#000',
                    shadowOffset: {
                      width: 0,
                      height: 2,
                    },
                    shadowOpacity: 0.25,
                    shadowRadius: 4,
                    elevation: 5,
                  }}
                >
                  <ZText
                    style={{
                      // paddingVertical: 10,
                      fontSize: 16,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    The system is closing the work order.
                  </ZText>
                  <ZText
                    style={{
                      paddingVertical: 5,
                      fontSize: 16,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    Please wait.
                  </ZText>
                  <ActivityIndicator size="large" />
                </View>
              </Modal>
              {/* Asset popup*/}
              <Modal style={{ justifyContent: 'flex-end' }} visible={showAsset}>
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 10,
                    paddingHorizontal: 10,
                    borderTopLeftRadius: 20,
                    borderTopRightRadius: 20,
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingVertical: 10,
                    }}
                  >
                    <ZText
                      style={{
                        //  marginTop: 10,
                        fontFamily: Config.font.bold,
                        fontSize: 20,
                      }}
                    >
                      Asset List
                    </ZText>

                    <TouchableOpacity onPress={() => setshowAsset(!showAsset)}>
                      <Ionicons
                        name="close-circle"
                        size={25}
                        color={colors.button}
                      />
                    </TouchableOpacity>
                  </View>

                  <ScrollView
                    contentContainerStyle={{ flexGrow: 1, height: 600 }}
                  >
                    <FlatList
                      data={assetList}
                      renderItem={renderAssetList}
                      keyExtractor={(item, index) => '' + index}
                      ItemSeparatorComponent={Seperaterline}
                    />
                  </ScrollView>

                  <ZAppButton
                    caption={'Submit'}
                    onPress={() => {
                      AssetValidation();
                    }}
                  />
                </View>
              </Modal>

              {/* Asset Functional popup*/}
              <Modal
                style={{ justifyContent: 'flex-end' }}
                visible={showAssetFunctional}
              >
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 10,
                    paddingHorizontal: 10,
                    borderTopLeftRadius: 20,
                    borderTopRightRadius: 20,
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingVertical: 10,
                    }}
                  >
                    <ZText
                      style={{
                        //  marginTop: 10,
                        fontFamily: Config.font.bold,
                        fontSize: 20,
                      }}
                    >
                      Asset Condition
                    </ZText>
                  </View>

                  <ScrollView
                    contentContainerStyle={{
                      flexGrow: 1,
                      paddingHorizontal: 10,
                    }}
                  >
                    <ZFormField
                      mt={10}
                      label={'Functional Status'}
                      mandatory={true}
                      valueField={
                        <ZFormRadioButtons
                          horizontal={false}
                          lfield={'NAME'}
                          list={service}
                          value={serviceType['NAME']}
                          onItemSelect={itm => {
                            setServiceType(itm);
                          }}
                        />
                      }
                    />
                    <ZFormField
                      mt={10}
                      label={'Asset Condition'}
                      mandatory={true}
                      valueField={
                        <ZFormRadioButtons
                          horizontal={false}
                          lfield={'AssetConditionName'}
                          list={conditionStatus}
                          value={conditionType['AssetConditionName']}
                          onItemSelect={itm => {
                            setConditionType(itm);
                          }}
                        />
                      }
                    />
                  </ScrollView>

                  <View
                    style={{
                      height: 1,
                      backgroundColor: 'lightgray',
                      //marginVertical: 10,
                    }}
                  />
                  {work_order_item.IsAssetFunctionalStatus === '3' ? (
                    <ZAppButton
                      caption={'Submit'}
                      onPress={() => {
                        if (
                          !serviceType ||
                          !checkValidString(serviceType.NAME)
                        ) {
                          ZCommon.ShowSnack('Please fill Above Details!');
                          return;
                        }

                        if (
                          !conditionType ||
                          !checkValidString(conditionType.AssetConditionName)
                        ) {
                          ZCommon.ShowSnack('Please fill Asset Condition !');
                          return;
                        }
                        UpdateAssetFMC();
                      }}
                    />
                  ) : (
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-evenly',
                        marginVertical: 10,
                      }}
                    >
                      <ZAppButton2
                        style={{ width: (Config.devHeight * 0.4) / 2 }}
                        caption={'Skip'}
                        onPress={() => {
                          setshowAssetFunctional(false);
                          setShowComplete(true);
                        }}
                      />
                      <ZAppButton
                        style={{ width: (Config.devHeight * 0.4) / 2 }}
                        caption={'Submit'}
                        onPress={() => {
                          if (
                            !serviceType ||
                            !checkValidString(serviceType.NAME)
                          ) {
                            ZCommon.ShowSnack('Please fill Above Details!');
                            return;
                          }

                          if (
                            !conditionType ||
                            !checkValidString(conditionType.AssetConditionName)
                          ) {
                            ZCommon.ShowSnack('Please fill Asset Condition !');
                            return;
                          }

                          UpdateAssetFMC();
                        }}
                      />
                    </View>
                  )}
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
      </Provider>
    );
  } catch (err) {
    ZConsole('Crash Error ', err);
    alert('Crash Error ' + err);
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text>{err}</Text>
      </View>
    );
  }
};

const styles = StyleSheet.create({
  rateLable: {
    color: colors.txtColor,
    marginTop: 3,
    fontSize: 12,
  },
  rateValue: {
    fontSize: 12,
    color: colors.black,
    marginTop: 3,
  },
  buttonTouchable: {
    flex: 1,
    width: Config.devWidth,
    backgroundColor: colors.button,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: Config.devHeight - 60,
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
    fontFamily: Config.font.regular,
  },
  dropdown: {
    height: 45,
    borderWidth: 1,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginTop: 10,
    borderColor: 'lightgray',
    // marginHorizontal: 15,
    marginVertical: 10,
    backgroundColor: '#ECEFF1',
  },
  buttonText: {
    color: 'white',
    fontSize: 13,
  },
  dropdown2: {
    height: 45,
    backgroundColor: colors.textbackgroundclr,
    borderWidth: 1,
    borderColor: colors.borderclr,
    borderRadius: 5,
    color: colors.black,
    marginTop: 5,
    // paddingVertical: 5,
    paddingHorizontal: 5,
    // width: '90%',
  },
  radioGroup: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  label: {
    fontSize: 12,
    fontFamily: Config.font.regular,
    color: colors.text1,
  },
  selectedStyle: {
    color: colors.black,
    fontFamily: Config.font.regular,
  },
});
