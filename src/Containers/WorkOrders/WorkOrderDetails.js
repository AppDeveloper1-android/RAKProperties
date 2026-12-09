import React, { useState, useEffect, useRef } from 'react';
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  Modal,
  Provider,
  Portal,
  RadioButton,
  Checkbox,
} from 'react-native-paper';
import { ZText } from '@/Components/zComps';
import {
  ZAppButton,
  SectionTitle,
  ZFldTextBox2,
  ZFldDropDown,
} from '@/Components/appComps';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Config, colors, EndPoints } from '@/Config';
import {
  ZConsole,
  ZCommon,
  mediaCamera,
  openMap,
  isNullOrEmpty,
  is_DeleteFile,
  checkValidString,
} from '@/Services/zFunctions';
import moment from 'moment';
import {
  apiPhotoDetails,
  apiGetCustomerHistory,
  apiGetWOHistory,
  apiGetViewTeamMemberWO,
  apiGetMaterialBookingListByWOId,
  apiPPMTask,
  apisavePhotoDetails,
  apiUpdatePpm,
  apiPTWListByWorkorderId,
  apiAssetsByBaseUnit,
  apiUpdateAssetInWO,
  apiValidateBaseUnitAsset,
  apiGetAssetDetails,
  apiGetWONotesList,
  apiWOAttachment,
  apiAssetRMWOHistory,
  apiAssetPPMWOHistory,
  apiUpdateDelayTimeAsRead,
  apiAcknowleged,
  apiWorkOrderDelayNotification,
  apiCustomerNotRespondingNotification,
  apiWorkOrderRegret,
  apiSaveStatusChange,
  apiWODetailsCount,
  apiAdditionalDetails,
  apiActionMenuDetails,
  apiGetInvoicelistbycustomer,
} from '@/Services/getDBData';
import ZDistance from '@/Components/ZDistance';
import Zbox from '@/Config/Zbox';
import MapView, { Marker } from 'react-native-maps';
//Image Upload
import ReactNativeBlobUtil from 'react-native-blob-util';
import PagerView from 'react-native-pager-view';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
const { width, height } = Dimensions.get('window');
import { useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  fetchLocalWOMeta1,
  insertEditingTasks,
  fetchLocalPhoto,
  fetchEditingPhoto2,
  fetchEditingPhoto,
  insertEditingAcknowledgeSS,
  insertEditingAcknowledge,
  UpdateStatusLocal,
  insertEditingWorkOrderList,
  fetchEditingTask,
} from '../offlineBox';
import BarcodeQrScanner from '../QRScannerVesion';

let WOVM_count = 0;
let TypeOfWorkOrder;
let TypeOfWorkOrderTitle;

var WODescription = '';
let taskCompleteCount = 0;
let taskAllcount;
let PendingPPMTaskCount;
let CompletedPPMTaskCount;
let TotalPPMTaskLineCount;
let TaskIds;
let LOV_Id;
let ImageDateAndTime, TodayDate, DateAndTime, ImageFileName;
var TaskWO,
  TasklovResultId = '',
  TaskReading = '',
  TaskIsCompleted = '',
  TaskRemarks = '';
let PhotoCount = 0;
let img_count_uploaded = 0;
let CT_Photo = 0;
let CT_Notes = 0;
let CT_WOHistory = 0;
let CT_Booked = 0;
let CT_Estimate = 0;
let CT_CHistory = 0;
let CT_PTW = 0;
let CT_Attchement = 0;
let CT_AssetHistory = 0;
let CT_Asset_RM = 0;
let CT_Asset_PPM = 0;
let CT_Attchement_Image = 0;
let CT_Attchement_PDF = 0;
let CT_Manpower = 0;
let CT_Materials = 0;
let CT_Equipment = 0;
let CT_SecondaryTechnician = 0;
let CT_Planned = 0;
let CT_GroupingWO = 0;
let CT_MergeWO = 0;
let CT_WorkOrderStaff = 0;
var Reload = '';
var arrayAddInfo = '';
var currentposition = 0;
let WOStatus = '0';
/* Work Order Type */
var ID = '';
var AssetCode = '';
const arrWOType = [
  { woType: 'Reactive Maintenance', value: 'RM' },
  { woType: 'Preventive Maintenance', value: 'PPM' },
  { woType: 'Soft Services', value: 'SS' },
];
const arrTaskColor = [
  { taskType: '1', taskName: 'P', taskColor: colors.task_1 },
  { taskType: '2', taskName: 'M', taskColor: colors.task_2 },
  { taskType: '3', taskName: 'R', taskColor: colors.task_3 },
  { taskType: '4', taskName: 'C', taskColor: colors.task_2 },
];
let statusMSG;
const title = [
  { name: 'General Info', section: 'General Information' },
  {
    name: 'Location',
    section: 'Location',
  },
  { name: 'Service Detail', section: 'Service Detail' },
  { name: 'Description', section: 'Description' },
  { name: 'Special Instructions', section: 'Special Instructions' },
  { name: 'Task Lines', section: 'Task' },
  { name: 'Additional Information', section: 'Additional Information' },
];
let strStsId;
const sectionAddress = {};

/* 
1.Create Function to update material count
2.Pass the param tonext page
 */

//Change the URL for Live and Local
let DelayTime;
let DelayTimeMinutes;
let CNResponse;
var Status_params;
var allCount = {};

