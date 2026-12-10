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
  AppState,
  Modal as RNModal,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { PERMISSIONS, RESULTS, check } from 'react-native-permissions';
import { BarChart } from 'react-native-svg-charts';
import { G, Text as SvgText } from 'react-native-svg';
import Icon from 'react-native-vector-icons/FontAwesome';
import { Dropdown } from 'react-native-element-dropdown';
import { Modal, Provider, Portal, RadioButton } from 'react-native-paper';

/* import { BarChart } from 'react-native-chart-kit' */
import DateTimePicker from '@react-native-community/datetimepicker';
import { useSelector, useDispatch } from 'react-redux';
import { Config, colors, EndPoints } from '@/Config';
import { ZText } from '@/Components/zComps';
import { Badge } from 'react-native-paper';
import Zbox from '@/Config/Zbox';
import Geolocation from '@react-native-community/geolocation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  apiGetPendingWOCount,
  apiLineChartGraph,
  apiRatingCount,
  apiScanBaseUnit,
  apiShiftTime,
  apiEmergencyReason,
  apiAddStaffAttendance,
  apiAddTeamMemberContractHoursWithPhoto,
  apiGetTechnicianDetailsForAttendace,
  gotoHomePage,
  apiGetAssetDetails,
  apiGetNotificationListCount,
  apiEmergencySave,
  apiGetPendingAllWO,
  apiGetMenuList,
  apiBackgroundLocation,
  apiWorkOrderRating,
  apiPendingSignature,
  apiAssetDecommissionSave,
  apiGetReasonForAssetReplacement,
  apiSaveBreakInOutDetails,
  apiAssetForFMD,
  apiPunchInClient,
  apiPunchInClientContract,
  apiPunchInAreaGroup,
  apiCheckLogOut,
  apiAssetForRAK,
  apiBaseUnitForRAK,
} from '@/Services/getDBData';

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
  ZConsole,
  ZCommon,
  mediaCamera,
  checkValidString,
  getRandomColor,
  isNullOrEmpty,
} from '@/Services/zFunctions';
import { setCheckInternet, setOffline } from '@/Store/globalReducer';
import moment from 'moment';
import ReactNativeBlobUtil from 'react-native-blob-util';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { navigateAndSimpleReset } from '@/Navigators/utils';
import Spinner from 'react-native-loading-spinner-overlay';
import ChartRating from './ChartRating';
import NetInfo from '@react-native-community/netinfo';
import {
  updatePendingWorkOrders,
  listPendingWorkOrders,
  loadPendingWorkOrders,
  listEditingWorkOrders,
  listEditingPhotos,
  listEditingTasks,
  listEditingAcknowledge,
  listEditingAcknowledgeSS,
  pushStatusChangeRequests,
  getWorkOrderMetaDetailsOffline,
  fetchLocalWOMeta1,
  listEditingPhotos2,
  loadEditingItems,
  savePendingWOListLocal,
  eraseOfflineData,
  clearOfflineData_PhoneStorage,
  getLocal_WorkOrder_MetaDetails_Offline,
} from './offlineBox';
import NewRequest from './NewRequest';
import BarcodeQrScanner from './QRScannerVesion';
var data1 = null;
var allCount = {};
var Rm_PPm = null;
var RM_count = null;
var PPM_count = null;
var SS_count = null;
var VM_count = null;
var SPWO_count = null;
var NoRating_count = null;
var GatePassIn_count = null;
var GatePassOut_count = null;
var AssetReviewApproval = null;
//let arrRating = []
let arrScheduledDate = [];
let TechRating;
//var NotificationCount

const countObj = {
  17: 'PPM',
  15: 'RM',
  19: 'SS',
  11: 'VM',
  31: 'SPWO',
};
let ImageDateAndTime,
  TodayDate,
  DateAndTime,
  ImageFileName = '';
var imageUri;
var ScanFrom = 0;
let NRScanFrom = 0;
let ScanAssetFrom = '1';
let isEdit = '';
let PunchStatus = '';
let subscription;
const searchColumns = [
  'WONo',
  'WorkorderType',
  'WorkDescription',
  'Location',
  'Status',
  'Asset',
  'AssetCode',
  'MACAddress',
  'BaseUnitCode',
  'BaseUnitName',
  'ExternalRefNo',
  'TaskSheet',
];

const icAddTeam = require('@/Assets/Images/add_member.png');
const icRemoveTeam = require('@/Assets/Images/remove_member.png');
const icViewTeam = require('@/Assets/Images/view_member.png');

const icNewRequest = require('@/Assets/Images/new_request_home.png');
const icMapView = require('@/Assets/Images/map_view.png');
const icVerification = require('@/Assets/Images/ic_verification.png');

const icAssetAdd = require('@/Assets/Images/asset_add.png');
const icAssetHistory = require('@/Assets/Images/asset_history.png');
const icAssetVerification = require('@/Assets/Images/asset_verification.png');
const icAssetRFID = require('@/Assets/Images/rfid_tags.png');

const icAssetFMDAdd = require('@/Assets/Images/assetFMD_add.png');
const icAssetFMDHistory = require('@/Assets/Images/assetFMD_history.png');
const icAssetFMDVerification = require('@/Assets/Images/assetFMD_verification.png');
const icAssetFMDTransfer = require('@/Assets/Images/asset_transfer.png');
const icAssetFMDDisposal = require('@/Assets/Images/asset_dispose.png');
const icAssetFMDReplacement = require('@/Assets/Images/asset_replacement.png');
const icAssetFMDTagReplacement = require('@/Assets/Images/asset_tag_replacement.png');

const icBaseAdd = require('@/Assets/Images/create_Baseunit.png');
const icBaseHistory = require('@/Assets/Images/baseunit_history.png');
const icBaseVerification = require('@/Assets/Images/baseunit_verification.png');
const icBaseReplacement = require('@/Assets/Images/baseunit_tag_replacement.png');
const icBaseTag = require('@/Assets/Images/baseunit_tagging.png');

const icEmergency = require('@/Assets/Images/emergency.png');
const icCustomerApp = require('@/Assets/Images/customer_app.png');
const icInventory = require('@/Assets/Images/inventory.png');
const icMaterialConsumed = require('@/Assets/Images/material_consumed.png');
const icMaterialRequests = require('@/Assets/Images/material_requests.png');
const icReviewPending = require('@/Assets/Images/review_pending.png');

const icIncidentReporting = require('@/Assets/Images/incident_ic.png');
const icIncidentHistory = require('@/Assets/Images/incident_history_ic.png');

const icMTRChecklist = require('@/Assets/Images/MTR_CheckList.png');
const icMRTList = require('@/Assets/Images/MTR_list.png');
const icMTRpendingAck = require('@/Assets/Images/MTR_pending_ack.png');