// to check task edited or not
var taskEdited = false;
var taskLinesArr2 = [];
export default WorkOrderDetails = props => {
  const { offline } = useSelector(state => state.global);
  const { navigation } = props;
  const insets = useSafeAreaInsets();
  const { work_order_item } = props.route.params;
  const { fromScreen } = props.route.params;
  const { Status } = props.route.params;
  const { item_from } = props.route.params;
  const [loading, setLoading] = useState(false);
  const [isTask, setisTask] = useState(true);
  const [isStatus, setisStatus] = useState(true);
  const [noData, setnoData] = useState(true);
  const [rawdataAddtionInfo, setRawdataAddtionInfo] = useState([]);

  const [selectedLOV, setselectedLOV] = useState({});
  const [isDelayed, setisDelayed] = useState(false);

  const [selectedAsset, setSelectedAsset] = useState({
    Id: '',
    AssetCode: '',
    Barcode: '',
    AssetName: '',
    AssetCategorization: '',
  });

  const arrayActionsOld = [
    {
      iname: 'calendar-outline',
      category: 'Create New Child Workorder',
      page: 'CreateNewRequestWOStack',
      details: '',
      offline: offline ? true : false,
    },
    {
      iname: 'calendar-outline',
      category: 'Create New Other Workorder',
      page: 'CreateNewRequestWOStack',
      details: '',
      offline: offline ? true : false,
    },
    {
      iname: 'camera-outline',
      category: 'Add Photos/Video',
      page: 'AddPhotoVideo',
      details: '',
      offline: false,
    },
    {
      iname: 'repeat-outline',
      category: 'Change Status',
      page: 'ChangeStatus',
      details: '',
      offline: false,
    },
    {
      iname: 'person-outline',
      category: 'Add/Remove Member',
      page: 'ViewTeamMemberWO',
      details: '',
      offline: offline ? true : false,
    },
    {
      iname: 'albums-outline',
      category: 'View Assets',
      page: 'AssetRegister',
      details: '',
      offline: offline ? true : false,
    },
    {
      iname: 'create-outline',
      category: 'Add Notes',
      page: 'AddNotes',
      details: '',
      offline: offline ? true : false,
    },
    {
      iname: 'file-tray-outline',
      category: 'Book New Material',
      page: 'NewMaterialBooking',
      details: '30',
      offline: offline ? true : false,
    },
    {
      iname: 'file-tray-outline',
      category: 'Book Material Request',
      page: 'NewMaterialReqBooking',
      details: '80',
      offline: offline ? true : false,
    },
    {
      iname: 'newspaper-outline',
      category: 'View Invoice',
      page: 'InVoice',
      details: '',
      offline: offline ? true : false,
    },
  ];

  const arrayActions = [
    {
      Category: 'Create New Child Workorder',
      Details: '',
      IName: 'calendar-outline',
      Id: '1',
      IsActive: 'True',
      offline: offline ? true : false,
      PageName: 'CreateNewRequestWOStack',
    },
    {
      Category: 'Create New Other Workorder',
      Details: '',
      IName: 'calendar-outline',
      Id: '2',
      IsActive: 'True',
      offline: offline ? true : false,
      PageName: 'CreateNewRequestWOStack',
    },
    {
      Category: 'Add Photos/Video',
      Details: '',
      IName: 'camera-outline',
      Id: '3',
      IsActive: 'True',
      offline: false,
      PageName: 'AddPhotoVideo',
    },
    {
      Category: 'Change Status',
      Details: '',
      IName: 'repeat-outline',
      Id: '4',
      IsActive: 'True',
      offline: false,
      PageName: 'ChangeStatus',
    },
    {
      Category: 'Add/Remove Member',
      Details: '',
      IName: 'person-outline',
      Id: '5',
      IsActive: 'True',
      offline: offline ? true : false,
      PageName: 'ViewTeamMemberWO',
    },
    {
      Category: 'View Assets',
      Details: '',
      IName: 'albums-outline',
      Id: '6',
      IsActive: 'True',
      offline: offline ? true : false,
      PageName: 'AssetRegister',
    },
    {
      Category: 'Add Notes',
      Details: '',
      IName: 'create-outline',
      Id: '7',
      IsActive: 'True',
      offline: offline ? true : false,
      PageName: 'AddNotes',
    },
    {
      Category: 'Book New Material',
      Details: '30',
      IName: 'file-tray-outline',
      Id: '8',
      IsActive: 'True',
      offline: offline ? true : false,
      PageName: 'NewMaterialBooking',
    },
    {
      Category: 'Book Material Request',
      Details: '80',
      IName: 'file-tray-outline',
      Id: '9',
      IsActive: 'True',
      offline: offline ? true : false,
      PageName: 'NewMaterialReqBooking',
    },
    {
      Category: 'View Invoice',
      Details: '',
      IName: 'newspaper-outline',
      Id: '10',
      IsActive: 'True',
      offline: offline ? true : false,
      PageName: 'WOReceipt',
    },
    /*  {
      Category: "Adhoc Purchase",
      Details: "",
      IName: "newspaper-outline",
      Id: "11",
      IsActive: "True",
      Offline: offline ? true : false,
      PageName: "WOAdhocPurchase",
    }, */
  ];

  const arrayActionsViewOLD = [
    {
      iname: 'calendar-outline',
      category: 'Create New Child Workorder',
      page: 'CreateNewRequestWOStack', // WO Id pass
      details: '',
      offline: offline ? true : false,
    },
    {
      iname: 'calendar-outline',
      category: 'Create New Other Workorder',
      page: 'CreateNewRequestWOStack', // 1
      details: '',
      offline: offline ? true : false,
    },
    {
      iname: 'camera-outline',
      category: 'Add Photos/Video',
      page: 'AddPhotoVideo',
      details: '',
      offline: false,
    },
    {
      iname: 'albums-outline',
      category: 'View Assets',
      page: 'AssetRegister',
      details: '',
      offline: offline ? true : false,
    },
    {
      iname: 'create-outline',
      category: 'Add Notes',
      page: 'AddNotes',
      details: '',
      offline: offline ? true : false,
    },
    {
      iname: 'file-tray-outline',
      category: 'Book New Material',
      page: 'NewMaterialBooking',
      details: '30',
      offline: offline ? true : false,
    },
    {
      iname: 'file-tray-outline',
      category: 'Book Material Request',
      page: 'NewMaterialReqBooking',
      details: '80',
      offline: offline ? true : false,
    },
    {
      iname: 'newspaper-outline',
      category: 'View Invoice',
      page: 'InVoice',
      details: '',
      offline: offline ? true : false,
    },
  ];

  const arrayActionsView = [
    {
      Category: 'Create New Child Workorder',
      Details: '',
      IName: 'calendar-outline',
      Id: '1',
      IsActive: 'True',
      offline: offline ? true : false,
      PageName: 'CreateNewRequestWOStack',
    },
    {
      Category: 'Create New Other Workorder',
      Details: '',
      IName: 'calendar-outline',
      Id: '2',
      IsActive: 'True',
      offline: offline ? true : false,
      PageName: 'CreateNewRequestWOStack',
    },
    {
      Category: 'Add Photos/Video',
      Details: '',
      IName: 'camera-outline',
      Id: '3',
      IsActive: 'True',
      offline: false,
      PageName: 'AddPhotoVideo',
    },

    /*  {
      Category: "Add/Remove Member",
      Details: "",
      IName: "person-outline",
      Id: "5",
      IsActive: "True",
      offline: offline ? true : false,
      PageName: "ViewTeamMemberWO",
    }, */
    {
      Category: 'View Assets',
      Details: '',
      IName: 'albums-outline',
      Id: '6',
      IsActive: 'True',
      offline: offline ? true : false,
      PageName: 'AssetRegister',
    },
    {
      Category: 'Add Notes',
      Details: '',
      IName: 'create-outline',
      Id: '7',
      IsActive: 'True',
      offline: offline ? true : false,
      PageName: 'AddNotes',
    },
    {
      Category: 'Book New Material',
      Details: '30',
      IName: 'file-tray-outline',
      Id: '8',
      IsActive: 'True',
      offline: offline ? true : false,
      PageName: 'NewMaterialBooking',
    },
    {
      Category: 'Book Material Request',
      Details: '80',
      IName: 'file-tray-outline',
      Id: '9',
      IsActive: 'True',
      offline: offline ? true : false,
      PageName: 'NewMaterialReqBooking',
    },
    {
      Category: 'View Invoice',
      Details: '',
      IName: 'newspaper-outline',
      Id: '10',
      IsActive: 'True',
      offline: offline ? true : false,
      PageName: 'WOReceipt',
    },
  ];

  /* Trip Start State*/
  const [showTripStart, setShowTripStart] = useState(false);
  /* Site Attend */
  const [showSiteAttend, setShowSiteAttend] = useState(false);
  /* Delayed */
  const [showDelayed, setShowDelayed] = useState(false);
  /* Security and CNR */
  const [showSecurity, setShowSecurity] = useState(false);
  /* Dropdown state */
  const [selected, setSelected] = useState([]);
  /* Options save state */
  const [value, setValue] = useState('');
  /* remarks State */
  const [delayRemarks, setdelayRemarks] = useState('');

  /* Soft Service */
  const [showSSWo, setShowSSWo] = useState(false);
  /* Staus Popup*/
  const [showStatus, setShowStatus] = useState(false);
  /* Trip Start Options */
  const [radioTrip, setRadioTrip] = useState([
    {
      id: 1,
      label: 'Yes',
      value: 'yes',
      disable: false,
    },
    /*{
      id: 2,
      label: "No",
      value: "no",
      disable: false,
    },*/
    {
      id: 3,
      label: 'Delayed',
      value: 'delayed',
      disable: false,
    },
  ]);
  /* Trip Start Options */
  const [radioTrip2, setRadioTrip2] = useState([
    {
      id: 1,
      label: 'Yes',
      value: 'yes',
      disable: false,
    },
    /*{
      id: 2,
      label: "No",
      value: "no",
      disable: false,
    },*/
    {
      id: 3,
      label: 'Delayed',
      value: 'delayed',
      disable: true,
    },
  ]);
  /* Site Attended Options */

  const [radioSiteAttended, setRadioSiteAttended] = useState([]);

  /* {
      id: 3,
      label: 'Customer Unavailable',
      value: 'customer unavailable',
      disable: false
    }, */

  const [radioSiteAttend, setRadioSiteAttend] = useState([
    {
      id: 1,
      label: 'Yes',
      value: 'yes',
      disable: false,
      offline: true,
    },
    /*    {
      id: 2,
      label: "No",
      value: "no",
      disable: false,
      offline: true,
    }, */
    {
      id: 3,
      label: 'Customer Unavailable',
      value: 'customer unavailable',
      disable: false,
      offline: false,
    },
    {
      id: 4,
      label: 'Customer Not Responding',
      value: 'customer not responding',
      disable: false,
      offline: false,
    },
    {
      id: 5,
      label: 'Security Access Issue',
      value: 'security access issue',
      disable: false,
      offline: false,
    },
    {
      id: 6,
      label: 'Delayed',
      value: 'delayed',
      disable: false,
      offline: false,
    },
    {
      id: 7,
      label: 'Customer deferred, will revert',
      value: 'deferred',
      disable: false,
      offline: false,
    },
  ]);

  /* Delayed Array */
  const arrDelayed = [
    { label: '10', value: '10' },
    { label: '15', value: '15' },
    { label: '30', value: '30' },
    { label: '45', value: '45' },
  ];

  const [actionArrayItem, setActionArrayItem] = useState([]);

  const [assetName, setAssetName] = useState(work_order_item.Asset);

  /* Bar or QR Scanner  */
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();

  const [showAsset, setshowAsset] = useState(false);
  const [assetList, setAssetList] = useState([]);

  const [showPPMLoading, setshowPPMLoading] = useState(false);
  const [currentStatus, setcurrentStatus] = useState(work_order_item.Status);
  const [rawdataAddtionOLD, setRawdataAddtionOLD] = useState([
    {
      id: 1,
      iname: 'albums-outline',
      category: 'Photos / Video',
      page: 'ViewMedia',
      count: '',
      countStatus: true,
    },
    {
      id: 2,
      iname: 'document-outline',
      category: 'Notes',
      page: 'Notes',
      count: '',
      countStatus: true,
    },
    {
      id: 9,
      iname: 'file-tray-stacked-outline',
      category: 'Attachment',
      page: 'Attachment',
      count: '',
      countStatus: true,
    },
    {
      id: 8,
      iname: 'chatbubbles-outline',
      category: 'Get AI Assistant',
      page: 'AIWOAssistance',
      count: '',
      countStatus: false,
    },
    {
      id: 7,
      iname: 'create-outline',
      category: 'PTW',
      page: 'PTW',
      count: '',
      countStatus: true,
    },
    {
      id: 3,
      iname: 'timer-outline',
      category: 'Workorder History',
      page: 'ActionWorkOrder',
      count: '',
      countStatus: true,
    },
    {
      id: 4,
      iname: 'file-tray-outline',
      category: 'Booked Materials',
      page: 'BookMaterial',
      count: '',
      countStatus: true,
    },
    /*   {
        id: 8,
        iname: 'person-outline',
        category: 'Booked Manpower',
        page: '',
        count: '',
        countStatus: false,
      }, */
    {
      id: 5,
      iname: 'create-outline',
      category: 'Estimation',
      page: 'BookMaterialRequest',
      count: '',
      countStatus: true,
    },
    {
      id: 6,
      iname: 'business-outline',
      category: 'Location History',
      page: 'CustomerHistory',
      count: '',
      countStatus: true,
    },
    {
      id: 10,
      iname: 'cog-outline',
      category: 'Asset History',
      page: 'AssetHistoryWO',
      count: '',
      countStatus: true,
    },
  ]);

  const [rawdataAddtion, setRawdataAddtion] = useState([
    {
      Category: 'Photos / Video',
      CountStatus: 'True',
      IName: 'albums-outline',
      Id: '1',
      IsActive: 'True',
      PageName: 'ViewMedia',
      count: 6,
    },
    {
      Category: 'Notes',
      CountStatus: 'True',
      IName: 'document-outline',
      Id: '2',
      IsActive: 'True',
      PageName: 'Notes',
      count: 0,
    },
    {
      Category: 'Attachment',
      CountStatus: 'True',
      IName: 'file-tray-stacked-outline',
      Id: '3',
      IsActive: 'True',
      PageName: 'Attachment',
      count: 6,
    },
    {
      Category: 'Get AI Assistant',
      CountStatus: 'false',
      IName: 'chatbubbles-outline',
      Id: '4',
      IsActive: 'True',
      PageName: 'AIWOAssistance',
      count: 6,
    },
    {
      Category: 'PTW',
      CountStatus: 'True',
      IName: 'create-outline',
      Id: '5',
      IsActive: 'True',
      PageName: 'PTW',
      count: 0,
    },
    {
      Category: 'Workorder History',
      CountStatus: 'True',
      IName: 'timer-outline',
      Id: '6',
      IsActive: 'True',
      PageName: 'ActionWorkOrder',
      count: 9,
    },
    {
      Category: 'Booked Materials',
      CountStatus: 'True',
      IName: 'file-tray-outline',
      Id: '7',
      IsActive: 'True',
      PageName: 'BookMaterial',
      count: 0,
    },
    {
      Category: 'Estimation',
      CountStatus: 'True',
      IName: 'create-outline',
      Id: '8',
      IsActive: 'True',
      PageName: 'BookMaterialRequest',
      count: 0,
    },
    {
      Category: 'Location History',
      CountStatus: 'True',
      IName: 'business-outline',
      Id: '9',
      IsActive: 'True',
      PageName: 'CustomerHistory',
      count: 5,
    },
    {
      Category: 'Asset History',
      CountStatus: 'True',
      IName: 'cog-outline',
      Id: '10',
      IsActive: 'True',
      PageName: 'AssetHistoryWO',
      count: 30,
    },
  ]);

  const [rawdataAddtion1, setRawdataAddtion1] = useState([
    {
      id: 1,
      iname: 'albums-outline',
      category: 'Photos / Video',
      page: 'ViewMedia',
      count: '',
      countStatus: true,
    },
    {
      id: 2,
      iname: 'document-outline',
      category: 'Notes',
      page: 'Notes',
      count: '',
      countStatus: true,
    },
    {
      id: 9,
      iname: 'file-tray-stacked-outline',
      category: 'Attachment',
      page: 'Attachment',
      count: '',
      countStatus: true,
    },
    /* {
      id: 8,
      iname: 'chatbubbles-outline',
      category: 'Get AI Assistant',
      page: 'AIWOAssistance',
      count: '',
      countStatus: false,
    }, */
    {
      id: 7,
      iname: 'create-outline',
      category: 'PTW',
      page: 'PTW',
      count: '',
      countStatus: true,
    },
    {
      id: 3,
      iname: 'timer-outline',
      category: 'Workorder History',
      page: 'ActionWorkOrder',
      count: '',
      countStatus: true,
    },
    {
      id: 4,
      iname: 'file-tray-outline',
      category: 'Booked Materials',
      page: 'BookMaterial',
      count: '',
      countStatus: true,
    },
    /*  {
       id: 8,
       iname: 'person-outline',
       category: 'Booked Manpower',
       page: '',
       count: '',
       countStatus: false,
     }, */
    {
      id: 5,
      iname: 'create-outline',
      category: 'Estimation',
      page: 'BookMaterialRequest',
      count: '',
      countStatus: true,
    },
    {
      id: 6,
      iname: 'business-outline',
      category: 'Location History',
      page: 'CustomerHistory',
      count: '',
      countStatus: true,
    },
    {
      id: 10,
      iname: 'cog-outline',
      category: 'Asset History',
      page: 'AssetHistoryWO',
      count: '',
      countStatus: true,
    },
  ]);

  const scrollRefWO = useRef();

  const arrayWorDetail = [
    { title: 'Booked By', field: work_order_item.BookedBy },
    { title: 'RRT', field: work_order_item.RRT },
    { title: 'JCT', field: work_order_item.JCT },
    {
      title: 'Last Visited By',
      field: work_order_item.LastApptBy,
    },
    { title: 'Last Visited Date', field: work_order_item.ScheduledDate },
    { title: 'Contract', field: work_order_item.ContractName },
    { title: 'Payment Status', field: work_order_item.PaymentStatus },
    { title: 'Priority', field: work_order_item.PriorityName },
    {
      title: 'Assets',
      field: !isNullOrEmpty(work_order_item.Asset)
        ? work_order_item.Asset
        : 'No Asset Linked',
    },
    { title: 'Asset Tag', field: work_order_item.AssetTag },
    { title: 'Service Group', field: work_order_item.ServiceGroupName },
    { title: 'Fault Category', field: work_order_item.FaultCategoryName },
    { title: 'Fault Code', field: work_order_item.FaultCode },
  ];

  const arrayGeneratalRM = [
    { title: 'Booked By', field: work_order_item.BookedBy },
    { title: 'RRT', field: work_order_item.RRT },
    { title: 'JCT', field: work_order_item.JCT },
    {
      title: 'Reported By',
      field: work_order_item.ReportedbyDetails,
    },
    {
      title: 'Last Visited By',
      field: work_order_item.LastApptBy,
    },
    { title: 'Last Visited Date', field: work_order_item.ScheduledDate },
    { title: 'Contract', field: work_order_item.ContractName },
    { title: 'Payment Status', field: work_order_item.PaymentStatus },
    { title: 'Priority', field: work_order_item.PriorityName },
  ];
  const arrayGeneratalPPM = [
    { title: 'Booked By', field: work_order_item.BookedBy },
    { title: 'RRT', field: work_order_item.RRT },
    { title: 'JCT', field: work_order_item.JCT },
    {
      title: 'Reported By',
      field: work_order_item.ReportedbyDetails,
    },
    {
      title: 'Last Visited By',
      field: work_order_item.LastApptBy,
    },
    { title: 'Last Visited Date', field: work_order_item.ScheduledDate },
    { title: 'Contract', field: work_order_item.ContractName },
    { title: 'Payment Status', field: work_order_item.PaymentStatus },
    { title: 'Priority', field: work_order_item.PriorityName },
    {
      title: 'Assets',
      field: !isNullOrEmpty(work_order_item.Asset)
        ? work_order_item.Asset
        : 'No Asset Linked',
    },
    { title: 'Asset Tag', field: work_order_item.AssetTag },
  ];
  const taskFlag24 = ['2', '4'];

  const [generalInfo, setGeneralInfo] = useState([]);

  const [selectTitle, setSelectTitle] = useState({ name: '' });
  const [showaction, setShowAction] = useState(false);

  const [showButton, setShowButton] = useState(true);

  /* Work Order Image  */
  const [rawdataImg, setRawdataImg] = useState([]);
  /* Work Order Customer History  */
  const [rawCustHistory, setRawCustHistory] = useState([]);
  /* Work Order History */
  const [history, setHistory] = useState([]);
  /* Work Order Material Bookings */
  const [booking, setBooking] = useState([]);
  /* Work Order Material Esitmates */
  const [estimate, setEstimate] = useState([]);
  /* Work Order Notes */
  const [rawNotes, setRawNotes] = useState([]);
  /* Task Line */
  const [showTask, setShowTask] = useState(false);
  const [taskStatus, setTaskStatus] = useState({ feedback: '' });
  const [remarks, setRemarks] = useState(false);

  //const [taskLine, setTaskLine] = React.useState([])

  const [taskLines, setTaskLines] = React.useState([]);
  /* swiper-flatlist Reference */
  const scrollRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [countIndex, setCountIndex] = useState(0);
  const [selectedValues, setSelectedValues] = useState({});
  const perviousRef = useRef(null);

  const [height, setHeight] = useState(0);

  const pagerRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [enable, setEnable] = useState(true);

  const [materialBooking, setMaterialBooking] = useState(0);
  const [materialReqBooking, setMaterialReqBooking] = useState(0);

  const getUpdateTask = async itemIndex => {
    //ZCommon.ShowLoading(true)
    ZConsole('getUpdateTask  ' + itemIndex);
    PhotoCount = 0;
    img_count_uploaded = 0;
    LOV_Id = '0';
    var lovIndex;
    var lovCheck = '0';
    var TypeTask = '';
    var selectedLovDesc = '';
    taskCompleteCount = 0;

    const updatedItems = [...taskLines];
    taskLinesArr2 = [...taskLines];
    const ItemIndex = updatedItems[itemIndex];

    ZConsole(updatedItems[itemIndex].TaskId);
    ZConsole('TASK Type ', updatedItems[itemIndex].PPMTaskTypeId);

    TypeTask = updatedItems[itemIndex].PPMTaskTypeId;

    ItemIndex.LOV && ItemIndex.LOV.length ? (lovCheck = '1') : (lovCheck = '0');
    if (lovCheck === '1') {
      if (TypeTask === '7') {
        if (
          selectedLOV[ItemIndex.Id] &&
          Object.keys(selectedLOV[ItemIndex.Id]).length
        ) {
          const selectedLOV_str = Object.keys(selectedLOV[ItemIndex.Id]).join(
            ',',
          );
          LOV_Id = selectedLOV_str;

          updatedItems[itemIndex] = {
            ...updatedItems[itemIndex],
            IsCompleted: 'True',
          };

          taskLinesArr2[itemIndex] = {
            ...taskLinesArr2[itemIndex],
            IsCompleted: 'True',
          };
        } else {
          ZCommon.ShowSnack('Please select Lov to processed !');
          return;
        }
      } else {
        for (let i = 0; i < ItemIndex.LOV.length; i++) {
          if (ItemIndex.LOV[i].SelectedStatus === '1') {
            ZConsole('Lov LovDesc ', ItemIndex.LOV[i].LovDesc);
            LOV_Id = ItemIndex.LOV[i].LovId;
            selectedLovDesc = ItemIndex.LOV[i].LovDesc;
            ZConsole('Lov LovId ', ItemIndex.LOV[i].LovId);
            ZConsole('Lov SelectedStatus ', ItemIndex.LOV[i].SelectedStatus);
          }
        }
      }
    }

    ZConsole(
      'taskLines[itemIndex].IsCompleted ',
      taskLines[itemIndex].IsCompleted,
    );

    TaskWO = updatedItems[itemIndex].TaskId;
    TasklovResultId = LOV_Id;
    TaskReading =
      updatedItems[itemIndex].Reading !== ''
        ? updatedItems[itemIndex].Reading
        : '0';
    TaskIsCompleted = updatedItems[itemIndex].IsCompleted;
    TaskRemarks = updatedItems[itemIndex].Remarks;

    ZConsole('TaskWO ', TaskWO);
    ZConsole('TasklovResultId ', TasklovResultId);
    ZConsole('TaskReading ', TaskReading);
    ZConsole('TaskIsCompleted ', TaskIsCompleted);
    ZConsole('TaskRemarks ', TaskRemarks);
    ZConsole('Asset ', work_order_item.AssetId ? work_order_item.AssetId : '0');
    ZConsole('SubZoneId ', work_order_item.SubZoneId);
    ZConsole('BaseUnitId ', work_order_item.BaseUnitId);
    ZConsole('SubCommunity ', work_order_item.SubCommunity);
    ZConsole('ClientContractId ', work_order_item.ClientContractId);

    if (TypeTask === '7') {
      if (TasklovResultId === '0') {
        /*   ZCommon.ShowLoading(false)
          setShowTask(false)
          return */
      }

      if (ItemIndex?.IsPhotoMandatory === 'True') {
        if (ItemIndex.Photo.length < 1) {
          ZCommon.ShowLoading(false);
          return ZCommon.ShowSnack('Please add photo for the task line');
        }
      }
    }

    if (TypeTask === '3') {
      if (TasklovResultId === '0') {
        /*   ZCommon.ShowLoading(false)
          setShowTask(false)
          return */
      }

      if (ItemIndex?.IsPhotoMandatory === 'True') {
        if (ItemIndex.Photo.length < 1) {
          ZCommon.ShowLoading(false);
          return ZCommon.ShowSnack('Please add photo for the task line');
        }
      }
    }

    ZConsole('Photo Count before ', PhotoCount);

    ItemIndex.Photo.forEach(ele => {
      ele.WOTaskId === '0' ? PhotoCount++ : '';
    });

    ZConsole('Photo Count after ', PhotoCount);

    const params = {
      PPMWOId: work_order_item.WOId,
      woTaskId: TaskWO,
      IsCompleted: TaskIsCompleted,
      Reading: TaskReading,
      LOVResultId: TypeTask === '7' ? '0' : TasklovResultId,
      LovResultIds: TypeTask === '7' ? TasklovResultId : '0',
      SubZone: work_order_item.SubZoneId,
      SubCommunityId: work_order_item.SubCommunity,
      AssetId: work_order_item.AssetId ? work_order_item.AssetId : '0',
      BaseunitId: work_order_item.BaseUnitId,
      ClientContractId: work_order_item.ClientContractId,
      Remarks: !isNullOrEmpty(TaskRemarks)
        ? TaskRemarks.replace(/\n/g, ' ')
        : TaskRemarks,
    };

    ZConsole('calling Updatd PPM APi api ', params);

    if (offline) {
      const imgParams = {
        WorkOrderId: work_order_item.WOId,
        DocumentTypeId: 'WOTaskPhoto',
        DocumentSource: 'WOTaskPhoto',
        DocumentSourceId: '11',
        DocumentFileName: 'DocumentFileName',
        AttachedBy: Config.userInfo.ID,
        IssueDate: TodayDate,
        AttachDate: TodayDate,
        FileSize: '0',
        FileType: 'png',
        StatusId: WOStatus === '1' ? '3' : work_order_item.StatusId,
        WOTaskId: TaskWO,
      };

      const obj = {
        taskParams: params,
        LOV: ItemIndex.LOV,
        PPMTaskTypeId: TypeTask,
        imgList: ItemIndex.Photo.length ? ItemIndex.Photo : null,
        imgParams: ItemIndex.Photo.length ? imgParams : null,
        taskSaved: false,
        mediaSaved: ItemIndex.Photo.length ? false : true,
        taskId: TaskWO,
      };

      if (taskEdited) {
        ZConsole(
          'insertEditingTasks work_order_item.WOId',
          work_order_item.WOId,
        );
        ZConsole('insertEditingTasks obj', obj);
        await insertEditingTasks(work_order_item.WOId, obj);

        // await ReloadTask()
        //  await OfflineReloadTask();
      }

      ZConsole('insertEditingTasks 1166 ');
      taskLinesArr2[itemIndex] = {
        ...taskLinesArr2[itemIndex],
        IsCompleted: 'True',
        LOVResultId: TypeTask === '7' ? '0' : TasklovResultId,
        LovResultIds: TypeTask === '7' ? TasklovResultId : '0',
        LOVDesc: selectedLovDesc,
        Photo: ItemIndex.Photo.length ? ItemIndex.Photo : [],
      };
      ZConsole('insertEditingTasks 1173 ');
      if (Reload === '1') {
        setShowTask(!showTask);
        OfflineReloadTask();
        ZConsole('insertEditingTasks 1177 ');
      } else {
        // setTaskLines(taskLines);
        ZConsole('insertEditingTasks 1180 ');
      }
      ZCommon.ShowLoading(false);
      return;
    }

    ZConsole('calling Updated PPM APi api ', params);
    const response = await apiUpdatePpm(params);
    if (response) {
      ZConsole('ItemIndex.LOV ', ItemIndex.LOV);
      ZConsole(JSON.stringify(response));

      //  if (ItemIndex.Photo.length < 1) {
      for (let i = 0; i < ItemIndex.Photo.length; i++) {
        if (ItemIndex.Photo[i].WOTaskId === '0') {
          const URI = ItemIndex.Photo[i].DocumentDestination;
          const FaileName = ItemIndex.Photo[i].DocumentFileName;
          ZConsole('File Path ', ItemIndex.Photo[i].DocumentDestination);
          ZConsole('FileName ', ItemIndex.Photo[i].DocumentFileName);
          await ReactNativeBlobUtil.fetch(
            'POST',
            Config.baseURLLocal + EndPoints.postImageAPI,
            {
              FileName: ItemIndex.Photo[i].DocumentFileName,
              SessionId: Config.deviceID,
              Token: Config.Token,
              DeviceName: Config.DeviceName,
              IPAddress: Config.IpAddress,
              UniqueReferenceKey: Config.deviceID,
              Accept: 'application/json',
              'Content-Type': 'application/octet-stream',
            },
            ReactNativeBlobUtil.wrap(URI),
          )
            .then(async res => {
              const json1 = res.json();
              ZConsole('Submit Media ', json1);
              if (
                json1 &&
                json1.Project?.Message === 'Recieved the image on server'
              ) {
                ZConsole('Photo Upload success');
                await SavePhotoDetails(FaileName);
                is_DeleteFile(URI);
              }
            })
            .catch(err => {
              ZConsole('Submit Media Error', err);
            });
        }
      }

      ZConsole('taskLines[itemIndex] Old', taskLines[itemIndex]);
      ZConsole('taskLines[itemIndex] Updated ', updatedItems[itemIndex]);
      ZConsole('Updating Status...');
      ZConsole('Updating Status...', Reload);
      if (Reload === '1') {
        setShowTask(!showTask);

        await ReloadTask();
      }
    }
  };

  const renderTitle = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => gotoSection(item.section)}
        style={{ marginHorizontal: 10 }}
      >
        <ZText
          style={{
            color: 'silver',
            fontSize: 14,
            fontWeight: '600',
            textAlign: 'center',
          }}
        >
          {item.name}
        </ZText>
      </TouchableOpacity>
    );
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

  const renderDetails = ({ item }) => {
    return (
      <View style={{ paddingHorizontal: 15 }}>
        <ZText style={{ color: 'silver', fontSize: 13, fontWeight: '500' }}>
          {item.title}
        </ZText>
        <ZText
          bold
          style={{
            fontSize: 13,
          }}
        >
          {item.field}
        </ZText>
      </View>
    );
  };

  const renderAdditioanl = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() =>
          props.navigation.navigate(item.page, {
            WOcount: item.count,
            work_order_item: work_order_item,
            onSuccessBM: UpdateMB,
          })
        }
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name={item.iname} size={20} color={colors.text2} />
          {item.countStatus ? (
            <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
              {item.category} ({item.count})
            </ZText>
          ) : (
            <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
              {item.category}
            </ZText>
          )}
        </View>
        <Ionicons
          name="chevron-forward-outline"
          size={20}
          color={colors.text2}
        />
      </TouchableOpacity>
    );
  };

  const renderAdditioanlUpdated = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() =>
          props.navigation.navigate(item.PageName, {
            WOcount: item.count,
            work_order_item: work_order_item,
            onSuccessBM: UpdateMB,
          })
        }
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name={item.IName} size={20} color={colors.text2} />
          {item.CountStatus.toLowerCase() === 'true' ? (
            <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
              {item.Category} ({item.count})
            </ZText>
          ) : (
            <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
              {item.Category}
            </ZText>
          )}
        </View>
        <Ionicons
          name="chevron-forward-outline"
          size={20}
          color={colors.text2}
        />
      </TouchableOpacity>
    );
  };

  const PageCall = item => {
    props.navigation.navigate(item.PageName, {
      WOcount: item.count,
      work_order_item: work_order_item,
      fromScreen: fromScreen,
      VoucherTypeId: item.Details,
      onSuccess: UpdateMaterialBooking,
      onPhoto: UpdatePhotoCount,
      onSuccessReq: UpdateMaterialReqBooking,
      onStatusUpdate: UpdateStatus,
      onNotes: UpdateNotesCount,
      onAttachment: UpdatAttachmentCount,
    });
  };

  const InvoiceAPI = async () => {
    ZCommon.ShowLoading(true);

    const params = {
      ClientId: work_order_item.ClientId,
      ClientContractId: work_order_item.ClientContractId,
      WorkOrderId: work_order_item.WOId,
    };

    const response = await apiGetInvoicelistbycustomer(params);
    //{"CustomerInvoiceDetail":null,"Error":null,"Message":"No Invoices Available","Status":"0"}
    if (response && response.Status === '0') {
      WorkOrderType();
    } else {
      props.navigation.navigate('WOReceipt', {
        work_order_item: work_order_item,
        receipt: response.CustomerInvoiceDetail,
      });
    }

    ZCommon.ShowLoading(false);
  };

  const WorkOrderType = () => {
    ZConsole('Work Order Type Change Status');
    props.navigation.navigate('WorkOrderStack', {
      screen: 'ChangeStatus',
      params: {
        work_order_item: ZData,
        fromScreen: '1',
        onPhoto: () => {},
        onStatusUpdate: () => {},
      },
    });
  };
  const renderAction2 = ({ item }) => {
    return (
      <TouchableOpacity
        disabled={offline && item.offline ? false : true}
        onPress={() => {
          setShowAction(!showaction);
          Zbox.CreateNewRequest = {
            WOType: 2,
            work_order_item: work_order_item,
          };

          if (item.page === 'ChangeStatus') {
            if (isStatus) {
              ZCommon.ShowSnack('Kindly change the status to proceed');
            } else {
              if (TypeOfWorkOrder === 'PPM' || TypeOfWorkOrder === 'SS') {
                if (work_order_item.StatusId === '17') {
                  // if (taskAllcount === taskCompleteCount) {
                  //   PageCall(item)
                  // } else {
                  //   ZCommon.ShowSnack('Please complete all task!')
                  // }
                  loadPPMCount(item);
                } else {
                  PageCall(item);
                }
              } else {
                ZConsole('RM Status');

                PageCall(item);
              }
            }
          } else {
            props.navigation.navigate(item.PageName, {
              WOcount: item.count,
              work_order_item: work_order_item,
              VoucherTypeId: item.Details,
              onSuccess: UpdateMaterialBooking,
              onPhoto: UpdatePhotoCount,
              onSuccessReq: UpdateMaterialReqBooking,
              onNotes: UpdateNotesCount,
              onAttachment: UpdatAttachmentCount,
            });
          }
        }}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: offline && item.offline ? 1 : 0.5,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name={item.iname} size={20} color={colors.text2} />
          <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
            {item.category}
          </ZText>
        </View>
        <Ionicons
          name="chevron-forward-outline"
          size={20}
          color={colors.text2}
        />
      </TouchableOpacity>
    );
  };

  // ----

  const TripStart = () => {
    CommonDataCollections();
    if (Config.userInfo?.IsSupervisor === '1') {
      if (Config.userInfo?.StaffId === work_order_item.AssignedTo) {
        setShowTripStart(true);
      }
    } else {
      setShowTripStart(true);
    }
  };

  const SiteAttend = () => {
    CommonDataCollections();
    if (Config.userInfo?.IsSupervisor === '1') {
      if (Config.userInfo?.StaffId === work_order_item.AssignedTo) {
        setShowSiteAttend(true);
      }
    } else {
      setShowSiteAttend(true);
    }
  };

/*   const SS_Navigation = () => {
    CommonDataCollections();
    if (work_order_item.StatusId === '2') {
      setShowSSWo(true);
    }
  }; */
  
  const SS_Navigation = () => {
    CommonDataCollections();
    const arr2 = ['17', '6', '3', '402', '401', '901', '907', '908'];

    if (arr2.includes(WorkOrderStatus)) {
      if (Status === 'Trip Started' || Status === 'TRIP STARTED') {
        SiteAttend();
      } else {
        if (ZData.IsCreditHold === 'True') {
          //Invoice API call
          InvoiceAPI();
        } else {
          WorkOrderType();
        }
      }
    } else {
      TripStart();
    }
  };

  const renderActionUpdated = ({ item }) => {
    return (
      <TouchableOpacity
        disabled={item.offline}
        onPress={() => {
          setShowAction(!showaction);
          Zbox.CreateNewRequest = {
            WOType: 2,
            work_order_item: work_order_item,
          };

          if (item.PageName === 'ChangeStatus') {
            if (isStatus) {
              // ZCommon.ShowSnack('Kindly change the status to proceed')
              if (TypeOfWorkOrder === 'SS') {
                SS_Navigation();
              } else {
                if (work_order_item.StatusId === '2') {
                  setisStatus(true);
                  setisTask(true);
                  ZConsole('work_order_item.StatusId setisStatus(true) 1');
                  TripStart();
                } else if (work_order_item.StatusId === '402') {
                  setisStatus(true);
                  setisTask(true);
                  SiteAttend();
                  ZConsole('work_order_item.StatusId setisStatus(true) 402');
                } else {
                  setisStatus(false);
                  setisTask(false);
                  ZConsole('work_order_item.StatusId setisStatus(false) 2');
                  PageCall(item);
                }
              }
            } else {
              if (TypeOfWorkOrder === 'PPM' || TypeOfWorkOrder === 'SS') {
                if (work_order_item.StatusId === '17') {
                  loadPPMCount(item);
                  // if (taskAllcount === taskCompleteCount) {
                  //   PageCall(item)
                  // } else {
                  //   ZCommon.ShowSnack('Please complete all task!')
                  // }
                } else {
                  PageCall(item);
                }
              } else {
                // ZConsole("RM Status");
                if (work_order_item.WorkOrderSourceId === '95') {
                  //Invoice API call
                  InvoiceAPI();
                } else {
                  if (work_order_item.inscope === 'True') {
                    if (work_order_item.IsCreditHold === 'True') {
                      //Invoice API call
                      InvoiceAPI();
                    } else {
                      PageCall(item);
                    }
                  } else {
                    // WO details page
                    if (work_order_item.IsCreditAvailable === '0') {
                      //Invoice API call
                      InvoiceAPI();
                    } else {
                      PageCall(item);
                    }
                  }
                }

                // if (work_order_item.StatusId === "25") {
                //   // PageCall(item)
                //   props.navigation.navigate("WOReceipt", {
                //     work_order_item: work_order_item,
                //   });
                // } else {
                //   PageCall(item);
                // }
              }
            }
          } else {
            // if (item.Category === 'Create New Child Workorder') {
            //   Zbox.NR_From = '1';
            // } else if (item.Category === 'Create New Other Workorder') {
            //   Zbox.NR_From = '2';
            // } else {
            //   Zbox.NR_From = '0';
            // }

            if (item.Id === '1') {
              Zbox.NR_From = '1';
            } else if (item.Id === '2') {
              Zbox.NR_From = '2';
            } else {
              Zbox.NR_From = '0';
            }

            props.navigation.navigate(item.PageName, {
              WOcount: item.count,
              work_order_item: work_order_item,
              VoucherTypeId: item.Details,
              onSuccess: UpdateMaterialBooking,
              onPhoto: UpdatePhotoCount,
              onSuccessReq: UpdateMaterialReqBooking,
              onNotes: UpdateNotesCount,
              onAttachment: UpdatAttachmentCount,
            });
          }
        }}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: item.offline ? 0.5 : 1,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name={item.IName} size={20} color={colors.text2} />
          <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
            {item.Category}
          </ZText>
        </View>
        <Ionicons
          name="chevron-forward-outline"
          size={20}
          color={colors.text2}
        />
      </TouchableOpacity>
    );
  };

  /* Work Order Details Count */
  const loadWODetailsCount = async () => {
    ZCommon.ShowLoading(true);
    try {
      const params = {
        WorkOrderId: work_order_item.WOId,
        PhotoSource: Zbox.WorkOrder,
        ClientContractId: work_order_item.ClientContractId,
        AssetId: work_order_item.AssetId ? work_order_item.AssetId : '0',
      };
      ZConsole('calling WO Details api');
      const response = await apiWODetailsCount(params);
      if (
        response &&
        response.Status === '1' &&
        response.WODetailsCount?.length
      ) {
        allCount = response.WODetailsCount[0];

        CT_Asset_RM = allCount.AssetPPMWOCount;
        CT_Asset_PPM = allCount.AssetRMWOCount;

        CT_AssetHistory = Number(CT_Asset_RM) + Number(CT_Asset_PPM);

        CT_Booked = Number(allCount.BookedMaterialsCount);
        CT_CHistory = Number(allCount.CustomerCount);
        CT_Estimate = Number(allCount.EsitamationCount);
        CT_Notes = Number(allCount.NotesCount);
        CT_PTW = Number(allCount.PTWCount);
        CT_Photo = Number(allCount.PhotoCount);
        CT_WOHistory = Number(allCount.WOHistoryCount);
        CT_Attchement_Image = Number(allCount.WebViewerCount);
        CT_Attchement_PDF = Number(allCount.WorkOrderPhotoCount);
        CT_WorkOrderStaff = Number(allCount.WorkOrderStaffCount);
        CT_Attchement = Number(CT_Attchement_PDF) + Number(CT_Attchement_Image);
      }
    } catch (err) {
      // handle rejection
      console.error(err);
    }

    ZCommon.ShowLoading(false);

    await loadTask();
    ///---- Want to Comment this for NEW publish in useEffect
    if (Config.IsAdditionalMenu) {
      await loadAdditionalDetails();
    } else {
      await UpdateCountStatice();
    }

    if (Config.IsActionMenu) {
      await loadActionMenuDetails();
    } else {
      await loadActionMeunStatic();
    }
  };

  /* Work Order Details Count */
  const ReloadWODetailsCount = async () => {
    ZCommon.ShowLoading(true);
    try {
      const params = {
        WorkOrderId: work_order_item.WOId,
        PhotoSource: Zbox.WorkOrder,
        ClientContractId: work_order_item.ClientContractId,
        AssetId: work_order_item.AssetId ? work_order_item.AssetId : '0',
      };
      ZConsole('calling WO Details api');
      const response = await apiWODetailsCount(params);
      if (
        response &&
        response.Status === '1' &&
        response.WODetailsCount?.length
      ) {
        allCount = response.WODetailsCount[0];

        CT_Asset_RM = allCount.AssetPPMWOCount;
        CT_Asset_PPM = allCount.AssetRMWOCount;

        CT_AssetHistory = Number(CT_Asset_RM) + Number(CT_Asset_PPM);

        CT_Booked = Number(allCount.BookedMaterialsCount);
        CT_CHistory = Number(allCount.CustomerCount);
        CT_Estimate = Number(allCount.EsitamationCount);
        CT_Notes = Number(allCount.NotesCount);
        CT_PTW = Number(allCount.PTWCount);
        CT_Photo = Number(allCount.PhotoCount);
        CT_WOHistory = Number(allCount.WOHistoryCount);
        CT_Attchement_Image = Number(allCount.WebViewerCount);
        CT_Attchement_PDF = Number(allCount.WorkOrderPhotoCount);
        CT_WorkOrderStaff = Number(allCount.WorkOrderStaffCount);
        CT_Attchement = Number(CT_Attchement_PDF) + Number(CT_Attchement_Image);
      }
    } catch (err) {
      // handle rejection
      console.error(err);
    }

    if (Config.IsAdditionalMenu) {
      await loadAdditionalDetails();
    } else {
      await UpdateCountStatice();
    }
    ZCommon.ShowLoading(false);
  };

  /* Task Line Count */
  const loadPPMCount = async item => {
    const nav_item = item;
    ZCommon.ShowLoading(true);
    taskCompleteCount = 0;
    // taskAllcount = 0;
    TaskIds = 0;
    LOV_Id = 0;
    if (offline) {
      /* Task Line */
      /*
      ZConsole("fetchLocalWOMeta1  Taskline");
      const arrTask = fetchLocalWOMeta1(
        "Taskline",
        "WOId",
        work_order_item.WOId
      );
      ZConsole("fetchLocalWOMeta1  Taskline", JSON.stringify(arrTask));
      if (arrTask) {
        
        setnoData(false);
        const WOTask = arrTask;

        WODescription = WOTask[0].WorkDescription;
        taskAllcount = WOTask.length;

        const obj = {},
          obj2 = {};

        setTaskLines(
          WOTask.map((ele) => {
            obj[ele.Id] =
              ele.LOV && ele.LOV.length
                ? ele.LOV.find((lov) => lov.SelectedStatus === "1")?.LovDesc ||
                  ""
                : "";

            if (ele.PPMTaskTypeId === "7" && ele.LOV && ele.LOV.length) {
              ele.LOV.forEach((ele3) => {
                if (ele3.SelectedStatus === "1")
                  obj2[ele.Id]
                    ? (obj2[ele.Id][ele3.LovId] = true)
                    : (obj2[ele.Id] = { [ele3.LovId]: true });
              });
            }

            return {
              ...ele,
              Photo: ele.Photo ? ele.Photo : [],
              taskName:
                ele.PPMTaskTypeId === "1"
                  ? "P"
                  : ele.PPMTaskTypeId === "2"
                  ? "M"
                  : ele.PPMTaskTypeId === "3"
                  ? "R"
                  : ele.PPMTaskTypeId === "4"
                  ? "C"
                  : "R",
              taskColor:
                ele.PPMTaskTypeId === "1"
                  ? colors.task_1
                  : ele.PPMTaskTypeId === "2"
                  ? colors.task_2
                  : ele.PPMTaskTypeId === "3"
                  ? colors.task_3
                  : ele.PPMTaskTypeId === "4"
                  ? colors.task_2
                  : colors.task_3,
            };
          })
        );

        setSelectedValues(obj);
        setselectedLOV(obj2);

        WOTask.forEach((item) => {
          item.IsCompleted === "True" ? taskCompleteCount++ : "";
        });

        if (taskAllcount === taskCompleteCount) {
          PageCall(nav_item);
        } else {
          ZCommon.ShowSnack("Please complete all task!");
        }
        ZConsole("Taskline loading from offline");
      } else {
        setisTask(true);
        ZConsole("work_order_item.StatusId setisStatus(true) 4");
      }
      */
      await OfflineReloadTask();
      if (taskAllcount === taskCompleteCount) {
        PageCall(nav_item);
      } else {
        ZCommon.ShowSnack('Please complete all task!');
      }
      ZCommon.ShowLoading(false);
      return;
    }
    try {
      const params = {
        WorkOrderId: work_order_item.WOId,
        PhotoSource: Zbox.WorkOrder,
        ClientContractId: work_order_item.ClientContractId,
        AssetId: work_order_item.AssetId ? work_order_item.AssetId : '0',
      };
      ZConsole('calling WO Details api');
      const response = await apiWODetailsCount(params);
      if (
        response &&
        response.Status === '1' &&
        response.WODetailsCount?.length
      ) {
        allCount = response.WODetailsCount[0];

        PendingPPMTaskCount = Number(allCount.PendingPPMTaskCount);
        TotalPPMTaskLineCount = Number(allCount.TotalPPMTaskLineCount);
        CompletedPPMTaskCount = Number(allCount.CompletedPPMTaskCount);

        //TotalPPM
        //PendingPPM
        //CompletedPPM
        /*   if (taskAllcount === taskCompleteCount) {
            PageCall(item)
          } else {
            ZCommon.ShowSnack('Please complete all task!')
          } */

        let totalPPM = PendingPPMTaskCount + CompletedPPMTaskCount;
        ZConsole(
          'Both The Total PendingPPMTaskCount + CompletedPPMTaskCount ',
          totalPPM,
        );
        if (Number(taskAllcount) === TotalPPMTaskLineCount) {
          // All tasks are completed
          //if (CompletedPPMTaskCount === TotalPPMTaskLineCount) {
          // if (TotalPPMTaskLineCount === totalPPM) {
          if (PendingPPMTaskCount === 0) {
            // All tasks are completed
            if (CompletedPPMTaskCount === TotalPPMTaskLineCount) {
              // No pending tasks
              PageCall(item);
            } else {
              ZConsole('Reload 3');
              ZCommon.ShowSnack('Please complete all task!');
              // There are pending tasks to reload
              await justReloadTask();
            }
          } else {
            // Some tasks are pending
            ZCommon.ShowSnack('Please complete all task!');
            // Reload the task list
            ZConsole('Reload 2');
            await justReloadTask();
          }
        } else {
          ZConsole('Reload 1');
          // There are tasks to reload
          await justReloadTask();
        }

        /*    if (Number(taskAllcount) === TotalPPMTaskLineCount) {
             if (CompletedPPMTaskCount !== 0) {
               if (CompletedPPMTaskCount === TotalPPMTaskLineCount) {
                 ZConsole('CompletedPPMTaskCount === TotalPPMTaskLineCount')
   
               } else {
   
               }
             } else {
               //  ReloadTask()
               ZConsole('2st Reload', CompletedPPMTaskCount)
             }
           } else {
             // ReloadTask()
             ZConsole('1st Reload', 'taskAllcount ' + taskAllcount + 'TotalPPMTaskLineCount', TotalPPMTaskLineCount)
           } */
        /*   taskAllcount
          PendingPPMTaskCount 
          TotalPPMTaskLineCount
          CompletedPPMTaskCount */
      }
    } catch (err) {
      // handle rejection
      console.error(err);
    }

    ZCommon.ShowLoading(false);
  };

  /* Work Order Image */
  const loadWOPhoto = async () => {
    //  setLoadingnew(true)

    ZCommon.ShowLoading(true);

    try {
      const params = {
        WorkOrderId: work_order_item.WOId,
        PhotoSource: Zbox.WorkOrder,
      };
      ZConsole('calling WO Photo api');
      const response = await apiPhotoDetails(params);

      if (response && response.Status === '1' && response.Photos[0]?.Photo) {
        const arr = response.Photos[0]?.Photo;
        if (arr) {
          ZConsole('Count Photo ', response.Photos[0]?.Photo.length);
          //Count
          CT_Photo = response.Photos[0]?.Photo.length;
          setRawdataImg(response.Photos[0]?.Photo);
        }
      } else {
        CT_Photo = 0;
        setRawdataImg([]);
      }
    } catch (err) {
      // handle rejection
      console.error(err);
    }

    loadCustomerHistory();
  };

  /* Work Order Attachment */
  const loadWOAttachment = async () => {
    //  setLoadingnew(true)

    const params = {
      WorkOrderId: work_order_item.WOId,
      PhotoSource: Zbox.WorkOrder,
    };
    ZConsole('calling WO Attachment api');
    const response = await apiWOAttachment(params);
    if (response && response.Status === '1') {
      if (response.WorkOrderPhotos[0]?.WebViewer) {
        var masterData = response?.WorkOrderPhotos[0]?.WebViewer;
        //  masterData = masterData.filter(ele => ele.DocumentVideoDestination !== null);
        if (masterData) {
          const arr = [...masterData];
          CT_Attchement_Image = arr.length;
        } else {
          CT_Attchement_Image = 0;
        }
      }

      if (response.WorkOrderPhotos[0]?.WorkOrderPhoto) {
        var masterData = response?.WorkOrderPhotos[0]?.WorkOrderPhoto;

        if (masterData) {
          masterData = masterData.filter(
            ele => ele.DocumentVideoDestination !== null,
          );
          const arr = [...masterData];

          CT_Attchement_PDF = arr.length;
        } else {
          CT_Attchement_PDF = 0;
        }
      }

      CT_Attchement = Number(CT_Attchement_PDF) + Number(CT_Attchement_Image);
    } else {
      CT_Attchement = 0;
    }
  };

  /*Work Order Customer History */
  const loadCustomerHistory = async () => {
    const params = {
      ClientContractId: work_order_item.ClientContractId,
    };

    ZConsole('calling CustomerHistory api');
    const response = await apiGetCustomerHistory(params);

    if (
      response &&
      response.Status === '1' &&
      response.CustomerHistory[0]?.GetCustomerHistory
    ) {
      const arr = response.CustomerHistory[0].GetCustomerHistory;
      if (arr) {
        setRawCustHistory(response.CustomerHistory[0].GetCustomerHistory);
        //Count
        CT_CHistory = response.CustomerHistory[0].GetCustomerHistory.length;
      }
    } else {
      CT_CHistory = 0;
      setRawCustHistory([]);
    }

    loadWorkOrderHistory();
  };

  /* Work Order History */
  const loadWorkOrderHistory = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
    };
    ZConsole('calling WorkOrderHistory api');
    const response = await apiGetWOHistory(params);

    if (
      response &&
      response.Status === '1' &&
      response.WorkOrders[0]?.WorkOrderHistory?.length
    ) {
      const arr = response.WorkOrders[0]?.WorkOrderHistory;

      if (arr) {
        //Count
        CT_WOHistory = response.WorkOrders[0]?.WorkOrderHistory.length;
        ZConsole(
          'Count WorkOrderHistory ',
          response.WorkOrders[0].WorkOrderHistory.length,
        );

        var WOH_Size = response.WorkOrders[0].WorkOrderHistory;
        var cnt = WOH_Size.length + 1;
        let WOHistoryList = [];
        for (let i = 0; i < WOH_Size.length; i++) {
          cnt = cnt - 1;
          let Desc = WOH_Size[i].Desc;
          let StaffName = WOH_Size[i].StaffName;
          let Status = WOH_Size[i].Status;
          let Statustime = WOH_Size[i].Statustime;
          let Count = cnt;
          WOHistoryList.push({
            Desc: Desc,
            StaffName: StaffName,
            Status: Status,
            Statustime: Statustime,
            Count: Count,
          });
        }
        setHistory(WOHistoryList);
      }
    } else {
      CT_WOHistory = 0;
      setHistory([]);
    }

    await loadNotes();
  };

  /* {
  "GetWorkorderNotesLists": [
    {
      "GetWorkorderNotesList": [
        {
          "Description": "Welcome",
          "EntryDate": "11/30/2023 10:17:41 AM",
          "UserName": "Tanvir",
          "NoteType": "Customer Suggest"
        }
      ]
    }
  ]
} */
  /* Work Order Notes */
  const loadNotes = async () => {
    const params = {
      WorkorderId: work_order_item.WOId,
    };

    ZConsole('calling Notes api');
    const response = await apiGetWONotesList(params);
    if (response?.GetWorkorderNotesLists[0]?.GetWorkorderNotesList?.length) {
      const arr = response?.GetWorkorderNotesLists[0]?.GetWorkorderNotesList;
      CT_Notes =
        response?.GetWorkorderNotesLists[0]?.GetWorkorderNotesList?.length;
      setRawNotes(arr);
      ZConsole(arr);
      ZConsole('Count Notes ', arr.length);
    } else {
      CT_Notes = 0;
      setRawNotes([]);
    }

    await loadWOViewTeam();
  };

  /* Work Order Team Count */
  const loadWOViewTeam = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    ZConsole('calling View Team api');
    const response = await apiGetViewTeamMemberWO(params);

    if (
      response &&
      response.Status === '1' &&
      response.ViewTeamMemberWO[0]?.ViewTeamMembers?.length
    ) {
      const arr = response.ViewTeamMemberWO[0]?.ViewTeamMembers;
      if (arr) {
        //Count
        WOVM_count = response.ViewTeamMemberWO[0].ViewTeamMembers.length;
        // ZConsole(response.ViewTeamMemberWO[0].ViewTeamMembers)
        ZConsole('View Team ', WOVM_count);
      }
    } else {
      WOVM_count = 0;
    }

    await loadMateralBooking();
  };

  /* Work Order PTW Count */
  const loadPTW = async () => {
    const params = {
      WorkorderId: work_order_item.WOId,
    };

    ZConsole('calling PTW api');
    const response = await apiPTWListByWorkorderId(params);
    if (response && response.PTWTypes?.PTWTypeList?.length) {
      const arr = response.PTWTypes[0]?.PTWTypeList;
      if (arr) {
        CT_PTW = response.PTWTypes[0].PTWTypeList.length;

        ZConsole('CT_PTW ', CT_PTW);
      }
    } else {
      CT_PTW = 0;
    }
    ZConsole('PTW response ', response);
  };

  const UpdateMaterialBooking = cnt => {
    ZConsole('Material Count ', cnt);
    setMaterialBooking(materialBooking + cnt);

    CT_Booked = CT_Booked + cnt;
    UpdateCount();
  };

  const UpdateMB = cnt => {
    ZConsole('Material Count ', cnt);
    setMaterialBooking(cnt);

    CT_Booked = cnt;
    UpdateCount();
  };

  const UpdateMaterialReqBooking = cnt => {
    ZConsole('Material Reqest Count ', cnt);

    CT_Estimate = CT_Estimate + cnt;
    UpdateCount();
  };

  const UpdateStatus = cnt => {
    WOStatus = '2';
    work_order_item.StatusId = cnt;
    work_order_item.Status = 'Work Started';

    ZConsole('Updated Status WOStatus', WOStatus);
    ZConsole('Updated Status cnt', cnt);
    ZConsole('Updated Status', work_order_item.Status);

    setcurrentStatus('Work Started');

    if (cnt === '17') {
      setisStatus(false);
      setisTask(false);
      if (offline) {
        OfflineReloadTask();
      } else {
        loadTask();
      }
    }
  };

  const Initial_UpdateStatus = cnt => {
    // 402 - Trip Started
    // 3 - Site Attended
    // 2 - Assigned
    /* 
        if (work_order_item.StatusId === '402') {
          setShowSiteAttend(!showSiteAttend)
          Initial_UpdateStatus('402')
        } else {
          setShowTripStart(!showTripStart)
          Initial_UpdateStatus('2')
        }
     */

    if (cnt === '402') {
      work_order_item.StatusId = '402';
      work_order_item.Status = 'Trip Started';
      ZConsole('Updated Status cnt', cnt);
      ZConsole('Updated Status Id', work_order_item.StatusId);
      ZConsole('Updated Status', work_order_item.Status);
      setcurrentStatus('Trip Started');

      setShowTripStart(!showTripStart);
    } else if (cnt === '3') {
      work_order_item.StatusId = '3';
      work_order_item.Status = 'Site Attended';

      ZConsole('Updated Status cnt', cnt);
      ZConsole('Updated Status Id', work_order_item.StatusId);
      ZConsole('Updated Status', work_order_item.Status);

      setcurrentStatus('Site Attended');
      setShowSiteAttend(!showSiteAttend);
    }
  };

  const UpdatAttachmentCount = cnt => {
    ZConsole('Attchment Count ', cnt);
    CT_Attchement = CT_Attchement + cnt;
    UpdateCount();
  };

  const UpdatePhotoCount = cnt => {
    ZConsole('Photo Count ', cnt);

    CT_Photo = CT_Photo + cnt;
    CT_Attchement = CT_Attchement + cnt;
    UpdateCount();
  };

  const UpdateNotesCount = cnt => {
    ZConsole('Notes Count ', cnt);

    CT_Notes = CT_Notes + cnt;
    CT_WOHistory = CT_WOHistory + cnt;
    UpdateCount();
  };

  /* Work Order Material Booking for both Booking and Esitmation */
  const loadMateralBooking = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    ZConsole('calling Material Booking api');
    const response = await apiGetMaterialBookingListByWOId(params);

    if (response && response.Status === '1') {
      const arr = response?.StockRequest;
      if (arr) {
        ZConsole('Inside Array');
        var stocks = response.StockRequest;

        let booking = [];
        let estimate = [];

        // Material booking
        const booking_filtered = stocks.filter(ele => {
          return ele.VoucherId === '30' || ele.VoucherId === '40';
        });

        // Material Estimate
        const estimate_filtered = stocks.filter(ele => {
          return ele.VoucherId === '80' || ele.VoucherId === '99';
        });

        ZConsole('Count Booking ', booking_filtered.length);
        ZConsole('Count Estimate ', estimate_filtered.length);
        //Count
        CT_Booked = booking_filtered.length;
        CT_Estimate = estimate_filtered.length;

        setMaterialBooking(booking_filtered.length);
        setMaterialReqBooking(estimate_filtered.length);
      }
    } else {
      CT_Booked = 0;
      CT_Estimate = 0;
      setMaterialBooking([]);
      setMaterialReqBooking([]);
    }
    await loadTask();
    await loadPTW();
    await loadWOAttachment();
    await loadAssetHistory();
    /*   if (Zbox.WorkOrder === 'PPM') {
      await loadTask()
    } else {
      ZCommon.ShowLoading(false)
    } */

    await UpdateCount();
  };

  const loadAssetHistory = async () => {
    const params = {
      AssetId: work_order_item.AssetId,
    };

    const response_RM = await apiAssetRMWOHistory(params);

    if (response_RM.WorkOrders[0]?.WorkOrderHistory?.length) {
      CT_Asset_RM = response_RM.WorkOrders[0].WorkOrderHistory.length;
    } else {
      CT_Asset_RM = 0;
    }

    const response_PPM = await apiAssetPPMWOHistory(params);
    if (response_PPM.WorkOrders[0]?.PPMWorkOrderHistory?.length) {
      CT_Asset_PPM = response_PPM.WorkOrders[0].PPMWorkOrderHistory.length;
    } else {
      CT_Asset_PPM = 0;
    }

    CT_AssetHistory = Number(CT_Asset_RM) + Number(CT_Asset_PPM);
  };
  const UpdateCount = async () => {
    /* Config.userInfo.IsAIAssistance === "False"
      ? UpdateCountFalse()
      : UpdateCountTrue(); */

    if (offline) {
      await UpdateCountStatice();
      await loadActionMeunStatic();
    } else {
      if (Config.IsAdditionalMenu) {
        await UpdateCountDynamic();
      } else {
        await UpdateCountStatice();
        await loadActionMeunStatic();
      }
    }
  };

  const UpdateCountDynamic = async () => {
    //Config.userInfo.IsAIAssistance === 'False' ? UpdateCountFalse() : UpdateCountTrue();
    const arr = [...rawdataAddtionInfo];
    var arr2 = [];

    Config.userInfo.IsAIAssistance === 'False'
      ? (arr2 = arr.filter(item => item.Category !== 'Get AI Assistant'))
      : (arr2 = arr);

    const arrayAddtion = arr2.map(item => {
      if (item.Id === '1') {
        return { ...item, count: CT_Photo };
      } else if (item.Id === '2') {
        return { ...item, count: CT_Notes };
      } else if (item.Id === '3') {
        return { ...item, count: CT_Attchement };
      } else if (item.Id === '5') {
        return { ...item, count: CT_PTW };
      } else if (item.Id === '6') {
        return { ...item, count: CT_WOHistory };
      } else if (item.Id === '7') {
        return { ...item, count: CT_Booked };
      } else if (item.Id === '8') {
        return { ...item, count: CT_Estimate };
      } else if (item.Id === '9') {
        return { ...item, count: CT_CHistory };
      } else if (item.Id === '10') {
        return { ...item, count: CT_AssetHistory };
      } else if (item.Id === '15') {
        return { ...item, count: CT_WorkOrderStaff };
      } else {
        return item;
      }
    });

    ZConsole('Update Count Dynamic ', JSON.stringify(arrayAddtion));
    setRawdataAddtionInfo(arrayAddtion);
  };

  const loadActionMeunStatic = async () => {
    if (item_from === '1') {
      if (
        work_order_item.StatusId === '17' ||
        work_order_item.StatusId === '3'
      ) {
        setActionArrayItem(arrayActions);
        ZConsole('Update Count Statice 1 ', JSON.stringify(arrayActions));
      } else {
        setisTask(false);
        setActionArrayItem(arrayActionsView);
        ZConsole('Update Count Statice 2  ', JSON.stringify(arrayActionsView));
      }
    } else {
      setActionArrayItem(arrayActions);
      ZConsole('Update Count Statice 3 ', JSON.stringify(arrayActions));
    }
  };

  const UpdateCountStatice = async () => {
    const arr = [...rawdataAddtion];
    var arr2 = [];

    Config.userInfo.IsAIAssistance === 'False'
      ? (arr2 = arr.filter(item => item.Category !== 'Get AI Assistant'))
      : (arr2 = arr);

    const arrayAddtion = arr2.map(item => {
      if (item.Id === '1') {
        return { ...item, count: CT_Photo };
      } else if (item.Id === '2') {
        return { ...item, count: CT_Notes };
      } else if (item.Id === '3') {
        return { ...item, count: CT_Attchement };
      } else if (item.Id === '5') {
        return { ...item, count: CT_PTW };
      } else if (item.Id === '6') {
        return { ...item, count: CT_WOHistory };
      } else if (item.Id === '7') {
        return { ...item, count: CT_Booked };
      } else if (item.Id === '8') {
        return { ...item, count: CT_Estimate };
      } else if (item.Id === '9') {
        return { ...item, count: CT_CHistory };
      } else if (item.Id === '10') {
        return { ...item, count: CT_AssetHistory };
      } else if (item.Id === '15') {
        return { ...item, count: CT_WorkOrderStaff };
      } else {
        return item;
      }
    });

    ZConsole('Update Count Statice Addtional ', JSON.stringify(arrayAddtion));
    setRawdataAddtionInfo(arrayAddtion);
  };

  /* ----------------------- */
  // OLD Addtional Information
  const UpdateCountFalse = async () => {
    const arrayAddtion = rawdataAddtion1.map(item => {
      if (item.id === 1) {
        return { ...item, count: CT_Photo };
      } else if (item.id === 2) {
        return { ...item, count: CT_Notes };
      } else if (item.id === 3) {
        return { ...item, count: CT_WOHistory };
      } else if (item.id === 4) {
        return { ...item, count: CT_Booked };
      } else if (item.id === 5) {
        return { ...item, count: CT_Estimate };
      } else if (item.id === 6) {
        return { ...item, count: CT_CHistory };
      } else if (item.id === 7) {
        return { ...item, count: CT_PTW };
      } else if (item.id === 9) {
        return { ...item, count: CT_Attchement };
      } else if (item.id === 10) {
        return { ...item, count: CT_AssetHistory };
      } else {
        return item;
      }
    });

    ZConsole('New Array ', arrayAddtion);

    setRawdataAddtionInfo(arrayAddtion);
  };

  const UpdateCountTrue = async () => {
    const arrayAddtion = rawdataAddtion.map(item => {
      if (item.id === 1) {
        return { ...item, count: CT_Photo };
      } else if (item.id === 2) {
        return { ...item, count: CT_Notes };
      } else if (item.id === 3) {
        return { ...item, count: CT_WOHistory };
      } else if (item.id === 4) {
        return { ...item, count: CT_Booked };
      } else if (item.id === 5) {
        return { ...item, count: CT_Estimate };
      } else if (item.id === 6) {
        return { ...item, count: CT_CHistory };
      } else if (item.id === 7) {
        return { ...item, count: CT_PTW };
      } else if (item.id === 9) {
        return { ...item, count: CT_Attchement };
      } else if (item.id === 10) {
        return { ...item, count: CT_AssetHistory };
      } else {
        return item;
      }
    });

    ZConsole('New Array ', arrayAddtion);

    setRawdataAddtionInfo(arrayAddtion);
  };

  /* ----------------------- */

  /* Additional Informations */
  const loadAdditionalDetails = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    ZConsole('calling Additional api');
    const response = await apiAdditionalDetails(params);
    if (
      response &&
      response.Status === '1' &&
      response?.AdditionalDetails?.length
    ) {
      const arr = response?.AdditionalDetails;

      var arr2 = [];

      Config.userInfo.IsAIAssistance === 'False'
        ? (arr2 = arr.filter(item => item.Category !== 'Get AI Assistant'))
        : (arr2 = response?.AdditionalDetails);

      const arrayAddtion = arr2.map(item => {
        if (item.Id === '1') {
          return { ...item, count: CT_Photo };
        } else if (item.Id === '2') {
          return { ...item, count: CT_Notes };
        } else if (item.Id === '3') {
          return { ...item, count: CT_Attchement };
        } else if (item.Id === '5') {
          return { ...item, count: CT_PTW };
        } else if (item.Id === '6') {
          return { ...item, count: CT_WOHistory };
        } else if (item.Id === '7') {
          return { ...item, count: CT_Booked };
        } else if (item.Id === '8') {
          return { ...item, count: CT_Estimate };
        } else if (item.Id === '9') {
          return { ...item, count: CT_CHistory };
        } else if (item.Id === '10') {
          return { ...item, count: CT_AssetHistory };
        } else if (item.Id === '15') {
          return { ...item, count: CT_WorkOrderStaff };
        } else {
          return item;
        }
      });

      ZConsole(
        'Updated Array loadAdditionalDetails ',
        JSON.stringify(arrayAddtion),
      );
      setRawdataAddtionInfo(arrayAddtion);
    }
  };
  /* Action Menu Details */
  const loadActionMenuDetails = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    ZConsole('calling Additional api');
    const response = await apiActionMenuDetails(params);
    if (
      response &&
      response.Status === '1' &&
      response?.ActionMenuDetails?.length
    ) {
      const arr = response?.ActionMenuDetails;
      const arrayActionMenu = arr.map(item => {
        if (item.Id === '1') {
          //Create New Child Workorder
          return { ...item, offline: offline ? true : false };
        } else if (item.Id === '2') {
          //Create New Other Workorder
          return { ...item, offline: offline ? true : false };
        } else if (item.Id === '3') {
          //Add Photo /Video
          return { ...item, offline: false };
        } else if (item.Id === '4') {
          //Change Status
          return { ...item, offline: false };
        } else if (item.Id === '5') {
          // Add/Remove Member
          return { ...item, offline: offline ? true : false };
        } else if (item.Id === '6') {
          //View Assets
          return { ...item, offline: offline ? true : false };
        } else if (item.Id === '7') {
          //Add Notes
          return { ...item, offline: offline ? true : false };
        } else if (item.Id === '8') {
          //Book New Material
          return { ...item, offline: offline ? true : false };
        } else if (item.Id === '9') {
          //Book Material Request
          return { ...item, offline: offline ? true : false };
        } else if (item.Id === '10') {
          //View Invoice
          return { ...item, offline: offline ? true : false };
        } else if (item.Id === '15') {
          //Workorder Staff
          return { ...item, offline: offline ? true : false };
        } else {
          return item;
        }
      });

      if (item_from === '1') {
        if (
          work_order_item.StatusId === '17' ||
          work_order_item.StatusId === '3'
        ) {
          setActionArrayItem(arrayActionMenu);
        } else {
          setisTask(false);
          const newArray = arrayActionMenu.filter(
            item => item.Id !== '4' && item.Id !== '5',
          );
          setActionArrayItem(newArray);
        }
      } else {
        setActionArrayItem(arrayActionMenu);
      }
    }
  };

  /* Work Order Notes */
  const loadTask = async () => {
    taskCompleteCount = 0;
    taskAllcount = 0;
    TaskIds = 0;
    LOV_Id = 0;
    const params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: '0',
    };

    ZConsole('calling Task Line api');
    const response = await apiPPMTask(params);

    if (
      response &&
      response.Status === '1' &&
      response.WorkOrders[0]?.PPMPendingWorkOrderView?.length
    ) {
      const WOTask2 = response.WorkOrders[0]?.PPMPendingWorkOrderView;
      if (WOTask2) {
        setnoData(false);
        const WOTask = response.WorkOrders[0]?.PPMPendingWorkOrderView;
        /* Work Order description */
        WODescription = WOTask[0].WorkDescription;

        /* Work Order Total count */
        taskAllcount = WOTask.length;
        ZConsole('All count', taskAllcount);
        taskCompleteCount = 0;

        const obj = {},
          obj2 = {};
        const set_new_task_lines = WOTask.map(ele => {
          obj[ele.Id] = '';
          if (ele.LOV && ele.LOV.length) {
            const selectedLovObj = ele.LOV.find(
              lov => lov.SelectedStatus === '1',
            );
            if (selectedLovObj) {
              obj[ele.Id] = selectedLovObj.LovDesc;
            }
          }

          if (ele.PPMTaskTypeId === '7' && ele.LOV && ele.LOV.length) {
            ele.LOV.forEach(ele3 => {
              if (ele3.SelectedStatus === '1')
                obj2[ele.Id]
                  ? (obj2[ele.Id][ele3.LovId] = true)
                  : (obj2[ele.Id] = { [ele3.LovId]: true });
            });
          }

          return {
            ...ele,
            Photo: ele.Photo ? ele.Photo : [],
            taskName:
              ele.PPMTaskTypeId === '1'
                ? 'P'
                : ele.PPMTaskTypeId === '2'
                ? 'M'
                : ele.PPMTaskTypeId === '3'
                ? 'R'
                : ele.PPMTaskTypeId === '4'
                ? 'C'
                : 'R',
            taskColor:
              ele.PPMTaskTypeId === '1'
                ? colors.task_1
                : ele.PPMTaskTypeId === '2'
                ? colors.task_2
                : ele.PPMTaskTypeId === '3'
                ? colors.task_3
                : ele.PPMTaskTypeId === '4'
                ? colors.task_2
                : colors.task_3,
          };
        });
        setSelectedValues(obj);
        setselectedLOV(obj2);
        setTaskLines(set_new_task_lines);
        WOTask.forEach(item => {
          item.IsCompleted === 'True' ? taskCompleteCount++ : '';
        });
        //ZConsole("Task List ", WOTask);
      }
    } else {
      setisTask(true);
      ZConsole('work_order_item.StatusId setisStatus(true) 5');
    }

    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    // await loadWOPhoto()
    await loadWODetailsCount();
  };

  const loadOfflinePageData = async () => {
    ZCommon.ShowLoading(true);

    /* Photos */
    ZConsole('fetchLocalPhoto  ');

    var arrPhoto = [];

    var arr = fetchLocalPhoto(work_order_item.WOId);

    if (arr && arr.length) {
      arr = arr.map(ele => {
        return { ...ele, IsExit: 1, Uri: '' };
      });

      arrPhoto = [...arr];
    }

    const obj = fetchEditingPhoto2(work_order_item.WOId);
    if (obj && obj.imgList.length) {
      const arr2 = obj.imgList.map(ele => {
        return { ...ele, IsExit: 0, Uri: ele.uri };
      });
      arrPhoto = [...arrPhoto, ...arr2];
    }

    const obj1 = fetchEditingPhoto(work_order_item.WOId);

    if (obj1 && obj1.imgList.length) {
      const arr3 = obj1.imgList.map(ele => {
        return { ...ele, IsExit: 0, Uri: ele.uri };
      });
      arrPhoto = [...arrPhoto, ...arr3];
    }

    if (arrPhoto.length) {
      CT_Photo = arrPhoto.length;
      setRawdataImg(arrPhoto);
    } else {
      CT_Photo = 0;
      setRawdataImg([]);
    }

    /* Customer History */
    ZConsole('fetchLocalWOMeta1  CustomerHistory');
    var arrCH = fetchLocalWOMeta1(
      'CustomerHistory',
      'ClientContractId',
      work_order_item.ClientContractId,
    );
    if (arrCH) {
      ZConsole('CustomerHistory loading from offline');
      setRawCustHistory(arrCH);
      CT_CHistory = arrCH.length;
    } else {
      CT_CHistory = 0;
      setRawCustHistory([]);
    }

    /* Work Order History */
    ZConsole('fetchLocalWOMeta1  WorkOrderHistory');
    var arrWH = fetchLocalWOMeta1(
      'WorkOrderHistory',
      'workorderid',
      work_order_item.WOId,
    );
    if (arrWH) {
      CT_WOHistory = arrWH.length;

      var WOH_Size = arrWH;
      var cnt = WOH_Size.length + 1;
      let WOHistoryList = [];
      for (let i = 0; i < WOH_Size.length; i++) {
        cnt = cnt - 1;
        let Desc = WOH_Size[i].Desc;
        let StaffName = WOH_Size[i].StaffName;
        let Status = WOH_Size[i].Status;
        let Statustime = WOH_Size[i].Statustime;
        let Count = cnt;
        WOHistoryList.push({
          Desc: Desc,
          StaffName: StaffName,
          Status: Status,
          Statustime: Statustime,
          Count: Count,
        });
      }
      setHistory(WOHistoryList);
    } else {
      CT_WOHistory = 0;
      setHistory([]);
    }

    /* Notes */
    ZConsole('fetchLocalWOMeta1  NotesList');
    const arrNotes = fetchLocalWOMeta1(
      'NotesList',
      'WOId',
      work_order_item.WOId,
    );
    if (arrNotes) {
      CT_Notes = arrNotes.length;
      setRawNotes(arrNotes);
      ZConsole('NotesList loading from offline');
    } else {
      CT_Notes = 0;
      setRawNotes([]);
    }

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

      // Material Estimate
      const estimate_filtered = stocks.filter(ele => {
        return ele.VoucherId === '80' || ele.VoucherId === '99';
      });

      ZConsole('Count Booking ', booking_filtered.length);
      ZConsole('Count Estimate ', estimate_filtered.length);
      //Count
      CT_Booked = booking_filtered.length;
      CT_Estimate = estimate_filtered.length;

      setMaterialBooking(booking_filtered.length);
      setMaterialReqBooking(estimate_filtered.length);
    } else {
      CT_Booked = 0;
      CT_Estimate = 0;
      setMaterialBooking([]);
      setMaterialReqBooking([]);
    }

    /* Task Line */
    ZConsole('fetchLocalWOMeta1  Taskline');
    const arrTask = fetchLocalWOMeta1('Taskline', 'WOId', work_order_item.WOId);
    ZConsole('fetchLocalWOMeta1  Taskline Array ', JSON.stringify(arrTask));
    if (arrTask) {
      setnoData(false);
      const WOTask = arrTask;

      WODescription = WOTask[0].WorkDescription;
      taskAllcount = WOTask.length;

      /*
      WOTask.forEach((item) => {
        item.IsCompleted === "True" ? taskCompleteCount++ : "";
      });*/

      const obj = {},
        obj2 = {};

      arr = WOTask.map(ele => {
        obj[ele.Id] = '';
        if (ele.LOV && ele.LOV.length) {
          const selectedLovObj = ele.LOV.find(
            lov => lov.SelectedStatus === '1',
          );
          if (selectedLovObj) {
            obj[ele.Id] = selectedLovObj.LovDesc;
          }
        }

        if (ele.PPMTaskTypeId === '7' && ele.LOV && ele.LOV.length) {
          ele.LOV.forEach(ele3 => {
            if (ele3.SelectedStatus === '1')
              obj2[ele.Id]
                ? (obj2[ele.Id][ele3.LovId] = true)
                : (obj2[ele.Id] = { [ele3.LovId]: true });
          });
        }

        return {
          ...ele,
          Photo: ele.Photo ? ele.Photo : [],
          taskName:
            ele.PPMTaskTypeId === '1'
              ? 'P'
              : ele.PPMTaskTypeId === '2'
              ? 'M'
              : ele.PPMTaskTypeId === '3'
              ? 'R'
              : ele.PPMTaskTypeId === '4'
              ? 'C'
              : 'R',
          taskColor:
            ele.PPMTaskTypeId === '1'
              ? colors.task_1
              : ele.PPMTaskTypeId === '2'
              ? colors.task_2
              : ele.PPMTaskTypeId === '3'
              ? colors.task_3
              : ele.PPMTaskTypeId === '4'
              ? colors.task_2
              : colors.task_3,
        };
      });

      const arr2 = fetchEditingTask(work_order_item.WOId);

      ZConsole('fetchEditingTask  Array Before ', JSON.stringify(arr2));

      if (arr2 && arr2.length) {
        arr2.forEach(task => {
          const tsObj = arr.find(ele => ele.Id === task.taskParams.woTaskId);

          /* 
          PPMTaskTypeId 1 --> IsCompleted True or False ( Done and Not Done )[Check Box --> Completed]
          PPMTaskTypeId 2 --> Reading update with reading
          PPMTaskTypeId 3 --> LOVDesc Done , Not Done[Radio Button] --> working
          PPMTaskTypeId 4 --> Reading update with reading 
          PPMTaskTypeId 7 --> Mutiple checkbox
          */

          /*  item.PPMTaskTypeId === '2' || '4' ? item.Reading :
              item.PPMTaskTypeId === '3' ? item.LovDesc
                : item.PPMTaskTypeId === '1' ?
                  item.IsCompleted === 'True' ? 'Completed' : '' : ''
             */

          if (tsObj) {
            ZConsole('tsObj Inside ', JSON.stringify(tsObj));
            ZConsole('tsObj taskParams  ', JSON.stringify(task.taskParams));
            if (tsObj.PPMTaskTypeId === '2' || tsObj.PPMTaskTypeId === '4') {
              tsObj.Reading = task.taskParams.Reading;
            }

            if (tsObj.PPMTaskTypeId === '1') {
              tsObj.IsCompleted = task.taskParams.IsCompleted;
            }

            if (task?.imgList && task.imgList?.length) {
              tsObj.Photo = task.imgList;
            }

            obj[tsObj.Id] = '';
            const selectedLovObj = tsObj.LOV.find(
              ele => ele.LovId === task.taskParams.LOVResultId,
            );
            if (selectedLovObj && selectedLovObj.LovDesc) {
              obj[tsObj.Id] = selectedLovObj.LovDesc;
              tsObj.IsCompleted = 'True';
              tsObj.LOVDesc = selectedLovObj.LovDesc;
            }

            if (tsObj.PPMTaskTypeId === '7' && tsObj.LOV && tsObj.LOV.length) {
              const resIds = task.taskParams.LovResultIds.split(',');
              tsObj.LOV.forEach(ele3 => {
                obj2[tsObj.Id]
                  ? (obj2[tsObj.Id][ele3.LovId] = resIds.includes(ele3.LovId))
                  : (obj2[tsObj.Id] = {
                      [ele3.LovId]: resIds.includes(ele3.LovId),
                    });
              });
            }

            ZConsole('tsObj LOV ', JSON.stringify(tsObj));
          }
        });
      }

      taskCompleteCount = arr.filter(
        item => item.IsCompleted === 'True',
      ).length;

      ZConsole('fetchEditingTask Array Updated ', JSON.stringify(arr2));

      setSelectedValues(obj);
      setselectedLOV(obj2);
      setTaskLines(arr);
      taskLinesArr2 = [...arr];

      ZConsole('Taskline loading from offline');
    } else {
      setisTask(true);
      ZConsole('work_order_item.StatusId setisStatus(true) 4');
    }

    // need to check in offline
    //apiPTWListByWorkorderId

    //Over Count
    await UpdateCount();

    ZCommon.ShowLoading(false);
  };

  // ---------------------------

  const CommonDataCollections = () => {
    DateAndTime = moment().format('yyyy-MM-DD hh:mm:ss');

    DelayTimeMinutes = Number(work_order_item.DelayTimeMinutes);
    DelayTime = Number(work_order_item.DelayTime);

    CNResponse = Number(work_order_item.customerNoResTime);

    if (work_order_item.StatusId === '402') {
      if (DelayTimeMinutes) {
        if (DelayTime > DelayTimeMinutes) {
          ZConsole('Delay false and updated');
          updateItem2(6, false);
          DelayUpdated();
        } else {
          ZConsole('Delay true');
          updateItem2(6, true);
        }
      } else {
        ZConsole('Delay else part');
        updateItem2(6, false);
      }

      if (work_order_item.customerNoResTime) {
        if (CNResponse > 10) {
          updateItem2(4, true);
          updateItem2(5, true);
          updateItem2(3, false);
        } else if (CNResponse > -1) {
          updateItem2(4, true);
          updateItem2(5, true);
          updateItem2(3, true);
        }
      } else {
        ZConsole('CNResponse Empty String');
        updateItem2(4, false);
        updateItem2(5, false);
        updateItem2(3, false);
      }
    }
  };

  const updateItem2 = (itemId, setDisable) => {
    const updatedItems = [...radioSiteAttend];
    const index = updatedItems.findIndex(item => item.id === itemId);

    ZConsole('Find Index ', itemId, ' index', index);

    updatedItems[index].disable = setDisable;

    if (itemId === 3) {
      ZConsole('index for CNR ', index);

      if (work_order_item.customerNoResTime) {
        if (CNResponse > 10) {
          updatedItems.splice(3, 1);
        }
      } else {
        ZConsole('CNResponse Empty String');
        updatedItems.splice(index, 1);
      }
    }

    if (itemId === 4) {
      setDisable ? updatedItems.splice(index, 1) : null;
    }

    setRadioSiteAttended(updatedItems);
  };

  //Checking the Delay
  const delayChecking = () => {
    ZConsole('DelayTime Minutes delayChecking ', DelayTime, DelayTimeMinutes);

    if (DelayTime >= DelayTimeMinutes) {
      DelayUpdated();
      return delayEnable();
    } else {
      return delayDisable();
    }
  };
  /* Customer Deferred Updated */
  const CustomerDeferredUpdate = async () => {
    if (Object.keys(delayRemarks).length == 0) {
      ZCommon.ShowSnack('Please fill reason !');

      return;
    }
    ZConsole('Customer Deferred Data Remarks ', delayRemarks);

    ZCommon.ShowLoading(true);

    Status_params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: '910',

      StaffId: '0',
      MobileNumber: Config.userInfo.MobileNumber,
      StatusTime: DateAndTime,

      Notes: !isNullOrEmpty(delayRemarks)
        ? delayRemarks.replace(/\n/g, ' ')
        : delayRemarks,
      Latitude: Config.latitude,
      Longitude: Config.longitude,

      SignatureHold: '0',
      ServiceReportRequested: '0',
      ServiceReportEmailId: '',

      Rating: '',
      Remarks: 'Customer deferred, will revert',
      AppVersion: Config.AppVersion,

      ExtendDate: '',
      DurationTime: '',
      HoldReasonId: '',

      causeID: '0',
      ResolutionID: '0',
      rootCauseRemark: '',
      ResolutionRemark: '',
      SelfHoldDate: '',
      SelfHoldEndDate: '',
      ReviewedBy: '0',
    };

    ZConsole('Customer Deferred Params ', Status_params);

    const response_status = await apiSaveStatusChange(Status_params);
    ZConsole(
      'Updated Status Change Response  ',
      JSON.stringify(response_status),
    );
    if (
      response_status &&
      response_status?.MRRequestStatus === 'true' &&
      response_status?.Status === 'true'
    ) {
      setSelected('');
      setdelayRemarks('');
      setShowSecurity(!showSecurity);
      ZCommon.ShowSnack('Status Updated');
      props.navigation.pop();
    }

    ZCommon.ShowLoading(false);
  };

  /* Security Access Updated */
  const SecurityAccessUpdate = async () => {
    if (Object.keys(delayRemarks).length == 0) {
      ZCommon.ShowSnack('Please fill reason !');

      return;
    }
    ZConsole('Security Data Remarks ', delayRemarks);

    ZCommon.ShowLoading(true);
    ZConsole('calling Security api');
    const params = {
      WorkOrderId: work_order_item.WOId,
      Reason: !isNullOrEmpty(delayRemarks)
        ? delayRemarks.replace(/\n/g, ' ')
        : delayRemarks,
    };
    ZConsole('Security Data ', params);
    const response = await apiWorkOrderRegret(params);

    ZConsole(JSON.stringify(response));
    if (response && response.WorkOrderRegretDet.Status === 'true') {
      ZConsole(
        'Your workorder has been regretted and unassigned from your queue!!',
      );

      ///*********************************** */
      // props.navigation.pop();

      Status_params = {
        WorkOrderId: work_order_item.WOId,
        StatusId: '6',

        StaffId: '0',
        MobileNumber: Config.userInfo.MobileNumber,
        StatusTime: DateAndTime,

        Notes: !isNullOrEmpty(delayRemarks)
          ? delayRemarks.replace(/\n/g, ' ')
          : delayRemarks,
        Latitude: Config.latitude,
        Longitude: Config.longitude,

        SignatureHold: '0',
        ServiceReportRequested: '0',
        ServiceReportEmailId: '',

        Rating: '',
        Remarks: 'Security Access Issues',
        AppVersion: Config.AppVersion,

        ExtendDate: '',
        DurationTime: '',
        HoldReasonId: '',

        causeID: '0',
        ResolutionID: '0',
        rootCauseRemark: '',
        ResolutionRemark: '',
        SelfHoldDate: '',
        SelfHoldEndDate: '',
        ReviewedBy: '0',
      };

      ZConsole('Customer Unavailable ', Status_params);

      const response_status = await apiSaveStatusChange(Status_params);
      ZConsole(
        'Updated Status Change Response  ',
        JSON.stringify(response_status),
      );
      if (
        response_status &&
        response_status?.MRRequestStatus === 'true' &&
        response_status?.Status === 'true'
      ) {
        setSelected('');
        setdelayRemarks('');
        setShowSecurity(!showSecurity);
        ZCommon.ShowSnack('Status Updated');
        props.navigation.pop();
      }
    }

    ZCommon.ShowLoading(false);
  };

  const delay_ValidationSite = async () => {
    if (delayRemarks.trim().length < 1) {
      ZCommon.ShowSnack('Please fill reason !');
      return;
    }

    ZConsole('Delay Data Remarks ', delayRemarks);
    ZCommon.ShowLoading(true);
    ZConsole('calling Customer Not Responding api');
    const params = {
      WorkOrderId: work_order_item.WOId,
      Remarks: !isNullOrEmpty(delayRemarks)
        ? delayRemarks.replace(/\n/g, ' ')
        : delayRemarks,
    };
    ZConsole('Customer Not Responding Data ', params);
    const response = await apiCustomerNotRespondingNotification(params);
    // {"Result":[{"ResponseStatus":"Success","SessionID":1,"ExpenseSave":{"Id":1510690,"Activity":null,"Expense":null,"Amount":0}}]}
    if (response) {
      if (response && response.Result[0]?.ResponseStatus === 'Success') {
        setdelayRemarks('');
        setShowSecurity(!showSecurity);
        ZCommon.ShowSnack('Saved successfully !');
        ///*********************************** */
        props.navigation.pop();
      }
      ZConsole('Customer Not Responding  Response  ', JSON.stringify(response));
    }
    ZCommon.ShowLoading(false);
  };

  const delay_Validation = async () => {
    if (Object.keys(delayRemarks).length == 0) {
      ZCommon.ShowSnack('Please fill reason !');
      return;
    }

    if (Object.keys(selected).length == 0) {
      ZCommon.ShowSnack('Select Delay time(Minutes)');
      return;
    }

    ZConsole(
      'Delay Data Remarks ',
      delayRemarks + ' Selected Time ' + selected,
    );
    setisDelayed(true);
    ZCommon.ShowLoading(true);
    setTimeout(() => {
      callIsDelayed();
    }, 1000);
  };

  const callIsDelayed = async () => {
    ZConsole('calling WorkOrderDelayNotification api');
    const params = {
      WorkOrderId: work_order_item.WOId,
      DelayMinutes: selected,
      Remarks: !isNullOrEmpty(delayRemarks)
        ? delayRemarks.replace(/\n/g, ' ')
        : delayRemarks,
    };
    ZConsole('WorkOrderDelayNotification Data ', params);
    const response = await apiWorkOrderDelayNotification(params);
    // {"Result":[{"ResponseStatus":"Success","SessionID":1,"ExpenseSave":{"Id":1510690,"Activity":null,"Expense":null,"Amount":0}}]}
    if (response) {
      ZConsole(JSON.stringify(response));
      if (response && response.Result[0]?.ResponseStatus === 'Success') {
        setSelected('');
        setdelayRemarks('');
        setShowDelayed(!showDelayed);
        ZCommon.ShowSnack('Saved successfully !');
        ///*********************************** */
        props.navigation.pop();
      }
      ZConsole(
        'WorkOrder Delay Notification Response  ',
        JSON.stringify(response),
      );
    }
    ZCommon.ShowLoading(false);
  };

  const DelayUpdated = async () => {
    ZConsole('calling Delay Update api');
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    const response = await apiUpdateDelayTimeAsRead(params);
    if (response) {
      ZConsole('Delay Response ', JSON.stringify(response));
    }
  };

  const delayEnable = () => {
    return (
      <View>
        {radioTrip.map((text, index) => {
          const disable =
            offline && text.label === 'Delayed' ? true : text.disable;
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
                value={text.value}
                uncheckedColor={colors.text2}
                color={colors.button}
                disabled={disable}
              />
              <ZText style={{ marginLeft: 5 }} key={index}>
                {text.label}
              </ZText>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  const delayDisable = () => {
    return (
      <View>
        {radioTrip2.map((text, index) => (
          <TouchableOpacity
            key={index}
            disabled={text.disable}
            style={{ alignItems: 'center', flexDirection: 'row' }}
            onPress={() => setValue(text.value)}
          >
            <RadioButton.Android
              value={text.value}
              uncheckedColor={colors.text2}
              color={colors.button}
              disabled={text.disable}
            />
            <Text style={{ marginLeft: 5 }} key={index}>
              {text.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const CheckLatandLong = () => {
    if (
      checkValidString(work_order_item.Latitude) &&
      checkValidString(work_order_item.Longitude)
    ) {
      if (
        isNaN(Number(work_order_item.Latitude)) ||
        isNaN(Number(work_order_item.Longitude))
      ) {
        return false;
      } else {
        return true;
      }
    } else {
      return false;
    }
  };

  const LocationDetails = () => {
    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          // justifyContent: 'space-between',
          //  paddingVertical: 10,
          paddingHorizontal: 15,
        }}
      >
        {CheckLatandLong() ? (
          <View
            style={{
              borderWidth: 1,
              borderColor: 'lightgray',
              // paddingHorizontal: 10,
              // paddingVertical: 10,
              borderRadius: 5,
              // width: '45%',
              backgroundColor: colors.textbackgroundclr,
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
                  latitude: parseFloat(work_order_item.Latitude),
                  longitude: parseFloat(work_order_item.Longitude),
                  latitudeDelta: 0.006,
                  longitudeDelta: 0.006,
                }}
              >
                <Marker
                  coordinate={{
                    latitude: parseFloat(work_order_item.Latitude),
                    longitude: parseFloat(work_order_item.Longitude),
                  }}
                ></Marker>
              </MapView>
            </View>

            <View
              style={{
                paddingHorizontal: 20,
                paddingVertical: 10,
                flexDirection: 'row',
              }}
            >
              <ZText
                style={{
                  fontSize: 14,
                  //color: colors.text1,
                  //width: '70%',
                  flex: 1,
                  marginLeft: 10,
                }}
              >
                Distance:{' '}
                {(work_order_item?.Latitude
                  ? ZDistance(
                      work_order_item.Latitude,
                      work_order_item.Longitude,
                      Config.latitude,
                      Config.longitude,
                      'K',
                    ).toFixed(0)
                  : 'NA') + (work_order_item.Latitude ? ' KM' : ' ')}
              </ZText>
              <TouchableOpacity
                disabled={work_order_item?.Latitude ? false : true}
                onPress={() =>
                  openMap(
                    parseFloat(work_order_item.Latitude),
                    parseFloat(work_order_item.Longitude),
                  )
                }
              >
                <ZText
                  style={{
                    fontSize: 14,
                    color: colors.button,
                    //width: '70%',
                    marginRight: 10,
                  }}
                >
                  View Map
                </ZText>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View
            style={{
              backgroundColor: '#ECEFF1',
              height: (Config.devHeight * 0.4) / 2,
              marginHorizontal: 10,
              width: Config.devWidth,
              borderWidth: 1,
              borderColor: '#D5D9DA',
              // borderRadius: 5,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {/*   <Image
              source={require('../Assets/Images/location_not_found.png')}
            /> */}
            <ZText
              style={{
                fontSize: 14,
                color: '#798489',
                marginVertical: 10,
              }}
            >
              Location not found
            </ZText>
          </View>
        )}
      </View>
    );
  };

  const TripStartWorkOrderNavigation = () => {
    if (Object.keys(value).length == 0) {
      ZCommon.ShowSnack('Please Select Options !');

      return;
    }

    setShowTripStart(!showTripStart);
    ZConsole('Selected Value ', value);
    value === 'yes'
      ? TripStartWorkOrderNavigation2()
      : value === 'no'
      ? ZConsole('Status Change no')
      : value === 'delayed'
      ? setShowDelayed(!showDelayed)
      : null;
  };

  const TripStartWorkOrderNavigation2 = () => {
    value === 'yes'
      ? ZConsole('Status Change yes')
      : value === 'no'
      ? ZConsole('Status Change no')
      : value === 'delayed'
      ? ZConsole('Status Change no')
      : ZConsole('Status Change nothing');

    ZConsole('work_order_item.WOId, ', work_order_item.WOId);
    if (work_order_item.StatusId === '2') {
      strStsId = '1';
    } else {
      strStsId = work_order_item.StatusId;
    }

    const arr2 = ['2', '25', '5', '19'];

    if (arr2.includes(work_order_item.StatusId)) {
      Acknowleged();
    } else if (work_order_item.StatusId === '402') {
      Acknowleged();
    }
  };

  // WorkOrderAcknowledged API Call
  const Acknowleged = async () => {
    ZCommon.ShowLoading(true);
    ZConsole('calling Acknowleged api');
    const params = {
      WorkOrderId: work_order_item.WOId,
    };
    ZConsole('Acknowleged Data ', params);

    if (offline) {
      await insertEditingAcknowledge(work_order_item.WOId, {
        list1Params: params,
      });
      StatusUpdate();
      return;
    }

    const response = await apiAcknowleged(params);
    if (response && response?.Message === 'Success') {
      ZConsole('Acknowleged Response  ', JSON.stringify(response));
      StatusUpdate();
    } else {
      ZCommon.ShowLoading(false);
    }
  };

  // Work Order Status Change API Call

  const StatusUpdate = async () => {
    // 402 - Trip Started
    // 3 - Site Attended
    ZConsole('StatusUpdate', work_order_item.StatusId);

    const arr2 = ['2', '25', '5', '19'];

    if (arr2.includes(work_order_item.StatusId)) {
      Status_params = {
        WorkOrderId: work_order_item.WOId,
        StatusId: '402',

        StaffId: '0',
        MobileNumber: Config.userInfo.MobileNumber,
        StatusTime: DateAndTime,

        Notes: '',
        Latitude: Config.latitude,
        Longitude: Config.longitude,

        SignatureHold: '0',
        ServiceReportRequested: '0',
        ServiceReportEmailId: '',

        Rating: '',
        Remarks: '',
        AppVersion: Config.AppVersion,

        ExtendDate: '',
        DurationTime: '',
        HoldReasonId: '',

        causeID: '0',
        ResolutionID: '0',
        rootCauseRemark: '',
        ResolutionRemark: '',
        SelfHoldDate: '',
        SelfHoldEndDate: '',
        ReviewedBy: '0',
      };
      ZConsole('StatusUpdate Data 1 ', Status_params);
    } else if (work_order_item.StatusId === '402') {
      Status_params = {
        WorkOrderId: work_order_item.WOId,
        StatusId: '3',

        StaffId: '0',
        MobileNumber: Config.userInfo.MobileNumber,
        StatusTime: DateAndTime,

        Notes: '',
        Latitude: Config.latitude,
        Longitude: Config.longitude,

        SignatureHold: '0',
        ServiceReportRequested: '0',
        ServiceReportEmailId: '',

        Rating: '',
        Remarks: '',
        AppVersion: Config.AppVersion,

        ExtendDate: '',
        DurationTime: '',
        HoldReasonId: '',

        causeID: '0',
        ResolutionID: '0',
        rootCauseRemark: '',
        ResolutionRemark: '',
        SelfHoldDate: '',
        SelfHoldEndDate: '',
        ReviewedBy: '0',
      };
      ZConsole('StatusUpdate Data 2 ', Status_params);
    }

    //   setLoading(true)
    ZCommon.ShowLoading(true);
    ZConsole('calling Updated Status api');
    //{"Error":null,"MRRequest":{"Status":"true"},"Message":"Success","Status":"true"}

    if (offline) {
      var sts1 = '';

      if (Status_params.StatusId === '3') sts1 = 'Site Attended';
      else if (Status_params.StatusId === '402') sts1 = 'Trip Started';

      Status_params.Status = sts1;
      Status_params.savedInServerStatus = false;
      insertEditingWorkOrderList(Status_params);

      /*   const obj2 = {
          WorkOrderId: work_order_item.WOId,
          StatusId: Status_params.StatusId,
          Status: sts1,
        }
        UpdateStatusLocal(obj2) */

      setValue('');

      // 402 - Trip Started
      // 3 - Site Attended
      // 2 - Assigned

      Initial_UpdateStatus(Status_params.StatusId);

      /*  if (work_order_item.StatusId === '402') {
         setShowSiteAttend(!showSiteAttend)
         Initial_UpdateStatus('402')
       } else {
         setShowTripStart(!showTripStart)
         Initial_UpdateStatus('2')
       } */
      ZCommon.ShowLoading(false);
      return;
    }

    const response = await apiSaveStatusChange(Status_params);

    ZConsole('Updated Status Change Response  ', JSON.stringify(response));

    if (
      response &&
      response?.MRRequestStatus === 'true' &&
      response?.Status === 'true'
    ) {
      Initial_UpdateStatus(Status_params.StatusId);

      /*  if (work_order_item.StatusId === '402') {
        setShowSiteAttend(!showSiteAttend)
        Initial_UpdateStatus('402')
      } else {
        setShowTripStart(!showTripStart)
        Initial_UpdateStatus('2')
      }
 */
    } else {
      statusMSG = response?.Message;
      setshowPPMLoading(false);
      setShowStatus(true);
    }

    ZCommon.ShowLoading(false);
  };

  // WorkOrderAcknowledged API Call
  const AcknowlegedSSWO = async () => {
    setShowSSWo(false);
    // ZCommon.ShowLoading(true)

    ZConsole('calling Acknowleged api');
    const params = {
      WorkOrderId: work_order_item.WOId,
    };
    ZConsole('Acknowleged Data ', params);
    ZConsole('Acknowleged WorkOrderStatus ', work_order_item.StatusId);

    if (offline) {
      await insertEditingAcknowledgeSS(work_order_item.WOId, {
        list1Params: params,
      });
      StatusUpdateSSWO();
      return;
    }

    const response = await apiAcknowleged(params);
    if (response && response?.Message === 'Success') {
      ZConsole('Acknowleged Response  ', JSON.stringify(response));
      StatusUpdateSSWO();
    } else {
      ZCommon.ShowLoading(false);
    }
  };

  // Work Order Status Change API Call
  const StatusUpdateSSWO = async () => {
    if (work_order_item.StatusId === '2') {
      Status_params = {
        WorkOrderId: work_order_item.WOId,
        StatusId: '402',

        StaffId: '0',
        MobileNumber: Config.userInfo.MobileNumber,
        StatusTime: DateAndTime,

        Notes: '',
        Latitude: Config.latitude,
        Longitude: Config.longitude,

        SignatureHold: '0',
        ServiceReportRequested: '0',
        ServiceReportEmailId: '',

        Rating: '',
        Remarks: '',
        AppVersion: Config.AppVersion,

        ExtendDate: '',
        DurationTime: '',
        HoldReasonId: '',

        causeID: '0',
        ResolutionID: '0',
        rootCauseRemark: '',
        ResolutionRemark: '',
        SelfHoldDate: '',
        SelfHoldEndDate: '',
        ReviewedBy: '0',
      };

      work_order_item.StatusId = '402';
      ZConsole('StatusUpdate Data 402 ', Status_params);
      ZConsole('New Status ', work_order_item.StatusId);
    } else if (work_order_item.StatusId === '402') {
      Status_params = {
        WorkOrderId: work_order_item.WOId,
        StatusId: '3',

        StaffId: '0',
        MobileNumber: Config.userInfo.MobileNumber,
        StatusTime: DateAndTime,

        Notes: '',
        Latitude: Config.latitude,
        Longitude: Config.longitude,

        SignatureHold: '0',
        ServiceReportRequested: '0',
        ServiceReportEmailId: '',

        Rating: '',
        Remarks: '',
        AppVersion: Config.AppVersion,

        ExtendDate: '',
        DurationTime: '',
        HoldReasonId: '',

        causeID: '0',
        ResolutionID: '0',
        rootCauseRemark: '',
        ResolutionRemark: '',
        SelfHoldDate: '',
        SelfHoldEndDate: '',
        ReviewedBy: '0',
      };

      work_order_item.StatusId = '3';
      ZConsole('StatusUpdate Data 3 ', Status_params);
      ZConsole('New Status ', work_order_item.StatusId);
    }

    if (offline) {
      Status_params.Status = Status;
      Status_params.savedInServerStatus = false;
      insertEditingWorkOrderList(Status_params);

      const obj2 = {
        WorkOrderId: work_order_item.WOId,
        StatusId: '3',
        Status: 'Site Attended',
      };
      UpdateStatusLocal(obj2);
      if (work_order_item.StatusId === '402') {
        await AcknowlegedSSWO();
      } else if (work_order_item.StatusId === '3') {
        Status_params = {
          WorkOrderId: work_order_item.WOId,
          StatusId: '17',

          StaffId: '0',
          MobileNumber: Config.userInfo.MobileNumber,
          StatusTime: DateAndTime,

          Notes: '',
          Latitude: Config.latitude,
          Longitude: Config.longitude,

          SignatureHold: '0',
          ServiceReportRequested: '0',
          ServiceReportEmailId: '',

          Rating: '',
          Remarks: '',
          AppVersion: Config.AppVersion,

          ExtendDate: '',
          DurationTime: '',
          HoldReasonId: '',

          causeID: '0',
          ResolutionID: '0',
          rootCauseRemark: '',
          ResolutionRemark: '',
          SelfHoldDate: '',
          SelfHoldEndDate: '',
          ReviewedBy: '0',
        };

        work_order_item.StatusId = '17';
        ZConsole('StatusUpdate Data 17 ', Status_params);
        ZConsole('New Status ', work_order_item.StatusId);

        await finalStatusChange();
      } else if (work_order_item.StatusId === '17') {
        ZConsole('New Status WO details moved', work_order_item.StatusId);

        ZCommon.ShowLoading(false);

        work_order_item.StatusId = '17';
        work_order_item.Status = 'Work Started';
        setcurrentStatus('Work Started');

        ZCommon.ShowSnack('Status Updated');
      } else {
        ZCommon.ShowLoading(false);
      }
      return;
    }

    const response = await apiSaveStatusChange(Status_params);
    ZConsole('Updated Status Change Response  ', JSON.stringify(response));

    if (
      response &&
      response?.MRRequestStatus === 'true' &&
      response?.Status === 'true'
    ) {
      if (work_order_item.StatusId === '402') {
        await AcknowlegedSSWO();
      } else if (work_order_item.StatusId === '3') {
        Status_params = {
          WorkOrderId: work_order_item.WOId,
          StatusId: '17',

          StaffId: '0',
          MobileNumber: Config.userInfo.MobileNumber,
          StatusTime: DateAndTime,

          Notes: '',
          Latitude: Config.latitude,
          Longitude: Config.longitude,

          SignatureHold: '0',
          ServiceReportRequested: '0',
          ServiceReportEmailId: '',

          Rating: '',
          Remarks: '',
          AppVersion: Config.AppVersion,

          ExtendDate: '',
          DurationTime: '',
          HoldReasonId: '',

          causeID: '0',
          ResolutionID: '0',
          rootCauseRemark: '',
          ResolutionRemark: '',
          SelfHoldDate: '',
          SelfHoldEndDate: '',
          ReviewedBy: '0',
        };

        work_order_item.StatusId = '17';
        work_order_item.Status = 'Work Started';
        setcurrentStatus('Work Started');
        ZConsole('StatusUpdate Data 17 ', Status_params);
        ZConsole('New Status ', work_order_item.StatusId);

        await finalStatusChange();
      } else if (work_order_item.StatusId === '17') {
        ZConsole('New Status WO details moved', work_order_item.StatusId);

        ZCommon.ShowLoading(false);
      }
    } else {
      ZCommon.ShowLoading(false);
      statusMSG = response?.Message;
      setShowStatus(true);
      setshowPPMLoading(false);
    }
  };

  const finalStatusChange = async () => {
    ZConsole('finalStatusChange Status ', work_order_item.StatusId);
    ZConsole('New Status ', work_order_item.StatusId);
    Status_params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: '17',

      StaffId: '0',
      MobileNumber: Config.userInfo.MobileNumber,
      StatusTime: DateAndTime,

      Notes: '',
      Latitude: Config.latitude,
      Longitude: Config.longitude,

      SignatureHold: '0',
      ServiceReportRequested: '0',
      ServiceReportEmailId: '',

      Rating: '',
      Remarks: '',
      AppVersion: Config.AppVersion,

      ExtendDate: '',
      DurationTime: '',
      HoldReasonId: '',

      causeID: '0',
      ResolutionID: '0',
      rootCauseRemark: '',
      ResolutionRemark: '',
      SelfHoldDate: '',
      SelfHoldEndDate: '',
      ReviewedBy: '0',
    };

    if (offline) {
      await insertEditingAcknowledgeSS(work_order_item.WOId, {
        list3Params: Status_params,
      });
      await StatusUpdateSSWO();
      return;
    }

    const response = await apiSaveStatusChange(Status_params);
    ZConsole('Updated Status Change Response  ', JSON.stringify(response));
    if (
      response &&
      response?.MRRequestStatus === 'true' &&
      response?.Status === 'true'
    ) {
      await StatusUpdateSSWO();
    } else {
      statusMSG = response?.Message;
      setShowStatus(true);
      setshowPPMLoading(false);
    }
  };

  const SiteWorkOrderNavigation = () => {
    ZConsole('ZData from WO ', work_order_item.WorkorderType);

    if (Object.keys(value).length == 0) {
      ZCommon.ShowSnack('Please Select Options !');
      return;
    }

    setShowSiteAttend(!showSiteAttend);
    value === 'yes'
      ? SiteWorkOrderNavigation2()
      : value === 'no'
      ? ZConsole('Status Change no')
      : value === 'delayed'
      ? setShowDelayed(!showDelayed)
      : value === 'customer not responding'
      ? setShowSecurity(!showSecurity)
      : value === 'security access issue'
      ? setShowSecurity(!showSecurity)
      : value === 'customer unavailable'
      ? CustomerUnavailable()
      : null;
  };

  // Site Attended yes option is pressed
  const SiteWorkOrderNavigation2 = () => {
    ZConsole('ZData from WO ', work_order_item.WorkorderType);

    ZConsole(' ZData.WOId, ', work_order_item.WOId);
    if (work_order_item.StatusId === '2') {
      strStsId = '1';
    } else {
      strStsId = work_order_item.StatusId;
    }

    if (work_order_item.StatusId === '402') {
      if (work_order_item.WorkorderType === 'Soft Services') {
        AcknowlegedSSWO();
      } else {
        Acknowleged();
      }
    }
  };

  /*   const CustomerUnavailable = () => {
    props.navigation.navigate("ChangeStatus", {
      work_order_item: work_order_item,
      fromScreen: "1",
      onPhoto: () => {},
      onStatusUpdate: () => {},
    });
  }; */

  const CustomerUnavailable = prop => {
    //Client will be alerted on this are you sure you want to proceed?
    Alert.alert(
      'Client will be Notified !',
      'Are you sure you want to proceed ?',
      [
        {
          text: 'No',
          onPress: () => ZConsole('Cancel Pressed'),
          style: 'cancel',
        },
        {
          text: 'Yes',
          onPress: () => {
            StatusUpdate_CustomerUnavailable();
          },
        },
      ],
    );
  };

  /* Customer Unavailable */
  const StatusUpdate_CustomerUnavailable = async () => {
    Status_params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: '6',

      StaffId: '0',
      MobileNumber: Config.userInfo.MobileNumber,
      StatusTime: DateAndTime,

      Notes: '',
      Latitude: Config.latitude,
      Longitude: Config.longitude,

      SignatureHold: '0',
      ServiceReportRequested: '0',
      ServiceReportEmailId: '',

      Rating: '',
      Remarks: 'Customer Unavailable',
      AppVersion: Config.AppVersion,

      ExtendDate: '',
      DurationTime: '',
      HoldReasonId: '',

      causeID: '0',
      ResolutionID: '0',
      rootCauseRemark: '',
      ResolutionRemark: '',
      SelfHoldDate: '',
      SelfHoldEndDate: '',
      ReviewedBy: '0',
    };

    ZConsole('Customer Unavailable ', Status_params);

    ZCommon.ShowLoading(true);
    /* if (offline) {
      //  await insertEditingAcknowledge(ZData.WOId, { list2Params: Status_params })
      Status_params.Status = Status;
      Status_params.savedInServerStatus = false;
      insertEditingWorkOrderList(Status_params);
      return
    } */
    const response = await apiSaveStatusChange(Status_params);
    ZConsole('Updated Status Change Response  ', JSON.stringify(response));
    if (
      response &&
      response?.MRRequestStatus === 'true' &&
      response?.Status === 'true'
    ) {
      ZCommon.ShowSnack('Status Updated');
      props.navigation.pop();
    }
    ZCommon.ShowLoading(false);
  };

  const WorkOrderDetails = status => {
    ZConsole('Work Order Type Details', status);
    props.navigation.navigate('WorkOrderdetails', {
      work_order_item: work_order_item,
      Status: status,
      item_from: '0',
    });
  };

  // ----------------------------

  const handleScroll = event => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const contentHeight = event.nativeEvent.contentSize.height;
    const scrollViewHeight = event.nativeEvent.layoutMeasurement.height;
    const isScrolledToBottom = offsetY + scrollViewHeight >= contentHeight;

    if (isScrolledToBottom) {
      setShowButton(false);
    } else {
      setShowButton(true);
    }
  };

  /* 
          PPMTaskTypeId 1 --> IsCompleted True or False ( Done and Not Done )[Check Box --> Completed]
          PPMTaskTypeId 2 --> Reading update with reading
          PPMTaskTypeId 3 --> LOVDesc Done , Not Done[Radio Button]
          PPMTaskTypeId 4 --> Reading update with reading
          */

  /*  item.PPMTaskTypeId === '2' || '4' ? item.Reading :
              item.PPMTaskTypeId === '3' ? item.LovDesc
                : item.PPMTaskTypeId === '1' ?
                  item.IsCompleted === 'True' ? 'Completed' : '' : ''
             */

  const gotoSection = key => {
    ZConsole(sectionAddress);
    ZConsole(key);
    scrollRefWO.current.scrollTo({
      x: 0,
      y: sectionAddress[key],
      animated: true,
    });
  };

  const renderTaskLine = ({ item, index }) => {
    return (
      <TouchableOpacity
        disabled={isTask}
        style={{ paddingRight: 10 }}
        onPress={() => {
          taskEdited = false;
          ZConsole('Task index ', index);
          currentposition = index;
          setShowTask(true);
          setCurrentPage(index);

          /// setCountIndex(index)
        }}
      >
        <View style={{ flexDirection: 'row' }}>
          <ZText
            style={{ fontSize: 15, color: item.taskColor, fontWeight: 'bold' }}
          >
            {item.taskName}
          </ZText>
          <ZText style={{ fontSize: 13, marginLeft: 5 }}>{item.TaskName}</ZText>
        </View>

        <View style={{ flexDirection: 'row' }}>
          <View style={{ flex: 1 }}>
            {item.PPMTaskTypeId === '1' ? (
              item.IsCompleted === 'True' ? (
                <ZText
                  style={{
                    fontSize: 13,
                    fontWeight: 'bold',
                    color: colors.button,
                    paddingVertical: 5,
                  }}
                >
                  Completed
                </ZText>
              ) : null
            ) : null}

            {item.PPMTaskTypeId === '7' ? (
              item.IsCompleted === 'True' ? (
                <ZText
                  style={{
                    fontSize: 13,
                    fontWeight: 'bold',
                    color: colors.button,
                    paddingVertical: 5,
                  }}
                >
                  Done
                </ZText>
              ) : null
            ) : null}

            {item.PPMTaskTypeId === '2' ? (
              item.Reading !== '0.00' && item.IsCompleted === 'True' ? (
                <ZText
                  style={{
                    fontSize: 13,
                    fontWeight: 'bold',
                    color: colors.button,
                    paddingVertical: 5,
                  }}
                >
                  {item.Reading}
                </ZText>
              ) : null
            ) : null}

            {item.PPMTaskTypeId === '3' ? (
              item.IsCompleted === 'True' ? (
                <ZText
                  style={{
                    fontSize: 13,
                    fontWeight: 'bold',
                    color: colors.button,
                    paddingVertical: 5,
                  }}
                >
                  {item.LOVDesc}
                </ZText>
              ) : null
            ) : null}

            {item.PPMTaskTypeId === '4' ? (
              item.Reading !== '0.00' && item.IsCompleted === 'True' ? (
                <ZText
                  style={{
                    fontSize: 13,
                    fontWeight: 'bold',
                    color: colors.button,
                    paddingVertical: 5,
                  }}
                >
                  {item.Reading}
                </ZText>
              ) : null
            ) : null}
          </View>

          {item.Photo.length !== 0 ? (
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Ionicons name="camera-sharp" size={15} color={colors.button} />
              <ZText style={{ fontSize: 16, marginLeft: 5 }}>
                {item.Photo.length}
              </ZText>
            </View>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

  const render = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => props.navigation.navigate(item.page)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name={item.iname} size={20} color={colors.text2} />
          <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
            {item.category}
          </ZText>
        </View>
        <Ionicons
          name="chevron-forward-outline"
          size={20}
          color={colors.text2}
        />
      </TouchableOpacity>
    );
  };

  const handleSelection = (value, groupIndex, gId) => {
    ZConsole('value ', value);
    ZConsole('groupIndex ', groupIndex);
    ZConsole('Task ID ', gId);
    const obj = { ...selectedValues };
    obj[gId] = value;
    setSelectedValues(obj);
    // Create a copy of the original array
    const updatedArray = [...taskLines];

    const item = updatedArray.find(ele => ele.TaskId === gId);
    ZConsole('item before', JSON.stringify(item));

    var LovDataId;
    item.LOV.forEach(ele => {
      ele.SelectedStatus = ele.LovDesc === value ? '1' : '0';
      LovDataId = ele.LovDesc === value ? ele.LovId : '0';
    });
    updatedArray[groupIndex] = {
      ...updatedArray[groupIndex],
      IsCompleted: 'True',
      LOVDesc: value,
    };
    ZConsole('item after', JSON.stringify(item));

    ZConsole('Lov ID', LovDataId);
    // Set the state with the updated array of objects
    setTaskLines(updatedArray);
    taskEdited = true;
  };

  const openCamera = async () => {
    ZConsole('Open Camera', TaskIds);
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole('response', JSON.stringify(pictures));
      const img = pictures[0];
      ImageFileName =
        'Task_' +
        work_order_item.WOId +
        moment().format('DDMMYYYYHHmmssA') +
        TaskIds +
        '.png';
      ZConsole('File Name ', ImageFileName);

      const new_Item = {
        uri: img.uri,
        DocumentSource: 'WOTaskPhoto',
        DocumentDestination: img.uri,
        DocumentFileName: ImageFileName,
        DocumentTypeId: 'png',
        DocumentId: Math.floor(Math.random() * 10 + 1),
        photoBase64String: '',
        WOTaskId: '0',
      };

      props.navigation.navigate('imageTimeStamp', {
        image_obj: new_Item,
        onTimeStampAdded: OnTimeStampAdded,
      });

      return;

      /*  const new_Item1 = {
         DocumentSource: 'WOTaskPhoto',
         DocumentDestination: img.uri,
         DocumentFileName: ImageFileName,
         DocumentTypeId: 'png',
         DocumentId: Math.floor(Math.random() * 10 + 1),
         photoBase64String: '',
         WOTaskId: '0',
       }
       addPhoto(TaskIds, new_Item) */
    }
  };

  const OnTimeStampAdded = new_Item => {
    addPhoto(TaskIds, new_Item);
  };

  const removeSubitem = (itemId, subitemId) => {
    ZConsole('itemId ', itemId, ' subitemId ', subitemId);
    const updatedItems = [...taskLines];
    ZConsole('updatedItems ', JSON.stringify(updatedItems));
    const item = updatedItems.find(item => item.Id === itemId);
    ZConsole(item);
    const subitemIndex = item.Photo.findIndex(
      Photo => Photo.DocumentId === subitemId,
    );
    item.Photo.splice(subitemIndex, 1);
    setTaskLines(updatedItems);
  };

  const addPhoto = (itemId, newPhotoitem) => {
    const updatedItems = [...taskLines];
    const itemIndex = updatedItems.findIndex(item => item.Id === itemId);
    updatedItems[itemIndex].Photo.push(newPhotoitem);

    ZConsole('addPhoto ', JSON.stringify(updatedItems));
    setTaskLines(updatedItems);
    taskEdited = true;
  };

  const handleInputRemarks = (text, index) => {
    // ZConsole('Remarks ', text)
    // ZConsole('index ',  index)
    const originalArray = [...taskLines];
    originalArray[index] = { ...originalArray[index], Remarks: text };
    setTaskLines(originalArray);
    taskEdited = true;
  };

  const handleInputReading = (text, index) => {
    const originalArray = [...taskLines];

    if (text !== '0.00') {
      originalArray[index] = {
        ...originalArray[index],
        Reading: text,
        IsCompleted: 'True',
      };
    } else {
      originalArray[index] = { ...originalArray[index], Reading: text };
    }

    ZConsole('handleInputReading', JSON.stringify(originalArray[index]));
    // originalArray[index] = { ...originalArray[index], Reading: text, IsCompleted: 'True', }
    setTaskLines(originalArray);
    taskEdited = true;
  };

  const handleInputCheckBox = (text, index) => {
    const originalArray = [...taskLines];
    originalArray[index] = { ...originalArray[index], IsCompleted: text };
    setTaskLines(originalArray);
    taskEdited = true;
  };

  const goToNext = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
      ZConsole('goToNext ', currentIndex + 1);
    }
  };

  const handleLayout = event => {
    const { height } = event.nativeEvent.layout;
    setHeight(height);
  };

  const SavePhotoDetails = async fName => {
    ZConsole('fName ', fName);
    const params = {
      WorkOrderId: work_order_item.WOId,
      DocumentTypeId: 'WOTaskPhoto',
      DocumentSource: 'WOTaskPhoto',
      DocumentSourceId: '11',
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: TodayDate,
      AttachDate: TodayDate,
      FileSize: '0',
      FileType: 'png',
      StatusId: WOStatus === '1' ? '3' : work_order_item.StatusId,
      WOTaskId: TaskWO,
    };
    ZConsole('Save Photo Data ', params);
    const response = await apisavePhotoDetails(params);

    if (response && response.Status === '1') {
      img_count_uploaded = img_count_uploaded + 1;
      if (img_count_uploaded === PhotoCount) {
        ZConsole('Successfully updated SavePhotosInfo');

        if (Reload === '1') {
          setShowTask(!showTask);
        }

        /* Work Order Completed count */
        taskCompleteCount = 0;
        taskAllcount = taskLines.length;
        ZConsole('All count', taskAllcount);

        taskLines.forEach(item => {
          item.IsCompleted === 'True' ? taskCompleteCount++ : '';
        });

        ZConsole('All count taskCompleteCount', taskCompleteCount);
      }
    }

    ZCommon.ShowLoading(false);
  };

  const OfflineReloadTask = async () => {
    taskCompleteCount = 0;
    taskAllcount = 0;
    TaskIds = 0;
    LOV_Id = 0;

    /* Task Line */
    //ZConsole("fetchLocalWOMeta1  Taskline");
    //const arrTask = fetchLocalWOMeta1("Taskline", "WOId", work_order_item.WOId);
    if (taskLinesArr2.length) {
      setnoData(false);
      const WOTask = taskLinesArr2;

      WODescription = WOTask[0].WorkDescription;
      taskAllcount = WOTask.length;

      /*
      WOTask.forEach((item) => {
        item.IsCompleted === "True" ? taskCompleteCount++ : "";
      });
      */

      taskCompleteCount = WOTask.filter(
        item => item.IsCompleted === 'True',
      ).length;

      const obj = {},
        obj2 = {};

      const arr = WOTask.map(ele => {
        ZConsole('Reading Value ', ele.Reading);
        obj[ele.Id] = '';
        if (ele.LOV && ele.LOV.length) {
          const selectedLovObj = ele.LOV.find(
            lov => lov.SelectedStatus === '1',
          );
          if (selectedLovObj) {
            obj[ele.Id] = selectedLovObj.LovDesc;
          }
        }

        if (ele.PPMTaskTypeId === '7' && ele.LOV && ele.LOV.length) {
          const resIds = ele.LovResultIds.split(',');
          ele.LOV.forEach(ele3 => {
            obj2[ele.Id]
              ? (obj2[ele.Id][ele3.LovId] = resIds.includes(ele3.LovId))
              : (obj2[ele.Id] = { [ele3.LovId]: resIds.includes(ele3.LovId) });
          });
        }

        return {
          ...ele,
          Photo: ele.Photo ? ele.Photo : [],
          taskName:
            ele.PPMTaskTypeId === '1'
              ? 'P'
              : ele.PPMTaskTypeId === '2'
              ? 'M'
              : ele.PPMTaskTypeId === '3'
              ? 'R'
              : ele.PPMTaskTypeId === '4'
              ? 'C'
              : 'R',
          taskColor:
            ele.PPMTaskTypeId === '1'
              ? colors.task_1
              : ele.PPMTaskTypeId === '2'
              ? colors.task_2
              : ele.PPMTaskTypeId === '3'
              ? colors.task_3
              : ele.PPMTaskTypeId === '4'
              ? colors.task_2
              : colors.task_3,
        };
      });
      /*
      const arr2 = fetchEditingTask(work_order_item.WOId);

      if (arr2 && arr2.length) {
        arr2.forEach((task) => {
          const tsObj = arr.find((ele) => ele.Id === task.taskParams.woTaskId);

          if (tsObj) {
            if (task?.imgList && task.imgList?.length) {
              tsObj.Photo = task.imgList;
            }

            obj[tsObj.Id] = "";
            const selectedLovObj = tsObj.LOV.find(
              (ele) => ele.LovId === task.taskParams.LOVResultId
            );
            if (selectedLovObj && selectedLovObj.LovDesc) {
              obj[tsObj.Id] = selectedLovObj.LovDesc;
              taskCompleteCount++;
              tsObj.IsCompleted = "True";
              tsObj.LOVDesc = selectedLovObj.LovDesc;
            }
          }
        });
      }
      */

      setSelectedValues(obj);
      setselectedLOV(obj2);
      setTaskLines(arr);
    } else {
      setisTask(true);
      ZConsole('work_order_item.StatusId setisStatus(true) 4');
    }
  };
  /* Work Order Notes */
  const ReloadTask = async () => {
    //ZCommon.ShowLoading(true)
    setshowPPMLoading(true);
    taskCompleteCount = 0;
    taskAllcount = 0;
    TaskIds = 0;
    LOV_Id = 0;
    const params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: '0',
    };

    ZConsole('calling Task Line api');
    const response = await apiPPMTask(params);

    if (
      response &&
      response.Status === '1' &&
      response.WorkOrders[0]?.PPMPendingWorkOrderView?.length
    ) {
      const WOTask = response.WorkOrders[0]?.PPMPendingWorkOrderView;

      /* Work Order description */
      WODescription = WOTask[0].WorkDescription;

      /* Work Order Total count */
      taskAllcount = WOTask.length;
      ZConsole('All count', taskAllcount);

      const obj = {},
        obj2 = {};

      ZConsole('Photo Count ', WOTask.Photo?.length);
      setTaskLines(
        WOTask.map(ele => {
          obj[ele.Id] =
            ele.LOV && ele.LOV.length
              ? ele.LOV.find(lov => lov.SelectedStatus === '1')?.LovDesc || ''
              : '';

          if (ele.PPMTaskTypeId === '7' && ele.LOV && ele.LOV.length) {
            ele.LOV.forEach(ele3 => {
              if (ele3.SelectedStatus === '1')
                obj2[ele.Id]
                  ? (obj2[ele.Id][ele3.LovId] = true)
                  : (obj2[ele.Id] = { [ele3.LovId]: true });
            });
          }

          return {
            ...ele,
            Photo: ele.Photo ? ele.Photo : [],
            taskName:
              ele.PPMTaskTypeId === '1'
                ? 'P'
                : ele.PPMTaskTypeId === '2'
                ? 'M'
                : ele.PPMTaskTypeId === '3'
                ? 'R'
                : ele.PPMTaskTypeId === '4'
                ? 'C'
                : 'R',
            taskColor:
              ele.PPMTaskTypeId === '1'
                ? colors.task_1
                : ele.PPMTaskTypeId === '2'
                ? colors.task_2
                : ele.PPMTaskTypeId === '3'
                ? colors.task_3
                : ele.PPMTaskTypeId === '4'
                ? colors.task_2
                : colors.task_3,
          };
        }),
      );
      setSelectedValues(obj);
      setselectedLOV(obj2);

      taskCompleteCount = 0;
      /* Work Order Completed count */
      WOTask.forEach(item => {
        item.IsCompleted === 'True' ? taskCompleteCount++ : '';
      });

      ZConsole('Total Count Completed ', taskCompleteCount);

      ZCommon.ShowSnack('Task Updated');
    } else {
      setisTask(true);
      ZConsole('work_order_item.StatusId setisStatus(true) 3');
    }
    setshowPPMLoading(false);
    // ZCommon.ShowLoading(false)

    await ReloadWODetailsCount();
  };

  const justReloadTask = async () => {
    //ZCommon.ShowLoading(true)
    //  setshowPPMLoading(true)
    taskCompleteCount = 0;
    taskAllcount = 0;
    TaskIds = 0;
    LOV_Id = 0;
    const params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: '0',
    };

    ZConsole('calling Task Line api');
    const response = await apiPPMTask(params);

    if (
      response &&
      response.Status === '1' &&
      response.WorkOrders[0]?.PPMPendingWorkOrderView?.length
    ) {
      const WOTask = response.WorkOrders[0]?.PPMPendingWorkOrderView;

      /* Work Order description */
      WODescription = WOTask[0].WorkDescription;

      /* Work Order Total count */
      taskAllcount = WOTask.length;
      ZConsole('All count', taskAllcount);

      const obj = {},
        obj2 = {};

      ZConsole('Photo Count ', WOTask.Photo?.length);
      setTaskLines(
        WOTask.map(ele => {
          obj[ele.Id] =
            ele.LOV && ele.LOV.length
              ? ele.LOV.find(lov => lov.SelectedStatus === '1')?.LovDesc || ''
              : '';

          if (ele.PPMTaskTypeId === '7' && ele.LOV && ele.LOV.length) {
            ele.LOV.forEach(ele3 => {
              if (ele3.SelectedStatus === '1')
                obj2[ele.Id]
                  ? (obj2[ele.Id][ele3.LovId] = true)
                  : (obj2[ele.Id] = { [ele3.LovId]: true });
            });
          }

          return {
            ...ele,
            Photo: ele.Photo ? ele.Photo : [],
            taskName:
              ele.PPMTaskTypeId === '1'
                ? 'P'
                : ele.PPMTaskTypeId === '2'
                ? 'M'
                : ele.PPMTaskTypeId === '3'
                ? 'R'
                : ele.PPMTaskTypeId === '4'
                ? 'C'
                : 'R',
            taskColor:
              ele.PPMTaskTypeId === '1'
                ? colors.task_1
                : ele.PPMTaskTypeId === '2'
                ? colors.task_2
                : ele.PPMTaskTypeId === '3'
                ? colors.task_3
                : ele.PPMTaskTypeId === '4'
                ? colors.task_2
                : colors.task_3,
          };
        }),
      );
      taskCompleteCount = 0;
      /* Work Order Completed count */
      WOTask.forEach(item => {
        item.IsCompleted === 'True' ? taskCompleteCount++ : '';
      });

      ZConsole('Total Count Completed ', taskCompleteCount);
      setSelectedValues(obj);
      setselectedLOV(obj2);
      // ZCommon.ShowSnack("Task Updated");
    } else {
      setisTask(true);
      ZConsole('work_order_item.StatusId setisStatus(true) 3');
    }
    //setshowPPMLoading(false)
    // ZCommon.ShowLoading(false)

    await ReloadWODetailsCount();
  };
  /* Work Order Notes */
  const SaveTaskUpdate = async () => {
    const params = {
      PPMWOId: work_order_item.WOId,
      woTaskId: TaskWO,
      IsCompleted: TaskIsCompleted,
      Reading: TaskReading,
      LOVResultId: TasklovResultId,
      SubZone: work_order_item.SubZoneId,
      SubCommunityId: work_order_item.SubCommunity,
      AssetId: work_order_item.AssetId ? work_order_item.AssetId : '0',
      BaseunitId: work_order_item.BaseUnitId,
      ClientContractId: work_order_item.ClientContractId,
      Remarks: TaskRemarks,
    };

    ZConsole('calling Updatd PPM APi api');
    const response = await apiUpdatePpm(params);
    if (response) {
      ZConsole(JSON.stringify(response));

      for (let i = 0; i < ItemIndex.Photo.length; i++) {
        if (ItemIndex.Photo[i].WOTaskId === '0') {
          const URI = ItemIndex.Photo[i].DocumentDestination;
          const FaileName = ItemIndex.Photo[i].DocumentFileName;
          ZConsole('File Path ', ItemIndex.Photo[i].DocumentDestination);
          ZConsole('FileName ', ItemIndex.Photo[i].DocumentFileName);
          ReactNativeBlobUtil.fetch(
            'POST',
            Config.baseURLLocal + EndPoints.postImageAPI,
            {
              FileName: ItemIndex.Photo[i].DocumentFileName,
              SessionId: Config.deviceID,
              Token: Config.Token,
              DeviceName: Config.DeviceName,
              IPAddress: Config.IpAddress,
              UniqueReferenceKey: Config.deviceID,
              Accept: 'application/json',
              'Content-Type': 'application/octet-stream',
            },
            ReactNativeBlobUtil.wrap(URI),
          )
            .then(res => {
              const json1 = res.json();
              ZConsole('Submit Media ', json1);
              if (
                json1 &&
                json1.Project?.Message === 'Recieved the image on server'
              ) {
                ZConsole('Upload success');
                SavePhotoDetails(FaileName);
              }
            })
            .catch(err => {
              ZConsole('Submit Media Error', err);
            });
        }
      }
    }
  };

  const onSuccess = code => {
    ZConsole('Data ' + code);
    setResult(code);
    setScan(false);

    ValidateBaseUnitAsset(code);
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

      setAssetName(selectedAsset.AssetCode + ' - ' + selectedAsset.AssetName);
      /*    ZConsole('work_order_item.Asset ', work_order_item.Asset)
      ZConsole('work_order_item.AssetId ', work_order_item.AssetId)
      ZConsole('work_order_item.AssetCode ', work_order_item.AssetCode) */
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
        await UpdateAsset(ID, AssetCode);
      } else {
        ZCommon.ShowSnack(response?.AssetDetails[0]?.Asset[0].Status);
      }
    }
    ZConsole('Validate BaseUnit Asset response ', response);
    ZCommon.ShowLoading(false);
  };

  const UpdateAsset = async (ID, AssetCode) => {
    const asset_params = {
      AssetId: ID,
      WOId: work_order_item.WOId,
    };
    ZConsole('apiUpdateAssetInWO ', asset_params);

    const response_asset = await apiUpdateAssetInWO(asset_params);
    ZConsole('apiUpdateAssetInWO response_asset ', response_asset);
    if (response_asset.AssetUpdateWO?.Status === 'true') {
      work_order_item.Asset = AssetCode;
      work_order_item.AssetId = ID;
      work_order_item.AssetCode = AssetCode;
      setAssetName(AssetCode);

      ZCommon.ShowSnack('Asset Updated Successfully');
    }
  };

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

  const goToPrevious = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollToIndex({ index: currentIndex - 1 });
      setCurrentIndex(currentIndex - 1);
      ZConsole('goToPrevious ', currentIndex - 1);
    }
  };

  /*  */

  const goToNextPage = () => {
    ZConsole('goToNextPage ' + enable);

    if (enable) {
      if (pagerRef.current && currentPage < taskLines.length) {
        pagerRef.current.setPage(currentPage + 1);
      }
    } else {
      alert('Add Photo 1');
    }
  };

  const goToPreviousPage = () => {
    if (enable) {
      if (pagerRef.current && currentPage > 0) {
        pagerRef.current.setPage(currentPage - 1);
      }
    } else {
      ZCommon.ShowSnack('Add Photo 1');
    }
  };

  const goToPage = page => {
    if (pagerRef.current) {
      pagerRef.current.setPage(page);
      setEnable(false);
    }
  };

  const onPageSelected = e => {
    Reload = '0';
    const index = e.nativeEvent.position;
    ZConsole('Index ' + index);
    ///   currentposition = index
    ZConsole('currentposition', currentposition);
    ZConsole('index', index);
    if (currentposition === index) {
      return;
    }

    const updatedItems = [...taskLines];

    const ItemIndex = updatedItems[currentposition];

    ZConsole('addPhoto ', JSON.stringify(ItemIndex));

    if (ItemIndex?.IsPhotoMandatory === 'True') {
      ZConsole('ItemIndex.Photo.length  ' + ItemIndex.Photo.length);
      ZConsole('addPhoto ', JSON.stringify(ItemIndex.Photo));

      if (ItemIndex.Photo.length > 0) {
        currentposition = index;
        setCurrentPage(index);
        UpdateTask(index);
      } else {
        pagerRef.current.setPage(currentposition);
        ZCommon.ShowSnack('Please add photo for the task line');
      }
    } else {
      currentposition = index;
      setCurrentPage(index);
      UpdateTask(index);
    }
  };

  const UpdateTask = async index => {
    if (index > 0) {
      getUpdateTask(index - 1);
    } else {
      getUpdateTask(index);
    }
  };

  const LOVItemSelecte = (TId, LovItem) => {
    const Obj = { ...selectedLOV };
    if (Obj[TId] && Obj[TId][LovItem.LovId]) delete Obj[TId][LovItem.LovId];
    else
      Obj[TId]
        ? (Obj[TId][LovItem.LovId] = true)
        : (Obj[TId] = { [LovItem.LovId]: true });
    setselectedLOV(Obj);
    taskEdited = true;
  };

  const renderPagerViewItem = ({ item, index }) => (
    <View
      key={item.Id}
      style={{
        backgroundColor: 'white',
      }}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View
          style={{
            paddingHorizontal: 10,
          }}
        >
          <ZText
            style={{
              fontSize: 17,
              // color: colors.black
            }}
          >
            {item.TaskName}
          </ZText>

          {/* PPM Task CheckBox for Type 3 */}
          {item.PPMTaskTypeId === '3' ? (
            <View
              style={{
                alignContent: 'center',
                justifyContent: 'center',
                // paddingHorizontal: 15,
                paddingTop: 10,
              }}
            >
              {item.LOV && item.LOV.length ? (
                <RadioButton.Group
                  key={item.Id}
                  onValueChange={value =>
                    handleSelection(value, index, item.Id)
                  }
                  value={selectedValues[item.Id]}
                >
                  {item.LOV.map((option, index) => (
                    <TouchableOpacity
                      key={index}
                      style={{ alignItems: 'center', flexDirection: 'row' }}
                    >
                      <RadioButton.Android
                        value={option.LovDesc}
                        uncheckedColor={colors.text2}
                        color={colors.button}
                      />
                      <ZText
                        style={{
                          marginLeft: 5,
                          fontSize: 14,
                          // color: 'black'
                        }}
                        key={index}
                      >
                        {option.LovDesc}
                      </ZText>
                    </TouchableOpacity>
                  ))}
                </RadioButton.Group>
              ) : null}
            </View>
          ) : null}

          {/* PPM Task Reading for Type 2 and 4 */}
          {taskFlag24.includes(item.PPMTaskTypeId) ? (
            <View style={{ marginVertical: 10 }}>
              <View
                style={{
                  flexDirection: 'row',
                  borderWidth: 0.5,
                  borderColor: 'silver',
                  borderRadius: 5,
                }}
              >
                <TextInput
                  style={{
                    flex: 5,
                    backgroundColor: colors.textbackgroundclr,
                    height: Config.devHeight * 0.05,
                    fontFamily: Config.font.regular,
                    color: colors.black,
                  }}
                  placeholderTextColor={'gray'}
                  onChangeText={text => handleInputReading(text, index)}
                  value={item.IsCompleted === 'True' ? item.Reading : '0.00'}
                  keyboardType="number-pad"
                  maxLength={10}
                />
                <View
                  style={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    flex: 1,
                    backgroundColor: 'gray',
                  }}
                >
                  <Text
                    style={{
                      justifyContent: 'center',
                      alignItems: 'center',
                      fontSize: 16,
                      fontFamily: Config.font.regular,
                      color: colors.card,
                    }}
                  >
                    {item.Unit}
                  </Text>
                </View>
              </View>
            </View>
          ) : null}

          {/* PPM Task CheckBox for Type 1 */}
          {item.PPMTaskTypeId === '1' ? (
            <View
              style={{
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: 10,
              }}
            >
              <TouchableOpacity
                key={item.Id + 'check'}
                style={{ marginTop: 5 }}
                onPress={() =>
                  item.IsCompleted === 'True'
                    ? handleInputCheckBox('False', index)
                    : handleInputCheckBox('True', index)
                }
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Icon
                    name={
                      item.IsCompleted === 'True'
                        ? 'checkbox-marked-outline'
                        : 'checkbox-blank-outline'
                    }
                    size={25}
                    color={item.IsCompleted === 'True' ? 'green' : 'gray'}
                  />
                  <Text>
                    {' '}
                    {item.IsCompleted === 'True' ? 'DONE' : 'NOT DONE'}{' '}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          ) : null}

          {/* PPM Task CheckBox for Type 7 */}
          {item.PPMTaskTypeId === '7' ? (
            <View
              style={{
                // alignContent: 'center',
                justifyContent: 'flex-start',
                // paddingHorizontal: 15,
                paddingTop: 10,
              }}
            >
              {item.LOV && item.LOV.length
                ? item.LOV.map((option, index) => (
                    <Checkbox.Item
                      key={index}
                      label={option.LovDesc}
                      status={
                        selectedLOV[item.Id] &&
                        selectedLOV[item.Id][option.LovId]
                          ? 'checked'
                          : 'unchecked'
                      }
                      color={colors.button}
                      uncheckedColor={colors.black}
                      onPress={() => LOVItemSelecte(item.Id, option)}
                      labelStyle={{
                        fontSize: 12,
                        fontFamily: Config.font.regular,
                      }}
                      style={{ height: 35, flexDirection: 'row-reverse' }}
                    ></Checkbox.Item>
                  ))
                : null}
            </View>
          ) : null}

          {/* Remarks for Type 3 and 7 */}
          {item.PPMTaskTypeId === '3' || item.PPMTaskTypeId === '7' ? (
            <View
              style={{
                marginTop: 10,
              }}
            >
              {/*   <TextInput
                style={{
                  paddingHorizontal: 8,
                  borderWidth: 0.5,
                  borderColor: 'silver',
                  borderRadius: 5,
                  color: colors.black,
                  backgroundColor: colors.mainBackground,
                  fontFamily: Config.font.regular,
                  height: Config.devHeight * 0.15,
                  textAlignVertical: 'top'
                }}
                multiline={true}
                value={item.Remarks}
                onChangeText={text => handleInputRemarks(text, index)}
                placeholderTextColor={'grey'}
                placeholder={'Write Remarks'}

              /> */}
              <ZFldTextBox2
                key={item.Id}
                label={'Remarks'}
                mandatory={false}
                onChangeText={text => handleInputRemarks(text, index)}
                value={item.Remarks}
                placeholder={'Write Remarks'}
                style={{
                  backgroundColor: colors.textbackgroundclr,
                  // paddingVertical: -10
                }}
              />
            </View>
          ) : null}

          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              marginVertical: 10,
            }}
          >
            {/*     {item?.IsPhotoMandatory === 'True' ? <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText> : null}
             */}
            {item.Photo.map(Photo => (
              <View
                key={Photo.DocumentId}
                style={{
                  marginRight: 15,
                  marginTop: 5,
                  marginLeft: 5,
                  flexDirection: 'row',
                }}
              >
                <View>
                  <TouchableOpacity>
                    <Image
                      style={{
                        width: Config.devWidth * 0.2,
                        height: Config.devWidth * 0.25,
                        borderWidth: 5,
                        borderRadius: 1,
                      }}
                      source={{
                        uri:
                          Photo.WOTaskId === '0'
                            ? Photo.DocumentDestination
                            : 'data:image/png;base64,' +
                              Photo.photoBase64String,
                      }}
                    />
                  </TouchableOpacity>
                </View>

                {Photo.WOTaskId === '0' ? (
                  <View
                    style={{
                      alignItems: 'flex-end',
                      alignContent: 'flex-end',
                      justifyContent: 'flex-end',
                      position: 'absolute',
                      marginLeft: 20,
                    }}
                  >
                    <TouchableOpacity
                      style={{ bottom: 8, left: 24 }}
                      onPress={() => removeSubitem(item.Id, Photo.DocumentId)}
                    >
                      <Image
                        style={{ marginLeft: 25, height: 20, width: 20 }}
                        source={require('@/Assets/Images/close.png')}
                      />
                    </TouchableOpacity>
                  </View>
                ) : null}
              </View>
            ))}

            <TouchableOpacity
              onPress={() => {
                TaskIds = item.Id;
                openCamera();
              }}
              style={{
                borderWidth: 1,
                borderStyle: 'dashed',
                borderColor: colors.button,
                paddingVertical: 20,
                marginTop: 5,
                borderRadius: 5,
                alignItems: 'center',
                width: Config.devWidth * 0.2,
                height: Config.devWidth * 0.25,
                //   marginLeft: 10,
                //  marginHorizontal: 10,
                justifyContent: 'center',
                backgroundColor: '#ECEFF1',
              }}
            >
              <Ionicons name="camera-outline" size={30} color={colors.button} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );

  /* Added the Activity Indicator */
  useEffect(() => {
    //console.warn('fromScreen Status', fromScreen)
    ZConsole(Zbox.WorkOrder);
    ZConsole('Work Order Items  ', work_order_item);
    ZConsole('Current Status ', work_order_item.StatusId);

    WOStatus = Status;

    ZConsole('Current Status WOStatus ', item_from);

    ///---- Want to Comment this for NEW publish

    /*     if (Config.IsActionMenu === false) {
      if (item_from === "1") {
        if (
          work_order_item.StatusId === "17" ||
          work_order_item.StatusId === "3"
        ) {
          setActionArrayItem(arrayActions);
        } else {
          setisTask(false);
          setActionArrayItem(arrayActionsView);
        }
      } else {
        setActionArrayItem(arrayActions);
      }
    }
 */
    // var arr = [...rawdataAddtion]
    // const newArray = arr.filter(item => item.id !== 8);
    // Config.userInfo.IsAIAssistance === 'False' ? ZConsole('AI Array False ', newArray) : ZConsole('AI Array arr True ', arr)
    // Config.userInfo.IsAIAssistance === 'False' ? setRawdataAddtionInfo(newArray) : setRawdataAddtion(arr)

    if (Status === '1') {
      setisStatus(false);
      setisTask(true);
    } else {
      if (
        work_order_item.StatusId === '2' ||
        work_order_item.StatusId === '402'
      ) {
        setisStatus(true);
        setisTask(true);
        ZConsole('work_order_item.StatusId setisStatus(true) 1');
      } else {
        setisStatus(false);
        setisTask(false);
        ZConsole('work_order_item.StatusId setisStatus(false) 2');
      }
    }

    WODescription = '';
    taskCompleteCount = 0;
    taskAllcount = 0;
    TaskIds = 0;
    LOV_Id = 0;
    taskEdited = false;

    formatDate();

    for (let i = 0; i < arrWOType.length; i++) {
      if (arrWOType[i].woType === work_order_item.WorkorderType) {
        TypeOfWorkOrder = arrWOType[i].value;
        TypeOfWorkOrderTitle = arrWOType[i].value;
      }
    }

    //generalInfo

    let arrItem = [];

    if (Config.IsPaymentStatusEnabled) {
      if (TypeOfWorkOrder === 'RM') {
        setGeneralInfo(arrayGeneratalRM);
      } else {
        setGeneralInfo(arrayGeneratalPPM);
      }
    } else {
      if (TypeOfWorkOrder === 'RM') {
        arrItem = arrayGeneratalRM.filter(
          item => item.title !== 'Payment Status',
        );
      } else {
        arrItem = arrayGeneratalPPM.filter(
          item => item.title !== 'Payment Status',
        );
      }
      setGeneralInfo(arrItem);
    }

    if (offline) {
      ZConsole('WO details offline ');
      loadOfflinePageData();
    } else {
      PageData();
    }
  }, []);

  const loadAsset = async () => {
    var ass = await AsyncStorage.getItem('AssetAdded');
    ZConsole('ass ', ass);
    if (ass === '1') {
      var AssetDetails = await AsyncStorage.getItem('AssetDetails');
      ZConsole('AssetDetails ', AssetDetails);
      AssetDetails = JSON.parse(AssetDetails);

      work_order_item.Asset =
        AssetDetails.AssetCode + ' - ' + AssetDetails.AssetName;
      setAssetName(work_order_item.Asset);
      work_order_item.AssetId = AssetDetails.AssetId;
      work_order_item.AssetName = AssetDetails.AssetName;
      work_order_item.AssetCode = AssetDetails.AssetCode;
      work_order_item.AssetTag = AssetDetails.AssetTag;
    }
  };

  React.useEffect(() => {
    const willFocusSubscription = navigation.addListener('focus', () => {
      loadAsset();
    });
    return willFocusSubscription;
  }, [navigation]);

  return (
    <Provider>
      {/*  {loadingnew ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator
            size="large"
            //visibility of Overlay Loading Spinner
            visible={loadingnew}
            //Text with the Spinner
            textContent={'Loading...'}
            color={colors.button}
          //Text style of the Spinner Text
          //textStyle={styles.spinnerTextStyle}
          />
        </View>
      ) : (
        <> */}
      {!scan && (
        <>
          <View style={{ flex: 1 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: colors.mainBackground,
                paddingHorizontal: 15,
              }}
            >
              <ZText style={{ fontSize: 18, fontWeight: 'bold' }}>
                {Zbox.WorkOrder !== 'RM' ? Zbox.WorkOrder : ''} WO#{' '}
                {work_order_item.WONo}
              </ZText>
              <ZText
                style={{
                  color: '#43A047',
                  fontSize: 18,
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                }}
              >
                {WOStatus === '1' ? 'Site Attended' : currentStatus}
              </ZText>
            </View>
            <View style={{ backgroundColor: colors.mainBackground }}>
              <FlatList
                data={title}
                renderItem={renderTitle}
                keyExtractor={(Item, index) => '' + index}
                horizontal={true}
                contentContainerStyle={{ paddingVertical: 10 }}
              />
            </View>
            <ScrollView
              onScroll={handleScroll}
              ref={scrollRefWO}
              contentContainerStyle={{}}
              style={{ flexGrow: 1, backgroundColor: colors.pagebackground }}
            >
              {/* General Information */}
              <View
                onLayout={event =>
                  (sectionAddress['General Information'] =
                    event.nativeEvent.layout.y)
                }
                style={{
                  backgroundColor: colors.mainBackground,
                  paddingVertical: 10,
                }}
              >
                <SectionTitle
                  style={{
                    paddingLeft: 15,
                    fontSize: 18,
                    fontWeight: '800',
                    paddingVertical: 10,
                  }}
                  title={'General Information'}
                />
                <FlatList
                  // data={
                  //   TypeOfWorkOrder === "RM"
                  //     ? arrayWorDetail.slice(0, 8)
                  //     : arrayWorDetail.slice(0, 10)
                  // }
                  data={generalInfo}
                  renderItem={renderDetails}
                  keyExtractor={(Item, index) => '' + index}
                  ItemSeparatorComponent={Seperaterline}
                />
              </View>

              {TypeOfWorkOrder === 'RM' ? (
                <>
                  <View
                    style={{
                      height: 1,
                      backgroundColor: 'lightgray',
                      // marginVertical: 8,
                      marginHorizontal: -15,
                    }}
                  />

                  <View
                    pointerEvents={offline ? 'none' : 'auto'}
                    style={{
                      flexDirection: 'row',
                      paddingHorizontal: 15,
                      paddingVertical: 10,
                      // opacity: offline ? 0.5 : 1,
                      backgroundColor: colors.mainBackground,
                    }}
                  >
                    <TouchableOpacity
                      disabled={work_order_item.isEnableWO}
                      style={{
                        flex: 1,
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
                        style={{
                          color: 'silver',
                          fontSize: 13,
                          fontWeight: '500',
                        }}
                      >
                        Assets
                      </ZText>
                      <ZText
                        bold
                        style={{
                          fontSize: 13,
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
                          setScan(true);
                          setResult();
                        }}
                      >
                        <Ionicons
                          name="qr-code-outline"
                          size={20}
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
                          size={20}
                          color={offline ? colors.offline : colors.button}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {!isNullOrEmpty(work_order_item.AssetCode) ? (
                    work_order_item.AssetCode !== work_order_item.AssetTag ? (
                      <>
                        <View
                          style={{
                            height: 1,
                            backgroundColor: 'lightgray',
                            marginHorizontal: -15,
                          }}
                        />
                        <View
                          style={{
                            paddingHorizontal: 15,
                            paddingVertical: 10,
                            backgroundColor: colors.mainBackground,
                          }}
                        >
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
                            {!isNullOrEmpty(work_order_item.AssetCode)
                              ? work_order_item.AssetCode
                              : 'No Asset Linked'}
                          </ZText>
                        </View>
                      </>
                    ) : null
                  ) : null}

                  <View
                    style={{
                      height: 1,
                      backgroundColor: 'lightgray',
                      marginHorizontal: -15,
                    }}
                  />
                  <View
                    style={{
                      paddingHorizontal: 15,
                      paddingVertical: 10,
                      backgroundColor: colors.mainBackground,
                    }}
                  >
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
                      {!isNullOrEmpty(work_order_item.AssetTag)
                        ? work_order_item.AssetTag
                        : 'No Asset Linked'}
                    </ZText>
                  </View>
                </>
              ) : null}

              {!isNullOrEmpty(work_order_item.ThirdPartyAssetCode) ? (
                <>
                  <View
                    style={{
                      height: 1,
                      backgroundColor: 'lightgray',
                      marginHorizontal: -15,
                    }}
                  />
                  <View
                    style={{
                      paddingHorizontal: 15,
                      paddingVertical: 10,
                      backgroundColor: colors.mainBackground,
                    }}
                  >
                    <ZText
                      style={{
                        color: 'silver',
                        fontSize: 13,
                        fontWeight: '500',
                      }}
                    >
                      Third Party Bar Code
                    </ZText>
                    <ZText
                      bold
                      style={{
                        fontSize: 13,
                      }}
                    >
                      {work_order_item.ThirdPartyAssetCode}
                    </ZText>
                  </View>
                </>
              ) : null}

              {/* Location */}
              <View
                onLayout={event =>
                  (sectionAddress['Location'] = event.nativeEvent.layout.y)
                }
                style={{
                  backgroundColor: colors.mainBackground,
                  paddingVertical: 10,
                  marginVertical: 10,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingHorizontal: 15,
                  }}
                >
                  <SectionTitle
                    style={{
                      fontSize: 18,
                      fontWeight: '800',
                      //paddingVertical: 10,
                      paddingTop: 10,
                      paddingBottom: 5,
                    }}
                    title={'Location'}
                  />
                  <TouchableOpacity
                    disabled={work_order_item?.Latitude ? false : true}
                    onPress={() => {
                      openMap(
                        work_order_item.Latitude,
                        work_order_item.Longitude,
                      );
                    }}
                    style={{ flexDirection: 'row', alignItems: 'center' }}
                  >
                    <Ionicons
                      name="location-outline"
                      size={20}
                      color={colors.button}
                    />
                    <ZText style={{ fontSize: 12, marginLeft: 5 }}>
                      Distance:{' '}
                      {(work_order_item?.Latitude
                        ? ZDistance(
                            work_order_item.Latitude,
                            work_order_item.Longitude,
                            Config.latitude,
                            Config.longitude,
                            'K',
                          ).toFixed(0)
                        : 'NA') + (work_order_item.Latitude ? ' KM' : ' ')}
                    </ZText>
                  </TouchableOpacity>
                </View>
                <ZText
                  style={{
                    marginTop: 5,
                    marginBottom: 8,
                    paddingLeft: 15,
                    fontSize: 13,
                  }}
                >
                  {work_order_item.Location}
                </ZText>

                {CheckLatandLong() && !offline ? (
                  <View style={{}}>
                    <MapView
                      style={{
                        marginHorizontal: 10,

                        width: Config.devWidth,
                        height: (Config.devHeight * 0.4) / 2,
                      }}
                      initialRegion={{
                        latitude: parseFloat(work_order_item.Latitude),
                        longitude: parseFloat(work_order_item.Longitude),
                        latitudeDelta: 0.006,
                        longitudeDelta: 0.006,
                      }}
                    >
                      <Marker
                        coordinate={{
                          latitude: parseFloat(work_order_item.Latitude),
                          longitude: parseFloat(work_order_item.Longitude),
                        }}
                      ></Marker>
                    </MapView>
                  </View>
                ) : null}
              </View>
              {/* Service Datail */}
              <View
                onLayout={event =>
                  (sectionAddress['Service Detail'] =
                    event.nativeEvent.layout.y)
                }
                style={{
                  backgroundColor: colors.mainBackground,
                  paddingVertical: 10,
                }}
              >
                <SectionTitle
                  style={{
                    paddingLeft: 15,
                    fontSize: 18,
                    fontWeight: '800',
                    paddingVertical: 10,
                  }}
                  title={'Service Detail'}
                />
                <FlatList
                  data={arrayWorDetail.slice(10, 13)}
                  renderItem={renderDetails}
                  keyExtractor={(Item, index) => '' + index}
                  ItemSeparatorComponent={Seperaterline}
                />
              </View>
              {/* Description */}
              <View
                onLayout={event =>
                  (sectionAddress['Description'] = event.nativeEvent.layout.y)
                }
                style={{
                  backgroundColor: colors.mainBackground,
                  paddingVertical: 10,
                  marginVertical: 10,
                  paddingHorizontal: 15,
                }}
              >
                <SectionTitle
                  style={{
                    fontSize: 18,
                    fontWeight: '800',
                    paddingVertical: 10,
                  }}
                  title={'Description'}
                />
                <ZText style={{ fontSize: 13, marginTop: 10 }}>
                  {work_order_item.WorkDescription}
                </ZText>
              </View>
              {/* Special Instructions */}
              <View
                onLayout={event =>
                  (sectionAddress['Special Instructions'] =
                    event.nativeEvent.layout.y)
                }
                style={{
                  backgroundColor: colors.mainBackground,
                  paddingVertical: 10,
                  paddingHorizontal: 15,
                }}
              >
                <SectionTitle
                  style={{
                    fontSize: 18,
                    fontWeight: '800',
                    paddingVertical: 10,
                  }}
                  title={'Special Instructions'}
                />
                <ZText style={{ fontSize: 13, marginTop: 10, color: 'silver' }}>
                  {work_order_item.SpecialInstructions}
                </ZText>
              </View>

              {/* Task Lines */}
              {currentStatus === 'Work Started' ? (
                <View
                  onLayout={event =>
                    (sectionAddress['Task'] = event.nativeEvent.layout.y)
                  }
                  style={{
                    backgroundColor: colors.mainBackground,
                    paddingVertical: 10,
                    paddingHorizontal: 15,
                    marginTop: 10,
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <SectionTitle
                      style={{
                        fontSize: 18,
                        fontWeight: '800',
                        paddingVertical: 10,
                      }}
                      title={'Tasks'}
                    />

                    <TouchableOpacity
                      disabled={isTask}
                      onPress={() => {
                        setShowTask(true);
                        taskEdited = false;
                      }}
                    >
                      <ZText
                        style={{
                          fontWeight: 'bold',
                          color: isTask ? colors.pagebackground : colors.button,
                        }}
                      >
                        View All
                      </ZText>
                    </TouchableOpacity>
                  </View>
                  {/* Task Line Description */}
                  <ZText
                    style={{
                      fontSize: 13,
                      fontWeight: 'bold',
                      paddingVertical: 5,
                    }}
                  >
                    {WODescription}
                  </ZText>
                  {/* Task Line Count */}

                  {noData ? (
                    <ZText
                      style={{
                        fontSize: 13,
                        fontWeight: 'bold',
                        paddingVertical: 10,
                      }}
                    >
                      No Tasks Found
                    </ZText>
                  ) : (
                    <ZText
                      style={{
                        fontSize: 13,
                        fontWeight: 'bold',
                        paddingVertical: 10,
                      }}
                    >
                      {`Task Lines : ${taskCompleteCount || 0} / ${
                        taskAllcount || 0
                      }`}
                    </ZText>
                  )}

                  {/* Task List */}
                  <FlatList
                    data={taskLines}
                    renderItem={renderTaskLine}
                    keyExtractor={(Item, index) => '' + index}
                    ItemSeparatorComponent={Seperaterline}
                  />
                </View>
              ) : null}

              <View
                onLayout={event =>
                  (sectionAddress['Additional Information'] =
                    event.nativeEvent.layout.y)
                }
                style={{
                  backgroundColor: colors.mainBackground,
                  paddingVertical: 10,
                  paddingHorizontal: 15,
                  marginTop: 10,
                }}
              >
                <SectionTitle
                  style={{
                    fontSize: 18,
                    fontWeight: '800',
                    paddingVertical: 10,
                  }}
                  title={'Additional Information'}
                />

                <FlatList
                  data={rawdataAddtionInfo}
                  renderItem={renderAdditioanlUpdated}
                  keyExtractor={(Item, index) => '' + index}
                  ItemSeparatorComponent={Seperaterline}
                  contentContainerStyle={{ paddingBottom: 25 }}
                />
              </View>

              <View
                style={{
                  backgroundColor: colors.white,
                }}
              >
                <TouchableOpacity
                  style={{
                    flexDirection: 'row',
                    alignSelf: 'center',
                    // backgroundColor: colors.button,
                    marginTop: 20,
                    paddingHorizontal: 20,
                    paddingVertical: 10,
                    borderRadius: 30,
                    alignItems: 'center',
                  }}
                >
                  <ZText
                    style={{
                      fontSize: 12,
                      color: colors.mainBackground,
                      paddingLeft: 5,
                    }}
                  ></ZText>
                </TouchableOpacity>
              </View>
            </ScrollView>

            {work_order_item.isEnableWO ? null : (
              <View style={{ paddingBottom: insets.bottom }}>
                <TouchableOpacity
                  onPress={() => setShowAction(!showaction)}
                  style={{
                    flexDirection: 'row',
                    alignSelf: 'center',
                    backgroundColor: colors.button,
                    marginVertical: 10,
                    paddingHorizontal: 20,
                    paddingVertical: 10,
                    borderRadius: 30,
                    alignItems: 'center',
                    position: 'absolute',
                    // width: 50,
                    //height: 50,
                    alignItems: 'center',
                    justifyContent: 'center',
                    //  right: 10,
                    bottom: 45,
                  }}
                >
                  <Ionicons
                    name="add-outline"
                    size={20}
                    color={colors.mainBackground}
                  />
                  <ZText
                    style={{
                      fontSize: 12,
                      color: colors.mainBackground,
                      paddingLeft: 5,
                    }}
                  >
                    Actions
                  </ZText>
                </TouchableOpacity>
              </View>
            )}

            {/* {showButton && (
      
        )} */}
          </View>
          <Portal>
            <Modal style={{ justifyContent: 'flex-end' }} visible={showaction}>
              <TouchableOpacity
                style={{
                  alignItems: 'flex-end',
                  marginBottom: 15,
                  marginRight: 15,
                }}
                onPress={() => setShowAction(!showaction)}
              >
                <Ionicons name="close-circle" size={25} color={'white'} />
              </TouchableOpacity>
              <View
                style={{
                  backgroundColor: 'white',
                  paddingVertical: 20,
                  borderTopRightRadius: 20,
                  borderTopLeftRadius: 20,
                  paddingHorizontal: 15,
                }}
              >
                <ZText
                  style={{
                    //color: colors.text1,
                    fontSize: 18,
                    fontWeight: 'bold',
                    paddingVertical: 20,
                  }}
                >
                  Select an Action
                </ZText>
                <FlatList
                  data={actionArrayItem}
                  renderItem={renderActionUpdated}
                  keyExtractor={(Item, index) => '' + index}
                  ItemSeparatorComponent={Seperaterline}
                />
              </View>
            </Modal>

            {/* Task Line */}
            <Modal
              style={{ justifyContent: 'flex-end', flex: 1 }}
              visible={showTask}
            >
              <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                <TouchableOpacity
                  style={{
                    alignItems: 'flex-end',
                    marginBottom: 10,
                    marginRight: 15,
                  }}
                  onPress={() => {
                    Reload = '0';
                    setShowTask(!showTask);
                    if (offline) {
                      OfflineReloadTask();
                    } else {
                      ReloadTask();
                    }
                    taskEdited = false;
                  }}
                >
                  <Ionicons name="close-circle" size={25} color={'white'} />
                </TouchableOpacity>

                <View
                  style={{
                    marginTop: 10,
                    backgroundColor: 'white',
                    borderTopRightRadius: 20,
                    borderTopLeftRadius: 20,
                    paddingHorizontal: 10,
                  }}
                >
                  <ZText
                    style={{
                      // color: colors.text1,
                      fontSize: 18,
                      fontWeight: 'bold',
                      paddingVertical: 10,
                      marginTop: 10,
                    }}
                  >
                    Tasks Lines
                  </ZText>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      paddingVertical: 15,
                    }}
                  >
                    <TouchableOpacity
                      ref={perviousRef}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        flex: 1,
                      }}
                      onPress={goToPreviousPage}
                      disabled={currentPage === 0}
                    >
                      <Ionicons
                        name="chevron-back-outline"
                        size={23}
                        color={
                          currentPage === 0 ? colors.bgColor : colors.button
                        }
                      />
                      <Text
                        style={{
                          fontSize: 16,
                          color:
                            currentPage === 0 ? colors.bgColor : colors.button,
                        }}
                      >
                        Previous
                      </Text>
                    </TouchableOpacity>

                    <View style={{ flex: 1, alignItems: 'center' }}>
                      <Text style={{ fontSize: 16, fontWeight: 'bold' }}>
                        {currentPage + 1} of {taskAllcount}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        flex: 1,
                      }}
                      onPress={goToNextPage}
                      disabled={currentPage === taskLines.length - 1}
                    >
                      <ZText
                        style={{
                          fontSize: 16,
                          color:
                            currentPage === taskLines.length - 1
                              ? colors.bgColor
                              : colors.button,
                        }}
                      >
                        Next
                      </ZText>
                      <Ionicons
                        name="chevron-forward-outline"
                        size={23}
                        color={
                          currentPage === taskLines.length - 1
                            ? colors.bgColor
                            : colors.button
                        }
                      />
                    </TouchableOpacity>
                  </View>

                  <View>
                    <PagerView
                      scrollEnabled={enable}
                      ref={pagerRef}
                      style={{
                        width: Config.devWidth * 0.94,
                        height: Config.devHeight * 0.55,
                      }}
                      onPageSelected={e => onPageSelected(e)}
                      initialPage={currentPage}
                    >
                      {taskLines.map((item, index) =>
                        renderPagerViewItem({ item, index }),
                      )}
                    </PagerView>
                  </View>

                  <Seperaterline
                    style={{ marginHorizontal: -15, marginVertical: 5 }}
                  />
                  <View style={{ paddingBottom: insets.bottom }}>
                    <ZAppButton
                      onPress={() => {
                        taskCompleteCount = 0;
                        Reload = '1';
                        getUpdateTask(currentPage);
                      }}
                      caption={'Submit'}
                    />
                  </View>
                </View>
              </ScrollView>
            </Modal>

            {/* Asset List */}

            {/* PTW Member */}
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
                      fontWeight: 'bold',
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
                  The system is updating the PPM task lines.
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

            {/* Trip Start Popup */}
            <Modal
              style={{ justifyContent: 'flex-end' }}
              visible={showTripStart}
            >
              <TouchableOpacity
                style={{
                  alignItems: 'flex-end',
                  marginBottom: 15,
                  marginRight: 15,
                }}
                onPress={() => {
                  setShowTripStart(!showTripStart), setValue('');
                }}
              >
                <Ionicons name="close-circle" size={25} color={'white'} />
              </TouchableOpacity>
              <View
                style={{
                  backgroundColor: 'white',
                  paddingVertical: 20,
                  borderTopRightRadius: 20,
                  borderTopLeftRadius: 20,
                }}
              >
                <ZText
                  style={{ fontSize: 18, fontWeight: '600', paddingLeft: 15 }}
                >
                  Are you starting the trip?
                </ZText>
                <View
                  style={{
                    flexDirection: 'row',
                    paddingVertical: 20,
                    paddingHorizontal: 15,
                  }}
                >
                  <Ionicons
                    style={{ marginTop: 3 }}
                    name="location-outline"
                    size={15}
                    color={colors.button}
                  />
                  <ZText
                    style={{
                      fontSize: 13,
                      // color: colors.text1,
                      //width: '70%',
                    }}
                  >
                    {work_order_item.Location}
                  </ZText>
                </View>
                <LocationDetails />
                <View
                  style={{
                    alignContent: 'center',
                    justifyContent: 'center',
                    paddingHorizontal: 15,
                    paddingTop: 10,
                  }}
                >
                  <RadioButton.Group
                    onValueChange={newValue => setValue(newValue)}
                    value={value}
                  >
                    {!DelayTimeMinutes
                      ? delayEnable()
                      : work_order_item.StatusId !== '402'
                      ? delayChecking()
                      : ZConsole('delayChecking work_order_item.StatusId')}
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
                  onPress={() => TripStartWorkOrderNavigation()}
                />
              </View>
            </Modal>

            {/* Site Attend Popup */}
            <Modal
              style={{ justifyContent: 'flex-end' }}
              visible={showSiteAttend}
            >
              <View>
                <TouchableOpacity
                  style={{
                    alignItems: 'flex-end',
                    marginBottom: 15,
                    marginRight: 15,
                  }}
                  onPress={() => {
                    setShowSiteAttend(!showSiteAttend), setValue('');
                  }}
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
                    style={{ fontSize: 18, fontWeight: '600', paddingLeft: 15 }}
                  >
                    Are you at the site?
                  </ZText>
                  <View
                    style={{
                      flexDirection: 'row',
                      paddingVertical: 20,
                      paddingHorizontal: 15,
                    }}
                  >
                    <ZText
                      style={{
                        fontSize: 13,
                        //  color: colors.text1,
                        //width: '70%',
                      }}
                    >
                      {work_order_item.Location}
                    </ZText>
                  </View>
                  <LocationDetails />
                  <View
                    style={{
                      alignContent: 'center',
                      justifyContent: 'center',
                      paddingHorizontal: 15,
                      paddingTop: 10,
                    }}
                  >
                    <RadioButton.Group
                      onValueChange={newValue => setValue(newValue)}
                      value={value}
                    >
                      <View>
                        {radioSiteAttended.map((text, index) => {
                          var disable = text.disable;

                          if (offline) {
                            if (text.label === 'Yes' || text.label === 'No') {
                              disable = text.disable;
                            } else {
                              disable = true;
                            }
                          }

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
                                value={text.value}
                                uncheckedColor={colors.text2}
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
                    onPress={() => SiteWorkOrderNavigation()}
                  />
                </View>
              </View>
            </Modal>

            {/* Delayed Popup */}
            <Modal style={{ justifyContent: 'flex-end' }} visible={showDelayed}>
              <View>
                <TouchableOpacity
                  style={{
                    alignItems: 'flex-end',
                    marginBottom: 15,
                    marginRight: 15,
                  }}
                  onPress={() => {
                    setShowDelayed(!showDelayed), setValue('');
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
                    Enter the remarks for delay
                  </ZText>
                  <TextInput
                    textAlignVertical="top"
                    placeholder={'Write Remarks *'}
                    placeholderTextColor={'gray'}
                    multiline={true}
                    numberOfLines={2}
                    onChangeText={setdelayRemarks}
                    value={delayRemarks}
                    style={{
                      marginBottom: 10,
                      marginTop: 15,
                      paddingHorizontal: 8,
                      borderWidth: 0.5,
                      borderColor: 'silver',
                      borderRadius: 5,
                      color: colors.black,
                      backgroundColor: colors.textbackgroundclr,
                      height: 100,
                    }}
                  />
                  <View style={{ height: 70, marginBottom: 10 }}>
                    <ZFldDropDown
                      ddSearchProp={'label'}
                      ddLabelProp={'label'}
                      ddValueProp={'value'}
                      label={'Select Delay time(Minutes)'}
                      mandatory={true}
                      list={arrDelayed}
                      value={selected}
                      dropdownPosition={'top'}
                      placeholder={'Select Minutes'}
                      onChange={item => {
                        setSelected(item.value);
                      }}
                    />
                  </View>
                  <View
                    style={{
                      height: 1,
                      backgroundColor: 'lightgray',
                      marginVertical: 10,
                    }}
                  />
                  <ZAppButton
                    disabled={isDelayed}
                    style={{ marginHorizontal: 15 }}
                    caption={'Submit'}
                    onPress={() => delay_Validation()}
                  />
                </View>
              </View>
            </Modal>
            {/* Security Access and customer no responding */}
            <Modal
              style={{ justifyContent: 'flex-end' }}
              visible={showSecurity}
            >
              <View>
                <TouchableOpacity
                  style={{
                    alignItems: 'flex-end',
                    marginBottom: 15,
                    marginRight: 15,
                  }}
                  onPress={() => {
                    setShowSecurity(!showSecurity), setValue('');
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
                    {value === 'customer not responding'
                      ? 'Remarks '
                      : value === 'deferred'
                      ? 'Enter the Reason for Customer deferred, will revert'
                      : 'Enter the Reason for Security Access Issues'}
                  </ZText>
                  <TextInput
                    textAlignVertical="top"
                    placeholderTextColor={'gray'}
                    placeholder={
                      value === 'customer not responding'
                        ? 'Enter Remarks *'
                        : 'Enter Reason *'
                    }
                    multiline={true}
                    numberOfLines={2}
                    onChangeText={setdelayRemarks}
                    value={delayRemarks}
                    style={{
                      marginBottom: 10,
                      marginTop: 15,
                      paddingHorizontal: 8,
                      borderWidth: 0.5,
                      borderColor: 'silver',
                      borderRadius: 5,
                      color: colors.black,
                      backgroundColor: colors.textbackgroundclr,
                      height: 100,
                    }}
                  />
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
                    onPress={() =>
                      value === 'customer not responding'
                        ? delay_ValidationSite()
                        : value === 'deferred'
                        ? CustomerDeferredUpdate()
                        : SecurityAccessUpdate()
                    }
                  />
                </View>
              </View>
            </Modal>

            {/* Soft Service Popup */}
            <Modal style={{ justifyContent: 'flex-end' }} visible={showSSWo}>
              <View>
                <TouchableOpacity
                  style={{
                    alignItems: 'flex-end',
                    marginBottom: 15,
                    marginRight: 15,
                  }}
                  onPress={() => setShowSSWo(!showSSWo)}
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
                      fontSize: 25,
                      fontWeight: '600',
                      marginVertical: 20,
                    }}
                  >
                    Are you starting the work ?
                  </ZText>

                  <View style={{ flexDirection: 'row' }}>
                    <ZAppButton
                      style={{ marginHorizontal: 15 }}
                      caption={'Yes'}
                      onPress={() => {
                        ZCommon.ShowLoading(true), AcknowlegedSSWO();
                      }}
                    />
                    <ZAppButton
                      style={{ marginHorizontal: 15 }}
                      caption={'No'}
                      onPress={() => setShowSSWo(!showSSWo)}
                    />
                  </View>
                </View>
              </View>
            </Modal>

            {/* Status  Popup */}
            <Modal style={{ justifyContent: 'flex-end' }} visible={showStatus}>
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
          </Portal>
        </>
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
  buttonText: {
    fontSize: 21,
    fontWeight: 'bold',
    color: 'white',
  },
  buttonTouchable: {
    // flex: 1,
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
});

const formatDate = () => {
  var monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const today = new Date();
  var date = today.getDate(); //Current Date
  var month = today.getMonth() + 1; //Current Month
  var month_ = monthNames[today.getMonth()]; //Current Month with name
  var year = today.getFullYear(); //Current Year
  var hours = today.getHours(); //Current Hours
  var min = today.getMinutes(); //Current Minutes
  var sec = today.getSeconds(); //Current Seconds
  //Formate for date and time
  //yyyy-MM-dd hh:mm:ss
  DateAndTime =
    year + '-' + month + '-' + date + ' ' + hours + ':' + min + ':' + sec;
  ZConsole('Current Date and Time  ', DateAndTime);
  //yyyy-MM-dd
  TodayDate = year + '-' + month + '-' + date;

  ZConsole('Today ', TodayDate);
};