const icGatepassin = require('@/Assets/Images/GatePass_in.png');
const icGatepassout = require('@/Assets/Images/GatePass_out.png');
const icGatepasshistory = require('@/Assets/Images/GatePass_history.png');
const code = [{ name: 'Current Code' }, { name: 'Old Code' }];
const asset_tag_code = [{ name: 'Tag (QR / Barcode)' }, { name: 'Asset Code' }];
const delay = 3 * 60 * 1000; // 3 minutes
export default HomePage = props => {
  const navigation = props.navigation;
  const { offline } = useSelector(state => state.global);
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const intervalRef = useRef(null);
  const intervalRef_GEO = useRef(null);
  const isLocationRequestInProgress = useRef(false);

  const appState = useRef(AppState.currentState);
  const timeoutRef = useRef(null);
  const isFocused = useIsFocused();

  const [loading, setLoading] = useState(false);

  const [isEnabled, setIsEnabled] = useState(false);
  const [showlogOut, setShowLogOut] = useState(false);
  const [showemergency, setShowEmergency] = useState(false);
  const [selected, setSelected] = useState([]);
  const [showassetverify, setShowAssetVerify] = useState(false);
  const [showassetverifyFMD, setShowAssetVerifyFMD] = useState(false);
  const [showassetTransfer, setShowAssetTransfer] = useState(false);

  const [showScanFMD, setShowScanFMD] = useState(false);
  const [assetFMDCode, setAssetFMDCode] = useState('');

  //const [barcode, setBarcode] = useState({ name: '' })
  const [barcode, setBarcode] = useState('');
  const [assetTagbarcode, setAssetTagBarcode] = useState('');
  const [assetCode, setAssetCode] = useState({});
  const [showscan, setShowScan] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [showlogIn, setShowLogIn] = useState(false);
  const [LogOut, setLogOut] = useState(false);
  const [punchInMenu, setPunchInMenu] = useState(false);
  const [userBreak, setUserBreak] = useState(false);
  const [showPunchInModal, setShowPunchInModal] = useState(false);
  const [switchOffline, setswitchOffline] = useState(false);
  const [rawMenuList, setrawMenuList] = useState({});

  const [avarageRating, setAvarageRating] = useState(0);
  /* date & time picker */
  const [date, setDate] = useState(new Date());
  const [mode, setMode] = useState('date');
  const [show, setShow] = useState(false);
  const [text1, setText1] = useState('Select Time');
  const [text2, setText2] = useState('Select Time');
  const [show1, setShow1] = useState(false);
  const [mode1, setMode1] = useState('date');
  const [date1, setDate1] = useState(new Date());

  const [pendingRatingCount, setPendingRatingCount] = useState(0);

  const [offlineEnable, setOfflineEnable] = useState(false);
  const [warningMessage, setWarningMessage] = useState('');

  /* Scanner  */
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState('');
  const [assetDetails, setAssetDetails] = useState(false);
  const [resultPrevious, setResultPrevious] = useState();
  /* Rating Chart */
  const [rating, setRating] = useState([]);
  const [scheduledDate, setScheduledDate] = useState([]);

  /* Chart */
  const [arrRating, setArrRating] = useState([]);

  const [isCurrent, setisCurrent] = useState(false);
  /* Emeergency Reason */
  const [selectEmgy, setselectEmgy] = useState({});
  const [emergency, setEmergency] = useState([]);

  const [client, setClient] = useState('');

  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState({});

  const [customerList, setCustomerList] = useState([]);
  const [selectCustomer, setSelectCustomer] = useState({});

  const [areaGroup, setAreaGroup] = useState([]);
  const [selectAreaGroup, setSelectAreaGroup] = useState({});

  const [area, setArea] = useState('');
  const [technician, setTechnician] = useState(Config.userInfo.StaffName);

  const [image, setImage] = useState('');
  const [close, setClose] = useState(false);
  const [techDetail, setTechDetail] = useState([]);
  const [showError, setShowError] = useState(false);
  const [assetColor, setAssetColor] = useState('red');
  const [showTransferError, setShowTransferError] = useState(false);
  const [showScanLocationError, setShowScanLocationError] = useState(false);
  const [showScrapError, setShowScrapError] = useState(false);
  const [showReasonError, setShowReasonError] = useState(false);
  const [showRemarkError, setShowRemarkError] = useState(false);
  /* Menu Array */
  const [WorkOrderList, setWorkOrderList] = useState([]);
  const [WorkOrderListReview, setWorkOrderListReview] = useState([]);
  const [WorkOrderListPending, setWorkOrderListPending] = useState([]);
  const [RMWorkOrder, setRMWorkOrder] = useState([]);
  const [SMWorkOrder, setSMWorkOrder] = useState([]);
  const [MyTeam, setMyTeam] = useState([]);
  const [Inventory, setInventory] = useState([]);
  const [Location, setLocation] = useState([]);
  const [Others, setOthers] = useState([]);
  const [AttendanceBooking, setAttendanceBooking] = useState([]);
  const [Assets, setAssets] = useState([]);
  const [AssetsFMD, setAssetsFMD] = useState([]);
  const [AssetsLink, setAssetsLink] = useState([]);
  const [Manage, setManage] = useState([]);
  const [Incident, setIncident] = useState([]);
  const [MTR, setMTR] = useState([]);
  const [MultipleAttendance, setMultipleAttendance] = useState([]);
  const [MMGP, setMMGP] = useState([]);
  const [Breaks, setBreaks] = useState([]);

  const [WorkOrderHeader, setWorkOrderHearder] = useState(false);
  const [WorkOrderHeaderReview, setWorkOrderHearderReview] = useState(false);
  const [WorkOrderHeaderPending, setWorkOrderHearderPending] = useState(false);
  const [RMWOHeader, setRMWOHeader] = useState(false);
  const [SMWOHeader, setSMWOHeader] = useState(false);
  const [MyTeamHeader, setMyTeamHeader] = useState(false);
  const [InventoryHeader, setInventoryHeader] = useState(false);
  const [LocationHeader, setLocationHeader] = useState(false);
  const [OthersHeader, setOthersHeader] = useState(false);
  const [AttendanceBookingHeader, setAttendanceBookingHeader] = useState(false);
  const [AssetsHeader, setAssetsHeader] = useState(false);
  const [AssetsHeaderFMD, setAssetsHeaderFMD] = useState(false);
  const [AssetsHeaderLink, setAssetsHeaderLink] = useState(false);
  const [ManageOurTeam, setManageOurTeam] = useState(false);
  const [IncidentHeader, setIncidentHeader] = useState(false);
  const [MTRHeader, setMTRHeader] = useState(false);
  const [MultipleAttendanceHeader, setMultipleAttendanceHeader] =
    useState(false);
  const [MMGPHeader, setMMGPHeader] = useState(false);
  const [BreaksHeader, setBreaksHeader] = useState(false);
  const [countNotification, setcountNotification] = useState(0);
  /* Options save state */
  const [value, setValue] = useState('');
  /* New Request Options*/
  const [showNewRwquest, setshowNewRwquest] = useState(false);
  const [showBreakIn, setShowBreakIn] = useState(false);
  const [showBreakOut, setShowBreakOut] = useState(false);
  const [showBreakStart, setShowBreakStart] = useState(false);

  const [showBaseUnit, setshowBaseUnit] = useState(false);
  const [showScanOption, setShowScanOption] = useState(false);
  const [scanCode, setScanCode] = useState('');
  const [fromScan, setfromScan] = useState('');

  const [Prominentdisclosure, setProminentdisclosure] = useState(false);
  const [offlineDisclosure, setOfflineDisclosure] = useState(false);
  const ratings = [1055, 331, 129, 55, 99];
  const [ratingWO, setRatingWO] = useState([]);

  const [showScanLocation, setShowScanLocation] = useState(false);
  const [showReplacement, setShowReplacement] = useState(false);
  const [showDispose, setShowDispose] = useState(false);
  const [selectReplace, setselectReplace] = useState({});
  const [showAction, setShowAction] = useState(false);
  const [replace, setReplace] = useState([]);
  const [locationType, setLocationType] = useState([]);
  const [selectLocationType, setSelectLocationType] = useState({});
  const [selectReplacement, setselectReplacement] = useState({});
  const [replacement, setReplacement] = useState([]);
  const [selectReason, setSelectReason] = useState({});
  const [reason, setReason] = useState([]);
  const [remark, setRemark] = useState('');
  const [scrap, setScrap] = useState('');
  const [assetItem, setAssetItem] = useState({});

  const [disablePushOut, setDisablePushOut] = useState(false);
  const [assetFMDMessage, setAssetFMDMessage] = useState([
    {
      id: 1,
      MessageType: '1',
      Message:
        'Searched Asset Tag code is not available but following data matches with the searched code',
    },
    {
      id: 2,
      MessageType: '2',
      Message:
        'Searched asset tag is not available for update as either it is a Non-Active / Decommissioned Asset or it is in Awaiting Approval status, hence not available for further actions',
    },
    {
      id: 3,
      MessageType: '3',
      Message:
        'Searched Tag code is an old Tag but was linked earlier with the following Asset. Do you want to view the the linked Asset?',
    },
    {
      id: 4,
      MessageType: '4',
      Message:
        'Searched Tag code is an old Tag but was linked earlier with the following Asset. The linked Asset is not available for update as either it is a Non-Active / Decommissioned Asset or it is in Awaiting Approval status, hence not available for further actions. ',
    },
  ]);

  const [baseUnitFMDMessage, setBaseUnitFMDMessage] = useState([
    {
      id: 1,
      MessageType: '1',
      Message:
        'Searched Tag code is NOT a Asset Tag but is linked to the following Baseunit. Do you want to get the List of Assets in this location?',
    },
  ]);

  const [selectFMDAssets, setSelectFMDAssets] = useState({});

  const [assetFMDetails, setAssetFMDetails] = useState({});
  const [levelDescription, setLevelDescription] = useState('');
  const [timestamp, setTimestamp] = useState(Date.now());
  const [showAssetFMDMessage, setShowAssetFMDMessage] = useState(false);
  const [assetType, setAssetType] = useState('');
  const [radioNR, setRadioNR] = useState([
    {
      id: 1,
      label: 'Manual Selection',
      value: 'manual',
      disable: false,
    },
    {
      id: 2,
      label: 'Scan Asset QR / Barcode',
      value: 'asset',
      disable: false,
    },
    {
      id: 3,
      label: 'Scan Baseunit QR / Barcode',
      value: 'baseunit',
      disable: false,
    },
  ]);

  const [radioBUnit, setRadioBUnit] = useState([
    {
      id: 1,
      label: 'Manual Entry',
      value: 'manual',
      disable: false,
    },
    {
      id: 3,
      label: 'Scan Baseunit QR / Barcode',
      value: 'baseunit',
      disable: false,
    },
  ]);

  const listPropDetails = [
    {
      id: 0,
      iname: 'map-o',
      title: 'Map View',
      onPress: () => props.navigation.navigate('map'),
      iflag: '0',
      isDisable: offline,
      useImage: true,
      image: icMapView,
    },
    {
      id: 2,
      iname: 'calendar-check-o',
      title: 'My Calender',
      onPress: () => props.navigation.navigate('calendar'),
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      iname: 'calendar-plus-o',
      title: 'New Request',
      //  onPress: () => props.navigation.navigate('CreateNewRequestStack'),
      onPress: () => {
        Zbox.CreateNewRequest = { WOType: 1, work_order_item: 'No Data' };
        props.navigation.navigate('CreateNewRequestStack');
        //  props.navigation.navigate('CreateNewRequestWOStack')
      },
      iflag: '0',
      id: 3,
      isDisable: offline,
      useImage: true,
      image: icNewRequest,
    },
    {
      iname: 'shopping-cart',
      title: 'Stores',
      onPress: () => props.navigation.navigate('StoresStack'),
      iflag: '0',
      id: 4,
      isDisable: offline,
      useImage: true,
      image: icInventory,
    },
    {
      id: 5,
      iname: 'search',
      title: 'Materials Consumed',
      onPress: () => props.navigation.navigate('MaterialHistory'),
      iflag: '0',
      isDisable: offline,
      useImage: true,
      image: icMaterialConsumed,
    },
    {
      id: 6,
      iname: 'search-plus',
      title: 'Material Requests',
      onPress: () => props.navigation.navigate('MaterialRequestHistory'),
      iflag: '0',
      isDisable: offline,
      useImage: true,
      image: icMaterialRequests,
    },
    {
      id: 7,
      iname: 'dropbox',
      title: 'Create New Asset',
      onPress: () => props.navigation.navigate('CreateNewAsset'),
      iflag: '0',
      isDisable: offline,
      useImage: true,
      image: icAssetAdd,
    },
    {
      id: 8,
      iname: 'calendar',
      title: 'Verify' + '\n' + 'Asset',
      onPress: () => setShowAssetVerify(true),
      iflag: '0',
      isDisable: offline,
      useImage: true,
      image: icAssetVerification,
    },
    {
      id: 9,
      iname: 'calendar',
      title: 'Asset History',
      onPress: () => props.navigation.navigate('AssetHistoryStack'),
      iflag: '0',
      isDisable: offline,
      useImage: true,
      image: icAssetHistory,
    },
    {
      id: 10,
      iname: 'group',
      title: 'Add New Member',
      onPress: () => props.navigation.navigate('memberAdd'),
      isDisable: offline,
      useImage: true,
      image: icAddTeam,
    },
    {
      id: 11,
      iname: 'group',
      title: 'Remove Member',
      onPress: () => props.navigation.navigate('memberRemove'),
      iflag: '0',
      isDisable: offline,
      useImage: true,
      image: icRemoveTeam,
    },
    {
      id: 12,
      iname: 'group',
      title: 'View Team',
      onPress: () => props.navigation.navigate('Viewmember'),
      iflag: '1',
      isDisable: offline,
      useImage: true,
      image: icViewTeam,
    },
    {
      id: 13,
      iname: 'home',
      title: 'Beacon Scanner',
      onPress: () => props.navigation.navigate('BeaconStack'),
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      id: 14,
      iname: 'building',
      title: 'Base Unit Creation',
      onPress: () => props.navigation.navigate('BaseUnit'),
      iflag: '0',
      isDisable: offline,
      useImage: true,
      image: icBaseAdd,
    },
    {
      id: 23,
      iname: 'building',
      title: 'Base Unit Verification',
      // onPress: () => props.navigation.navigate('BaseUnitVerification'),
      onPress: () => {
        ScanFrom = 1;
        //setScan(true)
        //  setResult()
        props.navigation.navigate('BaseUnitScan');
      },
      iflag: '0',
      isDisable: offline,
      useImage: true,
      image: icBaseVerification,
    },
    {
      id: 15,
      iname: 'calendar',
      title: 'RM WO',
      onPress: () => {
        Zbox.SelectedWOType = 'R';
        Zbox.WorkOrder = 'RM';
        props.navigation.navigate('WorkOrderStack');
      },
      iflag: '1',
      isDisable: false,
      useImage: false,
      image: '',
    },
    {
      id: 16,
      iname: 'timer',
      title: 'History RM',
      onPress: () => {
        Zbox.SelectedWOType = 'R';
        Zbox.WorkOrder = 'RM';
        props.navigation.navigate('RMWOHistory');
      },
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      id: 17,
      iname: 'calendar',
      title: 'PPM WO',
      onPress: () => {
        Zbox.SelectedWOType = 'P';
        Zbox.WorkOrder = 'PPM';
        props.navigation.navigate('WorkOrderStack');
      },
      iflag: '1',
      isDisable: false,
      useImage: false,
      image: '',
    },
    {
      id: 18,
      iname: 'timer',
      title: 'History PPM',
      onPress: () => {
        Zbox.SelectedWOType = 'P';
        Zbox.WorkOrder = 'PPM';
        props.navigation.navigate('PPMWOHistory');
      },
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      id: 19,
      iname: 'calendar',
      title: 'SS WO',
      onPress: () => {
        Zbox.SelectedWOType = 'S';
        Zbox.WorkOrder = 'SS';
        props.navigation.navigate('WorkOrderStack');
      },
      iflag: '1',
      isDisable: false,
      useImage: false,
      image: '',
    },
    {
      id: 20,
      iname: 'timer',
      title: 'History SS',
      onPress: () => {
        Zbox.SelectedWOType = 'S';
        Zbox.WorkOrder = 'SS';
        props.navigation.navigate('SSWOHistory');
      },
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      id: 21,
      iname: 'calendar',
      title: 'Customer' + '\n' + ' App',
      onPress: () => setShowScan(true),
      iflag: '0',
      isDisable: offline,
      useImage: true,
      image: icCustomerApp,
    },
    {
      id: 22,
      iname: 'calendar',
      title: 'Unforeseen' + '\n' + 'day off',
      onPress: () => {
        loadEmergencyReason();
      },
      iflag: '0',
      isDisable: offline,
      useImage: true,
      image: icEmergency,
    },
    {
      id: 24,
      iname: 'calendar',
      title: 'Sales Enquiry',
      onPress: () => props.navigation.navigate('SalesEnquiry'),
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      id: 25,
      iname: 'calendar',
      title: 'Punch In',
      onPress: () => setShowLogIn(true),
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      id: 26,
      iname: 'calendar',
      title: 'Punch In',
      onPress: () => {
        Zbox.PunchIn = '1';
        props.navigation.navigate('PunchIn');
      },
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      id: 27,
      iname: 'calendar',
      title: 'Punch Out',
      onPress: () => {
        Zbox.PunchIn = '0';
        props.navigation.navigate('PunchOut');
      },
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      id: 28,
      iname: 'calendar',
      title: 'Exception Punch Out',
      onPress: () => {
        Zbox.PunchIn = '0';
        props.navigation.navigate('ExceptionPunchOut');
      },
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      id: 29,
      iname: 'calendar',
      title: ' Punch In',
      onPress: () => props.navigation.navigate('MultiPunchIn'),
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      id: 30,
      iname: 'calendar',
      title: 'Punch Out',
      onPress: () => props.navigation.navigate('MultiPunchOut'),
      iflag: '0',
      isDisable: offline,
    },
    {
      id: 31,
      iname: 'signing',
      title: 'Review Pending',
      onPress: () => props.navigation.navigate('SignatureHoldWO'),
      iflag: '1',
      isDisable: offline,
      useImage: true,
      image: icReviewPending,
    },
    {
      id: 32,
      iname: 'group',
      title: 'My Team',
      onPress: () => null,
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      id: 33,
      iname: 'clock-o',
      title: 'Schedule',
      onPress: () => null,
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      id: 34,
      iname: 'calendar',
      title: 'My Team Calender',
      onPress: () => props.navigation.navigate('SupervisorCalender'),
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      id: 35,
      iname: 'calendar',
      title: 'My Team Map',
      onPress: () => props.navigation.navigate('SupervisorTeamMap'),
      iflag: '0',
      isDisable: offline,
      useImage: true,
      image: icMapView,
    },
    {
      id: 36,
      iname: 'calendar',
      title: 'My Teams Member',
      onPress: () => props.navigation.navigate('SupervisorTeam'),
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      id: 37,
      iname: 'timer',
      title: 'Awaiting Entry',
      onPress: () => {
        props.navigation.navigate('PendingGatePass');
      },
      iflag: '1',
      isDisable: false,
      useImage: false,
      image: '',
    },
    {
      id: 38,
      iname: 'timer',
      title: 'History GatePass-in',
      onPress: () => {
        props.navigation.navigate('Gatepassin');
      },
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },

    {
      id: 39,
      iname: 'timer',
      title: 'Awaiting Exit',
      onPress: () => {
        props.navigation.navigate('');
      },
      iflag: '1',
      isDisable: false,
      useImage: false,
      image: '',
    },
    {
      id: 40,
      iname: 'timer',
      title: 'History GatePass-out',
      onPress: () => {
        props.navigation.navigate('');
      },
      iflag: '0',
      isDisable: offline,
      useImage: false,
      image: '',
    },
    {
      id: 41,
      iname: 'timer',
      title: 'Open GatePass-in',
      onPress: () => {
        props.navigation.navigate('');
      },
      iflag: '1',
      isDisable: false,
      useImage: false,
      image: '',
    },
  ];
  const [menu, setMenu] = useState(listPropDetails);
  const onChange = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShow(Platform.OS === 'ios');
    setDate(currentDate);

    let tempDate = new Date(currentDate);

    let fTime = tempDate.getHours() + ':' + tempDate.getMinutes();
    setText1(fTime);
  };
  const onChange1 = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShow1(Platform.OS === 'ios');
    setDate1(currentDate);

    let tempDate = new Date(currentDate);

    let fTime = tempDate.getHours() + ':' + tempDate.getMinutes();

    setText2(fTime);
  };

  const showMode = currentMode => {
    setShow(true);
    setMode(currentMode);
  };
  const showMode1 = currentMode => {
    setShow1(true);
    setMode1(currentMode);
  };

  const toggleSwitch = async () => {
    const net_connect_enable = await checkNetWork();

    if (net_connect_enable) {
      try {
        if (offline) {
          await onlineTasks();
          await AsyncStorage.removeItem('offline_mode');
        } else {
          setOfflineDisclosure(true);
          await eraseOfflineData();
          await offlineTasks();
          await AsyncStorage.setItem('offline_mode', 'true');
          ZConsole('offline mode on');
          setOfflineDisclosure(false);
          dispatch(setCheckInternet(false));
        }
      } catch (error) {
        ZConsole('toggleSwitch Error ', error);
        // ZCommon.dispatch(setOffline(!offline));
      }

      dispatch(setOffline(!offline));
    } else {
      ZCommon.ShowSnack(
        'No internet connection. Please check your connection.',
      );
    }
  };

  const openCamera = async () => {
    const pictures = await mediaCamera();
    if (pictures) {
      const img = pictures[0];
      ImageFileName = moment().format('DDMMYYYYHHmmssA') + '.png';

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
    }
  };

  const OnTimeStampAdded = new_Item => {
    ZConsole('Added Item ', new_Item);
    setImage(new_Item.uri);
    setClose(true);
  };

  const deleteAlert = () => {
    Alert.alert('Warning!', 'Are you sure want to delete photo!', [
      {
        text: 'No',
        onPress: () => ZConsole('Cancel Pressed'),
        style: 'cancel',
      },
      {
        text: 'Yes',
        onPress: () => {
          setImage('');
          setClose(false);
        },
      },
    ]);
  };

  const LoadTechDetails = async () => {
    const params = {};
    const response = await apiGetTechnicianDetailsForAttendace(params);
    ZConsole('apiGetTechnicianDetailsForAttendace ', response);
    if (response && response.Technician[0]?.Technicians) {
      const arr = response.Technician[0].Technicians[0];
      setClient(arr.ClientName);
      setContract(arr.ContractName);
      setArea(arr.AreaGroupName);
      setTechnician(arr.StaffName);
      setTechDetail(arr);
    }
  };

  /* Punch Out Search */

  const PunchOutCalls = async () => {
    setShowLogOut(false);
    PunchStatus = '0';
    ZCommon.ShowLoading(true);
    setShowPunchInModal(true);
    setSelectCustomer({});
    setSelectContract({});
    setSelectAreaGroup({});

    var Client = await AsyncStorage.getItem('Client');
    Client = JSON.parse(Client);

    ZConsole('Client ', Client);
    var Contract = await AsyncStorage.getItem('Contract');
    Contract = JSON.parse(Contract);

    ZConsole('Contract ', Contract);
    var AreaGroup = await AsyncStorage.getItem('AreaGroup');
    AreaGroup = JSON.parse(AreaGroup);
    ZConsole('AreaGroup ', AreaGroup);
    if (!offline) {
      await SearchPunchInClient();

      if (!isNullOrEmpty(Client?.ClientId)) {
        setSelectCustomer(Client);

        await SearchPunchInClientContract(Client.ClientId);

        setSelectContract(Contract);

        await SearchPunchInAreaGroup(Contract.ClientcontractId);

        setSelectAreaGroup(AreaGroup);
      }
      ZCommon.ShowLoading(false);
    }
  };

  const SearchPunchInClient = async () => {
    setCustomerList([]);
    setContract([]);
    setAreaGroup([]);
    const params = {};
    const response = await apiPunchInClient(params);
    ZConsole('PunchInClient ', response);
    if (response && response.ClientLists?.length) {
      setCustomerList(response.ClientLists);
    }
  };

  const SearchPunchInClientContract = async id => {
    setContract([]);
    const params = {
      ClientId: id,
    };
    const response = await apiPunchInClientContract(params);
    ZConsole('PunchInClientContract ', response);
    if (response && response.ClientContractLists?.length) {
      setContract(response.ClientContractLists);
    }
  };

  const SearchPunchInAreaGroup = async id => {
    setAreaGroup([]);
    const params = {
      ClientContractId: id,
    };
    const response = await apiPunchInAreaGroup(params);
    ZConsole('PunchInAreaGroup ', response);
    if (response && response.AreaGroupLists?.length) {
      setAreaGroup(response.AreaGroupLists);
    }
  };
  /* -------- */

  const LoadPunchInClient = async () => {
    setCustomerList([]);
    setSelectCustomer({});
    setContract([]);
    setSelectContract({});
    setAreaGroup([]);
    setSelectAreaGroup({});
    const params = {};
    const response = await apiPunchInClient(params);
    ZConsole('PunchInClient ', response);
    if (response && response.ClientLists?.length) {
      setCustomerList(response.ClientLists);

      if (response.ClientLists.length === 1) {
        if (PunchStatus === '1') {
          AsyncStorage.setItem(
            'Client',
            JSON.stringify(response.ClientLists[0]),
          );
        }

        setSelectCustomer(response.ClientLists[0]);
        await LoadPunchInClientContract(response.ClientLists[0].ClientId);
      }
    }
  };

  const LoadPunchInClientContract = async id => {
    ZCommon.ShowLoading(true);
    setContract([]);
    setSelectContract({});
    setAreaGroup([]);
    setSelectAreaGroup({});
    const params = {
      ClientId: id,
    };
    const response = await apiPunchInClientContract(params);
    ZConsole('PunchInClientContract ', response);
    if (response && response.ClientContractLists?.length) {
      setContract(response.ClientContractLists);
      if (response.ClientContractLists.length === 1) {
        if (PunchStatus === '1') {
          AsyncStorage.setItem(
            'Contract',
            JSON.stringify(response.ClientContractLists[0]),
          );
        }

        setSelectContract(response.ClientContractLists[0]);
        await LoadPunchInAreaGroup(
          response.ClientContractLists[0].ClientcontractId,
        );
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadPunchInAreaGroup = async id => {
    ZCommon.ShowLoading(true);
    setAreaGroup([]);
    setSelectAreaGroup({});
    const params = {
      ClientContractId: id,
    };
    const response = await apiPunchInAreaGroup(params);
    ZConsole('PunchInAreaGroup ', response);
    if (response && response.AreaGroupLists?.length) {
      setAreaGroup(response.AreaGroupLists);
      if (response.AreaGroupLists.length === 1) {
        if (PunchStatus === '1') {
          AsyncStorage.setItem(
            'AreaGroup',
            JSON.stringify(response.AreaGroupLists[0]),
          );
        }

        setSelectAreaGroup(response.AreaGroupLists[0]);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const CheckLogOut = async () => {
    ZCommon.ShowLoading(true);
    const response = await apiCheckLogOut();

    props.navigation.navigate('login');
    ZCommon.ShowLoading(false);
  };

  const uploadLocation = async () => {
    const response = await apiBackgroundLocation();
  };

  const Log_Out = async () => {
    if (offline) {
      ZCommon.ShowSnack("Can't logout in offline mode ");
      return;
    }
    /*  const params = {};
    const response = await apiGetTechnicianDetailsForAttendace(params);
    if (response && response.Technician[0]?.Technicians) {
      //  const tech_out = response.Technician[0].Technicians[0]
      setShowLogOut(true);
    } else {
      setLogOut(true);
    } */

    if (Number(Config.userInfo.LogId) === 0) {
      setLogOut(true);
    } else {
      const params = {};
      const response = await apiGetTechnicianDetailsForAttendace(params);
      if (response && response.Technician[0]?.Technicians) {
        //  const tech_out = response.Technician[0].Technicians[0]
        setShowLogOut(true);
      } else {
        setLogOut(true);
      }
    }
  };

  const LoadTechDetailsOut = async () => {
    setDisablePushOut(true);
    const params = {};
    const response = await apiGetTechnicianDetailsForAttendace(params);
    if (response && response.Technician[0]?.Technicians) {
      const tech_out = response.Technician[0].Technicians[0];
      const params = {
        MemberId: tech_out.StaffId,
        LeaderId: Config.userInfo.ID,
        sv_App_DayStartId: tech_out.sv_App_DayStartId,
        MemberName: tech_out.StaffName,
        PunchIn: '0',
        Latitude: Config.latitude,
        Longitude: Config.longitude,
        ImageNames: '',
        ContractId: tech_out.ContractId,
        AttendanceSourceId: '1',
        ClientId: tech_out.ClientId,
        AreagroupId: tech_out.AreaGroupId,
        IsLeader: 'true',
      };
      const addAttendance = await apiAddStaffAttendance(params);
      if (addAttendance) {
        var attendance_id = addAttendance.AddStaffAttendance[0].Member[0].Id;

        ZCommon.ShowSnack('Successfully Updated');
        gotoHomePage();
      }

      ZCommon.ShowLoading(false);
    }
  };

  const AddPunchIn = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      MemberId: Config.userInfo.StaffId,
      LeaderId: Config.userInfo.ID,
      sv_App_DayStartId: '0',
      MemberName: Config.userInfo.StaffName,
      PunchIn: PunchStatus,
      Latitude: Config.latitude,
      Longitude: Config.longitude,
      ImageNames: ImageFileName,
      ContractId: selectContract.ClientcontractId,
      AttendanceSourceId: '1',
      ClientId: selectCustomer.ClientId,
      AreagroupId: selectAreaGroup.AreaGroupId,
      IsLeader: 'false',
    };

    ZConsole('AddPunchIn params ', params);

    const response = await apiAddStaffAttendance(params);
    if (response) {
      var attendance_id = response.AddStaffAttendance[0].Member[0].Id;

      image ? await PunchInPhoto(attendance_id) : await PunchInSuccess();
    }
  };

  const PunchInSuccess = async () => {
    setShowPunchInModal(!showPunchInModal);
    if (PunchStatus === '0') {
      await AsyncStorage.setItem('Client', '');
      await AsyncStorage.setItem('Contract', '');
      await AsyncStorage.setItem('AreaGroup', '');

      ZCommon.ShowSnack('Successfully Updated');
      gotoHomePage();
    } else {
      Config.userInfo.LogId = '1';
      setShowLogIn(!showlogIn);
      setPunchInMenu(false);
    }

    ZCommon.ShowLoading(false);
  };

  const PunchInPhoto = async attendance_id => {
    const params = {
      ImageNames: ImageFileName,
      sv_App_StaffIds: '0',
      ContractId: selectContract.ClientcontractId,
      sv_App_DayStartIds: attendance_id,
      HoursId: '0',
    };
    const response1 = await apiAddTeamMemberContractHoursWithPhoto(params);
    if (response1 && response1.AddTeamContractHoursWithPhoto?.Member) {
      const HPM = response1.AddTeamContractHoursWithPhoto?.Member[0].Id;

      await PunchInSuccess();
      //upDateObject()
    }
  };

  const checkImage = async () => {
    if (!close) {
      ZCommon.ShowSnack('Photo is mandatory. Please include one photograph.');
      return;
    }

    await submitMedia();
  };

  const checkVaild = async () => {
    // selectCustomer
    // selectContract
    // selectAreaGroup

    if (Object.keys(selectCustomer).length == 0) {
      ZCommon.ShowSnack('Please fill Client !');
      return;
    }

    if (Object.keys(selectContract).length == 0) {
      ZCommon.ShowSnack('Please fill Client Contract / Facility !');
      return;
    }
    if (Object.keys(selectAreaGroup).length == 0) {
      ZCommon.ShowSnack('Please fill Area Group !');
      return;
    }

    Config.IsPunchinPhotoMandatory ? checkImage() : await AddPunchIn();
  };
  const submitMedia = async () => {
    const params = {
      FileName: ImageFileName,
      SessionId: Config.deviceID,
      Token: Config.Token,
      DeviceName: Config.DeviceName,
      IPAddress: Config.IpAddress,
      UniqueReferenceKey: Config.deviceID,
      Accept: 'application/json',
      'Content-Type': 'application/octet-stream',
    };
    ZCommon.ShowLoading(true);
    ReactNativeBlobUtil.fetch(
      'POST',
      Config.baseURLLocal + EndPoints.postImageAPI,
      {
        FileName: ImageFileName,
        SessionId: Config.deviceID,
        Token: Config.Token,
        DeviceName: Config.DeviceName,
        IPAddress: Config.IpAddress,
        UniqueReferenceKey: Config.deviceID,
        Accept: 'application/json',
        'Content-Type': 'application/octet-stream',
      },
      ReactNativeBlobUtil.wrap(image),
    )
      .then(res => {
        const json1 = res.json();
        if (
          json1 &&
          json1.Project?.Message === 'Recieved the image on server'
        ) {
          AddPunchIn();
        }
      })
      .catch(err => {
        ZConsole('Submit Media Error', err);
      });
  };

  const ValidationScan = () => {
    //Start Scanning
    setScan(true);
    setResult();
    setShowScanOption(!showScanOption);
  };
  const clearNewRequest = () => {
    NewRequest.Area = '';
    NewRequest.Customer = '';
    NewRequest.Unit = '';
    NewRequest.Contract = '';
    NewRequest.LocationLevel = '';
    NewRequest.ReportedBy = '';
    NewRequest.Servicedetails = '';
    NewRequest.Asset = '';
    NewRequest.FaultCategory = '';
    NewRequest.FaultCode = '';
    NewRequest.Description = '';
    NewRequest.Priority = '';
    NewRequest.PriorityReason = '';
    NewRequest.PriorityRemarks = '';
    NewRequest.Property = '';
    NewRequest.Zone = '';
    NewRequest.ZoneGroup = '';
    NewRequest.SubZone = '';
    NewRequest.BaseUnit = '';
    NewRequest.SubUnit = '';
    NewRequest.isEnabled = false;

    ZConsole('New Request Cleared');
  };
  const NewReqeustNavigation = () => {
    if (Object.keys(value).length == 0) {
      ZCommon.ShowSnack('Please Select Options !');
      return;
    }
    clearNewRequest();
    setshowNewRwquest(!showNewRwquest);
    value === 'manual'
      ? ((Zbox.CreateNewRequest = { WOType: 1, work_order_item: 'No Data' }),
        props.navigation.navigate('CreateNewRequestStack'))
      : value === 'asset'
      ? ((NRScanFrom = 1), setfromScan('Asset Code'), setShowScanOption(true))
      : value === 'baseunit'
      ? ((NRScanFrom = 1),
        setfromScan('Base Unit Code'),
        setShowScanOption(true))
      : null;

    setValue('');
  };

  const BaseUnitNavigation = () => {
    if (Object.keys(value).length == 0) {
      ZCommon.ShowSnack('Please Select Options !');
      return;
    }
    ZConsole('NRScanFrom ', NRScanFrom);

    setshowBaseUnit(!showBaseUnit);
    value === 'manual'
      ? props.navigation.navigate('BaseUnit')
      : value === 'baseunit'
      ? ((NRScanFrom = 3),
        setfromScan('Base Unit Code'),
        setShowScanOption(true))
      : null;

    setValue('');
  };

  const focusloadDashboardData = async () => {
    setLoading(true);
    //   ZCommon.ShowLoading(true);

    const response = await apiGetPendingWOCount();
    if (response) {
      data1 = response;
      if (response && response.WorkOrders[0]?.PendingWorkOrders) {
        allCount = response.WorkOrders[0]?.PendingWorkOrders[0];
        //getting the RM,PPM and SS Work order count
        Rm_PPm =
          Number(allCount.PPM) + Number(allCount.RM) + Number(allCount.VW);
        RM_count = Number(allCount.RM) > 0 ? Number(allCount.RM) : null;
        PPM_count = allCount.PPM > 0 ? parseInt(allCount.PPM) : null;
        SS_count = allCount.SS > 0 ? parseInt(allCount.SS) : null;
        VM_count = allCount.VM > 0 ? parseInt(allCount.VM) : null;
        SPWO_count = allCount.SPWO > 0 ? parseInt(allCount.SPWO) : null;
        NoRating_count =
          allCount.NoRating > 0 ? parseInt(allCount.NoRating) : null;
        setPendingRatingCount(NoRating_count);
        GatePassIn_count =
          allCount.PendingGatePassIn > 0
            ? parseInt(allCount.PendingGatePassIn)
            : null;
        GatePassOut_count =
          allCount.PendingGatePassOut > 0
            ? parseInt(allCount.PendingGatePassOut)
            : null;

        AssetReviewApproval =
          allCount.AssetReviewApproval > 0
            ? parseInt(allCount.AssetReviewApproval)
            : null;

        var arr = listPropDetails.map(obj => {
          //isDisable
          if (obj.id === 15) {
            return { ...obj, count: RM_count };
          } else if (obj.id === 17) {
            return { ...obj, count: PPM_count };
          } else if (obj.id === 19) {
            return { ...obj, count: SS_count };
          } else if (obj.id === 12) {
            return { ...obj, count: VM_count };
          } else if (obj.id === 31) {
            return { ...obj, count: SPWO_count };
          }
          // 👇️ otherwise return the object as is

          return obj;
        });

        ZConsole('Menu Array ', JSON.stringify(arr));

        setMenu(arr);
      }
    }
    await loadMenu();
    await loadRating();
    await loadWOChart();
    await loadNotificationCount();
    await loadShiftTime();
    setLoading(false);
    // ZCommon.ShowLoading(false);
  };

  const refreshloadDashboardData = async () => {
    // setLoading(true);
    ZCommon.ShowLoading(true);

    const response = await apiGetPendingWOCount();
    if (response) {
      data1 = response;
      if (response && response.WorkOrders[0]?.PendingWorkOrders) {
        allCount = response.WorkOrders[0]?.PendingWorkOrders[0];
        //getting the RM,PPM and SS Work order count
        Rm_PPm =
          Number(allCount.PPM) + Number(allCount.RM) + Number(allCount.VW);
        RM_count = Number(allCount.RM) > 0 ? Number(allCount.RM) : null;
        PPM_count = allCount.PPM > 0 ? parseInt(allCount.PPM) : null;
        SS_count = allCount.SS > 0 ? parseInt(allCount.SS) : null;
        VM_count = allCount.VM > 0 ? parseInt(allCount.VM) : null;
        SPWO_count = allCount.SPWO > 0 ? parseInt(allCount.SPWO) : null;
        NoRating_count =
          allCount.NoRating > 0 ? parseInt(allCount.NoRating) : null;
        setPendingRatingCount(NoRating_count);
        GatePassIn_count =
          allCount.PendingGatePassIn > 0
            ? parseInt(allCount.PendingGatePassIn)
            : null;
        GatePassOut_count =
          allCount.PendingGatePassOut > 0
            ? parseInt(allCount.PendingGatePassOut)
            : null;

        var arr = listPropDetails.map(obj => {
          //isDisable
          if (obj.id === 15) {
            return { ...obj, count: RM_count };
          } else if (obj.id === 17) {
            return { ...obj, count: PPM_count };
          } else if (obj.id === 19) {
            return { ...obj, count: SS_count };
          } else if (obj.id === 12) {
            return { ...obj, count: VM_count };
          } else if (obj.id === 31) {
            return { ...obj, count: SPWO_count };
          }
          // 👇️ otherwise return the object as is

          return obj;
        });

        ZConsole('Menu Array ', JSON.stringify(arr));

        setMenu(arr);
      }
    }
    await loadMenu();
    await loadRating();
    await loadWOChart();
    // setLoading(false);
    ZCommon.ShowLoading(false);
  };

  const loadDashboardData = async () => {
    setLoading(true);
    //ZCommon.ShowLoading(true)
    ZConsole('calling over all count data');
    const response = await apiGetPendingWOCount();
    if (response) {
      data1 = response;
      if (response && response.WorkOrders[0]?.PendingWorkOrders) {
        allCount = response.WorkOrders[0]?.PendingWorkOrders[0];
        //getting the RM,PPM and SS Work order count
        Rm_PPm =
          Number(allCount.PPM) + Number(allCount.RM) + Number(allCount.VW);
        RM_count = Number(allCount.RM) > 0 ? Number(allCount.RM) : null;
        PPM_count = allCount.PPM > 0 ? parseInt(allCount.PPM) : null;
        SS_count = allCount.SS > 0 ? parseInt(allCount.SS) : null;
        VM_count = allCount.VM > 0 ? parseInt(allCount.VM) : null;
        SPWO_count = allCount.SPWO > 0 ? parseInt(allCount.SPWO) : null;

        /*
            var obj1=listPropDetails.find(ele=>ele.id===15)
            obj1.count=RM_count;
            setRefresh(!refresh)
      */
        var arr = listPropDetails.map(obj => {
          //isDisable
          if (obj.id === 15) {
            return { ...obj, count: RM_count };
          } else if (obj.id === 17) {
            return { ...obj, count: PPM_count };
          } else if (obj.id === 19) {
            return { ...obj, count: SS_count };
          } else if (obj.id === 12) {
            return { ...obj, count: VM_count };
          } else if (obj.id === 31) {
            return { ...obj, count: SPWO_count };
          }
          // 👇️ otherwise return the object as is

          return obj;
        });

        // arr = arr.map(ele => {
        //   return {
        //     ...ele,
        //     isDisable: Config.userInfo.LogId === '0' ? true : false,
        //   }
        // })
        ZConsole('Menu Array ', JSON.stringify(arr));

        setMenu(arr);
      }
    }
    await loadMenu();
    await loadWOChart();
    await loadRating();
    //await loadChart()
    await loadNotificationCount();
    await loadShiftTime();

    setLoading(false);
    //ZCommon.ShowLoading(false)
  };

  const formMenuArrayOffline = async () => {
    if (listPendingWorkOrders.length) {
      RM_count = listPendingWorkOrders.filter(
        ele =>
          ele.WorkorderType === 'Reactive Maintenance' && ele.StatusId !== '7',
      ).length;
      PPM_count = listPendingWorkOrders.filter(
        ele =>
          ele.WorkorderType === 'Preventive Maintenance' &&
          ele.StatusId !== '7',
      ).length;
      SS_count = listPendingWorkOrders.filter(
        ele => ele.WorkorderType === 'Soft Services' && ele.StatusId !== '7',
      ).length;
    }

    var itemMenu = await AsyncStorage.getItem('offlineMenu');
    itemMenu = JSON.parse(itemMenu);

    const IsWorkOrdercount = itemMenu?.IsWorkOrdercount;

    /*  Work Order*/

    if (IsWorkOrdercount === '1' && itemMenu?.WorkOrder?.length) {
      setWorkOrderHearder(true);

      var arr = [...itemMenu?.WorkOrder];

      var arr2 = arr.filter(item => item.Id !== '4');
      arr2 = arr2.map(obj => {
        const updatedObj = {
          ...obj,
          isDisable: true,
          imgDisable: obj.UseImage === 'False' ? false : true,
          Image:
            obj.Id === '1'
              ? icMapView
              : obj.Id === '3'
              ? icNewRequest
              : obj.Id === '4'
              ? icReviewPending
              : obj.Image,
          count: obj.Id === '4' ? SPWO_count : 0,
        };
        return updatedObj;
      });

      setWorkOrderList(arr2);

      /* Review Pending */
      var arrPending = [...itemMenu?.WorkOrder];
      var arrPending2 = arrPending.filter(item => item.Id === '4');
      if (arrPending2.length) {
        setWorkOrderHearderReview(true);
        arrPending2 = arrPending2.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: true,
            imgDisable: obj.UseImage === 'False' ? false : true,
            Image: icReviewPending,
            count: obj.Id === '4' ? SPWO_count : 0,
          };
          return updatedObj;
        });
        ZConsole('arrPending2 ', arrPending2);
        setWorkOrderListReview(arrPending2);
      }
    }

    /*  Breaks */
    const IsBreakInCount = itemMenu?.IsBreakInCount;
    if (IsBreakInCount === '1' && itemMenu?.BreakIn?.length) {
      setBreaksHeader(true);
      var arr = [...itemMenu?.BreakIn];
      arr = arr.map(obj => {
        const updatedObj = {
          ...obj,
          isDisable: false,
          imgDisable: obj.UseImage === 'False' ? false : true,
          Image: icAddTeam,
          count: 0,
        };
        return updatedObj;
      });

      setBreaks(arr);
    }

    /*  Reactive Maintenance*/
    const IsReactiveMaintenanceCount = itemMenu?.IsReactiveMaintenanceCount;
    if (
      IsReactiveMaintenanceCount === '1' &&
      itemMenu?.ReactiveMaintenance?.length
    ) {
      setRMWOHeader(true);
      var arr = [...itemMenu?.ReactiveMaintenance];
      arr = arr.map(obj => {
        const updatedObj = {
          ...obj,
          //isDisable: obj.Id === "5" ? false : offline,
          isDisable: obj.Id !== '5',
          imgDisable: obj.UseImage === 'False' ? false : true,
          count: obj.Id === '5' ? RM_count : 0,
        };
        return updatedObj;
      });

      setRMWorkOrder(arr);
    }

    /* Schedule Maintenance  */
    const IsScheduleMaintenanceCount = itemMenu?.IsScheduleMaintenanceCount;
    if (
      IsScheduleMaintenanceCount === '1' &&
      itemMenu?.ScheduleMaintenance?.length
    ) {
      setSMWOHeader(true);
      var arr = [...itemMenu?.ScheduleMaintenance];
      arr = arr.map(obj => {
        const updatedObj = {
          ...obj,
          isDisable: obj.Id === '7' ? false : obj.Id === '9' ? false : true,
          imgDisable: obj.UseImage === 'False' ? false : true,
          count: obj.Id === '7' ? PPM_count : obj.Id === '9' ? SS_count : 0,
        };
        return updatedObj;
      });

      setSMWorkOrder(arr);
    }

    /* Supervisor  */
    const IsSupervisorCount = itemMenu?.IsSupervisorCount;
    if (IsSupervisorCount === '1' && itemMenu?.Supervisor?.length) {
      setWorkOrderHearderPending(true);
      var arr = [...itemMenu?.Supervisor];
      arr = arr.map(obj => {
        const updatedObj = {
          ...obj,
          isDisable: false,
          imgDisable: obj.UseImage === 'False' ? false : true,
          Image: obj.Id === '42' ? icVerification : icViewTeam,
          count: 0,
        };
        return updatedObj;
      });

      setWorkOrderListPending(arr);
    }

    /* My Team  */
    const IsMyTeamcount = itemMenu?.IsMyTeamcount;
    if (IsMyTeamcount === '1' && itemMenu?.MyTeam?.length) {
      setMyTeamHeader(true);
      var arr = [...itemMenu?.MyTeam];
      arr = arr.map(obj => {
        const updatedObj = {
          ...obj,
          isDisable: true,
          imgDisable: obj.UseImage === 'False' ? false : true,
          Image:
            obj.Id === '11'
              ? icAddTeam
              : obj.Id === '12'
              ? icRemoveTeam
              : icViewTeam,
          count: obj.Id === '13' ? VM_count : 0,
        };
        return updatedObj;
      });

      setMyTeam(arr);
    }

    /* Inventory  */
    const IsInventoryCount = itemMenu?.IsInventoryCount;
    if (IsInventoryCount === '1' && itemMenu?.Inventory?.length) {
      setInventoryHeader(true);
      var arr = [...itemMenu?.Inventory];
      arr = arr.map(obj => {
        const updatedObj = {
          ...obj,
          isDisable: true,
          imgDisable: obj.UseImage === 'False' ? false : true,
          Image:
            obj.Id === '14'
              ? icInventory
              : obj.Id === '15'
              ? icMaterialConsumed
              : icMaterialRequests,
          count: 0,
        };
        return updatedObj;
      });

      setInventory(arr);
    }

    /* Location  */
    const IsLocationsCount = itemMenu?.IsLocationsCount;
    if (IsLocationsCount === '1' && itemMenu?.Locations?.length) {
      setLocationHeader(true);
      var arr = [...itemMenu?.Locations];
      arr = arr.map(obj => {
        const updatedObj = {
          ...obj,
          isDisable: true,
          imgDisable: obj.UseImage === 'False' ? false : true,
          Image:
            obj.Id === '21'
              ? icBaseAdd
              : obj.Id === '22'
              ? icBaseReplacement
              : obj.Id === '58'
              ? icBaseReplacement
              : icBaseTag,
          count: 0,
        };
        return updatedObj;
      });

      const newArray = arr.filter(item => item.Id !== '20');
      Config.userInfo.IsSupervisor === '1'
        ? setLocation(arr)
        : setLocation(newArray);
    }

    /* Others  */
    const IsOthersCount = itemMenu?.IsOthersCount;
    if (IsOthersCount === '1' && itemMenu?.Others?.length) {
      setOthersHeader(true);
      var arr = [...itemMenu?.Others];
      arr = arr.map(obj => {
        const updatedObj = {
          ...obj,
          SubMenuName:
            obj.SubMenuName === 'Customer App QR Code'
              ? 'Customer' + '\n' + 'App QR Code'
              : 'Unforeseen' + '\n' + 'day off',
          isDisable: false,
          Image:
            obj.SubMenuName === 'Customer App QR Code'
              ? icCustomerApp
              : icEmergency,
          imgDisable: obj.UseImage === 'False' ? false : true,
          count: 0,
        };
        return updatedObj;
      });

      setOthers(arr);
    }

    /* Individual Attendance Booking  */
    const IsIndividualAttendanceBookingCount =
      itemMenu?.IsIndividualAttendanceBookingCount;
    if (
      IsIndividualAttendanceBookingCount === '1' &&
      itemMenu?.IndividualAttendanceBooking?.length
    ) {
      setAttendanceBookingHeader(true);
      var arr = [...itemMenu?.IndividualAttendanceBooking];
      arr = arr.map(obj => {
        const updatedObj = {
          ...obj,
          isDisable: true,
          Image: obj.Id === '25' ? icAddTeam : icRemoveTeam,
          imgDisable: obj.UseImage === 'False' ? false : true,
          count: 0,
        };
        return updatedObj;
      });

      setAttendanceBooking(arr);
    }

    /* Multiple Attendance Booking  */
    const IsMultipleAttendanceCount = itemMenu?.IsMultipleAttendanceCount;
    if (
      IsMultipleAttendanceCount === '1' &&
      itemMenu?.MultipleAttendanceBooking?.length
    ) {
      setMultipleAttendanceHeader(true);
      var arr = [...itemMenu?.MultipleAttendanceBooking];
      arr = arr.map(obj => {
        const updatedObj = {
          ...obj,
          isDisable: true,
          Image: obj.Id === '36' ? icAddTeam : icRemoveTeam,
          imgDisable: obj.UseImage === 'False' ? false : true,
          count: 0,
        };
        return updatedObj;
      });

      setMultipleAttendance(arr);
    }

    /* Asset */
    const IsAssetCount = itemMenu?.IsAssetCount;
    if (IsAssetCount === '1' && itemMenu?.Assets?.length) {
      setAssetsHeader(true);

      var arr2 = arr.filter(item => item.Id !== '40');
      arr2 = arr2.map(obj => {
        const updatedObj = {
          ...obj,
          isDisable: true,
          Image:
            obj.Id === '17'
              ? icAssetAdd
              : obj.Id === '18'
              ? icAssetVerification
              : obj.Id === '19'
              ? icAssetHistory
              : icAssetRFID,
          imgDisable: obj.UseImage === 'False' ? false : true,
          count: 0,
        };
        return updatedObj;
      });

      setAssets(arr2);

      /* Link Asset */
      var arrLink = [...itemMenu?.Assets];

      var arr2Link = arrLink.filter(item => item.Id === '40');

      if (arr2Link.length) {
        setAssetsHeaderLink(true);

        arr2Link = arr2Link.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: true,
            Image: icAssetRFID,
            imgDisable: obj.UseImage === 'False' ? false : true,
            count: 0,
          };
          return updatedObj;
        });
        setAssetsLink(arr2Link);

        ZConsole('Asset Link');
      }
    }

    const IsAssetsFMDCount = itemMenu?.IsAssetsFMDCount;
    if (IsAssetsFMDCount === '1' && itemMenu?.AssetsFMD?.length) {
      setAssetsHeaderFMD(true);

      var arr2 = arr.filter(item => item.Id !== '40');
      arr2 = arr2.map(obj => {
        const updatedObj = {
          ...obj,
          isDisable: true,
          Image:
            obj.Id === '50'
              ? icAssetFMDAdd
              : obj.Id === '51'
              ? icAssetFMDVerification
              : obj.Id === '52'
              ? icAssetFMDTransfer
              : obj.Id === '53'
              ? icAssetFMDDisposal
              : obj.Id === '54'
              ? icAssetFMDReplacement
              : obj.Id === '55'
              ? icAssetFMDHistory
              : icAssetFMDTagReplacement,
          imgDisable: obj.UseImage === 'False' ? false : true,
          count: obj.Id === '59' ? AssetReviewApproval : 0,
        };
        return updatedObj;
      });

      setAssetsFMD(arr2);
    }

    /* Manage Our Team */
    const IsManageOurTeamCount = itemMenu?.IsManageOurTeamCount;
    if (IsManageOurTeamCount === '1' && itemMenu?.ManageOurTeam?.length) {
      setManageOurTeam(true);
      var arr = [...itemMenu?.ManageOurTeam];
      arr = arr.map(obj => {
        const updatedObj = {
          ...obj,
          isDisable: true,
          Image:
            obj.Id === '29'
              ? icMapView
              : obj.Id === '30'
              ? icViewTeam
              : icViewTeam,
          imgDisable: obj.UseImage === 'False' ? false : true,
          count: 0,
        };
        return updatedObj;
      });

      setManage(arr);
    }

    /* Incident */
    const IsIncidentCount = itemMenu?.IsIncidentCount;
    if (IsIncidentCount === '1' && itemMenu?.Incident?.length) {
      setIncidentHeader(true);
      var arr = [...itemMenu?.Incident];
      arr = arr.map(obj => {
        const updatedObj = {
          ...obj,
          isDisable: true,
          Image: obj.Id === '32' ? icIncidentHistory : icIncidentReporting,
          imgDisable: obj.UseImage === 'False' ? false : true,
          count: 0,
        };
        return updatedObj;
      });

      setIncident(arr);
    }

    /* Material Transfer Request */
    const IsMTRCount = itemMenu?.IsMTRCount;
    if (IsMTRCount === '1' && itemMenu?.MaterialTransferRequest?.length) {
      setMTRHeader(true);
      var arr = [...itemMenu?.MaterialTransferRequest];
      arr = arr.map(obj => {
        const updatedObj = {
          ...obj,
          isDisable: true,
          Image:
            obj.Id === '33'
              ? icMRTList
              : obj.Id === '34'
              ? icMTRChecklist
              : icMTRpendingAck,
          imgDisable: obj.UseImage === 'False' ? false : true,
          count: 0,
        };
        return updatedObj;
      });
      setMTR(arr);
    }
    /* MMGP */
    const IsMMGPCount = itemMenu?.IsMMGPCount;
    if (IsMMGPCount === '1' && itemMenu?.MMGP?.length) {
      setMMGPHeader(true);
      var arr = [...itemMenu?.MMGP];
      arr = arr.map(obj => {
        const updatedObj = {
          ...obj,
          isDisable: true,
          Image:
            obj.Id === '44'
              ? icGatepassin
              : obj.Id === '45'
              ? icGatepasshistory
              : obj.Id === '46'
              ? icGatepassout
              : icViewTeam,
          imgDisable: obj.UseImage === 'False' ? false : true,
          count:
            obj.Id === '44'
              ? GatePassIn_count
              : obj.Id === '46'
              ? GatePassOut_count
              : 0,
        };
        return updatedObj;
      });
      setMMGP(arr);
    }
  };

  /* Home Meun  */
  const loadMenu = async () => {
    const response = await apiGetMenuList();

    if (response && response.Status === '1') {
      const itemMenu = response.MenuDetails[0];

      AsyncStorage.setItem('offlineMenu', JSON.stringify(itemMenu));

      setrawMenuList(itemMenu);

      const IsWorkOrdercount = itemMenu?.IsWorkOrdercount;

      /*  Work Order*/

      if (IsWorkOrdercount === '1' && itemMenu?.WorkOrder?.length) {
        setWorkOrderHearder(true);

        var arr = [...itemMenu?.WorkOrder];

        var arr2 = arr.filter(item => item.Id !== '4');
        arr2 = arr2.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            imgDisable: obj.UseImage === 'False' ? false : true,
            Image:
              obj.Id === '1'
                ? icMapView
                : obj.Id === '3'
                ? icNewRequest
                : obj.Id === '4'
                ? icReviewPending
                : obj.Image,
            count: obj.Id === '4' ? SPWO_count : 0,
          };
          return updatedObj;
        });

        setWorkOrderList(arr2);

        /* Review Pending */
        var arrPending = [...itemMenu?.WorkOrder];
        var arrPending2 = arrPending.filter(item => item.Id === '4');
        if (arrPending2.length) {
          setWorkOrderHearderReview(true);
          arrPending2 = arrPending2.map(obj => {
            const updatedObj = {
              ...obj,
              isDisable: false,
              imgDisable: obj.UseImage === 'False' ? false : true,
              Image: icReviewPending,
              count: obj.Id === '4' ? SPWO_count : 0,
            };
            return updatedObj;
          });
          ZConsole('arrPending2 ', arrPending2);
          setWorkOrderListReview(arrPending2);
        }
      }
      /*  Breaks */
      const IsBreakInCount = itemMenu?.IsBreakInCount;
      if (IsBreakInCount === '1' && itemMenu?.BreakIn?.length) {
        setBreaksHeader(true);
        var arr = [...itemMenu?.BreakIn];
        arr = arr.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            imgDisable: obj.UseImage === 'False' ? false : true,
            Image: icAddTeam,
            count: 0,
          };
          return updatedObj;
        });

        setBreaks(arr);
      }

      /*  Reactive Maintenance*/
      const IsReactiveMaintenanceCount = itemMenu?.IsReactiveMaintenanceCount;
      if (
        IsReactiveMaintenanceCount === '1' &&
        itemMenu?.ReactiveMaintenance?.length
      ) {
        setRMWOHeader(true);
        var arr = [...itemMenu?.ReactiveMaintenance];
        arr = arr.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            imgDisable: obj.UseImage === 'False' ? false : true,
            count: obj.Id === '5' ? RM_count : 0,
          };
          return updatedObj;
        });

        setRMWorkOrder(arr);
      }

      /* Schedule Maintenance  */
      const IsScheduleMaintenanceCount = itemMenu?.IsScheduleMaintenanceCount;
      if (
        IsScheduleMaintenanceCount === '1' &&
        itemMenu?.ScheduleMaintenance?.length
      ) {
        setSMWOHeader(true);
        var arr = [...itemMenu?.ScheduleMaintenance];
        arr = arr.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            imgDisable: obj.UseImage === 'False' ? false : true,
            count: obj.Id === '7' ? PPM_count : obj.Id === '9' ? SS_count : 0,
          };
          return updatedObj;
        });

        setSMWorkOrder(arr);
      }

      /* Supervisor  */
      const IsSupervisorCount = itemMenu?.IsSupervisorCount;
      if (IsSupervisorCount === '1' && itemMenu?.Supervisor?.length) {
        setWorkOrderHearderPending(true);
        var arr = [...itemMenu?.Supervisor];
        arr = arr.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            imgDisable: obj.UseImage === 'False' ? false : true,
            Image: obj.Id === '42' ? icVerification : icViewTeam,
            count: 0,
          };
          return updatedObj;
        });

        setWorkOrderListPending(arr);
      }

      /* My Team  */
      const IsMyTeamcount = itemMenu?.IsMyTeamcount;
      if (IsMyTeamcount === '1' && itemMenu?.MyTeam?.length) {
        setMyTeamHeader(true);
        var arr = [...itemMenu?.MyTeam];
        arr = arr.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            imgDisable: obj.UseImage === 'False' ? false : true,
            Image:
              obj.Id === '11'
                ? icAddTeam
                : obj.Id === '12'
                ? icRemoveTeam
                : icViewTeam,
            count: obj.Id === '13' ? VM_count : 0,
          };
          return updatedObj;
        });

        setMyTeam(arr);
      }

      /* Inventory  */
      const IsInventoryCount = itemMenu?.IsInventoryCount;
      if (IsInventoryCount === '1' && itemMenu?.Inventory?.length) {
        setInventoryHeader(true);
        var arr = [...itemMenu?.Inventory];
        arr = arr.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            imgDisable: obj.UseImage === 'False' ? false : true,
            Image:
              obj.Id === '14'
                ? icInventory
                : obj.Id === '15'
                ? icMaterialConsumed
                : icMaterialRequests,
            count: 0,
          };
          return updatedObj;
        });

        setInventory(arr);
      }

      /* Location  */
      const IsLocationsCount = itemMenu?.IsLocationsCount;
      if (IsLocationsCount === '1' && itemMenu?.Locations?.length) {
        setLocationHeader(true);
        var arr = [...itemMenu?.Locations];
        arr = arr.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            imgDisable: obj.UseImage === 'False' ? false : true,
            Image:
              obj.Id === '21'
                ? icBaseAdd
                : obj.Id === '22'
                ? icBaseReplacement
                : obj.Id === '58'
                ? icBaseReplacement
                : icBaseTag,
            count: 0,
          };
          return updatedObj;
        });

        const newArray = arr.filter(item => item.Id !== '20');
        Config.userInfo.IsSupervisor === '1'
          ? setLocation(arr)
          : setLocation(newArray);
      }

      /* Others  */
      const IsOthersCount = itemMenu?.IsOthersCount;
      if (IsOthersCount === '1' && itemMenu?.Others?.length) {
        setOthersHeader(true);
        var arr = [...itemMenu?.Others];
        arr = arr.map(obj => {
          const updatedObj = {
            ...obj,
            SubMenuName:
              obj.SubMenuName === 'Customer App QR Code'
                ? 'Customer' + '\n' + 'App QR Code'
                : 'Unforeseen' + '\n' + 'day off',
            isDisable: false,
            Image:
              obj.SubMenuName === 'Customer App QR Code'
                ? icCustomerApp
                : icEmergency,
            imgDisable: obj.UseImage === 'False' ? false : true,
            count: 0,
          };
          return updatedObj;
        });

        setOthers(arr);
      }

      /* Individual Attendance Booking  */
      const IsIndividualAttendanceBookingCount =
        itemMenu?.IsIndividualAttendanceBookingCount;
      if (
        IsIndividualAttendanceBookingCount === '1' &&
        itemMenu?.IndividualAttendanceBooking?.length
      ) {
        setAttendanceBookingHeader(true);
        var arr = [...itemMenu?.IndividualAttendanceBooking];
        arr = arr.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            Image: obj.Id === '25' ? icAddTeam : icRemoveTeam,
            imgDisable: obj.UseImage === 'False' ? false : true,
            count: 0,
          };
          return updatedObj;
        });

        setAttendanceBooking(arr);
      }

      /* Multiple Attendance Booking  */
      const IsMultipleAttendanceCount = itemMenu?.IsMultipleAttendanceCount;
      if (
        IsMultipleAttendanceCount === '1' &&
        itemMenu?.MultipleAttendanceBooking?.length
      ) {
        setMultipleAttendanceHeader(true);
        var arr = [...itemMenu?.MultipleAttendanceBooking];
        arr = arr.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            Image: obj.Id === '36' ? icAddTeam : icRemoveTeam,
            imgDisable: obj.UseImage === 'False' ? false : true,
            count: 0,
          };
          return updatedObj;
        });

        setMultipleAttendance(arr);
      }

      /* Asset */
      const IsAssetCount = itemMenu?.IsAssetCount;
      if (IsAssetCount === '1' && itemMenu?.Assets?.length) {
        setAssetsHeader(true);
        var arr = [...itemMenu?.Assets];

        var arr2 = arr.filter(item => item.Id !== '40');
        arr2 = arr2.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            Image:
              obj.Id === '17'
                ? icAssetAdd
                : obj.Id === '18'
                ? icAssetVerification
                : obj.Id === '19'
                ? icAssetHistory
                : icAssetRFID,
            imgDisable: obj.UseImage === 'False' ? false : true,
            count: 0,
          };
          return updatedObj;
        });

        setAssets(arr2);

        /* Link Asset */
        var arrLink = [...itemMenu?.Assets];

        var arr2Link = arrLink.filter(item => item.Id === '40');

        if (arr2Link.length) {
          setAssetsHeaderLink(true);

          arr2Link = arr2Link.map(obj => {
            const updatedObj = {
              ...obj,
              isDisable: false,
              Image: icAssetRFID,
              imgDisable: obj.UseImage === 'False' ? false : true,
              count: 0,
            };
            return updatedObj;
          });
          setAssetsLink(arr2Link);

          ZConsole('Asset Link');
        }
      }
      /* AssetFMD */
      const IsAssetsFMDCount = itemMenu?.IsAssetsFMDCount;
      if (IsAssetsFMDCount === '1' && itemMenu?.AssetsFMD?.length) {
        setAssetsHeaderFMD(true);
        var arr = [...itemMenu?.AssetsFMD];

        var arr2 = arr.filter(item => item.Id !== '40');
        arr2 = arr2.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            Image:
              obj.Id === '50'
                ? icAssetFMDAdd
                : obj.Id === '51'
                ? icAssetFMDVerification
                : obj.Id === '52'
                ? icAssetFMDTransfer
                : obj.Id === '53'
                ? icAssetFMDDisposal
                : obj.Id === '54'
                ? icAssetFMDReplacement
                : obj.Id === '55'
                ? icAssetFMDHistory
                : icAssetFMDTagReplacement,
            imgDisable: obj.UseImage === 'False' ? false : true,
            count: obj.Id === '59' ? AssetReviewApproval : 0,
          };
          return updatedObj;
        });

        setAssetsFMD(arr2);
      }

      /* Manage Our Team */
      const IsManageOurTeamCount = itemMenu?.IsManageOurTeamCount;
      if (IsManageOurTeamCount === '1' && itemMenu?.ManageOurTeam?.length) {
        setManageOurTeam(true);
        var arr = [...itemMenu?.ManageOurTeam];
        arr = arr.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            Image:
              obj.Id === '29'
                ? icMapView
                : obj.Id === '30'
                ? icViewTeam
                : icViewTeam,
            imgDisable: obj.UseImage === 'False' ? false : true,
            count: 0,
          };
          return updatedObj;
        });

        setManage(arr);
      }

      /* Incident */
      const IsIncidentCount = itemMenu?.IsIncidentCount;
      if (IsIncidentCount === '1' && itemMenu?.Incident?.length) {
        setIncidentHeader(true);
        var arr = [...itemMenu?.Incident];
        arr = arr.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            Image: obj.Id === '32' ? icIncidentHistory : icIncidentReporting,
            imgDisable: obj.UseImage === 'False' ? false : true,
            count: 0,
          };
          return updatedObj;
        });

        setIncident(arr);
      }

      /* Material Transfer Request */
      const IsMTRCount = itemMenu?.IsMTRCount;
      if (IsMTRCount === '1' && itemMenu?.MaterialTransferRequest?.length) {
        setMTRHeader(true);
        var arr = [...itemMenu?.MaterialTransferRequest];
        arr = arr.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            Image:
              obj.Id === '33'
                ? icMRTList
                : obj.Id === '34'
                ? icMTRChecklist
                : icMTRpendingAck,
            imgDisable: obj.UseImage === 'False' ? false : true,
            count: 0,
          };
          return updatedObj;
        });
        setMTR(arr);
      }
      /* MMGP */
      const IsMMGPCount = itemMenu?.IsMMGPCount;
      if (IsMMGPCount === '1' && itemMenu?.MMGP?.length) {
        setMMGPHeader(true);
        var arr = [...itemMenu?.MMGP];
        arr = arr.map(obj => {
          const updatedObj = {
            ...obj,
            isDisable: false,
            Image:
              obj.Id === '44'
                ? icGatepassin
                : obj.Id === '45'
                ? icGatepasshistory
                : obj.Id === '46'
                ? icGatepassout
                : icViewTeam,
            imgDisable: obj.UseImage === 'False' ? false : true,
            count:
              obj.Id === '44'
                ? GatePassIn_count
                : obj.Id === '46'
                ? GatePassOut_count
                : 0,
          };
          return updatedObj;
        });
        setMMGP(arr);
      }
    }
  };

  const loadChart = async () => {
    const params = {};

    setArrRating([]);
    arrScheduledDate = [];
    const response = await apiLineChartGraph(params);
    if (
      response &&
      response.Status === '1' &&
      response.LineGraph[0]?.GetLineChartGraph?.length
    ) {
      var arr = response.LineGraph[0]?.GetLineChartGraph;
      const arr2 = [];
      arr.forEach(ele => {
        arrScheduledDate.push(ele.ScheduledDate);
        arr2.push(ele.Rating);
      });
      setArrRating(arr2);
    }
  };

  const loadWOChart = async () => {
    const params = {};
    const response = await apiWorkOrderRating(params);
    if (response && response.Status === '1') {
      const ratingCounts = response.WorkOrderRating.map(item =>
        parseInt(item.RatingCount, 10),
      );
      ZConsole('Workorder Rating ', ratingCounts);
      setRatingWO(ratingCounts);
    }

    // const rateResp = await apiPendingSignature(params);

    /*  if (rateResp && rateResp.Workorder[0]?.WorkorderList?.length) {
      setPendingRatingCount(Number(rateResp.Workorder[0].WorkorderList.length));
    } */
  };

  const loadRating = async () => {
    const params = {};

    const response = await apiRatingCount(params);
    if (response && response.Status === '1') {
      var Column1 = response.RatingCount[0]?.GetRatingCount?.Column1;
      if (!isNullOrEmpty(Column1)) {
        setAvarageRating(Number(parseFloat(Column1).toFixed(1)));
      }
    }
  };
  const loadNotificationCount = async () => {
    const params = {};

    const response = await apiGetNotificationListCount(params);
    if (response && response.Status === '1') {
      var Column1 =
        response.NotificationCount[0]?.NotificationListCount.Column1;

      // var Column1 = '1'

      //   NotificationCount = Number(parseInt(Column1).toFixed(2))
      // NotificationCount = parseInt(Column1)
      setcountNotification(parseInt(Column1));
    }
  };
  const loadShiftTime = async () => {
    const params = {
      TechDate: moment().format('DD-MM-yyyy'),
    };

    const response = await apiShiftTime(params);
    if (response && response.Status === '1') {
      if (response.ShiftTime[0]?.GetShiftTime) {
        ZConsole('Tech Shift Time Yes');
      } else {
        ZConsole('Tech Shift Time No ');
      }
    }
  };

  const loadEmergencyReason = async () => {
    const params = {};

    const response = await apiEmergencyReason(params);
    if (response && response.Status === '1') {
      if (response.EmergencyReasons[0]?.Emergency) {
        var arr = response.EmergencyReasons[0]?.Emergency;

        setEmergency(arr);
      }
    }

    setShowEmergency(true);
  };

  function getIndex(title) {
    return menu.findIndex(obj => obj.title === title);
  }

  const Header = () => {
    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 15,
          justifyContent: 'space-between',
          // marginVertical: 10,
          backgroundColor: colors.mainBackground,
          paddingVertical: 20,
        }}
      >
        {offlineEnable ? (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <ZText
              style={{
                fontSize: 18,
                // fontWeight: '700',
                fontFamily: Config.font.bold,
              }}
            >
              {offline ? 'Go Online' : 'Go Offline'}
            </ZText>

            <Switch
              trackColor={{ false: 'gray', true: colors.button }}
              thumbColor={offline ? 'white' : 'silver'}
              onValueChange={toggleSwitch}
              value={offline}
            />
          </View>
        ) : (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ZText
              style={{
                fontSize: 18,
                // fontWeight: '700',
                fontFamily: Config.font.bold,
              }}
            >
              Technician App
            </ZText>
          </View>
        )}

        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {Config.userInfo.IsBreakInOut !== '0' ? (
            userBreak === false ? (
              <TouchableOpacity
                onPress={() => {
                  setShowBreakStart(true);
                }}
              >
                <Image
                  source={require('../Assets/Images/Break_in.png')}
                  style={{
                    width: 30,
                    height: 30,
                    tintColor: colors.black,
                  }}
                />
              </TouchableOpacity>
            ) : null
          ) : null}

          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingLeft: 20,
            }}
            onPress={() => props.navigation.navigate('notification')}
          >
            <Ionicons name="notifications-outline" size={25} color={'black'} />
            <View style={{ bottom: 10, right: 13 }}>
              <Badge
                style={{
                  color: 'white',
                  backgroundColor: colors.red,
                  height: 23,
                  width: 23,
                  borderRadius: 20,
                }}
              >
                <Text style={{ fontSize: 12, fontFamily: Config.font.regular }}>
                  {countNotification}
                </Text>
              </Badge>
            </View>
            {/*   {NotificationCount > 0 ?
              <View style={{ bottom: 10, right: 13 }}>
                <Badge
                  style={{
                    color: 'white',
                    backgroundColor: colors.red,
                    height: 23,
                    width: 23,
                    borderRadius: 20,
                  }}
                >
                  <Text style={{ fontSize: 12, fontFamily: Config.font.regular }}>
                    {NotificationCount}
                  </Text>
                </Badge>
              </View> : null} */}
          </TouchableOpacity>

          {userBreak ? null : (
            <TouchableOpacity onPress={() => PunchCheck()}>
              <Ionicons
                style={{ paddingLeft: 10 }}
                name="power-outline"
                size={23}
                color={'black'}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };
  /*   let sampleData = [
    {
      seriesName: 'series1',
      data: [
        {x: '2018-02-01', y: 30},
        {x: '2018-02-02', y: 200},
        {x: '2018-02-03', y: 170},
        {x: '2018-02-04', y: 250},
        {x: '2018-02-05', y: 10}
      ],
      color: '#297AB1'
    },
    {
      seriesName: 'series2',
      data: [
        {x: '2018-02-01', y: 20},
        {x: '2018-02-02', y: 100},
        {x: '2018-02-03', y: 140},
        {x: '2018-02-04', y: 550},
        {x: '2018-02-05', y: 40}
      ],
      color: 'yellow'
    }
  ] */

  const Labels = ({ x, y, bandwidth, data }) =>
    data.map((value, index) => (
      <G key={index} x={x(value) + 5} y={y(index) + bandwidth / 2}>
        <SvgText
          fontFamily={Config.font.regular}
          fontSize={12}
          fill="black"
          alignmentBaseline={'central'}
          textAnchor="start"
        >
          {value}
        </SvgText>
      </G>
    ));

  const bars = ratingWO.map((rating, index) => (
    <View key={index} style={styles.ratingContainer}>
      <View style={{ flex: 1 }}>
        <BarChart
          style={styles.barChart}
          data={[rating]}
          horizontal={true}
          svg={{ fill: 'rgb(0, 131, 143)' }}
          contentInset={{ top: 0, bottom: 0 }}
          spacing={0.2}
          gridMin={0}
          gridMax={12}
        >
          <Labels />
        </BarChart>
      </View>
    </View>
  ));

  const Chart = () => (
    <View style={{ backgroundColor: '#F4F8FB' }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingHorizontal: 15,
          paddingVertical: 20,
          alignItems: 'flex-start',
        }}
      >
        <TouchableOpacity
          onPress={() => props.navigation.navigate('ProfileStack')}
          style={{ flex: 1 }}
        >
          <ZText style={{ fontSize: 16, fontFamily: Config.font.bold }}>
            {Config.userInfo.FirstName + ' ' + Config.userInfo.LastName}
          </ZText>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: 5,
              paddingTop: 5,
            }}
          >
            <ZText
              color2="t2"
              style={{
                fontSize: 12,
                //color: 'gray',
                fontFamily: Config.font.regular,
              }}
            >
              {Config.userInfo.Designation}
            </ZText>

            {isCurrent ? (
              <>
                <Ionicons
                  style={{ marginLeft: 10 }}
                  name={'ellipse'}
                  size={10}
                  color={
                    Config.OnClientNow === Config.Live_Key ||
                    Config.OnClientNow === Config.Live_Key_03 ||
                    Config.OnClientNow === Config.Live_Key_04
                      ? colors.stGreen
                      : colors.stRed
                  }
                />
                <ZText
                  style={{
                    fontSize: 10,
                    fontFamily: Config.font.regular,
                    marginLeft: 5,
                    color: colors.borderclr,
                  }}
                >
                  {Config.OnClientNow === Config.Live_Key ||
                  Config.OnClientNow === Config.Live_Key_03 ||
                  Config.OnClientNow === Config.Live_Key_04
                    ? 'Live'
                    : 'UAT'}
                </ZText>
              </>
            ) : null}
          </View>
        </TouchableOpacity>
        <View
          style={{
            width: '24%',
            borderWidth: 1,
            borderColor: 'lightgray',
            borderRadius: 10,
            //  paddingVertical:10.,
            height: '120%',
            backgroundColor: colors.mainBackground,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              // backgroundColor: colors.mainBackground,
              paddingVertical: 5,
              borderBottomWidth: 1,
              borderColor: 'lightgray',
              justifyContent: 'center',
              alignItems: 'center',
              borderTopLeftRadius: 9,
              borderTopRightRadius: 9,
            }}
          >
            <Image
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
              }}
              source={require('../Assets/Images/ratingimg.png')}
            />
            <ZText
              style={{
                marginLeft: 5,
                fontSize: 12,
                fontFamily: Config.font.bold,
              }}
            >
              {`${avarageRating}/5`}
            </ZText>
          </View>

          <ZText
            color2="t2"
            style={{
              fontSize: 10,
              color: 'gray',
              textAlign: 'center',
              paddingTop: 5,
              fontFamily: Config.font.regular,
            }}
          >
            Rating (30d)
          </ZText>
        </View>
      </View>
      {/*   <BarChart
          data={{
            //   labels: arrScheduledDate,
            labels: [5, 10, 15, 20, 25, 30],
            datasets: [
              {
                data: arrRating,
              },
            ],
          }}
          width={Dimensions.get('window').width}
          height={250}
          chartConfig={{
            backgroundColor: '#F4F8FB',
            backgroundGradientFrom: '#F4F8FB',
            backgroundGradientTo: '#F4F8FB',
            backgroundGradientFromOpacity: 0,
            backgroundGradientToOpacity: 0.5,
            //color: (opacity = 1) => `rgba(0, 131, 143, ${opacity})`,
            color: (opacity = 1) => Config.color1,
            //color: () => '#00838F',
            labelColor: (opacity = 1) => `rgba(0, 131, 143, ${opacity})`,

            strokeWidth: 2, // optional, default 3
            barPercentage: 0.5,
            useShadowColorFromDataset: false, // optional\
          }}
          withInnerLines={true} // Optional: Remove grid lines
          withHorizontalLabels={true} // Show labels on the X-axis
          //  withCustomBarColorFromData={true} // Enable custom bar colors
          withShadow={true} // Add shadows to the bars
          // fromZero={true} // Start the Y-axis from zero
          style={{
            marginVertical: 10,
          }}
        /> */}

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          // marginHorizontal: 10,
          // borderColor: 'lightgray',
          // borderRadius: 5,
          // borderWidth: 1,
          padding: 15,
        }}
      >
        <View style={{}}>
          <ChartRating
            maxRating={5}
            defaultRating={5}
            iconSize={22}
            iconColor="#798489"
          />
          <ChartRating
            maxRating={5}
            defaultRating={4}
            iconSize={22}
            iconColor="#798489"
          />
          <ChartRating
            maxRating={5}
            defaultRating={3}
            iconSize={22}
            iconColor="#798489"
          />
          <ChartRating
            maxRating={5}
            defaultRating={2}
            iconSize={22}
            iconColor="#798489"
          />
          <ChartRating
            maxRating={5}
            defaultRating={1}
            iconSize={22}
            iconColor="#798489"
          />
        </View>
        <View
          style={{
            backgroundColor: 'lightgray',
            height: '100%',
            width: 1,
            marginLeft: 5,
          }}
        />
        <View style={{ flex: 1 }}>{bars}</View>
      </View>

      <View
        style={{
          paddingHorizontal: 15,
          alignItems: 'flex-start',
          paddingBottom: 10,
          flexDirection: 'row',
        }}
      >
        <ZText style={{ fontSize: 12 }}> No rating: </ZText>
        <ZText style={{ fontSize: 12, color: colors.button }}>
          {pendingRatingCount}
        </ZText>
      </View>
    </View>
  );

  const onSuccess = code => {
    setResult(code);
    setResultPrevious(code);
    setScan(false);

    if (NRScanFrom === 1) {
      //  fromScan === 'Asset Code' ? icAssetVerification : icBaseVerification

      if (fromScan === 'Asset Code') {
        loadNRAssetDetailsScan(code);
      } else {
        loadNRScanBaseUnitDetails(code);
      }
    } else if (NRScanFrom === 3) {
      ZConsole('Scanned Code Base Unit Create', code);
      //if (ScanFrom === 3) {
      loadManageBaseUnit(code);
      //}
    } else if (NRScanFrom === 4) {
      loadAssetDetailsFMD(code);
    } else {
      setTimeout(() => {
        if (ScanFrom === 1) {
          loadScanBaseUnitDetails(code);
        } else {
          loadAssetDetailsScan(code);
        }
      }, 2000);
    }

    return;
  };

  const loadNRScanBaseUnitDetails = async id => {
    ZCommon.ShowLoading(true);
    const params = {
      Baseunitid: id,
    };

    const response = await apiBaseUnitForRAK(params);

    if (response && response.BaseUnitDetails[0]?.BaseUnit?.length) {
      var data = response.BaseUnitDetails[0]?.BaseUnit[0];
      props.navigation.navigate('CreateNewRequestScanStack', {
        screen: 'CreateNewRequest',
        params: {
          fromItem: data,
          isFrom: 2,
        },
      });
    } else {
      ZCommon.ShowSnack('Invalid Base Unit Code! Try again!');
    }
    setScanCode('');
    setShowScanOption(false);
    ZCommon.ShowLoading(false);
  };

  const loadScanBaseUnitDetails = async id => {
    ZCommon.ShowLoading(true);
    const params = {
      Baseunitid: id,
    };

    const response = await apiScanBaseUnit(params);

    if (response && response.BaseUnitDetails[0]?.BaseUnit?.length) {
      var data = response.BaseUnitDetails[0]?.BaseUnit[0];

      /*  if (NRScanFrom === 3 && ScanFrom === 3) {
         props.navigation.navigate('BaseUnit', {
           baseUnitVerify: data,
           isFrom: 1
         }) */
      // } else {
      props.navigation.navigate('BaseUnitVerification', {
        baseUnitVerify: data,
      });
      // }
    } else {
      props.navigation.navigate('BaseUnit', {
        baseUnitVerify: data,
        isFrom: 0,
      });
    }
    setScanCode('');
    ZCommon.ShowLoading(false);
  };

  const loadManageBaseUnit = async id => {
    ZCommon.ShowLoading(true);
    const params = {
      Baseunitid: id,
    };

    const response = await apiScanBaseUnit(params);

    if (response && response.BaseUnitDetails[0]?.BaseUnit?.length) {
      var data = response.BaseUnitDetails[0]?.BaseUnit[0];

      if (ScanFrom === 1) {
        props.navigation.navigate('BaseUnitVerification', {
          baseUnitVerify: data,
        });
      } else {
        props.navigation.navigate('TagReplaceBaseUnit', {
          baseUnitVerify: data,
        });
      }
    } else {
      ZCommon.ShowSnack('Invalid Location Tag...!');
    }
    setScanCode('');
    ZCommon.ShowLoading(false);
  };

  const BaseScan = () => {
    ScanFrom = 1;
    setScan(true);
    setResult();
  };

  const startScan = () => {
    setScan(true);
    setResult();
  };

  const AssetValidationScan = () => {
    if (Object.keys(barcode).length == 0) {
      ZCommon.ShowSnack('Please select type of code !');
      return;
    }

    //Start Scanning
    setScan(true);
    setResult();
    setResultPrevious();

    setShowAssetVerify(!showassetverify);
    setShowAssetTransfer(!showassetTransfer);
  };
  const AssetValidationScanFMD = () => {
    /*  if (Object.keys(assetFMDCode).length == 0) {
      ZCommon.ShowSnack("Please select type of code !");
      return;
    } */
    NRScanFrom = 4;
    //Start Scanning
    setScan(true);
    setResult();
    setResultPrevious();

    // setShowAssetVerifyFMD(!showassetverifyFMD);
    setShowScanFMD(!showScanFMD);
  };

  const loadAssetDetails = async () => {
    //  props.navigation.navigate('Assetverification')
    //  return
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: assetCode,
      TypeId: barcode.name === 'Old Code' ? '2' : '1',
    };

    const response = await apiGetAssetDetails(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      setAssetItem(asset_item);
      if (isEdit === 1) {
        props.navigation.navigate('Assetverification', {
          screen: 'assetVerifySubmitForm',
          params: {
            assetItem: asset_item,
            isEdit: '1',
            tagReplacement: true,
          },
        });
      } else {
        props.navigation.navigate('Assetverification', {
          screen: 'assetVerifySubmitForm',
          params: {
            assetItem: asset_item,
            isEdit: '3',
            tagReplacement: true,
          },
        });
      }
    } else {
      ZCommon.ShowSnack('Invalid Asset Code! Try again!');
    }

    ZCommon.ShowLoading(false);
  };
  const loadAssetDetailsFMD = async code => {
    //  props.navigation.navigate('Assetverification')
    //  return
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: code,
      TypeId: '1',
    };

    const response = await apiAssetForRAK(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];

      // setAssetFMDetails(response.Assets[0].Asset[0])

      /*    props.navigation.navigate("Assetverification", {
        screen: "assetVerifySubmitFormFMD",
        params: {
          assetItem: asset_item,
          isEdit: isEdit,
          tagReplacement: true,
        },
      }); */

      // Active 1
      // Decommissioned 2
      // Pending 3

      // Type
      // Type 1 [0]
      // Type 2 [1]
      // Type 3 [2]
      // Type 4 [3]

      let levelItem;

      if (asset_item.LocationTypeId === '1') {
        levelItem =
          asset_item.ClientName +
          ', ' +
          asset_item.ContractName +
          ', ' +
          asset_item.PropertyName;
      } else if (asset_item.LocationTypeId === '2') {
        levelItem =
          asset_item.ClientName +
          ', ' +
          asset_item.ContractName +
          ', ' +
          asset_item.PropertyName +
          ', ' +
          asset_item.ZoneGroupName;
      } else if (asset_item.LocationTypeId === '3') {
        levelItem =
          asset_item.ClientName +
          ', ' +
          asset_item.ContractName +
          ', ' +
          asset_item.PropertyName +
          ', ' +
          asset_item.ZoneGroupName +
          ', ' +
          asset_item.ZoneName;
      } else if (asset_item.LocationTypeId === '4') {
        levelItem =
          asset_item.ClientName +
          ', ' +
          asset_item.ContractName +
          ', ' +
          asset_item.PropertyName +
          ', ' +
          asset_item.ZoneGroupName +
          ', ' +
          asset_item.ZoneName +
          ', ' +
          asset_item.SubZoneName;
      } else if (asset_item.LocationTypeId === '5') {
        if (!isNullOrEmpty(asset_item.SubBaseUnitName)) {
          levelItem =
            asset_item.ClientName +
            ', ' +
            asset_item.ContractName +
            ', ' +
            asset_item.PropertyName +
            ', ' +
            asset_item.ZoneGroupName +
            ', ' +
            asset_item.ZoneName +
            ', ' +
            asset_item.SubZoneName +
            ', ' +
            asset_item.BaseUnitName +
            ', ' +
            asset_item.SubBaseUnitName;
        } else {
          levelItem =
            asset_item.ClientName +
            ', ' +
            asset_item.ContractName +
            ', ' +
            asset_item.PropertyName +
            ', ' +
            asset_item.ZoneGroupName +
            ', ' +
            asset_item.ZoneName +
            ', ' +
            asset_item.SubZoneName +
            ', ' +
            asset_item.BaseUnitName;
        }
      }

      setLevelDescription(levelItem);

      setAssetFMDetails(asset_item);
      // AssetBarCodeCheck 1

      if (asset_item.IsAssetCode === '1') {
        if (asset_item.AssetBarCodeCheck === '1') {
          if (
            asset_item.AssetStatusId === '1' &&
            asset_item.AssetIdCheck === '1'
          ) {
            // New Table  & Active
            props.navigation.navigate('Assetverification', {
              screen: 'assetVerifySubmitFormFMD',
              params: {
                assetItem: asset_item,
                isEdit: isEdit,
                tagReplacement: false,
              },
            });
          } else if (
            asset_item.AssetStatusId === '2' &&
            asset_item.AssetIdCheck === '1'
          ) {
            // New Table  & Decommissioned
            // Type 2 Message

            ZConsole(
              'Validation ',
              ' New Table  & Decommissioned Type 2 Message',
            );

            setAssetType(assetFMDMessage[1].id);
            setSelectFMDAssets(assetFMDMessage[1]);
            setShowAssetFMDMessage(true);
          } else if (
            asset_item.AssetStatusId === '3' &&
            asset_item.AssetIdCheck === '1'
          ) {
            // New Table  & Pending
            // Type 2 Message
            ZConsole('Validation ', ' New Table  & Pending Type 2 Message');
            setAssetType(assetFMDMessage[1].id);
            setSelectFMDAssets(assetFMDMessage[1]);
            setShowAssetFMDMessage(true);
          } else if (
            asset_item.AssetStatusId === '1' &&
            asset_item.AssetIdCheck === '0'
          ) {
            // Old Table  & Active
            // Type 3 Message

            ZConsole('Validation ', ' Old Table  & Active Type 3 Message');
            setAssetType(assetFMDMessage[2].id);
            setSelectFMDAssets(assetFMDMessage[2]);
            setShowAssetFMDMessage(true);
          } else if (
            asset_item.AssetStatusId === '2' &&
            asset_item.AssetIdCheck === '0'
          ) {
            // Old Table  & Decommissioned
            // Type 4 Message
            ZConsole(
              'Validation ',
              ' Old Table  & Decommissioned Type 4 Message',
            );
            setAssetType(assetFMDMessage[3].id);
            setSelectFMDAssets(assetFMDMessage[3]);
            setShowAssetFMDMessage(true);
          } else if (
            asset_item.AssetStatusId === '3' &&
            asset_item.AssetIdCheck === '0'
          ) {
            // Old Table  & Pending
            // Type 4 Message
            ZConsole('Validation ', ' Old Table  & Pending Type 4 Message');
            setAssetType(assetFMDMessage[3].id);
            setSelectFMDAssets(assetFMDMessage[3]);
            setShowAssetFMDMessage(true);
          }

          // AssetBarCodeCheck 0
        } else if (asset_item.AssetBarCodeCheck === '0') {
          if (
            asset_item.AssetStatusId === '1' &&
            asset_item.AssetIdCheck === '1'
          ) {
            // New Table  & Active
            // Type 1 Message
            ZConsole('Validation 2 ', ' New Table  & Active Type 1 Message');
            setAssetType(assetFMDMessage[0].id);
            setSelectFMDAssets(assetFMDMessage[0]);
            setShowAssetFMDMessage(true);
          } else if (
            asset_item.AssetStatusId === '2' &&
            asset_item.AssetIdCheck === '1'
          ) {
            // New Table  & Decommissioned
            // Type 2 Message
            ZConsole(
              'Validation 2 ',
              ' New Table  & Decommissioned Type 2 Message',
            );
            setAssetType(assetFMDMessage[1].id);
            setSelectFMDAssets(assetFMDMessage[1]);
            setShowAssetFMDMessage(true);
          } else if (
            asset_item.AssetStatusId === '3' &&
            asset_item.AssetIdCheck === '1'
          ) {
            // New Table  & Pending
            // Type 2 Message
            setAssetType(assetFMDMessage[1].id);
            setSelectFMDAssets(assetFMDMessage[1]);
            setShowAssetFMDMessage(true);
          } else if (
            asset_item.AssetStatusId === '1' &&
            asset_item.AssetIdCheck === '0'
          ) {
            // Old Table  & Active
            // Type 3 Message

            ZConsole('Validation ', ' Old Table  & Active Type 3 Message');
            setAssetType(assetFMDMessage[2].id);
            setSelectFMDAssets(assetFMDMessage[2]);
            setShowAssetFMDMessage(true);
          } else if (
            asset_item.AssetStatusId === '2' &&
            asset_item.AssetIdCheck === '0'
          ) {
            // Old Table  & Decommissioned
            // Type 4 Message
            ZConsole(
              'Validation 2 ',
              ' Old Table  & Decommissioned Type 4 Message',
            );
            setAssetType(assetFMDMessage[3].id);
            setSelectFMDAssets(assetFMDMessage[3]);
            setShowAssetFMDMessage(true);
          } else if (
            asset_item.AssetStatusId === '3' &&
            asset_item.AssetIdCheck === '0'
          ) {
            // Old Table  & Pending
            // Type 4 Message
            ZConsole('Validation 2 ', ' Old Table  & Pending Type 4 Message');
            setAssetType(assetFMDMessage[3].id);
            setSelectFMDAssets(assetFMDMessage[3]);
            setShowAssetFMDMessage(true);
          }
        }
      } else if (asset_item.IsAssetCode === '2') {
        setAssetType(baseUnitFMDMessage[0].id);
        setSelectFMDAssets(baseUnitFMDMessage[0]);
        setShowAssetFMDMessage(true);
      }
    } else {
      setAssetFMDCode('');
      setAssetCode('');
      setShowAssetFMDMessage(false);
      setAssetType('');
      setSelectFMDAssets('');
      ZCommon.ShowSnack('Invalid Code! Try again!');
    }

    ZCommon.ShowLoading(false);
  };

  const loadAssetTransferDetails = async () => {
    //  props.navigation.navigate('Assetverification')
    //  return
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: assetCode,
      TypeId: barcode.name === 'Old Code' ? '2' : '1',
    };

    const response = await apiGetAssetDetails(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      if (asset_item) {
        props.navigation.navigate('Assetverification', {
          screen: 'assetVerifySubmitFormFMD',
          params: {
            assetItem: asset_item,
            tagReplacement: false,
            isEdit: '3',
          },
        });
      } else {
        ZCommon.ShowSnack('Invalid Asset Code! Try again!');
      }

      ZCommon.ShowLoading(false);
    }
  };

  const loadAssetDetailsdispose = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: result,
      TypeId: barcode.name === 'Old Code' ? '2' : '1',
    };

    const response = await apiGetAssetDetails(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      setAssetItem(asset_item);
      setAssetDetails(true);
      ZConsole('asset', asset_item);
    } else {
      setAssetDetails(false);
      ZCommon.ShowSnack('Invalid Asset Code! Try again!');
    }

    ZCommon.ShowLoading(false);
  };

  const loadAssetDetailsScan = async assetCode => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: assetCode,
      TypeId: barcode.name === 'Old Code' ? '2' : '1',
    };

    const response = await apiGetAssetDetails(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      props.navigation.navigate('Assetverification', {
        screen: 'assetVerifySubmitForm',
        params: {
          assetItem: asset_item,
          isEdit: '1',
          tagReplacement: true,
        },
      });
    } else {
      ZCommon.ShowSnack('Invalid Asset Code! Try again!');
    }
    ZCommon.ShowLoading(false);
  };
  const loadNRAssetDetailsScan = async assetCode => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: assetCode,
      TypeId: barcode.name === 'Old Code' ? '2' : '1',
    };

    const response = await apiAssetForRAK(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      props.navigation.navigate('CreateNewRequestScanStack', {
        screen: 'CreateNewRequest',
        params: {
          fromItem: asset_item,
          isFrom: 1,
        },
      });

      // props.navigation.navigate('CreateNewRequestScanWOStack', {
      //   screen: 'CreateNewRequest',
      //   params: {
      //     fromItem: asset_item,
      //     isFrom: 1,
      //   },
      // })
    } else {
      ZCommon.ShowSnack('Invalid Asset Code! Try again!');
    }

    setScanCode('');
    setShowScanOption(false);
    ZCommon.ShowLoading(false);
  };

  const AssetValidation = () => {
    if (!checkValidString(barcode.name)) {
      // ZCommon.ShowSnack("Please select type of code !");
      setShowTransferError(true);
      return;
    } else {
      setShowTransferError(false);
    }

    if (!checkValidString(assetCode)) {
      // ZCommon.ShowSnack("Please enter Asset Code !");
      setShowError(true);
      return;
    } else {
      setShowError(false);
    }

    setShowAssetVerify(!showassetverify);

    loadAssetDetails();
  };

  const AssetValidationFMD = () => {
    /*  if (!checkValidString(assetFMDCode.name)) {
      ZCommon.ShowSnack("Please select type of code !");
      return;
    } */
    if (!checkValidString(assetCode)) {
      // ZCommon.ShowSnack("Please enter Asset Tag Code !");
      setShowError(true);
      return;
    }
    setShowError(false);
    //setShowAssetVerifyFMD(false);
    setShowScanFMD(false);

    loadAssetDetailsFMD(assetCode);
  };
  const AssetTransferValidation = () => {
    if (!checkValidString(barcode.name)) {
      // ZCommon.ShowSnack("Please select type of code !");
      setShowTransferError(true);
      return;
    } else {
      setShowTransferError(false);
    }

    if (!checkValidString(assetCode)) {
      // ZCommon.ShowSnack("Please enter Asset Code !");
      setShowError(true);
      return;
    } else {
      setShowError(false);
    }

    setShowAssetTransfer(!showassetTransfer);

    loadAssetTransferDetails();
  };

  const RequestValidation = async () => {
    var msg = 'Please enter ' + fromScan + ' QR / Barcode...';
    if (!checkValidString(scanCode)) {
      //ZCommon.ShowSnack(msg);
      setShowError(true);
      return;
    } else {
      setShowError(false);
    }

    if (NRScanFrom === 3) {
      ZConsole('Calling API for Base Unit Creation' + scanCode);
      await loadManageBaseUnit(scanCode);
    } else {
      if (fromScan === 'Asset Code') {
        await loadNRAssetDetailsScan(scanCode);
      } else {
        await loadNRScanBaseUnitDetails(scanCode);
      }
    }
  };

  const RequestValidationLocation = async () => {
    if (!checkValidString(scanCode)) {
      setShowScanLocationError(true);
      return;
    }
    setShowScanLocationError(false);
    setShowScanLocation(false);
    loadManageBaseUnit(scanCode);
  };
  const upDateObject = () => {
    var arr = [...menu];
    arr = arr.map(obj => {
      const updatedObj = { ...obj, isDisable: false };
      return updatedObj;
    });
    Config.userInfo.LogId = '1';
    setMenu(arr);
  };

  function diffYMDHMS(date1, date2) {
    let years = date1.diff(date2, 'year');
    date2.add(years, 'years');

    let months = date1.diff(date2, 'months');
    date2.add(months, 'months');

    let days = date1.diff(date2, 'days');
    date2.add(days, 'days');

    let hours = date1.diff(date2, 'hours');
    date2.add(hours, 'hours');

    let minutes = date1.diff(date2, 'minutes');
    date2.add(minutes, 'minutes');

    let seconds = date1.diff(date2, 'seconds');

    const values = days + 'D : ' + hours + 'H : ' + minutes + 'M ';

    return values;
  }

  const loadListPendingWorkOrders = async () => {
    //  ZCommon.ShowLoading(true)
    const bl = await loadPendingWorkOrders();

    ZConsole('loadPendingWorkOrders ', '' + bl);
    // if (!listPendingWorkOrders.length) {
    if (!bl) {
      const response = await apiGetPendingAllWO();

      if (response && response.Message === 'Success') {
        data1 = response;

        var masterData = response.PendingAllWorkOrders[0]?.PendingWorkOrders;
        var currentDate = moment().format('YYYY-MM-DD HH:mm:ss');
        if (masterData) {
          // masterData = masterData.filter(item =>
          //   item.WorkorderType.startsWith(Zbox.SelectedWOType),
          // )
          const arr = [...masterData]; // api data

          const arr2 = arr.map(ele => {
            let newField;
            let parsedDate = moment(
              ele.ScheduledDate1,
              'DD MMM YYYY HH:mm:ss:SSS',
            );
            let formattedDate = parsedDate.format('YYYY-MM-DD HH:mm:ss');
            let startDate = moment(formattedDate, 'YYYY-MM-DD HH:mm:ss');
            let endDate = moment(currentDate, 'YYYY-MM-DD HH:mm:ss');
            let calDate = diffYMDHMS(endDate, startDate);
            searchColumns.forEach(
              clm => (newField = newField + ele[clm] + ' '),
            );
            const obj = {
              ...ele,
              searchField: newField.toLowerCase(),
              isPhotoRestricted:
                ele.isPhotoRestricted === 'False' ? false : true,
              IsCustomerSignature:
                ele.IsCustomerSignature === 'False' ? false : true,
              IsTechnicianSignature:
                ele.IsTechnicianSignature === 'False' ? false : true,
              IsBulkSignature: ele.IsBulkSignature === 'False' ? false : true,
              IsSkip: ele.IsSkip === 'False' ? false : true,
              scheduledDays: calDate,
              isEnableWO:
                ele.AssignedTo === Config.userInfo.StaffId ? false : true,
              Asset: ele.Asset.trim() !== '-' ? ele.Asset : '',
            };
            return obj;
          });

          // setFilteredDataSource(arr2)
          // setMasterDataSource(arr2)
          // listPendingWorkOrders = arr2
          updatePendingWorkOrders(arr2);
          console.warn('updatePendingWorkOrders done');
        }

        /*  var supervisorData = response.PendingAllWorkOrders[0]?.SupervisorLists

        if (supervisorData) {
          setSupervisor(supervisorData)
        } */
      }
    }

    ZConsole('apiGetPendingAllWO after');

    //if (listPendingWorkOrders.length) {
    /*  if (bl) {
       //StatusId
 
       const rmc = listPendingWorkOrders.filter(
         ele =>
           ele.WorkorderType === 'Reactive Maintenance' && ele.StatusId !== '7',
       ).length
       const ppmc = listPendingWorkOrders.filter(
         ele =>
           ele.WorkorderType === 'Preventive Maintenance' &&
           ele.StatusId !== '7',
       ).length
       const ssc = listPendingWorkOrders.filter(
         ele => ele.WorkorderType === 'Soft Services' && ele.StatusId !== '7',
       ).length
 
 
       RM_count = listPendingWorkOrders.filter(
         ele =>
           ele.WorkorderType === 'Reactive Maintenance' && ele.StatusId !== '7',
       ).length
       PPM_count = listPendingWorkOrders.filter(
         ele =>
           ele.WorkorderType === 'Preventive Maintenance' &&
           ele.StatusId !== '7',
       ).length
       SS_count = listPendingWorkOrders.filter(
         ele => ele.WorkorderType === 'Soft Services' && ele.StatusId !== '7',
       ).length
 
       var arr = listPropDetails.map(obj => {
         if (obj.id === 15) {
           return { ...obj, count: rmc }
         } else if (obj.id === 17) {
           return { ...obj, count: ppmc }
         } else if (obj.id === 19) {
           return { ...obj, count: ssc }
         }
         return obj
       })
 
       setMenu(arr)
 
     } */

    // ZCommon.ShowLoading(false)
    const ofln_data_fetched = await AsyncStorage.getItem(
      'offline_data_api_wo_photo_details',
    );
    if (ofln_data_fetched) {
      await getLocal_WorkOrder_MetaDetails_Offline();
    } else {
      await getWorkOrderMetaDetailsOffline();
    }
  };

  const EmergencySubmit = async () => {
    setShowEmergency(false);
    ZCommon.ShowLoading(true);
    const params = {
      TechDate: moment().format('YYYY-MM-DD'),
      StartTime: text1,
      EndTime: text2,
    };
    const response = await apiEmergencySave(params);
    if (response && response.Status === '1') {
      const arr = response.EmergencySave.Status;
      if (response.EmergencySave.Status === 'false') {
        ZCommon.ShowSnack(
          'There is no scheduled Work Order in the selected time period',
        );
      } else {
        ZCommon.ShowSnack('Saved successfully');
      }
    }
    ZCommon.ShowLoading(false);
  };

  const loadAssetReplacementReason = async () => {
    setReason([]);
    setSelectReason({});
    // ZCommon.ShowLoading(true);
    const params = {};
    const response = await apiGetReasonForAssetReplacement(params);
    ZConsole('res1', response);

    if (response && response.ReasonForAssetReplacement?.length) {
      const arr = response.ReasonForAssetReplacement;
      setReason(arr);
    } else {
      ZCommon.ShowSnack('No Data!');
    }

    // ZCommon.ShowLoading(false);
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

  const DisposeValidation = () => {
    if (!result) {
      // ZCommon.ShowSnack("Please enter Asset Code !");
      setShowError(true);
      return;
    } else {
      setShowError(false);
    }

    if (!scrap) {
      setShowScrapError(true);
      // ZCommon.ShowSnack("Please enter salvage/scrap value !");
      return;
    } else {
      setShowScrapError(false);
    }

    if (!selectReason.Id) {
      setShowReasonError(true);
      // ZCommon.ShowSnack("Please select Reason !");
      return;
    } else {
      setShowReasonError(false);
    }

    if (!remark) {
      setShowRemarkError(true);
      // ZCommon.ShowSnack("Please enter Remark !");
      return;
    } else {
      setShowRemarkError(false);
    }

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
    };
    const response = await apiAssetDecommissionSave(params);
    ZConsole('res1', response);

    if (response && response.Status === '1') {
      setShowDispose(false);
      ZCommon.ShowSnack('Successfully Asset has been dispose');
    } else {
      ZCommon.ShowSnack('Invalid asset. Unable to dispose the Asset.');
    }

    ZCommon.ShowLoading(false);
  };

  const onlineTasks = async () => {
    console.warn('running ON line tasks');

    // validation
    if (
      !listEditingWorkOrders.length &&
      !Object.keys(listEditingPhotos).length &&
      !Object.keys(listEditingPhotos2).length &&
      !Object.keys(listEditingTasks).length &&
      !Object.keys(listEditingAcknowledge).length &&
      !Object.keys(listEditingAcknowledgeSS).length
    ) {
      ZConsole('no editing data to erase');
      await clearOfflineData_PhoneStorage();
      await LoadPageData();
      return;
    }

    try {
      await pushStatusChangeRequests();
      await LoadPageData();
    } catch (error) {
      ZConsole('onlineTasks error', error);
    }
  };

  const loadBreakCall = async Id => {
    ZCommon.ShowLoading(true);
    const params = {
      TypeId: Id,
    };
    const response = await apiSaveBreakInOutDetails(params);
    ZConsole('loadBreakCall', response);

    if (response.Status === '1') {
      setWarningMessage(response.Message);
      if (Id === '1') {
        setShowBreakIn(true);
      } else {
        setUserBreak(true);
        setShowBreakOut(true);
      }
    }

    ZCommon.ShowLoading(false);
  };
  const offlineTasks = async () => {
    ZConsole('running OFF line tasks');

    /**
    check local obj
    if any previous warn before delete  
    load api data
    save into storage
    setup local obj
    erase previous data
  
    save config
     */
    //setswitchOffline(true);
    // ZCommon.ShowLoading(true)

    try {
      try {
        await loadListPendingWorkOrders();
      } catch (error) {
        ZConsole('loadListPendingWorkOrders error', error);
      }

      /*   try {
        await loadWorkOrderMetaDetails()
      } catch (error) {fetchLocalWOMeta1
        ZConsole('loadWorkOrderMetaDetails error', error)
      } */

      try {
        await loadEditingItems();
      } catch (error) {
        ZConsole('loadEditingItems error', error);
      }

      try {
        const arr = fetchLocalWOMeta1('LineChartGraphOffline', '', '');
        ZConsole('LineChartGraphOffline arr', arr);
        if (arr) {
          const arr2 = [];
          arr.forEach(ele => {
            arrScheduledDate.push(ele.ScheduledDate);
            arr2.push(ele.Rating);
          });
          setArrRating(arr2);
        }
      } catch (error) {
        ZConsole('loadEditingItems error', error);
      }

      try {
        const arr = fetchLocalWOMeta1('WorkOrderRating', '', '');
        ZConsole('WorkOrderRating arr', arr);
        if (arr) {
          const ratingCounts = arr.map(item => parseInt(item.RatingCount, 10));
          ZConsole('Workorder Rating ', ratingCounts);
          setRatingWO(ratingCounts);
        }
      } catch (error) {
        ZConsole('loadEditingItems error', error);
      }

      try {
        await formMenuArrayOffline();
      } catch (error) {
        ZConsole('load Ofdline Menu error', error);
      }
    } catch (err) {
      ZConsole('offlineTasks error', err);
    }

    //setswitchOffline(false);
    // ZCommon.ShowLoading(false)

    await AsyncStorage.setItem('appConfig', JSON.stringify(Config));
  };

  const LoadPageDataOffline = async () => {
    setAssetCode('');
    Zbox.SelectedWOType = '';
    //setLoading(true);
    ZCommon.ShowLoading(true);
    await offlineTasks();
    await formMenuArrayOffline();
    ZCommon.ShowLoading(false);
    //setLoading(false);
  };

  const PunchCheck = async () => {
    await Log_Out();
  };

  const focusLoadPageData = async () => {
    if (Config.OnClientNow === Config.Live_Key) {
      setisCurrent(true);
    } else if (Config.OnClientNow === Config.UAT_key) {
      setisCurrent(true);
    } else if (Config.OnClientNow === Config.PreProd_Key) {
      setisCurrent(false);
    }

    setAssetCode('');

    if (Number(Config.userInfo.LogId) === 0) {
      setShowLogIn(!showlogIn);
      setPunchInMenu(true);
    }

    if (Number(Config.userInfo.IsBreakInOut) === 2) {
      setUserBreak(true);
    }

    Zbox.SelectedWOType = '';
    if (!offline) {
      /* Uncomment the code production */
      checkBackgroundLocationPermission();
      focusloadDashboardData();
    }
  };

  const LoadPageData = async () => {
    if (
      Config.OnClientNow === Config.Live_Key ||
      Config.OnClientNow === Config.Live_Key_03 ||
      Config.OnClientNow === Config.Live_Key_04
    ) {
      setisCurrent(true);
    } else if (Config.OnClientNow === Config.UAT_key) {
      setisCurrent(true);
    } else if (Config.OnClientNow === Config.PreProd_Key) {
      setisCurrent(false);
    }

    setAssetCode('');

    if (Number(Config.userInfo.LogId) === 0) {
      setShowLogIn(!showlogIn);
      setPunchInMenu(true);
    }

    if (Number(Config.userInfo.IsBreakInOut) === 2) {
      setUserBreak(true);
    }

    Zbox.SelectedWOType = '';
    /*  if (offline) {
      return;
    } */
    ZConsole('load Dashboard calling ...');
    loadDashboardData();
  };

  const pageLocationCall = async () => {
    if (offline) {
      return;
    }
  };

  async function requesBackgroundPermissions() {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION,
        ]);
        if (
          granted[PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION] ===
          PermissionsAndroid.RESULTS.GRANTED
        ) {
          pageLocationCall();
        } else {
          ZConsole('ACCESS_BACKGROUND_LOCATION permissions denied');
        }
      } else {
        pageLocationCall();
      }
    } catch (error) {
      console.warn(error);
    }
  }

  const OnPressWorkOrder = item => {
    // const subMenuName = item.SubMenuName
    const subMenuName = item.Id;
    //const MenuName = item.MenuName
    const MenuName = item.MainMenuId;

    //Work Orders
    if (MenuName === '1') {
      if (subMenuName === '1') {
        props.navigation.navigate(item.OnPress);
      } else if (subMenuName === '2') {
        props.navigation.navigate(item.OnPress);
      } else if (subMenuName === '3') {
        setshowNewRwquest(true);
      } else if (subMenuName === '4') {
        props.navigation.navigate(item.OnPress);
      }
    } else if (MenuName === '4') {
      //My Team
      props.navigation.navigate(item.OnPress);
    } else if (MenuName === '5') {
      //Inventory
      props.navigation.navigate(item.OnPress);
    } else if (MenuName === '7') {
      //Locations
      /*    if (subMenuName === '21') {
           NRScanFrom = 3
           ScanFrom = 3
           setshowBaseUnit(true)
         } else  */
      //Manage Base Unit
      if (subMenuName === '22') {
        ScanFrom = 1;
        setShowScanLocation(true);
      } else if (subMenuName === '58') {
        ScanFrom = 2;
        setShowScanLocation(true);
      } else {
        // subMenuName === '39'
        props.navigation.navigate(item.OnPress);
      }
    } else if (MenuName === '9') {
      //Individual Attendance Booking
      if (subMenuName === '25') {
        Zbox.PunchIn = '1';
        props.navigation.navigate(item.OnPress);
      } else if (subMenuName === '26') {
        Zbox.PunchIn = '0';
        props.navigation.navigate(item.OnPress);
      } else if (subMenuName === '27') {
        props.navigation.navigate(item.OnPress);
      }
    } else if (MenuName === '13') {
      props.navigation.navigate(item.OnPress);
    } else if (MenuName === '6') {
      //Asset
      if (subMenuName === '18') {
        NRScanFrom = 2;
        ScanFrom = 2;
        isEdit = 1;
        setShowAssetVerify(true);
      } else if (subMenuName === '17') {
        AsyncStorage.setItem('IsFromAC', '101');
        props.navigation.navigate(item.OnPress, {
          //  screen: 'AddLocation',
          screen: 'AddLocationBaseScan',
          params: {
            isFrom: 1,
            work_order_item: null,
            baseUnitCode: null,
          },
        });
      } else {
        props.navigation.navigate(item.OnPress);
      }
    } else if (MenuName === '15') {
      // MMGP
      if (subMenuName === '44' || subMenuName === '45') {
        Zbox.SelectGatePassType = 'IN';
        Zbox.GatePass = 'GatePass-in';
        props.navigation.navigate(item.OnPress, {
          params: {
            pageName: item.SubMenuName,
          },
        });
      } else if (subMenuName === '46') {
        Zbox.SelectGatePassType = 'OUT';
        Zbox.GatePass = 'GatePass-out';
        props.navigation.navigate(item.OnPress, {
          params: {
            pageName: item.SubMenuName,
          },
        });
      }
    } else if (MenuName === '16') {
      /* 
      
      Asset View & Update - 1
      Asset Transfer - 2
      Asset Disposal - 3
      Asset Replacement - 4
      Asset Tag Replacement - 5
      */
      //AssetFMD
      if (subMenuName === '50') {
        AsyncStorage.setItem('IsFromAC', '101');
        props.navigation.navigate(item.OnPress, {
          screen: 'AddLocationBaseScanFMD',
          params: {
            isFrom: 1,
            work_order_item: null,
            baseUnitCode: null,
          },
        });
      } else if (subMenuName === '51') {
        //Asset View & Update - 1
        ScanAssetFrom = '0';
        ScanFrom = 2;
        isEdit = '1';
        setShowScanFMD(true);
      } else if (subMenuName === '52') {
        // Asset Transfer - 2
        ScanAssetFrom = '0';
        ScanFrom = 2;
        isEdit = '2';
        // setShowAssetTransfer(true);
        setShowScanFMD(true);
      } else if (subMenuName === '53') {
        //Asset Disposal
        ScanAssetFrom = '0';
        ScanFrom = 2;
        isEdit = '3';
        setShowScanFMD(true);
        // props.navigation.navigate(item.OnPress);
        /*  setAssetItem({});
        setResult("");
        setAssetDetails(false);
        setRemark("");
        setScrap("");
        loadAssetReplacementReason();
        setShowDispose(true); */
      } else if (subMenuName === '54') {
        //Asset Replacement
        ScanAssetFrom = '1';
        ScanFrom = 2;
        isEdit = '4';
        setShowScanFMD(true);
        // props.navigation.navigate(item.OnPress);
      } else if (subMenuName === '57') {
        //Asset Replacement
        ScanAssetFrom = '0';
        ScanFrom = 2;
        isEdit = '5';
        setShowScanFMD(true);
        // props.navigation.navigate(item.OnPress);
      } else if (subMenuName === '59') {
        ScanAssetFrom = '0';
        //Asset Review Approvals
        props.navigation.navigate('Assetverification', {
          screen: 'assetReviewApproval',
        });
      } else {
        //Asset history
        props.navigation.navigate(item.OnPress);
      }
    } else if (MenuName === '10') {
      //Manage Our Team
      props.navigation.navigate(item.OnPress);
    } else if (MenuName === '11') {
      //Incidents
      props.navigation.navigate(item.OnPress);
    } else if (MenuName === '12') {
      //Material Transfer Request
      props.navigation.navigate(item.OnPress);
    } else if (MenuName === '14') {
      //Supervior Menu
      if (subMenuName === '43') {
        props.navigation.navigate('WorkOrderStack', {
          screen: item.OnPress,
        });
      } else {
        props.navigation.navigate(item.OnPress);
      }
    } else if (MenuName === '17') {
      loadBreakCall('1');
    }
  };

  const renderWorkOrder = ({ item }) => {
    return (
      <View style={{ paddingVertical: 10 }}>
        <TouchableOpacity
          disabled={item.isDisable}
          onPress={() => OnPressWorkOrder(item)}
          style={{
            borderWidth: 1,
            borderColor: 'lightgray',
            paddingHorizontal: 15,
            paddingVertical: 15,
            marginHorizontal: 3,
            borderRadius: 8,
            // width:'50%',
            justifyContent: 'center',
            alignItems: 'center',
            height: Config.devHeight * 0.13,
            width: Config.devWidth * 0.27,
            marginLeft: 15,
            opacity: item.isDisable ? 0.5 : 1,
            //  ...style,
          }}
        >
          {item.imgDisable ? (
            <Image
              source={item.Image}
              style={{
                width: 40,
                height: 40,
                tintColor: item.isDisable ? colors.offline : colors.iconcolor,
              }}
            />
          ) : (
            <Icon
              name={item.IName}
              size={32}
              color={item.isDisable ? colors.offline : colors.iconcolor}
            />
          )}
          <Text
            style={{
              marginTop: 10,
              color: item.isDisable ? colors.offline : colors.text1,
              textAlign: 'center',
              fontSize: 12.5,
              fontFamily: Config.font.regular,
            }}
          >
            {item.SubMenuName}
          </Text>
        </TouchableOpacity>
        {/* Check the flag its 1 show the count section if its greater then 0 hide the view*/}
        {item.count > 0 ? (
          <View
            style={{
              marginLeft: 10,
              backgroundColor: colors.red,
              height: 25,
              width: 25,
              borderRadius: 15,
              alignItems: 'center',
              justifyContent: 'center',
              position: 'absolute',
              right: -2,
              top: 1,
            }}
          >
            <Text
              style={{
                color: colors.white,
                fontSize: 14,
                fontFamily: Config.font.regular,
              }}
            >
              {' '}
              {item.count}{' '}
            </Text>
          </View>
        ) : null}
      </View>
    );
  };

  const OnPressRMWorkOrder = item => {
    // const subMenuName = item.SubMenuName
    const subMenuName = item.Id;
    //const MenuName = item.MenuName
    const MenuName = item.MainMenuId;
    //Reactive Maintenance
    if (MenuName === '2') {
      Zbox.SelectedWOType = 'R';
      Zbox.WorkOrder = 'RM';
      props.navigation.navigate(item.OnPress);
    } else if (MenuName === '3') {
      //Schedule Maintenance
      if (subMenuName === '7' || subMenuName === '8') {
        Zbox.SelectedWOType = 'P';
        Zbox.WorkOrder = 'PPM';
        props.navigation.navigate(item.OnPress);
      } else if (subMenuName === '9' || subMenuName === '10') {
        Zbox.SelectedWOType = 'S';
        Zbox.WorkOrder = 'SS';
        props.navigation.navigate(item.OnPress);
      }
    } else if (MenuName === '8') {
      if (subMenuName === '23') {
        setShowScan(true);
      } else {
        loadEmergencyReason();
      }
    } else if (MenuName === '17') {
      setShowBreakIn(true);
    }
  };

  const renderMaintenance = ({ item }) => {
    return (
      <View
        style={{
          flex: 1,
          paddingVertical: 10,
          justifyContent: 'space-between',
          paddingHorizontal: 5,
        }}
      >
        <TouchableOpacity
          disabled={item.isDisable}
          onPress={() => OnPressRMWorkOrder(item)}
          style={{
            borderWidth: 1,
            borderColor: 'lightgray',
            paddingHorizontal: 15,
            // paddingVertical: 15,
            marginHorizontal: 10,
            borderRadius: 8,
            // width:'50%',
            alignItems: 'center',
            height: Config.devHeight * 0.07,
            width: Config.devWidth * 0.4,
            // marginLeft:15,
            flexDirection: 'row',
            opacity: item.isDisable ? 0.5 : 1,
            //justifyContent:'space-between'
            //flex: 1,
          }}
        >
          {item.imgDisable ? (
            <Image
              source={item.Image}
              style={{
                width: 40,
                height: 40,
                tintColor: item.isDisable ? colors.offline : colors.iconcolor,
              }}
            />
          ) : (
            <Ionicons
              name={item.IName}
              size={20}
              color={item.isDisable ? colors.offline : colors.iconcolor}
            />
          )}

          <Text
            style={{
              color: item.isDisable ? colors.offline : colors.text1,
              marginLeft: 10,
              fontSize: 12.5,
              fontFamily: Config.font.regular,
              width: '70%',
            }}
          >
            {item.SubMenuName}
          </Text>
        </TouchableOpacity>
        {/* Check the flag its 1 show the count section if its greater then 0 hide the view*/}
        {item.count > 0 ? (
          <View
            style={{
              marginLeft: 10,
              backgroundColor: colors.red,
              height: 25,
              width: 25,
              borderRadius: 15,
              alignItems: 'center',
              justifyContent: 'center',
              position: 'absolute',
              //right: ,
              top: 5,
              left: 135,
            }}
          >
            <Text
              style={{
                color: colors.white,
                fontSize: 12,
                fontFamily: Config.font.regular,
              }}
            >
              {' '}
              {item.count}{' '}
            </Text>
          </View>
        ) : null}
      </View>
    );
  };

  const OnPressGatePass = item => {
    if (id === '37') {
      props.navigation.navigate(item.onPress);
    }
  };

  const renderMaintenance2 = ({ item }) => {
    return (
      <View
        style={{
          flex: 1,
          paddingVertical: 10,
          justifyContent: 'space-between',
          paddingHorizontal: 5,
        }}
      >
        <TouchableOpacity
          // disabled={item.isDisable}
          onPress={() => {
            props.navigation.navigate('opengatepass');
          }}
          style={{
            borderWidth: 1,
            borderColor: 'lightgray',
            paddingHorizontal: 15,
            // paddingVertical: 15,
            marginHorizontal: 10,
            borderRadius: 8,
            // width:'50%',
            alignItems: 'center',
            height: Config.devHeight * 0.07,
            width: Config.devWidth * 0.4,
            // marginLeft:15,
            flexDirection: 'row',
            opacity: item.isDisable ? 0.5 : 1,
            //justifyContent:'space-between'
            //flex: 1,
          }}
        >
          <Ionicons
            name={item.iname}
            size={20}
            color={item.isDisable ? colors.offline : colors.iconcolor}
          />

          <Text
            style={{
              color: item.isDisable ? colors.offline : colors.text1,
              marginLeft: 10,
              fontSize: 13,
              fontFamily: Config.font.regular,
            }}
          >
            {item.title}
          </Text>
        </TouchableOpacity>
        {/* Check the flag its 1 show the count section if its greater then 0 hide the view*/}
        {/*  {item.count > 0 ? (
          <View
            style={{
              marginLeft: 10,
              backgroundColor: colors.red,
              height: 25,
              width: 25,
              borderRadius: 15,
              alignItems: "center",
              justifyContent: "center",
              position: "absolute",
              //right: ,
              top: 5,
              left: 135,
            }}
          >
            <Text
              style={{
                color: colors.white,
                fontSize: 12,
                fontFamily: Config.font.regular,
              }}
            >
              {" "}
              {item.count}{" "}
            </Text>
          </View>
        ) : null} */}
      </View>
    );
  };

  const renderGatepass = ({ item }) => {
    <View>
      <ZText>{item.iname}</ZText>
    </View>;
  };

  async function checkNetWork() {
    var unsubscribe = false;

    NetInfo.addEventListener(state => {
      unsubscribe = state.isConnected;
    });

    return unsubscribe;
  }

  async function checkBackgroundLocationPermission() {
    var location_permission = false;
    try {
      if (Platform.OS === 'android') {
        const status = await check(
          PERMISSIONS.ANDROID.ACCESS_BACKGROUND_LOCATION,
        );
        if (status === RESULTS.GRANTED) {
          ZConsole('Background location access is enabled.');
          location_permission = true;
        } else {
          ZConsole('Background location access is not enabled.');
        }
      } else {
        location_permission = true;
      }
    } catch (error) {
      console.error('Error checking background location permission:', error);
    }

    return location_permission;
  }

  const OpenScan = () => {
    setScan(true);
    setResult();
    setResultPrevious();
  };

  /*   React.useEffect(() => {
    if (offline) {
      return;
    }
    const startTracking = async () => {
      // Immediately get one location
      getLocation();

      // Then repeat every 1 minute (60000 ms)
      intervalRef_GEO.current = setInterval(getLocation, 2 * 60000);
    };

    const getLocation = () => {
      try {
        Geolocation.getCurrentPosition(
          position => {
            Config.latitude = position.coords.latitude;
            Config.longitude = position.coords.longitude;
            // You can send this to API or store in state
          },
          error => {
            console.log('Location home:')
            console.warn('Location error:', error);
          },
          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 10000,
            forceRequestLocation: true,
          },
        );
      } catch (error) {}
    };

    startTracking();

    return () => {
      if (intervalRef_GEO.current) clearInterval(intervalRef_GEO.current);
    };
  }, []);
 */

  React.useEffect(() => {
    if (offline) {
      if (intervalRef_GEO.current) {
        clearInterval(intervalRef_GEO.current);
        intervalRef_GEO.current = null;
      }
      return;
    }

    let isMounted = true;

    const getLocation = () => {
      if (isLocationRequestInProgress.current || !isMounted) {
        return;
      }

      isLocationRequestInProgress.current = true;

      Geolocation.getCurrentPosition(
        position => {
          isLocationRequestInProgress.current = false;

          if (!isMounted) {
            return;
          }

          Config.latitude = position.coords.latitude;
          Config.longitude = position.coords.longitude;

          console.log('Latitude:', Config.latitude);
          console.log('Longitude:', Config.longitude);
          console.log('Accuracy:', position.coords.accuracy);
        },
        error => {
          isLocationRequestInProgress.current = false;

          console.warn('Location error:', error.code, error.message);
        },
        {
          enableHighAccuracy: true,
          timeout: 30000,
          maximumAge: 10000,
          forceRequestLocation: true,
          showLocationDialog: true,
        },
      );
    };

    // Get location immediately
    getLocation();

    // Repeat every 2 minutes
    intervalRef_GEO.current = setInterval(getLocation, 2 * 60000);

    return () => {
      isMounted = false;

      if (intervalRef_GEO.current) {
        clearInterval(intervalRef_GEO.current);
        intervalRef_GEO.current = null;
      }
    };
  }, [offline]);

  const startApiInterval = async () => {
    if (intervalRef.current) return; // already running
    ZConsole('Sending location at', moment().format('YYYY-MM-DD HH:mm:ss'));
    await apiBackgroundLocation();
    intervalRef.current = setInterval(apiBackgroundLocation, delay);
    ZConsole('Started interval');
  };

  const stopApiInterval = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      ZConsole('Stopped interval');
    }
  };

  const geoLocationCall = async () => {
    const geo_loc_enable = await checkBackgroundLocationPermission();

    if (geo_loc_enable) {
      if (!Config.IsGeolocationRestricted) {
        const handleAppStateChange = nextState => {
          ZConsole('App state changed to', nextState);
          if (nextState === 'active') {
            startApiInterval();
          } else {
            stopApiInterval();
          }
          appState.current = nextState;
        };

        const subscription = AppState.addEventListener(
          'change',
          handleAppStateChange,
        );

        // Start on mount if app is active
        if (appState.current === 'active') {
          startApiInterval();
        }

        return () => {
          subscription.remove();
          stopApiInterval();
        };
      }
    }
  };

  React.useEffect(() => {
    if (offline) {
      return;
    }
    geoLocationCall();
  }, []);

  React.useEffect(() => {
    try {
      Geolocation.getCurrentPosition(
        position => {
          //console.warn(position)
          Config.latitude = position.coords.latitude.toString();
          Config.longitude = position.coords.longitude.toString();

          ZConsole('Location ', position);
        },
        error => {
          ZConsole(error.code, error.message);
        },
        { enableHighAccuracy: false, timeout: 15000, maximumAge: 10000 },
      );
    } catch (error) {}

    const unsubscribe = navigation.addListener('focus', () => {
      setBarcode('');
      focusLoadPageData();
    });
    return unsubscribe;
  }, [navigation, offline]);

  React.useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', async e => {
      e.preventDefault();
      setAssetCode('');
      ZConsole('beforeRemove triggered');
      await savePendingWOListLocal();
      navigation.dispatch(e.data.action);
    });
    return unsubscribe;
  }, [navigation]);

  React.useEffect(() => {
    /*  setOfflineDisclosure(true);
    setTimeout(() => {
      setOfflineDisclosure(false);
    }, 3000); */

    setOfflineEnable(Config.OfflineFlag);
    ZConsole('useEffect Offline call on Loaded');
    if (offline) {
      LoadPageDataOffline();
    } else {
      // LoadPageData()
      //focusLoadPageData();
      // LoadTechDetails();
      LoadPunchInClient();
    }
  }, []);

  const refreshData = () => {
    if (Config.OnClientNow === Config.Live_Key) {
      setisCurrent(true);
    } else if (Config.OnClientNow === Config.UAT_key) {
      setisCurrent(true);
    } else if (Config.OnClientNow === Config.PreProd_Key) {
      setisCurrent(false);
    }

    setAssetCode('');

    if (Number(Config.userInfo.LogId) === 0) {
      setShowLogIn(!showlogIn);
      setPunchInMenu(true);
    }

    if (Number(Config.userInfo.IsBreakInOut) === 2) {
      setUserBreak(true);
    }

    Zbox.SelectedWOType = '';
    if (!offline) {
      /* Uncomment the code production */
      refreshloadDashboardData();
    }
  };

  const loadDataInterval = async () => {
    await refreshData();
  };

  React.useEffect(() => {
    if (!isFocused) return;

    const handleAppStateChange = nextAppState => {
      const prevAppState = appState.current;
      // If app goes to background or inactive, start a timer
      if (
        prevAppState === 'active' &&
        (nextAppState === 'background' || nextAppState === 'inactive')
      ) {
        // ZConsole("App is now inactive or in background, starting timer...");
        timeoutRef.current = setTimeout(() => {
          //ZConsole("App stayed inactive for 1 minute, calling API...");
        }, 60 * 1000);
      }
      // If app comes back to active, clear the timer
      if (
        (prevAppState === 'background' || prevAppState === 'inactive') &&
        nextAppState === 'active'
      ) {
        // ZConsole("App became active again, clearing timer.");
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
          loadDataInterval();
        }
      }
      appState.current = nextAppState;
    };

    subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      subscription.remove();
    };
  }, [isFocused]);

  if (loading) {
    return (
      <View style={{ alignItems: 'center', justifyContent: 'center', flex: 1 }}>
        <ActivityIndicator size="large" />
        <ZText style={{ marginVertical: 10 }}>Please wait...</ZText>
      </View>
    );
  }

  return (
    <Provider>
      {!scan ? (
        <View
          style={{
            flex: 1,
            backgroundColor: colors.pagebackground,
            paddingTop: insets.top,
          }}
        >
          <Header />

          <SeperatorLine />
          <ScrollView
            nestedScrollEnabled={true}
            contentContainerStyle={{ flexGrow: 1 }}
          >
            <Chart />
            {punchInMenu ? (
              <View
                style={{ backgroundColor: 'white', marginTop: 10, flex: 1 }}
              >
                <SectionTitle
                  style={{
                    paddingLeft: 15,
                    fontSize: 18,
                    fontWeight: 'bold',
                    paddingVertical: 5,
                    paddingTop: 20,
                  }}
                  title={'Technician Punch In'}
                />
                <ZRowButton2 list={menu.slice(24, 25)} count="0" />
              </View>
            ) : userBreak ? (
              <View
                style={{ backgroundColor: 'white', marginTop: 10, flex: 1 }}
              >
                <SectionTitle
                  style={{
                    paddingLeft: 15,
                    fontSize: 18,
                    fontWeight: 'bold',
                    paddingVertical: 5,
                    paddingTop: 20,
                  }}
                  title={'Break End'}
                />

                <FlatList
                  scrollEnabled={false}
                  data={Breaks}
                  renderItem={renderWorkOrder}
                  keyExtractor={(Item, index) => '' + index}
                  horizontal={false}
                  numColumns={2}
                  //  contentContainerStyle={{ paddingVertical: 10 }}
                />
              </View>
            ) : (
              <>
                <View style={{ backgroundColor: 'white', marginTop: 10 }}>
                  <SectionTitle
                    style={{
                      paddingLeft: 15,
                      fontSize: 18,
                      paddingVertical: 5,
                      paddingTop: 20,
                      fontFamily: Config.font.bold,
                    }}
                    title={'Workorders'}
                  />

                  {/* Reactive Maintenance */}
                  {RMWOHeader ? (
                    <>
                      <SectionTitle
                        style={{
                          paddingLeft: 15,
                          fontSize: 16,
                          fontWeight: '600',
                          paddingVertical: 7,
                          paddingTop: 10,
                        }}
                        title={'Reactive / Additional Maintenance'}
                      />

                      <FlatList
                        scrollEnabled={false}
                        data={RMWorkOrder}
                        renderItem={renderMaintenance}
                        keyExtractor={(Item, index) => '' + index}
                        horizontal={false}
                        numColumns={2}
                        //  contentContainerStyle={{ paddingVertical: 10 }}
                      />
                    </>
                  ) : null}

                  {/* Scheduled Maintenance */}
                  {SMWOHeader ? (
                    <>
                      <SectionTitle
                        style={{
                          paddingLeft: 15,
                          fontSize: 16,
                          fontWeight: '600',
                          paddingVertical: 7,
                          paddingTop: 10,
                        }}
                        title={'Scheduled Maintenance'}
                      />

                      <FlatList
                        scrollEnabled={false}
                        data={SMWorkOrder}
                        renderItem={renderMaintenance}
                        keyExtractor={(Item, index) => '' + index}
                        horizontal={false}
                        numColumns={2}
                        //  contentContainerStyle={{ paddingVertical: 10 }}
                      />
                    </>
                  ) : null}
                  {/* Others */}
                  {WorkOrderHeader ? (
                    <>
                      <SectionTitle
                        style={{
                          paddingLeft: 15,
                          fontSize: 16,
                          fontWeight: '600',
                          paddingVertical: 7,
                          paddingTop: 20,
                        }}
                        title={'WO Others'}
                      />

                      <FlatList
                        scrollEnabled={false}
                        data={WorkOrderList}
                        renderItem={renderWorkOrder}
                        keyExtractor={(Item, index) => '' + index}
                        horizontal={false}
                        numColumns={3}
                        //  contentContainerStyle={{ paddingVertical: 10 }}
                      />
                    </>
                  ) : null}

                  {/* Review Pending */}
                  {WorkOrderHeaderReview ? (
                    <>
                      <SectionTitle
                        style={{
                          paddingLeft: 15,
                          fontSize: 16,
                          fontWeight: '600',
                          paddingVertical: 7,
                          paddingTop: 10,
                        }}
                        title={'Customer Review'}
                      />

                      <FlatList
                        scrollEnabled={false}
                        data={WorkOrderListReview}
                        renderItem={renderWorkOrder}
                        keyExtractor={(Item, index) => '' + index}
                        horizontal={false}
                        numColumns={3}
                        //  contentContainerStyle={{ paddingVertical: 10 }}
                      />
                    </>
                  ) : null}

                  {/* Pending Verification*/}
                  {WorkOrderHeaderPending ? (
                    <>
                      <SectionTitle
                        style={{
                          paddingLeft: 15,
                          fontSize: 16,
                          fontWeight: '600',
                          paddingVertical: 7,
                          paddingTop: 10,
                        }}
                        title={'Supervisor Review'}
                      />

                      <FlatList
                        scrollEnabled={false}
                        data={WorkOrderListPending}
                        renderItem={renderWorkOrder}
                        keyExtractor={(Item, index) => '' + index}
                        horizontal={false}
                        numColumns={3}
                        //  contentContainerStyle={{ paddingVertical: 10 }}
                      />
                    </>
                  ) : null}
                </View>
                {/* Members */}
                {MyTeamHeader ? (
                  <View style={{ backgroundColor: 'white', marginTop: 10 }}>
                    <SectionTitle
                      style={{
                        paddingLeft: 15,
                        fontSize: 18,
                        paddingTop: 20,
                        paddingVertical: 15,
                        fontFamily: Config.font.bold,
                      }}
                      title={'Team Members'}
                    />
                    {/* <ZRowButton list={menu.slice(9, 12)} /> */}

                    <FlatList
                      scrollEnabled={false}
                      data={MyTeam}
                      renderItem={renderWorkOrder}
                      keyExtractor={(Item, index) => '' + index}
                      horizontal={false}
                      numColumns={3}
                      //  contentContainerStyle={{ paddingVertical: 10 }}
                    />
                  </View>
                ) : null}

                {/* Manage Team */}
                {Config.userInfo.IsSupervisor === '1' ? (
                  ManageOurTeam ? (
                    <View style={{ backgroundColor: 'white', marginTop: 10 }}>
                      <SectionTitle
                        style={{
                          paddingLeft: 15,
                          fontSize: 18,
                          fontFamily: Config.font.bold,
                          paddingVertical: 15,
                        }}
                        title={'Manage Team'}
                      />
                      <FlatList
                        scrollEnabled={false}
                        data={Manage}
                        renderItem={renderWorkOrder}
                        keyExtractor={(Item, index) => '' + index}
                        horizontal={false}
                        numColumns={3}
                        //  contentContainerStyle={{ paddingVertical: 10 }}
                      />
                    </View>
                  ) : null
                ) : null}

                {/* Individual Attendance Booking */}
                {Config.userInfo.IsSupervisor === '1' ? (
                  AttendanceBookingHeader ? (
                    <View style={{ backgroundColor: 'white', marginTop: 10 }}>
                      <SectionTitle
                        style={{
                          paddingLeft: 15,
                          fontSize: 18,
                          paddingVertical: 15,
                          fontFamily: Config.font.bold,
                        }}
                        title={'Individual Punch Actions'}
                      />
                      <FlatList
                        scrollEnabled={false}
                        data={AttendanceBooking}
                        renderItem={renderWorkOrder}
                        keyExtractor={(Item, index) => '' + index}
                        horizontal={false}
                        numColumns={3}
                        //  contentContainerStyle={{ paddingVertical: 10 }}
                      />
                    </View>
                  ) : null
                ) : null}

                {/* Bulk Attendance Booking */}
                {Config.userInfo.IsSupervisor === '1' ? (
                  MultipleAttendanceHeader ? (
                    <View style={{ backgroundColor: 'white', marginTop: 10 }}>
                      <SectionTitle
                        style={{
                          paddingLeft: 15,
                          fontSize: 18,
                          paddingVertical: 15,
                          fontFamily: Config.font.bold,
                        }}
                        title={'Group Punch Actions'}
                      />
                      <FlatList
                        scrollEnabled={false}
                        data={MultipleAttendance}
                        renderItem={renderWorkOrder}
                        keyExtractor={(Item, index) => '' + index}
                        horizontal={false}
                        numColumns={3}
                        //  contentContainerStyle={{ paddingVertical: 10 }}
                      />
                    </View>
                  ) : null
                ) : null}

                {/* Inventory */}
                {InventoryHeader ? (
                  <View style={{ backgroundColor: 'white', marginTop: 10 }}>
                    <SectionTitle
                      style={{
                        paddingLeft: 15,
                        fontSize: 18,
                        paddingVertical: 15,
                        fontFamily: Config.font.bold,
                      }}
                      title={'Inventory'}
                    />

                    <FlatList
                      scrollEnabled={false}
                      data={Inventory}
                      renderItem={renderWorkOrder}
                      keyExtractor={(Item, index) => '' + index}
                      horizontal={false}
                      numColumns={3}
                      //  contentContainerStyle={{ paddingVertical: 10 }}
                    />
                  </View>
                ) : null}

                {/* Material Transfer Request */}
                {MTRHeader ? (
                  <View style={{ backgroundColor: 'white', marginTop: 10 }}>
                    <SectionTitle
                      style={{
                        paddingLeft: 15,
                        fontSize: 18,
                        paddingVertical: 15,
                        fontFamily: Config.font.bold,
                      }}
                      title={'Material Transfer Request'}
                    />

                    <FlatList
                      scrollEnabled={false}
                      data={MTR}
                      renderItem={renderWorkOrder}
                      keyExtractor={(Item, index) => '' + index}
                      horizontal={false}
                      numColumns={3}
                      //  contentContainerStyle={{ paddingVertical: 10 }}
                    />
                  </View>
                ) : null}

                {/* Assets */}
                {AssetsHeader ? (
                  <View style={{ backgroundColor: 'white', marginTop: 10 }}>
                    <SectionTitle
                      style={{
                        paddingLeft: 15,
                        fontSize: 18,
                        paddingVertical: 15,
                        paddingTop: 20,
                        fontFamily: Config.font.bold,
                      }}
                      title={'Assets'}
                    />
                    <FlatList
                      scrollEnabled={false}
                      data={Assets}
                      renderItem={renderWorkOrder}
                      keyExtractor={(Item, index) => '' + index}
                      horizontal={false}
                      numColumns={3}
                      //  contentContainerStyle={{ paddingVertical: 10 }}
                    />
                    {AssetsHeaderLink ? (
                      <>
                        <SectionTitle
                          style={{
                            paddingLeft: 15,
                            fontSize: 16,
                            fontWeight: '600',
                            paddingVertical: 7,
                            paddingTop: 20,
                          }}
                          title={'Link RFID'}
                        />

                        <FlatList
                          scrollEnabled={false}
                          data={AssetsLink}
                          renderItem={renderWorkOrder}
                          keyExtractor={(Item, index) => '' + index}
                          horizontal={false}
                          numColumns={3}
                          //  contentContainerStyle={{ paddingVertical: 10 }}
                        />
                      </>
                    ) : null}
                  </View>
                ) : null}

                {/* AssetsFMD */}
                {AssetsHeaderFMD ? (
                  <View style={{ backgroundColor: 'white', marginTop: 10 }}>
                    <SectionTitle
                      style={{
                        paddingLeft: 15,
                        fontSize: 18,
                        paddingVertical: 15,
                        paddingTop: 20,
                        fontFamily: Config.font.bold,
                      }}
                      title={'Assets - Facility Owners'}
                    />
                    <FlatList
                      scrollEnabled={false}
                      data={AssetsFMD}
                      renderItem={renderWorkOrder}
                      keyExtractor={(Item, index) => '' + index}
                      horizontal={false}
                      numColumns={3}
                      //  contentContainerStyle={{ paddingVertical: 10 }}
                    />
                  </View>
                ) : null}

                {/* Locations  */}
                {LocationHeader ? (
                  <View style={{ backgroundColor: 'white', marginTop: 10 }}>
                    <SectionTitle
                      style={{
                        paddingLeft: 15,
                        fontSize: 18,
                        paddingVertical: 15,
                        fontFamily: Config.font.bold,
                      }}
                      title={'Locations'}
                    />

                    <FlatList
                      scrollEnabled={false}
                      data={Location}
                      renderItem={renderWorkOrder}
                      keyExtractor={(Item, index) => '' + index}
                      horizontal={false}
                      numColumns={3}
                      //  contentContainerStyle={{ paddingVertical: 10 }}
                    />
                  </View>
                ) : null}

                {/* Incidents */}
                {IncidentHeader ? (
                  <View style={{ backgroundColor: 'white', marginTop: 10 }}>
                    <SectionTitle
                      style={{
                        paddingLeft: 15,
                        fontSize: 18,
                        paddingVertical: 15,
                        fontFamily: Config.font.bold,
                      }}
                      title={'Incidents'}
                    />

                    <FlatList
                      scrollEnabled={false}
                      data={Incident}
                      renderItem={renderWorkOrder}
                      keyExtractor={(Item, index) => '' + index}
                      horizontal={false}
                      numColumns={3}
                      //  contentContainerStyle={{ paddingVertical: 10 }}
                    />
                  </View>
                ) : null}

                {/* Pending Gate Pass */}
                {MMGPHeader ? (
                  <View style={{ backgroundColor: 'white', marginTop: 10 }}>
                    <SectionTitle
                      style={{
                        paddingLeft: 15,
                        fontSize: 18,
                        paddingVertical: 15,
                        fontFamily: Config.font.bold,
                      }}
                      title={'GatePass'}
                    />

                    <FlatList
                      scrollEnabled={false}
                      data={MMGP}
                      renderItem={renderWorkOrder}
                      // renderItem={renderMaintenance}
                      keyExtractor={(Item, index) => '' + index}
                      horizontal={false}
                      numColumns={3}
                      //  contentContainerStyle={{ paddingVertical: 10 }}
                    />
                  </View>
                ) : null}

                {/* Others */}
                {OthersHeader ? (
                  <View
                    style={{
                      backgroundColor: 'white',
                      marginTop: 10,
                      marginBottom: 15,
                    }}
                  >
                    <SectionTitle
                      style={{
                        paddingLeft: 15,
                        fontSize: 18,
                        paddingVertical: 15,
                        fontFamily: Config.font.bold,
                      }}
                      title={'Others'}
                    />

                    <FlatList
                      scrollEnabled={false}
                      data={Others}
                      renderItem={renderMaintenance}
                      keyExtractor={(Item, index) => '' + index}
                      horizontal={false}
                      numColumns={2}
                      //  contentContainerStyle={{ paddingVertical: 10 }}
                    />
                  </View>
                ) : null}
              </>
            )}
            <View style={{ paddingBottom: insets.bottom }}>
              <ZText style={{ color: colors.white, fontSize: 16 }}>T</ZText>
            </View>
            <Portal>
              {/* Log out */}
              <Modal style={{ justifyContent: 'center' }} visible={showlogOut}>
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 20,
                    paddingHorizontal: 15,
                    borderRadius: 20,
                    marginHorizontal: 20,
                    //  alignItems:'center'
                  }}
                >
                  <View style={{ alignItems: 'center', paddingVertical: 10 }}>
                    <Ionicons
                      name="information-circle-outline"
                      size={30}
                      color={'tomato'}
                    />
                    <ZText
                      style={{
                        //color: colors.text1,
                        fontSize: 18,
                        fontWeight: '500',
                        paddingVertical: 10,
                      }}
                    >
                      Warning
                    </ZText>
                    <ZText
                      style={{
                        //color: colors.text1,
                        fontSize: 12,
                        textAlign: 'center',
                      }}
                    >
                      This action will activate Day End / Punch-out. Do you want
                      to proceed?
                    </ZText>
                  </View>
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
                      caption={'No'}
                      onPress={() => {
                        setShowLogOut(!showlogOut), setLogOut(true);
                      }}
                    />

                    <ZAppButton
                      disabled={disablePushOut}
                      style={{
                        width: '45%',
                        backgroundColor: disablePushOut
                          ? 'gray'
                          : colors.button,
                      }}
                      caption={'Yes'}
                      // onPress={() => LoadTechDetailsOut()}
                      onPress={() => {
                        PunchOutCalls();
                      }}
                    />
                  </View>
                </View>
              </Modal>
              {/* Log in */}
              <Modal style={{ justifyContent: 'center' }} visible={showlogIn}>
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 20,
                    paddingHorizontal: 15,
                    borderRadius: 20,
                    marginHorizontal: 20,
                    //  alignItems:'center'
                  }}
                >
                  <View style={{ alignItems: 'center', paddingVertical: 10 }}>
                    <Ionicons
                      name="information-circle-outline"
                      size={30}
                      color={'tomato'}
                    />
                    <ZText
                      style={{
                        // color: colors.text1,
                        fontSize: 18,
                        fontWeight: '500',
                        paddingVertical: 10,
                      }}
                    >
                      Warning
                    </ZText>
                    <ZText
                      style={{
                        //color: colors.text1,
                        fontSize: 12,
                        textAlign: 'center',
                      }}
                    >
                      This action will activate Day Start / Punch-In. Do you
                      want to proceed?
                    </ZText>
                  </View>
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
                      caption={'No'}
                      onPress={() => {
                        setShowLogIn(!showlogIn);
                        setSelectCustomer({});
                        setContract([]);
                        setSelectContract({});
                        setAreaGroup([]);
                        setSelectAreaGroup({});
                      }}
                    />

                    <ZAppButton
                      style={{ width: '45%' }}
                      caption={'Yes'}
                      onPress={() => {
                        PunchStatus = '1';
                        setShowPunchInModal(true);
                      }}
                    />
                  </View>
                </View>
              </Modal>

              <Modal style={{ justifyContent: 'center' }} visible={LogOut}>
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 20,
                    paddingHorizontal: 15,
                    borderRadius: 20,
                    marginHorizontal: 20,
                    //  alignItems:'center'
                  }}
                >
                  <View style={{ alignItems: 'center', paddingVertical: 10 }}>
                    <Ionicons
                      name="information-circle-outline"
                      size={30}
                      color={'tomato'}
                    />
                    <ZText
                      style={{
                        // color: colors.text1,
                        fontSize: 18,
                        fontWeight: '500',
                        paddingVertical: 10,
                      }}
                    >
                      Warning
                    </ZText>
                    <ZText
                      style={{
                        //color: colors.text1,
                        fontSize: 12,
                        textAlign: 'center',
                      }}
                    >
                      Do you want to LogOut?
                    </ZText>
                  </View>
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
                      caption={'No'}
                      onPress={() => {
                        setLogOut(!LogOut);
                      }}
                    />

                    <ZAppButton
                      style={{ width: '45%' }}
                      caption={'Yes'}
                      onPress={() => {
                        if (offline) {
                          ZCommon.ShowSnack("Can't logout in offline mode");
                          return;
                        }

                        CheckLogOut();
                        //navigateAndSimpleReset("login");
                      }}
                    />
                  </View>
                </View>
              </Modal>

              {/* Punch In */}
              <Modal
                style={{ justifyContent: 'center' }}
                visible={showPunchInModal}
              >
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 20,
                    paddingHorizontal: 15,
                    borderRadius: 20,
                    marginHorizontal: 20,
                    //  alignItems:'center'
                  }}
                >
                  <ZFormField
                    label={'Client'}
                    mandatory={true}
                    mt={Config.formField.mt}
                    valueField={
                      <Dropdown
                        selectedTextStyle={{
                          color: colors.black,
                          fontFamily: Config.font.regular,
                          fontSize: 13,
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
                        labelField="ClientName"
                        valueField="ClientId"
                        placeholder={'Client'}
                        data={customerList}
                        value={selectCustomer}
                        onChange={item => {
                          setSelectCustomer(item);
                          if (PunchStatus === '1') {
                            AsyncStorage.setItem(
                              'Client',
                              JSON.stringify(item),
                            );
                          }
                          LoadPunchInClientContract(item.ClientId);
                        }}
                      />
                    }
                  />
                  <ZFormField
                    label={'Client Contract / Facility'}
                    mandatory={true}
                    mt={Config.formField.mt}
                    valueField={
                      <Dropdown
                        selectedTextStyle={{
                          color: colors.black,
                          fontFamily: Config.font.regular,
                          fontSize: 13,
                        }}
                        style={styles.dropdown2}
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
                        labelField="ContractName"
                        searchField="ContractName"
                        valueField="ClientcontractId"
                        placeholder={'Client Contract / Facility'}
                        data={contract}
                        value={selectContract}
                        onChange={item => {
                          setSelectContract(item);
                          if (PunchStatus === '1') {
                            AsyncStorage.setItem(
                              'Contract',
                              JSON.stringify(item),
                            );
                          }
                          LoadPunchInAreaGroup(item.ClientcontractId);
                        }}
                      />
                    }
                  />

                  <ZFormField
                    label={'Area Group'}
                    mandatory={true}
                    mt={Config.formField.mt}
                    mb={5}
                    valueField={
                      <Dropdown
                        selectedTextStyle={{
                          color: colors.black,
                          fontFamily: Config.font.regular,
                          fontSize: 13,
                        }}
                        style={styles.dropdown2}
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
                        labelField="AreaGroupName"
                        searchField="AreaGroupName"
                        valueField="AreaGroupId"
                        placeholder={'Area Group'}
                        data={areaGroup}
                        value={selectAreaGroup}
                        onChange={item => {
                          setSelectAreaGroup(item);
                          if (PunchStatus === '1') {
                            AsyncStorage.setItem(
                              'AreaGroup',
                              JSON.stringify(item),
                            );
                          }
                        }}
                      />
                    }
                  />

                  <ZFldTextBox
                    edit={false}
                    label={'Technician'}
                    mandatory={false}
                    onChangeText={setTechnician}
                    // placeholder={technician}
                    value={technician}
                    style={{
                      backgroundColor: colors.textbackgroundclr,
                      color: colors.text1,
                    }}
                  />
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <ZText
                      style={{
                        // color: colors.black,
                        fontSize: 16,
                        fontWeight: 'bold',
                        marginTop: 10,
                      }}
                    >
                      {PunchStatus === '1'
                        ? 'Punch-In-Photo'
                        : 'Punch-Out-Photo'}
                    </ZText>
                    {Config.IsPunchinPhotoMandatory ? (
                      <ZText style={{ color: 'red' }}>*</ZText>
                    ) : null}
                  </View>
                  {close ? (
                    <View
                      style={{
                        marginRight: 5,
                        marginTop: 5,
                        marginLeft: 10,
                      }}
                    >
                      <View>
                        <Image
                          style={{
                            width: Config.devWidth * 0.2,
                            height: Config.devWidth * 0.25,
                            borderWidth: 5,
                            borderRadius: 1,
                            //borderColor: 'gold',
                          }}
                          source={{
                            uri: image,
                          }}
                        />
                      </View>
                      {image ? (
                        <View style={[styles.closebox, { marginLeft: 20 }]}>
                          <TouchableOpacity
                            style={{ bottom: 8, left: 24 }}
                            onPress={() => deleteAlert()}
                          >
                            <Image
                              style={{
                                marginLeft: 25,
                                height: 20,
                                width: 20,
                              }}
                              source={require('@/Assets/Images/close.png')}
                            />
                          </TouchableOpacity>
                        </View>
                      ) : null}
                    </View>
                  ) : null}
                  {!close ? (
                    <TouchableOpacity
                      style={{
                        borderWidth: 1,
                        borderStyle: 'dashed',
                        borderColor: colors.button,
                        paddingVertical: 10,
                        marginVertical: 10,
                        width: Config.devWidth * 0.2,
                        height: Config.devWidth * 0.25,
                        borderRadius: 5,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      onPress={() => {
                        openCamera();
                      }}
                    >
                      <Ionicons
                        name="camera-outline"
                        size={30}
                        color={colors.button}
                      />
                    </TouchableOpacity>
                  ) : null}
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
                      caption={'Close'}
                      onPress={() => setShowPunchInModal(!showPunchInModal)}
                    />

                    <ZAppButton
                      style={{ width: '45%' }}
                      caption={PunchStatus === '1' ? 'Punch In' : 'Punch Out'}
                      onPress={() => checkVaild()}
                    />
                  </View>
                </View>
              </Modal>

              {/* Emergency */}

              <RNModal visible={showemergency} transparent={true}>
                <View
                  style={{
                    flex: 1,
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    backgroundColor: '#70707060',
                  }}
                >
                  <View
                    style={{
                      backgroundColor: 'white',
                      width: '100%',
                      borderTopRightRadius: 20,
                      borderTopLeftRadius: 20,
                      paddingVertical: 20,
                    }}
                  >
                    <TouchableOpacity
                      style={{
                        top: '-10%',
                        right: '3%',
                        position: 'absolute',
                      }}
                      onPress={() => setShowEmergency(!showemergency)}
                    >
                      <Ionicons name="close-circle" size={25} color={'white'} />
                    </TouchableOpacity>
                    <View style={{ paddingHorizontal: 15 }}>
                      <ZText
                        style={{
                          fontSize: 18,
                          fontWeight: '600',
                          paddingLeft: 15,
                        }}
                      >
                        Emergency
                      </ZText>
                      <View
                        style={{
                          backgroundColor: '#F4F8FB',
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',

                          paddingVertical: 10,
                          marginVertical: 10,
                        }}
                      >
                        <ZText style={{ fontSize: 12 }}>Unavailability</ZText>
                        <View
                          style={{ flexDirection: 'row', alignItems: 'center' }}
                        >
                          <Ionicons
                            name={'map-outline'}
                            size={15}
                            color={'gray'}
                          />
                          <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
                            {moment().format('DD MMM yyyy h:mm a')}
                          </ZText>
                        </View>
                      </View>

                      <ZFormField
                        mandatory={false}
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
                            }}
                            data={emergency}
                            labelField="Reason"
                            valueField="Id"
                            placeholder="Select Reason"
                            placeholderStyle={styles.placeholderStyles}
                            searchPlaceholder="Search..."
                            value={selectEmgy}
                            onChange={item => {
                              setselectEmgy(item);
                            }}
                          />
                        }
                      />

                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <ZText style={{ fontSize: 15, fontWeight: '600' }}>
                          Time
                        </ZText>

                        {show && (
                          <DateTimePicker
                            testId="dateTimePicker"
                            value={date}
                            mode={mode}
                            is24Hour={true}
                            display="default"
                            onChange={onChange}
                          />
                        )}

                        {show1 && (
                          <DateTimePicker
                            testId="dateTimePicker"
                            value={date1}
                            mode={mode1}
                            is24Hour={true}
                            display="default"
                            onChange={onChange1}
                          />
                        )}
                      </View>

                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingVertical: 10,
                        }}
                      >
                        <TouchableOpacity
                          style={{
                            borderWidth: 1,
                            borderColor: 'lightgray',
                            paddingHorizontal: 10,
                            paddingVertical: 10,
                            borderRadius: 5,
                            width: '45%',
                            backgroundColor: colors.textbackgroundclr,
                          }}
                          onPress={() => showMode('time')}
                        >
                          <ZText>{text1}</ZText>
                        </TouchableOpacity>
                        <ZText style={{ fontSize: 12 }}>To</ZText>
                        <TouchableOpacity
                          style={{
                            borderWidth: 1,
                            borderColor: 'lightgray',
                            paddingHorizontal: 10,
                            paddingVertical: 10,
                            borderRadius: 5,
                            width: '45%',
                            backgroundColor: colors.textbackgroundclr,
                          }}
                          onPress={() => showMode1('time')}
                        >
                          <ZText>{text2}</ZText>
                        </TouchableOpacity>
                      </View>
                      <ZText
                        style={{
                          fontSize: 15,
                          fontWeight: '600',
                          paddingLeft: 15,
                          paddingVertical: 10,
                        }}
                      >
                        Remarks
                      </ZText>
                      <TextInput
                        style={{
                          borderWidth: 1,
                          borderColor: 'lightgray',
                          paddingVertical: 30,

                          backgroundColor: colors.textbackgroundclr,
                          color: colors.black,

                          borderRadius: 5,
                          fontFamily: Config.font.regular,
                        }}
                        placeholder={'Write Remarks'}
                        placeholderTextColor={'gray'}
                      />

                      <View
                        style={{
                          height: 1,
                          backgroundColor: 'lightgray',
                          marginVertical: 10,
                        }}
                      />
                      <ZAppButton
                        onPress={() => {
                          EmergencySubmit();
                        }}
                        style={{ marginHorizontal: 15 }}
                        caption={'Submit'}
                      />
                    </View>
                  </View>
                </View>
              </RNModal>

              <RNModal visible={showassetverify} transparent={true}>
                <View
                  style={{
                    flex: 1,
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    backgroundColor: '#70707060',
                  }}
                >
                  <View
                    style={{
                      backgroundColor: 'white',
                      width: '100%',
                      borderTopRightRadius: 20,
                      borderTopLeftRadius: 20,
                      paddingVertical: 20,
                    }}
                  >
                    <TouchableOpacity
                      style={{
                        top: '-20%',
                        right: '3%',
                        position: 'absolute',
                      }}
                      onPress={() => {
                        setShowError(false),
                          setShowTransferError(false),
                          setShowAssetVerify(!showassetverify);
                      }}
                    >
                      <Ionicons name="close-circle" size={25} color={'white'} />
                    </TouchableOpacity>

                    <View style={{}}>
                      <ZText
                        style={{
                          fontSize: 18,
                          fontWeight: '600',
                          paddingLeft: 15,
                        }}
                      >
                        Scan QR / Barcode
                      </ZText>
                      <ZFormField
                        // label={'Title'}
                        mandatory={false}
                        valueField={
                          <ZFormRadioButtons
                            horizontal={true}
                            lfield={'name'}
                            list={code}
                            value={barcode.name}
                            onItemSelect={itm => setBarcode(itm)}
                            containerStyle={{
                              marginBottom: 10,
                              marginTop: -30,
                              paddingHorizontal: 15,
                              paddingLeft: -10,
                              marginVertical: 10,
                            }}
                          />
                        }
                      />
                      {showTransferError ? (
                        <ZText
                          style={{
                            fontSize: 10,
                            paddingBottom: 2,
                            color: assetColor,
                            marginHorizontal: 15,
                          }}
                        >
                          Please select type of code !
                        </ZText>
                      ) : null}
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingHorizontal: 15,
                        }}
                      >
                        <ZText style={{ fontSize: 16, fontWeight: '600' }}>
                          Asset Code
                        </ZText>
                        <TouchableOpacity
                          onPress={() => AssetValidationScan()}
                          style={{ flexDirection: 'row', alignItems: 'center' }}
                        >
                          <Ionicons
                            name="barcode-outline"
                            size={25}
                            color={colors.button}
                          />
                          <ZText
                            style={{ color: colors.button, paddingLeft: 5 }}
                          >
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
                        placeholder={'Enter Asset Code'}
                        placeholderTextColor={'gray'}
                        onChangeText={setAssetCode}
                        value={assetCode}
                      />
                      {showError ? (
                        <ZText
                          style={{
                            fontSize: 10,
                            paddingBottom: 2,
                            color: assetColor,
                            marginHorizontal: 15,
                          }}
                        >
                          Please enter Asset Tag Code !
                        </ZText>
                      ) : null}
                      <View
                        style={{
                          height: 1,
                          backgroundColor: 'lightgray',
                          marginVertical: 5,
                        }}
                      />

                      <ZAppButton
                        style={{ marginHorizontal: 15 }}
                        caption={'Submit'}
                        // onPress={() => props.navigation.navigate('Assetverification')}
                        onPress={() => AssetValidation()}
                      />
                    </View>
                  </View>
                </View>
              </RNModal>

              <Modal style={{ justifyContent: 'flex-end' }} visible={showscan}>
                <TouchableOpacity
                  style={{
                    alignItems: 'flex-end',
                    marginBottom: 15,
                    marginRight: 15,
                  }}
                  onPress={() => setShowScan(!showscan)}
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
                  <ZText
                    style={{
                      fontSize: 18,
                      fontFamily: Config.font.bold,
                      paddingLeft: 15,
                    }}
                  >
                    Scan for Customer App
                  </ZText>
                  <View
                    style={{
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginVertical: 30,
                    }}
                  >
                    <Ionicons
                      name="qr-code-outline"
                      size={100}
                      color={colors.black}
                    />
                  </View>
                </View>
              </Modal>
              {/* Search Asset FMD */}

              <RNModal visible={showScanFMD} transparent={true}>
                <View
                  style={{
                    flex: 1,
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    backgroundColor: '#70707060',
                  }}
                >
                  <View
                    style={{
                      backgroundColor: 'white',
                      width: '100%',
                      borderTopRightRadius: 20,
                      borderTopLeftRadius: 20,
                      paddingVertical: 20,
                    }}
                  >
                    <TouchableOpacity
                      style={{
                        top: '-20%',
                        right: '3%',
                        position: 'absolute',
                      }}
                      onPress={() => {
                        setShowError(false), setShowScanFMD(!showScanFMD);
                      }}
                    >
                      <Ionicons name="close-circle" size={25} color={'white'} />
                    </TouchableOpacity>
                    <View style={{}}>
                      <View
                        style={{
                          paddingVertical: 10,
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingHorizontal: 15,
                        }}
                      >
                        <ZText
                          style={{
                            fontSize: 18,
                            fontWeight: '600',
                            //paddingLeft: 15,
                          }}
                        >
                          {ScanAssetFrom === '1'
                            ? 'Search Outbound Asset'
                            : 'Search Asset'}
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
                          Code
                        </ZText>
                        <TouchableOpacity
                          onPress={() => AssetValidationScanFMD()}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                          }}
                        >
                          <Ionicons
                            name="barcode-outline"
                            size={25}
                            color={colors.button}
                          />
                          <ZText
                            style={{ color: colors.button, paddingLeft: 5 }}
                          >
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
                        onChangeText={setAssetCode}
                        value={assetCode}
                      />

                      {showError ? (
                        <ZText
                          style={{
                            fontSize: 10,
                            paddingBottom: 2,
                            color: assetColor,
                            marginHorizontal: 15,
                          }}
                        >
                          Please enter Asset Tag Code !
                        </ZText>
                      ) : null}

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
                          marginHorizontal: 15,
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <ZAppButton
                          style={{ flex: 1 }}
                          caption={'Manual Search'}
                          onPress={() => {
                            setShowScanFMD(false);
                            props.navigation.navigate('assetLocationForm', {
                              isEdit: isEdit,
                              isFrom: 1,
                              asset_Details: 'Manual Search',
                            });
                          }}
                        />

                        <View style={{ marginLeft: 5 }} />
                        <ZAppButton
                          style={{ flex: 1 }}
                          caption={'Submit'}
                          onPress={() => AssetValidationFMD()}
                        />
                      </View>
                    </View>
                  </View>
                </View>
              </RNModal>

              {/* Message Type Asset FMD */}
              <Modal
                animationType="slide"
                transparent={true}
                style={{ paddingHorizontal: 20 }}
                visible={showAssetFMDMessage}
              >
                <View>
                  <View
                    style={{
                      backgroundColor: 'white',
                      paddingVertical: 20,
                      paddingHorizontal: 10,
                      borderRadius: 20,
                    }}
                  >
                    <View
                      style={{
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 22,
                          color: colors.button,
                        }}
                      >
                        Alert
                      </ZText>
                    </View>
                    <View
                      style={{
                        alignContent: 'center',
                        justifyContent: 'center',
                        paddingHorizontal: 15,
                        paddingTop: 15,
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 14,
                          fontWeight: '600',
                          //paddingLeft: 15,
                        }}
                      >
                        {selectFMDAssets.Message}
                      </ZText>
                    </View>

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
                      <View style={{ marginVertical: 5 }}>
                        <ZText
                          style={{
                            fontWeight: '500',
                            fontSize: 13,
                          }}
                        >
                          Type{' '}
                          <ZText
                            style={{
                              fontWeight: '500',
                              fontSize: 13,
                              color: colors.button,
                            }}
                          >
                            {assetFMDetails.MatchedColumns}
                          </ZText>
                        </ZText>
                        <ZText
                          style={{
                            fontWeight: '500',
                            fontSize: 13,
                          }}
                        >
                          {assetFMDetails.IsAssetCode === '2'
                            ? 'Current Baseunit Tag Code -'
                            : 'Current Asset Tag Code -'}

                          <ZText
                            style={{
                              fontWeight: '500',
                              fontSize: 13,
                              color: colors.button,
                            }}
                          >
                            {assetFMDetails.IsAssetCode === '2'
                              ? assetFMDetails.BaseUnitQrCode
                              : assetFMDetails.AssetBarCode}
                          </ZText>
                        </ZText>
                        <ZText
                          style={{
                            // color: colors.black,
                            //  paddingLeft: 10,
                            fontWeight: '500',
                            fontSize: 13,
                            // width: "85%",
                          }}
                        >
                          {assetFMDetails.IsAssetCode === '2'
                            ? 'Baseunit Code - ' +
                              assetFMDetails.BaseUnitCode +
                              '\n' +
                              'Baseunit Name - ' +
                              assetFMDetails.BaseUnitName
                            : 'Asset Code - ' +
                              assetFMDetails.AssetCode +
                              '\n' +
                              'Asset Name - ' +
                              assetFMDetails.AssetName}
                        </ZText>
                      </View>
                      {assetFMDetails.IsAssetCode === '1' ? (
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
                            {assetFMDetails.AssetClassName +
                              ' / ' +
                              assetFMDetails.AssetMasterCategoryName +
                              ' / ' +
                              assetFMDetails.AssetCategoryName +
                              ' / ' +
                              assetFMDetails.AssetSubCategoryName}
                          </ZText>
                        </View>
                      ) : null}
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
                          {levelDescription}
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

                    {assetType === 1 || assetType === 3 ? (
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
                            setAssetType('');
                            setShowAssetFMDMessage(!showAssetFMDMessage);
                            setAssetFMDCode('');
                            setAssetCode('');
                          }}
                        />
                        <ZAppButton
                          style={{ width: '45%' }}
                          caption={'View Asset'}
                          onPress={() => {
                            setAssetType('');
                            setShowAssetFMDMessage(!showAssetFMDMessage);
                            setAssetFMDCode('');
                            setAssetCode('');

                            if (assetFMDetails.IsAssetCode === '2') {
                              props.navigation.navigate('assetLocationForm', {
                                isEdit: isEdit,
                                isFrom: 2,
                                asset_Details: assetFMDetails,
                              });
                            } else {
                              props.navigation.navigate('Assetverification', {
                                screen: 'assetVerifySubmitFormFMD',
                                params: {
                                  assetItem: assetFMDetails,
                                  isEdit: isEdit,
                                  tagReplacement: false,
                                },
                              });
                            }
                          }}
                        />
                      </View>
                    ) : (
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'center',
                          paddingVertical: 10,
                          marginHorizontal: 10,
                        }}
                      >
                        <ZAppButton2
                          style={{ width: '45%' }}
                          caption={'Cancel'}
                          onPress={() => {
                            setAssetType('');
                            setShowAssetFMDMessage(!showAssetFMDMessage);
                            setAssetFMDCode('');
                            setAssetCode('');
                          }}
                        />
                      </View>
                    )}
                  </View>
                </View>
              </Modal>

              {/* <Modal
                style={{ justifyContent: "flex-end" }}
                visible={showassetverifyFMD}
              >
                <TouchableOpacity
                  style={{
                    alignItems: "flex-end",
                    marginBottom: 15,
                    marginRight: 15,
                  }}
                  onPress={() => setShowAssetVerifyFMD(!showassetverifyFMD)}
                >
                  <Ionicons name="close-circle" size={25} color={"white"} />
                </TouchableOpacity>
                <View
                  style={{
                    backgroundColor: "white",
                    paddingVertical: 20,
                    // paddingHorizontal: 15,
                    borderTopRightRadius: 20,
                    borderTopLeftRadius: 20,
                  }}
                >
                  <ZText
                    style={{ fontSize: 18, fontWeight: "600", paddingLeft: 15 }}
                  >
                    Scan QR / Barcode
                  </ZText>
                  <ZFormField
                    // label={'Title'}
                    mandatory={false}
                    valueField={
                      <ZFormRadioButtons
                        horizontal={true}
                        lfield={"name"}
                        list={asset_tag_code}
                        value={assetTagbarcode.name}
                        onItemSelect={(itm) => setAssetTagBarcode(itm)}
                        containerStyle={{
                          marginBottom: 10,
                          marginTop: -15,
                          paddingHorizontal: 15,
                          paddingLeft: -10,
                          marginVertical: 10,
                        }}
                      />
                    }
                  />

                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingHorizontal: 15,
                    }}
                  >
                    <ZText style={{ fontSize: 16, fontWeight: "600" }}>
                      Asset Tag Code
                    </ZText>
                    <TouchableOpacity
                      onPress={() => AssetValidationScanFMD()}
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <Ionicons
                        name="barcode-outline"
                        size={25}
                        color={colors.button}
                      />
                      <ZText style={{ color: colors.button, paddingLeft: 5 }}>
                        Asset Scan
                      </ZText>
                    </TouchableOpacity>
                  </View>
                  <TextInput
                    style={{
                      borderWidth: 1,
                      borderColor: "lightgray",
                      paddingVertical: 10,
                      paddingHorizontal: 10,
                      backgroundColor: colors.textbackgroundclr,
                      color: colors.black,
                      marginHorizontal: 15,
                      borderRadius: 5,
                      marginVertical: 10,
                      fontFamily: Config.font.regular,
                    }}
                    placeholder={"Enter Asset Tag Code"}
                    placeholderTextColor={"gray"}
                    onChangeText={setAssetCode}
                    value={assetCode}
                  />

                  <View
                    style={{
                      height: 1,
                      backgroundColor: "lightgray",
                      marginVertical: 5,
                    }}
                  />

                  <ZAppButton
                    style={{ marginHorizontal: 15 }}
                    caption={"Submit"}
                    // onPress={() => props.navigation.navigate('Assetverification')}
                    onPress={() => AssetValidationFMD()}
                  />
                </View>
              </Modal> */}

              <RNModal visible={showassetTransfer} transparent={true}>
                <View
                  style={{
                    flex: 1,
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    backgroundColor: '#70707060',
                  }}
                >
                  <View
                    style={{
                      backgroundColor: 'white',
                      width: '100%',
                      borderTopRightRadius: 20,
                      borderTopLeftRadius: 20,
                      paddingVertical: 20,
                    }}
                  >
                    <TouchableOpacity
                      style={{
                        top: '-20%',
                        right: '3%',
                        position: 'absolute',
                      }}
                      onPress={() => {
                        setShowError(false),
                          setShowTransferError(false),
                          setShowAssetTransfer(!showassetTransfer);
                      }}
                    >
                      <Ionicons name="close-circle" size={25} color={'white'} />
                    </TouchableOpacity>

                    <View style={{}}>
                      <ZText
                        style={{
                          fontSize: 18,
                          fontWeight: '600',
                          paddingLeft: 15,
                        }}
                      >
                        Scan QR / Barcode
                      </ZText>
                      <ZFormField
                        // label={'Title'}
                        mandatory={false}
                        valueField={
                          <ZFormRadioButtons
                            horizontal={true}
                            lfield={'name'}
                            list={code}
                            value={barcode.name}
                            onItemSelect={itm => setBarcode(itm)}
                            containerStyle={{
                              marginBottom: 10,
                              marginTop: -15,
                              paddingHorizontal: 15,
                              paddingLeft: -10,
                              marginVertical: 10,
                            }}
                          />
                        }
                      />

                      {showTransferError ? (
                        <ZText
                          style={{
                            fontSize: 10,
                            paddingBottom: 2,
                            color: assetColor,
                            marginHorizontal: 15,
                          }}
                        >
                          Please select type of code !
                        </ZText>
                      ) : null}

                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingHorizontal: 15,
                        }}
                      >
                        <ZText style={{ fontSize: 16, fontWeight: '600' }}>
                          Asset Code
                        </ZText>
                        <TouchableOpacity
                          onPress={() => AssetValidationScan()}
                          style={{ flexDirection: 'row', alignItems: 'center' }}
                        >
                          <Ionicons
                            name="barcode-outline"
                            size={25}
                            color={colors.button}
                          />
                          <ZText
                            style={{ color: colors.button, paddingLeft: 5 }}
                          >
                            Asset Scan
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
                        placeholder={'Enter Asset Code'}
                        placeholderTextColor={'gray'}
                        onChangeText={setAssetCode}
                        value={assetCode}
                      />

                      {showError ? (
                        <ZText
                          style={{
                            fontSize: 10,
                            paddingBottom: 2,
                            color: assetColor,
                            marginHorizontal: 15,
                          }}
                        >
                          Please enter Asset Code !
                        </ZText>
                      ) : null}

                      <View
                        style={{
                          height: 1,
                          backgroundColor: 'lightgray',
                          marginVertical: 5,
                        }}
                      />

                      <ZAppButton
                        style={{ marginHorizontal: 15 }}
                        caption={'Submit'}
                        // onPress={() => props.navigation.navigate('Assetverification')}
                        onPress={() => AssetTransferValidation()}
                      />
                    </View>
                  </View>
                </View>
              </RNModal>

              <RNModal visible={showDispose} transparent={true}>
                <View
                  style={{
                    flex: 1,
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    backgroundColor: '#70707060',
                  }}
                >
                  <View
                    style={{
                      backgroundColor: 'white',
                      width: '100%',
                      borderTopRightRadius: 20,
                      borderTopLeftRadius: 20,
                      paddingVertical: 20,
                    }}
                  >
                    <TouchableOpacity
                      style={{
                        top: '-8%',
                        right: '3%',
                        position: 'absolute',
                      }}
                      onPress={() => {
                        setShowError(false),
                          setShowScrapError(false),
                          setShowReasonError(false),
                          setShowRemarkError(false),
                          setShowDispose(!showDispose);
                      }}
                    >
                      <Ionicons name="close-circle" size={25} color={'white'} />
                    </TouchableOpacity>

                    <View style={{}}>
                      <View
                        style={{
                          marginVertical: 10,
                          justifyContent: 'center',
                          alignItems: 'center',
                          paddingBottom: 10,
                        }}
                      >
                        <ZText
                          style={{
                            fontSize: 18,
                            fontWeight: '600',
                            marginTop: 5,
                            paddingHorizontal: 10,
                          }}
                        >
                          Please enter a Asset QR / Barcode to dispose
                        </ZText>
                      </View>

                      <View
                        style={{ flexDirection: 'row', marginHorizontal: 15 }}
                      >
                        <View style={{ flex: 1 }}>
                          <ZFldTextBox
                            mt={10}
                            edit={true}
                            label={'Asset Code'}
                            mandatory={true}
                            onChangeText={setResult}
                            placeholder={'Asset Code'}
                            value={result}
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
                              <View
                                style={{
                                  flexDirection: 'row',
                                  justifyContent: 'space-between',
                                }}
                              >
                                {assetDetails ? (
                                  <TouchableOpacity
                                    style={{
                                      padding: 5,
                                      borderWidth: 1,
                                      borderColor: colors.borderclr,
                                      borderRadius: 5,
                                      marginRight: 5,
                                      height: 45,
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                    onPress={() => {
                                      setAssetDetails(false);
                                      setAssetItem({});
                                      setResult('');
                                    }}
                                  >
                                    <Ionicons
                                      name="refresh-outline"
                                      size={30}
                                      color={colors.button}
                                    />
                                  </TouchableOpacity>
                                ) : null}
                                <TouchableOpacity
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
                                    if (!result || !checkValidString(result)) {
                                      ZCommon.ShowSnack(
                                        'Please fill Asset Code!',
                                      );
                                      return;
                                    }

                                    loadAssetDetailsdispose(result);
                                  }}
                                >
                                  <Ionicons
                                    name="enter"
                                    size={30}
                                    color={colors.button}
                                  />
                                  {/*  <Image
                                source={require("@/Assets/Images/enter.png")}
                                style={{
                                  width: Config.devWidth * 0.07,
                                  height: Config.devHeight * 0.03,
                                }}
                                //resizeMode="contain"
                              /> */}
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
                              </View>
                            }
                          />
                        </View>
                      </View>

                      {showError ? (
                        <ZText
                          style={{
                            fontSize: 10,
                            paddingBottom: 2,
                            color: assetColor,
                            marginHorizontal: 15,
                          }}
                        >
                          Please enter Asset Code !
                        </ZText>
                      ) : null}

                      {assetDetails ? (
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
                              {assetItem.AssetMasterCategoryName +
                                ' / ' +
                                assetItem.AssetCategoryName +
                                ' / ' +
                                assetItem.AssetSubCategoryName}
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
                              {assetItem.AreaName +
                                ',' +
                                assetItem.PropertyName +
                                ',' +
                                assetItem.PropertyName +
                                ',' +
                                assetItem.ZoneName +
                                ',' +
                                assetItem.SubZoneName +
                                ',' +
                                assetItem.BaseUnitName}
                            </ZText>
                          </View>
                        </View>
                      ) : null}
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginHorizontal: 15,
                          marginTop: 10,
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
                              fontSize: 16,
                              fontWeight: 'bold',
                              color: 'red',
                            }}
                          >
                            *
                            <ZText
                              style={{
                                color: colors.black + 'df',
                                fontSize: 11,
                              }}
                            >
                              (Expected)
                            </ZText>
                          </ZText>
                        </ZText>
                        <ZText
                          style={{
                            marginLeft: 15,
                            color: colors.button,
                            fontSize: 12,
                          }}
                        >
                          AED
                        </ZText>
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
                        keyboardType="numeric"
                        placeholder={'Enter Salvage/ Scrap Value'}
                        placeholderTextColor={'gray'}
                        onChangeText={handleInputChange}
                        value={scrap}
                      />

                      {showScrapError ? (
                        <ZText
                          style={{
                            fontSize: 10,
                            paddingBottom: 2,
                            color: assetColor,
                            marginHorizontal: 15,
                          }}
                        >
                          Please enter salvage/scrap value !
                        </ZText>
                      ) : null}
                      <View style={{ marginHorizontal: 15, marginTop: 5 }}>
                        <ZText
                          style={{
                            fontSize: 16,
                            fontWeight: '600',
                            //paddingLeft: 15,
                          }}
                        >
                          Reason{' '}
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
                          }}
                          selectedTextStyle={{
                            color: colors.text1,
                            fontFamily: Config.font.regular,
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
                      </View>
                      {showReasonError ? (
                        <ZText
                          style={{
                            fontSize: 10,
                            paddingBottom: 2,
                            color: assetColor,
                            marginHorizontal: 15,
                          }}
                        >
                          Please select Reason !
                        </ZText>
                      ) : null}
                      <View style={{ marginHorizontal: 15 }}>
                        <ZFldTextBox2
                          mt={10}
                          label={'Remarks'}
                          mandatory={true}
                          onChangeText={setRemark}
                          value={remark}
                          placeholder={'Enter Remarks'}
                          style={{ backgroundColor: colors.textbackgroundclr }}
                        />
                      </View>

                      {showRemarkError ? (
                        <ZText
                          style={{
                            fontSize: 10,
                            paddingBottom: 2,
                            color: assetColor,
                            marginHorizontal: 15,
                          }}
                        >
                          Please select Reason !
                        </ZText>
                      ) : null}
                      {/*   <ZText
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      paddingLeft: 10,
                    }}
                  >
                    Remarks{" "}
                    <ZText
                      style={{
                        fontSize: 16,
                        fontWeight: "bold",
                        color: "red",
                      }}
                    >
                      *
                    </ZText>
                  </ZText>
                  <TextInput
                    style={{
                      borderWidth: 1,
                      borderColor: "lightgray",
                      paddingVertical: 10,
                      paddingHorizontal: 10,
                      backgroundColor: colors.textbackgroundclr,
                      color: colors.black,
                      marginHorizontal: 15,
                      borderRadius: 5,
                      marginVertical: 10,
                      fontFamily: Config.font.regular,
                      paddingVertical:40
                    }}
                    placeholder={"Enter Remark"}
                    placeholderTextColor={"gray"}
                    onChangeText={setRemark}
                    value={remark}
                  /> */}

                      <View
                        style={{
                          height: 1,
                          backgroundColor: 'lightgray',
                          marginVertical: 5,
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          marginHorizontal: 15,
                        }}
                      />

                      <ZAppButton
                        style={{ paddingHorizontal: 10 }}
                        caption={'Submit'}
                        onPress={() => DisposeValidation()}
                      />
                    </View>
                  </View>
                </View>
              </RNModal>

              {/*   <Modal
                style={{ justifyContent: "flex-end" }}
                visible={showReplacement}
              >
                <TouchableOpacity
                  style={{
                    alignItems: "flex-end",
                    marginBottom: 15,
                    marginRight: 15,
                  }}
                  onPress={() => setShowReplacement(!showReplacement)}
                >
                  <Ionicons name="close-circle" size={25} color={"white"} />
                </TouchableOpacity>
                <View
                  style={{
                    backgroundColor: "white",
                    paddingVertical: 20,
                    paddingHorizontal: 5,
                    borderTopRightRadius: 20,
                    borderTopLeftRadius: 20,
                  }}
                >
                  
                  <View
                    style={{
                      marginVertical: 10,
                      justifyContent: "center",
                      alignItems: "center",
                      paddingBottom: 10,
                    }}
                  >
                     <Image
                      //source={fromScan === 'Asset Code' ? icAssetVerification : icBaseVerification}
                      source={icBaseVerification}
                      style={{
                        width: 50, height: 50,
                        tintColor: colors.iconcolor
                      }} /> 

                    <ZText
                      style={{
                        fontSize: 18,
                        fontWeight: "600",
                        marginTop: 5,
                        paddingHorizontal: 10,
                      }}
                    >
                      Please enter a Asset QR / Barcode to replace
                    </ZText>
                  </View>

                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingHorizontal: 15,
                    }}
                  >
                    <ZText style={{ fontSize: 16, fontWeight: "600" }}>
                      Asset Code
                    </ZText>
                    <TouchableOpacity
                      onPress={() => {
                        OpenScan();
                      }}
                      style={{ flexDirection: "row", alignItems: "center" }}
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
                      borderColor: "lightgray",
                      paddingVertical: 10,
                      paddingHorizontal: 10,
                      backgroundColor: colors.textbackgroundclr,
                      color: colors.black,
                      marginHorizontal: 15,
                      borderRadius: 5,
                      marginVertical: 10,
                      fontFamily: Config.font.regular,
                    }}
                    placeholder={"Enter Code"}
                    placeholderTextColor={"gray"}
                    onChangeText={setResult}
                    value={result}
                  />
                  <ZText
                    style={{ fontSize: 16, fontWeight: "600", paddingLeft: 15 }}
                  >
                    Action to replace
                  </ZText>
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
                    }}
                    data={locationType}
                    labelField="LocationTypeName"
                    valueField="LocationTypeId"
                    placeholder="Select Action to Replace"
                    placeholderStyle={styles.placeholderStyles}
                    searchPlaceholder="Search..."
                    searchPlaceholderTextColor={colors.text1}
                    selectedTextStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    value={selectReplace}
                    onChange={(item) => {
                      setSelectLocationType(item);
                      setShowAction(!showAction);
                    }}
                  />
                  {selectLocationType.LocationTypeId === "2" ? (
                    <View style={{ marginHorizontal: 15 }}>
                      <ZFldDropDown
                        mt={10}
                        mb={5}
                        ddSearchProp={"StoreName"}
                        ddLabelProp={"StoreName"}
                        ddValueProp={"StoreName"}
                        label={"Store"}
                        mandatory={true}
                        list={store}
                        value={selectStore}
                        placeholder={"Select Store"}
                        onChange={(item) => {
                          setSelectStore(item);
                        }}
                      />
                    </View>
                  ) : null}
                  {showAction === true ? (
                    <>
                      {selectLocationType.LocationTypeId === "5" ? (
                        <>
                          <ZText
                            style={{
                              fontSize: 16,
                              fontWeight: "600",
                              paddingLeft: 15,
                            }}
                          >
                            Reason
                          </ZText>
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
                            }}
                            data={reason}
                            labelField="Reason"
                            valueField="Id"
                            placeholder="Select Reason"
                            placeholderStyle={styles.placeholderStyles}
                            searchPlaceholder="Search..."
                            value={selectReason}
                            onChange={(item) => {
                              setSelectReason(item);
                            }}
                          />
                          <ZText
                            style={{
                              fontSize: 16,
                              fontWeight: "600",
                              paddingLeft: 10,
                            }}
                          >
                            Remark
                          </ZText>
                          <TextInput
                            style={{
                              borderWidth: 1,
                              borderColor: "lightgray",
                              paddingVertical: 10,
                              paddingHorizontal: 10,
                              backgroundColor: colors.textbackgroundclr,
                              color: colors.black,
                              marginHorizontal: 15,
                              borderRadius: 5,
                              marginVertical: 10,
                              fontFamily: Config.font.regular,
                            }}
                            placeholder={"Enter Remark"}
                            placeholderTextColor={"gray"}
                            onChangeText={setRemark}
                            value={remark}
                          />
                        </>
                      ) : (
                        <>
                          <ZText
                            style={{
                              fontSize: 16,
                              fontWeight: "600",
                              paddingLeft: 15,
                            }}
                          >
                            Reason
                          </ZText>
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
                            }}
                            data={reason}
                            labelField="Reason"
                            valueField="Id"
                            placeholder="Select Reason"
                            placeholderStyle={styles.placeholderStyles}
                            searchPlaceholder="Search..."
                            value={selectReason}
                            onChange={(item) => {
                              setSelectReason(item);
                            }}
                          />
                          <ZText
                            style={{
                              fontSize: 16,
                              fontWeight: "600",
                              paddingLeft: 10,
                            }}
                          >
                            Remark
                          </ZText>
                          <TextInput
                            style={{
                              borderWidth: 1,
                              borderColor: "lightgray",
                              paddingVertical: 10,
                              paddingHorizontal: 10,
                              backgroundColor: colors.textbackgroundclr,
                              color: colors.black,
                              marginHorizontal: 15,
                              borderRadius: 5,
                              marginVertical: 10,
                              fontFamily: Config.font.regular,
                            }}
                            placeholder={"Enter Remark"}
                            placeholderTextColor={"gray"}
                            onChangeText={setRemark}
                            value={remark}
                          />
                          <ZText
                            style={{
                              fontSize: 16,
                              fontWeight: "600",
                              paddingLeft: 15,
                            }}
                          >
                            Replacement
                          </ZText>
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
                            }}
                            data={replacement}
                            labelField="Reason"
                            valueField="Id"
                            placeholder="Select Replacement"
                            placeholderStyle={styles.placeholderStyles}
                            searchPlaceholder="Search..."
                            value={selectReplacement}
                            onChange={(item) => {
                              setselectReplacement(item);
                            }}
                          />
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              justifyContent: "space-between",
                              paddingHorizontal: 15,
                            }}
                          >
                            <ZText style={{ fontSize: 16, fontWeight: "600" }}>
                              Previous/New Asset Code
                            </ZText>
                            <TouchableOpacity
                              onPress={() => {
                                OpenScan();
                              }}
                              style={{
                                flexDirection: "row",
                                alignItems: "center",
                              }}
                            >
                              <Ionicons
                                name="barcode-outline"
                                size={25}
                                color={colors.button}
                              />
                              <ZText
                                style={{ color: colors.button, paddingLeft: 5 }}
                              >
                                Direct Scan
                              </ZText>
                            </TouchableOpacity>
                          </View>
                          <TextInput
                            style={{
                              borderWidth: 1,
                              borderColor: "lightgray",
                              paddingVertical: 10,
                              paddingHorizontal: 10,
                              backgroundColor: colors.textbackgroundclr,
                              color: colors.black,
                              marginHorizontal: 15,
                              borderRadius: 5,
                              marginVertical: 10,
                              fontFamily: Config.font.regular,
                            }}
                            placeholder={"Enter Code"}
                            placeholderTextColor={"gray"}
                            onChangeText={setResultPrevious}
                            value={resultPrevious}
                          />
                        </>
                      )}
                    </>
                  ) : null}
                  <View
                    style={{
                      height: 1,
                      backgroundColor: "lightgray",
                      marginVertical: 5,
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  />

                  <View
                    style={{
                      flexDirection: "row",
                      //alignItems: 'center',
                      justifyContent: "space-between",
                      paddingVertical: 10,
                      marginHorizontal: 10,
                    }}
                  >
                    <ZAppButton2
                      style={{ width: "45%" }}
                      caption={"Cancel"}
                      onPress={() => {
                        setShowScanLocation(false), setResult();
                      }}
                    />

                    <ZAppButton
                      style={{ width: "45%" }}
                      caption={"Submit"}
                      onPress={() => RequestValidationLocation()}
                    />
                  </View>
                </View>
              </Modal> */}

              <Modal style={{ justifyContent: 'flex-end' }} visible={showscan}>
                <TouchableOpacity
                  style={{
                    alignItems: 'flex-end',
                    marginBottom: 15,
                    marginRight: 15,
                  }}
                  onPress={() => setShowScan(!showscan)}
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
                  <ZText
                    style={{
                      fontSize: 18,
                      fontFamily: Config.font.bold,
                      paddingLeft: 15,
                    }}
                  >
                    Scan for Customer App
                  </ZText>
                  <View
                    style={{
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginVertical: 30,
                    }}
                  >
                    <Ionicons
                      name="qr-code-outline"
                      size={100}
                      color={colors.black}
                    />
                  </View>
                </View>
              </Modal>

              {/* WO New Request Popup */}
              <Modal
                style={{ justifyContent: 'flex-end' }}
                visible={showNewRwquest}
              >
                <View>
                  <TouchableOpacity
                    style={{
                      alignItems: 'flex-end',
                      marginBottom: 15,
                      marginRight: 15,
                    }}
                    onPress={() => setshowNewRwquest(!showNewRwquest)}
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
                    <ZText
                      style={{
                        fontSize: 18,
                        fontWeight: '600',
                        paddingLeft: 15,
                      }}
                    >
                      New Work Order Request
                    </ZText>

                    <View
                      style={{
                        alignContent: 'center',
                        justifyContent: 'center',
                        paddingHorizontal: 15,
                        paddingTop: 15,
                      }}
                    >
                      <RadioButton.Group
                        onValueChange={newValue => setValue(newValue)}
                        value={value}
                      >
                        <View>
                          {radioNR.map((text, index) => {
                            var disable = text.disable;
                            return (
                              <TouchableOpacity
                                key={index}
                                disabled={disable}
                                style={{
                                  alignItems: 'center',
                                  flexDirection: 'row',
                                  opacity: disable ? 0.5 : 1,
                                }}
                                onPress={() => setValue(text.value)}
                              >
                                <RadioButton.Android
                                  uncheckedColor={colors.text2}
                                  value={text.value}
                                  color={colors.button}
                                  disabled={disable}
                                />
                                <ZText
                                  style={{
                                    marginLeft: 5,
                                    color: disable ? 'gray' : 'black',
                                  }}
                                  key={index}
                                >
                                  {text.label}
                                </ZText>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      </RadioButton.Group>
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
                      caption={'Submit'}
                      onPress={() => NewReqeustNavigation()}
                    />
                  </View>
                </View>
              </Modal>

              {/* Break In Popup */}
              <Modal
                animationType="slide"
                transparent={true}
                style={{ paddingHorizontal: 20 }}
                visible={showBreakIn}
              >
                <View>
                  <TouchableOpacity
                    style={{
                      alignItems: 'flex-end',
                      marginBottom: 15,
                      marginRight: 15,
                    }}
                    onPress={() => setShowBreakIn(!showBreakIn)}
                  >
                    <Ionicons name="close-circle" size={25} color={'white'} />
                  </TouchableOpacity>
                  <View
                    style={{
                      backgroundColor: 'white',
                      paddingVertical: 20,
                      paddingHorizontal: 10,
                      borderRadius: 20,
                    }}
                  >
                    <View
                      style={{
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 18,
                          paddingLeft: 15,
                          color: colors.button,
                        }}
                      >
                        End Break
                      </ZText>
                    </View>

                    <View
                      style={{
                        alignContent: 'center',
                        justifyContent: 'center',
                        paddingHorizontal: 15,
                        paddingTop: 15,
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 14,
                          fontWeight: '600',
                          // paddingLeft: 15,
                        }}
                      >
                        {warningMessage}
                      </ZText>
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
                      caption={'OK'}
                      onPress={() => {
                        (Config.userInfo.IsBreakInOut = '1'),
                          setUserBreak(false),
                          setShowBreakIn(!showBreakIn);
                      }}
                    />
                  </View>
                </View>
              </Modal>

              {/* Break Start Popup */}
              <Modal
                animationType="slide"
                transparent={true}
                style={{ paddingHorizontal: 20 }}
                visible={showBreakStart}
              >
                <View>
                  {/* <TouchableOpacity
                    style={{
                      alignItems: "flex-end",
                      marginBottom: 15,
                      marginRight: 15,
                    }}
                    onPress={() => setShowBreakStart(!showBreakStart)}
                  >
                    <Ionicons name="close-circle" size={25} color={"white"} />
                  </TouchableOpacity> */}
                  <View
                    style={{
                      backgroundColor: 'white',
                      paddingVertical: 20,
                      paddingHorizontal: 10,
                      borderRadius: 20,
                    }}
                  >
                    <View
                      style={{
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 18,
                          paddingLeft: 15,
                          color: colors.button,
                        }}
                      >
                        Break Start
                      </ZText>
                    </View>

                    <View
                      style={{
                        alignItems: 'center',
                        justifyContent: 'center',
                        paddingHorizontal: 15,
                        paddingTop: 15,
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 14,
                          alignItems: 'center',
                          // fontWeight: "600",
                          //paddingLeft: 15,
                          fontFamily: Config.font.bold,
                        }}
                      >
                        This action will Start the Break for you & your team
                        members.
                      </ZText>

                      <ZText
                        style={{
                          marginVertical: 5,
                          alignItems: 'center',
                          fontSize: 13,
                          // fontWeight: "600",
                          //paddingLeft: 15,
                          //fontFamily: Config.font.bold,
                        }}
                      >
                        Do you want to continue?
                      </ZText>
                    </View>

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
                        justifyContent: 'space-between',
                      }}
                    >
                      <ZAppButton2
                        style={{ width: '45%' }}
                        caption={'No'}
                        onPress={() => {
                          setShowBreakStart(!showBreakStart);
                        }}
                      />
                      <ZAppButton
                        style={{ width: '45%' }}
                        caption={'Yes'}
                        onPress={() => {
                          setShowBreakStart(!showBreakStart),
                            loadBreakCall('2');
                        }}
                      />
                    </View>
                  </View>
                </View>
              </Modal>

              {/* Break Out Popup */}
              <Modal
                animationType="slide"
                transparent={true}
                style={{ paddingHorizontal: 20 }}
                visible={showBreakOut}
              >
                <View>
                  <TouchableOpacity
                    style={{
                      alignItems: 'flex-end',
                      marginBottom: 15,
                      marginRight: 15,
                    }}
                    onPress={() => setShowBreakOut(!showBreakOut)}
                  >
                    <Ionicons name="close-circle" size={25} color={'white'} />
                  </TouchableOpacity>
                  <View
                    style={{
                      backgroundColor: 'white',
                      paddingVertical: 20,
                      paddingHorizontal: 10,
                      borderRadius: 20,
                    }}
                  >
                    <View
                      style={{
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 18,
                          paddingLeft: 15,
                          color: colors.button,
                        }}
                      >
                        Start Break
                      </ZText>
                    </View>

                    <View
                      style={{
                        alignContent: 'center',
                        justifyContent: 'center',
                        paddingHorizontal: 15,
                        paddingTop: 15,
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 14,
                          fontWeight: '600',
                          //paddingLeft: 15,
                        }}
                      >
                        {warningMessage}
                      </ZText>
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
                      caption={'OK'}
                      onPress={() => {
                        setShowBreakOut(!showBreakOut);
                      }}
                    />
                  </View>
                </View>
              </Modal>

              {/* Base Unit Popup */}
              <Modal
                style={{ justifyContent: 'flex-end' }}
                visible={showBaseUnit}
              >
                <View>
                  <TouchableOpacity
                    style={{
                      alignItems: 'flex-end',
                      marginBottom: 15,
                      marginRight: 15,
                    }}
                    onPress={() => setshowBaseUnit(!showBaseUnit)}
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
                    <ZText
                      style={{
                        fontSize: 18,
                        fontWeight: '600',
                        paddingLeft: 15,
                      }}
                    >
                      Create Base Unit
                    </ZText>

                    <View
                      style={{
                        alignContent: 'center',
                        justifyContent: 'center',
                        paddingHorizontal: 15,
                        paddingTop: 15,
                      }}
                    >
                      <RadioButton.Group
                        onValueChange={newValue => setValue(newValue)}
                        value={value}
                      >
                        <View>
                          {radioBUnit.map((text, index) => {
                            var disable = text.disable;
                            return (
                              <TouchableOpacity
                                key={index}
                                disabled={disable}
                                style={{
                                  alignItems: 'center',
                                  flexDirection: 'row',
                                  opacity: disable ? 0.5 : 1,
                                }}
                                onPress={() => setValue(text.value)}
                              >
                                <RadioButton.Android
                                  uncheckedColor={colors.text2}
                                  value={text.value}
                                  color={colors.button}
                                  disabled={disable}
                                />
                                <ZText
                                  style={{
                                    marginLeft: 5,
                                    color: disable ? 'gray' : 'black',
                                  }}
                                  key={index}
                                >
                                  {text.label}
                                </ZText>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      </RadioButton.Group>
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
                      caption={'Submit'}
                      onPress={() => BaseUnitNavigation()}
                    />
                  </View>
                </View>
              </Modal>

              {/* Scan Option */}

              <RNModal visible={showScanOption} transparent={true}>
                <View
                  style={{
                    flex: 1,
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    backgroundColor: '#70707060',
                  }}
                >
                  <View
                    style={{
                      backgroundColor: 'white',
                      width: '100%',
                      borderTopRightRadius: 20,
                      borderTopLeftRadius: 20,
                      paddingVertical: 20,
                    }}
                  >
                    <TouchableOpacity
                      style={{
                        top: '-25%',
                        right: '3%',
                        position: 'absolute',
                      }}
                      onPress={() => {
                        setShowError(false), setShowScanOption(!showScanOption);
                      }}
                    >
                      <Ionicons name="close-circle" size={25} color={'white'} />
                    </TouchableOpacity>

                    <View style={{}}>
                      <View
                        style={{
                          marginVertical: 10,
                          justifyContent: 'center',
                          alignItems: 'center',
                          paddingBottom: 10,
                        }}
                      >
                        <Image
                          source={
                            fromScan === 'Asset Code'
                              ? icAssetVerification
                              : icBaseVerification
                          }
                          style={{
                            width: 50,
                            height: 50,
                            tintColor: colors.iconcolor,
                          }}
                        />

                        <ZText
                          style={{
                            fontSize: 18,
                            fontWeight: '600',
                            marginTop: 5,
                          }}
                        >
                          Please enter {fromScan} QR / Barcode ?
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
                          {fromScan}
                        </ZText>
                        <TouchableOpacity
                          onPress={() => ValidationScan()}
                          style={{ flexDirection: 'row', alignItems: 'center' }}
                        >
                          <Ionicons
                            name="barcode-outline"
                            size={25}
                            color={colors.button}
                          />
                          <ZText
                            style={{ color: colors.button, paddingLeft: 5 }}
                          >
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
                        onChangeText={setScanCode}
                        value={scanCode}
                      />
                      {showError ? (
                        <ZText
                          style={{
                            fontSize: 10,
                            paddingBottom: 2,
                            color: assetColor,
                            marginHorizontal: 15,
                          }}
                        >
                          {'Please enter ' + fromScan + ' QR / Barcode...'}
                        </ZText>
                      ) : null}
                      <View
                        style={{
                          height: 1,
                          backgroundColor: 'lightgray',
                          marginVertical: 5,
                        }}
                      />

                      <ZAppButton
                        style={{ marginHorizontal: 15 }}
                        caption={'Submit'}
                        onPress={() => RequestValidation()}
                      />
                    </View>
                  </View>
                </View>
              </RNModal>

              {/* Prominent disclosure for background location access */}
              <Modal
                style={{ justifyContent: 'flex-end' }}
                visible={Prominentdisclosure}
              >
                <View
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 10,
                    borderTopLeftRadius: 20,
                    borderTopRightRadius: 20,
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
                      name="location-sharp"
                      size={35}
                      color={colors.button}
                      style={{ marginVertical: 10 }}
                    />
                    <ZText
                      style={{
                        marginVertical: 10,
                        color: colors.black,
                        fontFamily: Config.font.regular,
                        fontSize: 20,
                      }}
                    >
                      Use your Location
                    </ZText>
                    <View style={{ marginVertical: 10 }}>
                      <ZText style={styles.loction}>
                        App is used for tracking the Field Technician who are
                        always on the go.
                      </ZText>
                      <ZText style={{ ...styles.loction, marginVertical: 15 }}>
                        The application is designed to allocate the Workorders
                        to the appropriate technician based on their skill and
                        proximity to the new location etc. Hence geo location
                        data is a significant help to the user which saves time
                        to allocate and enhances customer satisfaction.{' '}
                      </ZText>
                    </View>
                  </View>
                  <View
                    style={{
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginVertical: 30,
                    }}
                  >
                    <Image
                      style={{
                        width: 180,
                        height: 180,
                        borderRadius: 10,
                      }}
                      source={require('../Assets/Images/lattice_loction.png')}
                    />
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-evenly',
                      alignItems: 'center',
                      marginVertical: 25,
                    }}
                  >
                    <TouchableOpacity
                      onPress={() =>
                        setProminentdisclosure(!Prominentdisclosure)
                      }
                    >
                      <ZText
                        style={{
                          color: colors.button,
                          fontFamily: Config.font.regular,
                          fontSize: 18,
                        }}
                      >
                        DENY
                      </ZText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => requesBackgroundPermissions()}
                    >
                      <ZText
                        style={{
                          color: colors.button,
                          fontFamily: Config.font.regular,
                          fontSize: 18,
                        }}
                      >
                        ACCEPT
                      </ZText>
                    </TouchableOpacity>
                  </View>
                </View>
              </Modal>

              {/* Offline disclosure */}
              <Modal
                style={{ justifyContent: 'center' }}
                visible={offlineDisclosure}
              >
                <View
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 10,
                    borderRadius: 20,
                    marginHorizontal: 15,
                    //  borderTopLeftRadius: 20,
                    //  borderTopRightRadius: 20,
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
                      name="cloud-offline-outline"
                      size={35}
                      color={colors.button}
                      style={{ marginVertical: 10 }}
                    />
                    <ZText
                      style={{
                        marginVertical: 10,
                        color: colors.black,
                        fontFamily: Config.font.regular,
                        fontSize: 20,
                      }}
                    >
                      Go Offline
                    </ZText>
                    <View style={{ marginVertical: 10 }}>
                      <ZText style={styles.loction}>
                        Going Offline requires synchronization of all Open
                        Workorders. Please make sure that the server network is
                        available prior to going offline. Once offline is
                        enable, the network connection is not required .
                      </ZText>
                    </View>

                    <ActivityIndicator size="small" color={colors.button} />
                  </View>
                </View>
              </Modal>

              {/* Scan Location Option */}

              <RNModal visible={showScanLocation} transparent={true}>
                <View
                  style={{
                    flex: 1,
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    backgroundColor: '#70707060',
                  }}
                >
                  <View
                    style={{
                      backgroundColor: 'white',
                      width: '100%',
                      borderTopRightRadius: 20,
                      borderTopLeftRadius: 20,
                      paddingVertical: 20,
                    }}
                  >
                    <TouchableOpacity
                      style={{
                        top: '-20%',
                        right: '3%',
                        position: 'absolute',
                      }}
                      onPress={() => {
                        setShowScanLocationError(false);
                        setShowScanLocation(!showScanLocation);
                      }}
                    >
                      <Ionicons name="close-circle" size={25} color={'white'} />
                    </TouchableOpacity>
                    <View style={{}}>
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
                          style={{
                            fontSize: 18,
                            fontWeight: '600',
                            marginTop: 5,
                          }}
                        >
                          Please enter Location Tag Code?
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
                          Location Tag Code
                        </ZText>
                        <TouchableOpacity
                          onPress={() => {
                            NRScanFrom = 3;

                            setShowScanLocation(false);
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
                          <ZText
                            style={{ color: colors.button, paddingLeft: 5 }}
                          >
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
                        onChangeText={setScanCode}
                        value={scanCode}
                      />
                      {showScanLocationError ? (
                        <ZText
                          style={{
                            fontSize: 10,
                            paddingBottom: 2,
                            color: assetColor,
                            marginHorizontal: 15,
                          }}
                        >
                          Please enter Location Tag Code !
                        </ZText>
                      ) : null}
                      <View
                        style={{
                          height: 1,
                          backgroundColor: 'lightgray',
                          marginVertical: 5,
                        }}
                      />

                      <ZAppButton
                        style={{ marginHorizontal: 15 }}
                        caption={'Submit'}
                        onPress={() => RequestValidationLocation()}
                      />
                    </View>
                  </View>
                </View>
              </RNModal>
            </Portal>
          </ScrollView>
        </View>
      ) : (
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

      {/* <Spinner
        visible={switchOffline}
        color={colors.button}
        // textContent={'Loading...'}
        textStyle={{ color: colors.button, fontSize: 14 }}
      /> */}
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
  dropdown2: {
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
    color: '#A9AFB3',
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
    top: Config.devHeight - 60,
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
