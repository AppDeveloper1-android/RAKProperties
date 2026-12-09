import React, { useState, useEffect, useRef } from "react";
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  Platform,
  Alert,
  DeviceEventEmitter,
  NativeEventEmitter,
  PermissionsAndroid,
} from "react-native";
import { Modal, Provider, Portal } from "react-native-paper";
import { Dropdown } from "react-native-element-dropdown";
import Ionicons from "react-native-vector-icons/Ionicons";
import { RadioButton } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import MapView, { Marker } from "react-native-maps";
import {
  ZConsole,
  ZCommon,
  getRandomColor,
  openMap,
  checkValidString,
  isNullOrEmpty,
} from "@/Services/zFunctions";
import SignatureScreens from "react-native-signature-canvas";
import { ScrollView } from "react-native-gesture-handler";
import ZDistance from "@/Components/ZDistance";
import { Calendar } from "react-native-calendars";
import {
  ZAppButton,
  ZAppButton2,
  SeperatorLine,
  ZFormField,
  ZFldDropDown,
} from "@/Components/appComps";
import {
  apiGetPendingAllWO,
  apiAcknowleged,
  apiSaveStatusChange,
  apiGetInvoicelistbycustomer,
  apiWorkOrderRegret,
  apiWorkOrderDelayNotification,
  apiCustomerNotRespondingNotification,
  apiUpdateDelayTimeAsRead,
  apiIsScanValid,
  apiPPMTask,
  apiScanDetails,
  apiTransferTechnician,
  apiUpdateWOTechnician,
  apiCalendarTechnician,
  apiWODetailsCount,
} from "@/Services/getDBData";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Config, colors } from "@/Config";
import Zbox from "@/Config/Zbox";
import moment from "moment";
import { useSelector } from "react-redux";
import {
  listPendingWorkOrders,
  fetchLocalWOMeta1,
  insertEditingAcknowledgeSS,
  insertEditingAcknowledge,
  UpdateStatusLocal,
  insertEditingWorkOrderList,
} from "../offlineBox";
import { useSafeAreaInsets } from "react-native-safe-area-context";


const isAndroid = Platform.OS === "android";

/* 
Calendar
*/
let WOcount;
var newDateFormat;
//var currentDate
var filteredData;

const CompleteIcon = require("@/Assets/Images/icon_completed.png");
const PendingIcon = require("@/Assets/Images/icon_pending.png");
const EmptyIcon = require("@/Assets/Images/icon_empty.png");

var data1 = null;
var filteredData;
var ZData = {};
var ZDataTransfer = {};
var WorkOrderStatus,
  IsSupervisor,
  StaffId,
  AssignedTo,
  Status,
  WOType,
  StatusId;
let strStsId;
var ImageDateAndTime, TodayDate, DateAndTime;
var Status_params;
let DelayTime;
let DelayTimeMinutes;

let WO_Lat,
  WO_Long,
  CNResponse = "",
  isDelay;
var WorkOrderSourceId,
  inscope,
  IsCreditHold,
  IsCreditAvailable,
  ClientContractId,
  ClientId,
  WOId;
var signString = "";
var IsEOL, EOLQTNRevision, IsMandatory, TypeId;
var WOTypeId;
let statusMSG = "";
let taskCompleteCount = 0;
let taskAllcount = 0;
let beaconMCA = "";
const searchColumns = [
  "WONo",
  "WorkorderType",
  "WorkDescription",
  "Location",
  "Status",
  "AssignedTo",
  "AssignedToName",
  "Asset",
  "AssetCode",
  "MACAddress",
  "BaseUnitCode",
  "BaseUnitName",
  "ExternalRefNo",
  "TaskSheet",
];
let woArrayList2 = [];

export default Calendars = (props) => {
  const { offline } = useSelector((state) => state.global);
  const navigation = props.navigation;
  const insets = useSafeAreaInsets();
  /* Calendar */
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectMonth, setSelectMonth] = useState(false);
  const [month, setMonth] = useState("");
  const [markedDates, setMarkedDates] = useState("");
  const [arrayDates, setArrayDates] = useState([]);
  const [rawdata, setRawdata] = useState([]);

  const [filterDates, setFilterDates] = useState([]);
  const [currentDate, setCurrentDate] = useState(moment().format("DD-MM-YYYY"));
  const [currentDate2, setCurrentDate2] = useState("");

  const arrayCalendarList = [
    { rmno: "RM-10049427", p: "P1", service: "AC Call Out" },
    { rmno: "RM-10049427", p: "P2", service: "Plumbing" },
    { rmno: "RM-10049427", p: "P3", service: "Plumbing" },
    { rmno: "RM-10049427", p: "P4", service: "Plumbing" },
  ];

  /* For Loading */
  const [loading, setLoading] = useState(false);

  /* Data */
  const [zData, setzData] = useState("");

  /* Search Option */
  const [search, setSearch] = useState("");
  /* Filtered Data */
  const [filteredDataSource, setFilteredDataSource] = useState([]);
  /*  Master Data Source for the WO */
  const [masterDataSource, setMasterDataSource] = useState([]);
  /*  Master Data Source for the WO */
  const [resetrDataSource, setResetDataSource] = useState([]);
  const [reload, setReload] = useState(false);
  /* Trip Start State*/
  const [showTripStart, setShowTripStart] = useState(false);
  /* Site Attend */
  const [showSiteAttend, setShowSiteAttend] = useState(false);
  /* Delayed */
  const [showDelayed, setShowDelayed] = useState(false);
  /* Soft Service */
  const [showSSWo, setShowSSWo] = useState(false);
  /* Completed Status */
  const [showComplete, setShowComplete] = useState(false);
  /* Security and CNR */
  const [showSecurity, setShowSecurity] = useState(false);
  /* Dropdown state */
  const [selected, setSelected] = useState([]);
  /* Options save state */
  const [value, setValue] = useState("");
  /* remarks State */
  const [delayRemarks, setdelayRemarks] = useState("");
  /* Beacon Array List */
  const [beaconArray, setBeaconArray] = useState([]);
  /* Bar or QR Scanner  */
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();

  /* Staus Popup*/
  const [showStatus, setShowStatus] = useState(false);

  /* Transfer Tech */
  const [transferTechList, settransferTechList] = useState([]);
  const [showTransfer, setshowTransfer] = useState(false);
  const [selectedTransfer, setselectedTransfer] = useState("");

  const [hideOption, setHideOption] = useState(false);

  const [Supervisor, setSupervisor] = useState([]);
  const [SupervisorSelected, setSupervisorSelected] = useState("");

  /* Filter RM, PPM, and SS */
  const [isComplete, setIsComplete] = useState(true);
  const [isPending, setIsPending] = useState(true);
  const [showCancelled, setShowCancelled] = useState(true);

  /* Trip Start Options */
  const [radioTrip, setRadioTrip] = useState([
    {
      id: 1,
      label: "Yes",
      value: "yes",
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
      label: "Delayed",
      value: "delayed",
      disable: false,
    },
  ]);
  /* Trip Start Options */
  const [radioTrip2, setRadioTrip2] = useState([
    {
      id: 1,
      label: "Yes",
      value: "yes",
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
      label: "Delayed",
      value: "delayed",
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
      label: "Yes",
      value: "yes",
      disable: false,
      offline: true,
    },
    /* {
      id: 2,
      label: 'No',
      value: 'no',
      disable: false,
      offline: true,
    }, */
    {
      id: 3,
      label: "Customer Unavailable",
      value: "customer unavailable",
      disable: false,
      offline: false,
    },
    {
      id: 4,
      label: "Customer Not Responding",
      value: "customer not responding",
      disable: false,
      offline: false,
    },
    {
      id: 5,
      label: "Security Access Issue",
      value: "security access issue",
      disable: false,
      offline: false,
    },
    {
      id: 6,
      label: "Delayed",
      value: "delayed",
      disable: false,
      offline: false,
    },
    {
      id: 7,
      label: "Customer deferred, will revert",
      value: "deferred",
      disable: false,
      offline: false,
    },
  ]);

  /* Delayed Array */
  const arrDelayed = [
    { label: "10", value: "10" },
    { label: "15", value: "15" },
    { label: "30", value: "30" },
    { label: "45", value: "45" },
  ];
  /* Signature Scroll enable state and reference */
  const ref = useRef();
  const [scrollEnabled, setScrollEnabled] = useState(true);
  /* Rating state */
  const [rating, setRating] = useState(0);

  const handleRating = (value) => {
    setRating(value);
  };

  /* Rating Compoundent */
  const Star = ({ filled, onPress }) => (
    <TouchableOpacity style={{ marginLeft: 15 }} onPress={onPress}>
      <Ionicons
        name={filled ? "star" : "star-outline"}
        size={30}
        color="#00838F"
      />
    </TouchableOpacity>
  );

  // Sample Response
  /* {
  "Error": null,
  "Message": "Success",
  "PendingAllWorkOrders": [
    {
      "PendingWorkOrders": [
        Array
      ],
      "SupervisorLists": [
        Array
      ]
    }
  ],
  "Status": "1"
} */

  const [openedListItem, setOpenedListItem] = useState("");
  // state variable for opened listItem
  // if listItem toggled update state variable
  // if page state variable changed update commponent level state variable

  /* API Call with Axios */
  const loadWOData = async () => {
    //console.warn('API calling '+ moment().format('HH:mm:ss'))
    ZConsole("logInfo ", Config.userInfo.MobileNumber);
    setFilteredDataSource([]);
    setMasterDataSource([]);
    setResetDataSource([]);
    ZCommon.ShowLoading(true);
    ZConsole("calling WO data api");
    const response = await apiGetPendingAllWO();

    if (response && response.Message === "Success") {
      data1 = response;
      var masterData = response.PendingAllWorkOrders[0]?.PendingWorkOrders;
      var currentDate = moment().format("YYYY-MM-DD HH:mm:ss");
      if (masterData) {
        masterData = masterData.filter((item) =>
          item.WorkorderType.startsWith(Zbox.SelectedWOType),
        );
        const arr = [...masterData]; // api data
        const arr2 = arr.map((ele) => {
          let newField;
          let parsedDate = moment(
            ele.ScheduledDate1,
            "DD MMM YYYY HH:mm:ss:SSS",
          );
          let formattedDate = parsedDate.format("YYYY-MM-DD HH:mm:ss");
          let startDate = moment(formattedDate, "YYYY-MM-DD HH:mm:ss");
          let endDate = moment(currentDate, "YYYY-MM-DD HH:mm:ss");
          let calDate = diffYMDHMS(endDate, startDate);
          searchColumns.forEach(
            (clm) => (newField = newField + ele[clm] + " "),
          );
          const obj = {
            ...ele,
            searchField: newField.toLowerCase(),
            isPhotoRestricted: ele.isPhotoRestricted === "False" ? false : true,
            IsCustomerSignature:
              ele.IsCustomerSignature === "False" ? false : true,
            IsTechnicianSignature:
              ele.IsTechnicianSignature === "False" ? false : true,
            IsBulkSignature: ele.IsBulkSignature === "False" ? false : true,
            IsRequesterNotAvailable:
              ele.IsRequesterNotAvailable === "False" ? false : true,
            IsSkip: ele.IsSkip === "False" ? false : true,
            scheduledDays: calDate,
            isEnableWO:
              ele.AssignedTo === Config.userInfo.StaffId ? false : true,
            Asset: ele.Asset.trim() !== "-" ? ele.Asset : "",
          };
          return obj;
        });

        ZConsole("WO List ", arr2);
        setFilteredDataSource(arr2);
        setMasterDataSource(arr2);
        setResetDataSource(arr2);
      }

      //console.warn('API End '+ moment().format('HH:mm:ss'))
      var supervisorData = response.PendingAllWorkOrders[0]?.SupervisorLists;

      if (supervisorData) {
        setSupervisor(supervisorData);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const loadWOListLocal = async () => {
    ZCommon.ShowLoading(true);
    const arr = [...listPendingWorkOrders];
    ZConsole("WO Order List ", arr);
    const arr2 = arr.filter((item) =>
      item.WorkorderType.startsWith(Zbox.SelectedWOType),
    );
    const arr3 = arr2.filter((ele) => ele.StatusId !== "7");
    /*   const arr4 = arr3.map(ele => {
        let newField
        var currentDate = moment().format('YYYY-MM-DD HH:mm:ss');
        let parsedDate = moment(ele.ScheduledDate1, 'DD MMM YYYY HH:mm:ss:SSS');
        let formattedDate = parsedDate.format('YYYY-MM-DD HH:mm:ss');
        let startDate = moment(formattedDate, 'YYYY-MM-DD HH:mm:ss');
        let endDate = moment(currentDate, 'YYYY-MM-DD HH:mm:ss');
  
        let calDate = diffYMDHMS(endDate, startDate)
        searchColumns.forEach(clm => (newField = newField + ele[clm] + ' '))
        const obj = {
          ...ele,
       
          isPhotoRestricted: ele.isPhotoRestricted === 'False' ? false : true,
            IsCustomerSignature: ele.IsCustomerSignature === 'False' ? false : true,
            IsTechnicianSignature: ele.IsTechnicianSignature === 'False' ? false : true,
            IsBulkSignature: ele.IsBulkSignature === "False" ? false : true,
            IsSkip: ele.IsSkip === 'False' ? false : true,
          searchField: newField.toLowerCase(),
          scheduledDays: calDate,
          isEnableWO: ele.AssignedTo === Config.userInfo.StaffId ? false : true
        }
        return obj
      }) */

    ZConsole("WO List ", arr3);
    setFilteredDataSource(arr3);
    setMasterDataSource(arr3);
    ZCommon.ShowLoading(false);
    ZConsole("loaded WO List from Local");
  };

  /*  filteredData = filteredDataSource.filter(item =>
    item.WorkorderType.startsWith(Zbox.SelectedWOType),
  ) */

  const filters = (text) => {
    if (text) {
      const newData = masterDataSource.filter(function (item) {
        const itemData = item.WorkorderType
          ? item.WorkorderType.toUpperCase()
          : "".toUpperCase();
        const textData = text.toUpperCase();
        return itemData.indexOf(textData) > -1;
      });
      setFilteredDataSource(newData);
      // setSearch(text);
      //ZConsole('have data ' + text)
    } else {
      ZConsole("no data " + text);
      setFilteredDataSource(masterDataSource);
      // setSearch(text);
    }
  };

  //Signature Pad Size and style
  const imgWidth = Config.devWidth * 0.9;
  const imgHeight = 150;
  const style = `.m-signature-pad {box-shadow: none; border: none; } 
    .m-signature-pad--body {border: none;background-color: white;}
    .m-signature-pad--footer {display: none; margin: 0px;}
    body,html {
    width: ${imgWidth}px; height: ${imgHeight}px;}`;

  const FilePath = () => {
    ZConsole("FilePath ", ref.current.readSignature());

    var image_data = signString.split("data:image/png;base64,");

    ZConsole("image_data ", image_data);
  };

  const IconButton = ({ text, index }) => {
    return (
      <TouchableOpacity
        onPress={() => (
          //2020-01-01
          setCurrentDate2(moment().format("YYYY") + "-" + index + "-" + "01"),
          ZConsole("index", moment().format("YYYY") + "-" + index + "-" + "01"),
          setMonth(text)
        )}
      >
        <View
          style={{
            borderWidth: 1,
            borderColor: "lightgray",
            paddingHorizontal: 15,
            borderRadius: 8,
            alignItems: "center",
            height: Config.devHeight * 0.07,
            width: Config.devWidth * 0.3,
            marginVertical: 7,
            backgroundColor:
              text === month ? colors.button : colors.mainBackground,
            justifyContent: "center",
          }}
        >
          <ZText
            style={{
              color: text === month ? colors.mainBackground : colors.black,
              fontFamily: Config.font.regular,
            }}
          >
            {text}
          </ZText>
        </View>
      </TouchableOpacity>
    );
  };

  const WorkOrderItem = ({ witem }) => {
    const [seeMore, setSeeMore] = useState(false);
    const [seeMore1, setSeeMore1] = useState(false);
    const [seeMore2, setSeeMore2] = useState(false);
    return (
      <View
        style={{
          marginBottom: 10,
          backgroundColor: colors.mainBackground,
          paddingVertical: 15,
          paddingHorizontal: 15,
        }}
      >
        <ZText style={{ fontSize: 10 }}>
          {witem.WorkOrderTypeName !== "RM" ? witem.WorkOrderTypeName : ""} WO#
        </ZText>
        <TouchableOpacity
          onPress={() => {
            if (witem.WONo === openedListItem) {
              setOpenedListItem("");
              setSeeMore1(false);
              setSeeMore2(false);
            } else {
              setOpenedListItem(witem.WONo);
            }
            setSeeMore1(!seeMore1);
          }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 5,
          }}
        >
          <ZText style={{ fontSize: 16, fontWeight: "bold" }}>
            {witem.WONo}
          </ZText>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {witem.WorkOrderTypeName !== "PPM" ? (
              <>
                <ZText
                  style={{
                    fontSize: 12,
                    fontWeight: "bold",
                    color: witem.AppointmentStatusColor,
                  }}
                >
                  {witem.PriorityName}
                </ZText>
                <Ionicons
                  style={{ paddingHorizontal: 10, marginTop: 3 }}
                  name="ellipse"
                  size={5}
                  color={"gray"}
                />
              </>
            ) : null}

            <ZText
              style={{
                fontSize: 12,
                fontWeight: "bold",
                textTransform: "uppercase",
                color: witem.AppointmentStatusColor,
              }}
            >
              {witem.Status}
            </ZText>
            <TouchableOpacity
              /*   onPress={() => {
                setOpenedListItem(witem.WONo)

                setSeeMore1(!seeMore1)
              }} */
              style={{ paddingLeft: 10 }}
            >
              <Ionicons
                name={
                  seeMore1 === true
                    ? "chevron-up-outline"
                    : "chevron-down-outline"
                }
                size={18}
                color={seeMore1 === true ? "white" : "gray"}
              />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
        {openedListItem === witem.WONo ? (
          <TouchableOpacity
            onPress={() => setSeeMore2(!seeMore2)}
            style={{
              borderWidth: 1,
              borderColor: colors.borderclr,
              marginVertical: 10,
              paddingVertical: 15,
              borderRadius: 5,
              paddingHorizontal: 15,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View>
                <ZText style={{ fontSize: 13, fontWeight: "bold" }}>
                  {witem.ContractName}
                </ZText>
                <ZText style={{ fontSize: 12 }}>{witem.AssetCode}</ZText>
              </View>
              {/*  <TouchableOpacity onPress={() => setSeeMore2(!seeMore2)} >
                <Ionicons
                  name={
                    seeMore2 === true
                      ? 'chevron-up-outline'
                      : 'chevron-down-outline'
                  }
                  size={20}
                  color={'gray'}
                />
              </TouchableOpacity> */}
            </View>

            {/*  {openedListItem === witem.WONo && seeMore2 ? ( */}
            <>
              <SeperatorLine
                style={{ marginVertical: 10, marginHorizontal: -15 }}
              />

              {witem.WorkOrderTypeName === "RM" ? (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginTop: 3,
                  }}
                >
                  <View style={{ alignItems: "flex-start", height: "100%" }}>
                    <Ionicons
                      style={{ marginTop: 9 }}
                      name="calendar-outline"
                      size={15}
                      color={colors.text2}
                    />
                  </View>

                  <View style={{ flexDirection: "row", padding: 5 }}>
                    <View style={{ flex: 1.8 }}>
                      <ZText
                        style={{
                          fontSize: 13,
                          marginVertical: 3,
                          // paddingVertical: 2,
                          alignItems: "center",
                        }}
                      >
                        APT: {witem.ScheduledDate}
                      </ZText>
                      <ZText
                        style={{
                          fontSize: 13,
                          marginVertical: 3,
                          // paddingVertical: 2,

                          alignItems: "center",
                        }}
                      >
                        RRT: {witem.RRT}
                      </ZText>
                      <ZText
                        style={{
                          fontSize: 13,
                          marginVertical: 3,
                          // paddingVertical: 2,

                          alignItems: "center",
                        }}
                      >
                        JCT: {witem.JCT}
                      </ZText>
                    </View>
                    <View style={{ flex: 1.5 }}>
                      <View
                        style={{
                          marginVertical: 3,
                          // paddingVertical: 2,
                          paddingHorizontal: 5,
                          borderWidth: 0.5,
                          borderColor: "gray",
                          borderRadius: 5,
                          alignItems: "center",
                        }}
                      >
                        <ZText
                          style={{
                            fontSize: 13,
                          }}
                        >
                          {witem.scheduledDays}
                        </ZText>
                      </View>

                      <View
                        style={{
                          marginVertical: 3,
                          // paddingVertical: 2,
                          paddingHorizontal: 5,
                          borderWidth: 0.5,
                          borderColor: witem.RRTColor,
                          borderRadius: 5,
                          alignItems: "center",
                        }}
                      >
                        <ZText
                          style={{
                            fontSize: 13,
                          }}
                        >
                          {witem.RRTDuration}
                        </ZText>
                      </View>

                      <View
                        style={{
                          marginVertical: 3,
                          //paddingVertical: 2,
                          paddingHorizontal: 5,
                          borderWidth: 0.5,
                          borderColor: witem.JCTColor,
                          borderRadius: 5,
                          alignItems: "center",
                        }}
                      >
                        <ZText
                          style={{
                            fontSize: 13,
                          }}
                        >
                          {witem.JCTDuration}
                        </ZText>
                      </View>
                    </View>
                  </View>
                </View>
              ) : (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginTop: 3,
                  }}
                >
                  <View style={{ alignItems: "flex-start", height: "100%" }}>
                    <Ionicons
                      style={{ marginTop: 9 }}
                      name="calendar-outline"
                      size={15}
                      color={colors.text2}
                    />
                  </View>

                  <View style={{ flexDirection: "row", padding: 5 }}>
                    <View style={{ flex: 1.8 }}>
                      <ZText
                        style={{
                          fontSize: 13,
                          marginVertical: 3,
                          // paddingVertical: 2,
                          alignItems: "center",
                        }}
                      >
                        APT: {witem.ScheduledDate}
                      </ZText>
                      <ZText
                        style={{
                          fontSize: 13,
                          marginVertical: 3,
                          // paddingVertical: 2,

                          alignItems: "center",
                        }}
                      >
                        SCHD: {witem.ScheduledDate}
                      </ZText>
                      <ZText
                        style={{
                          fontSize: 13,
                          marginVertical: 3,
                          // paddingVertical: 2,

                          alignItems: "center",
                        }}
                      >
                        Window: {witem.JCT}
                      </ZText>
                    </View>
                    <View style={{ flex: 1.5 }}>
                      <View
                        style={{
                          marginVertical: 3,
                          // paddingVertical: 2,
                          paddingHorizontal: 5,
                          borderWidth: 0.5,
                          borderColor: "gray",
                          borderRadius: 5,
                          alignItems: "center",
                        }}
                      >
                        <ZText
                          style={{
                            fontSize: 13,
                          }}
                        >
                          {witem.scheduledDays}
                        </ZText>
                      </View>

                      <View
                        style={{
                          marginVertical: 3,
                          // paddingVertical: 2,
                          paddingHorizontal: 5,
                          borderWidth: 0.5,
                          backgroundColor: witem.ScheduledColor,
                          borderColor: witem.JCTColor,
                          borderRadius: 5,
                          alignItems: "center",
                        }}
                      >
                        <ZText
                          style={{
                            fontSize: 13,
                          }}
                        >
                          {witem.ScheduledStatus}
                        </ZText>
                      </View>

                      <View
                        style={{
                          marginVertical: 3,
                          //paddingVertical: 2,
                          paddingHorizontal: 5,
                          borderWidth: 0.5,
                          borderColor: witem.JCTColor,
                          borderRadius: 5,
                          alignItems: "center",
                        }}
                      >
                        <ZText
                          style={{
                            fontSize: 13,
                          }}
                        >
                          {witem.JCTDuration}
                        </ZText>
                      </View>
                    </View>
                  </View>
                </View>
              )}

              {/* location */}
              <View style={{ flexDirection: "row", paddingVertical: 10 }}>
                <Ionicons
                  style={{ marginTop: 3 }}
                  name="location-outline"
                  size={15}
                  color={colors.text2}
                />
                <ZText
                  style={{
                    fontSize: 13,
                    // color: colors.text1,
                    paddingLeft: 5,
                    width: "70%",
                  }}
                >
                  {witem.Location}
                </ZText>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons
                  name="file-tray-outline"
                  size={15}
                  color={colors.text2}
                />
                <ZText
                  style={{
                    fontSize: 13,
                    //color: colors.text1,
                    paddingLeft: 5,
                  }}
                >
                  {/*   {!checkValidString(witem.Asset) ? 'No Asset Linked' : witem.Asset} */}

                  {witem.WorkOrderTypeName !== "PPM"
                    ? !isNullOrEmpty(witem.Asset)
                      ? witem.Asset + " - " + witem.AssetTag
                      : "No Asset Linked"
                    : witem.WorkDescription}
                </ZText>
              </View>

              {witem.WorkOrderTypeName === "RM" ? (
                <View style={{ flexDirection: "row", paddingVertical: 10 }}>
                  <View style={{}}>
                    <Ionicons
                      name="reader-outline"
                      size={15}
                      color={colors.text2}
                    />
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      flexWrap: "wrap",
                      paddingLeft: 5,
                    }}
                  >
                    <ZText style={{ fontSize: 13 }}>
                      {!isNullOrEmpty(witem.ServiceGroupName)
                        ? witem.ServiceGroupName
                        : null}
                    </ZText>
                    <ZText style={{ fontSize: 13 }}>
                      {!isNullOrEmpty(witem.FaultCategoryName)
                        ? " / " + witem.FaultCategoryName
                        : null}
                    </ZText>
                    <ZText style={{ fontSize: 13 }}>
                      {!isNullOrEmpty(witem.FaultCode)
                        ? " / " + witem.FaultCode
                        : null}
                    </ZText>
                  </View>
                </View>
              ) : null}

              <SeperatorLine
                style={{ marginVertical: 10, marginHorizontal: -15 }}
              />
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <ZAppButton2
                  style={{ width: "47%" }}
                  caption={"View Info"}
                  onPress={() => {
                    ZData = witem;
                    WorkOrderDetails(2);
                  }}
                />
                {/* Reached at site */}

                {Config.isTransferTechnician ? (
                  <ZAppButton
                    style={{
                      width: "47%",
                    }}
                    caption={"Transfer"}
                    onPress={() => TransferWorkOrder(witem)}
                  />
                ) : (
                  <ZAppButton
                    disabled={witem.isEnableWO}
                    style={{
                      width: "47%",
                      opacity: witem.isEnableWO ? 0.5 : 1,
                    }}
                    caption={
                      witem.StatusId === "2"
                        ? "Start Trip"
                        : witem.StatusId === "3"
                        ? "Change Status"
                        : witem.StatusId === "402"
                        ? "Change Status"
                        : "Change Status"
                    }
                    onPress={() => CallWO(witem)}
                  />
                )}
                {/*    {witem.isEnableWO ? <ZAppButton
                  style={{
                    width: '47%',
                  }}
                  caption={
                    'Transfer'
                  }
                  onPress={() => TransferWorkOrder(witem)}
                /> : <ZAppButton
                  disabled={witem.isEnableWO}
                  style={{
                    width: '47%',
                    opacity: witem.isEnableWO ? 0.5 : 1,
                  }}
                  caption={
                    witem.StatusId === '2'
                      ? 'Start Trip'
                      : witem.StatusId === '3'
                        ? 'Change Status'
                        : witem.StatusId === '402'
                          ? 'Change Status'
                          : 'Change Status'
                  }
                  onPress={() => CallWO(witem)}
                />} */}
              </View>
            </>
            {/*   ) : null} */}
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };

  /* 
  Assigned 2
  Site Attended 3
  Work Started 17
  Ready to Execute  80
 */

  const CommonDataCollections = () => {
    DateAndTime = moment().format("yyyy-MM-DD hh:mm:ss");
    Status = ZData.Status;
    IsSupervisor = Config.userInfo?.IsSupervisor;
    StaffId = Config.userInfo?.StaffId;
    AssignedTo = ZData.AssignedTo;
    WOType = ZData.WorkorderType;
    WorkOrderStatus = ZData.StatusId;
    WorkOrderSourceId = ZData.WorkOrderSourceId;
    inscope = ZData.inscope;
    IsCreditHold = ZData.IsCreditHold;
    IsCreditAvailable = ZData.IsCreditAvailable;
    ClientContractId = ZData.ClientContractId;
    ClientId = ZData.ClientId;
    WOId = ZData.WOId;
    DelayTimeMinutes = Number(ZData.DelayTimeMinutes);
    DelayTime = Number(ZData.DelayTime);
    WO_Lat = ZData.Latitude;
    WO_Long = ZData.Longitude;

    CNResponse = Number(ZData.customerNoResTime);
    IsEOL = ZData.IsEOL;
    EOLQTNRevision = ZData.EOLQTNRevision;
    IsMandatory = ZData.IsMandatory;
    TypeId = ZData.TypeId;

    // CNResponse = 5;
    //DelayTimeMinutes = 10;
    // DelayTime = 0;

    ZConsole("CNResponse ", CNResponse);

    // DelayTimeMinutes ? ZConsole('Yes') : ZConsole('No')
    // DelayTimeMinutes >= 10 ? ZConsole('Yes') : ZConsole('No')

    //ZConsole('DelayTimeMinutes ', DelayTimeMinutes)
    // ZConsole('DelayTimeMinutes ', DelayTime)
    //Delayed
    if (WorkOrderStatus === "402") {
      if (DelayTimeMinutes) {
        if (DelayTime > DelayTimeMinutes) {
          ZConsole("Delay false and updated");
          updateItem2(6, false);
          DelayUpdated();
        } else {
          ZConsole("Delay true");
          updateItem2(6, true);
        }
      } else {
        ZConsole("Delay else part");
        updateItem2(6, false);
      }

      if (ZData.customerNoResTime) {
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
        ZConsole("CNResponse Empty String");
        updateItem2(4, false);
        updateItem2(5, false);
        updateItem2(3, false);
      }

      /*  if (CNResponse && CNResponse > 10) {
        ZConsole('CNResponse Yes')
        updateItem2(4, true)
        updateItem2(5, true)
        updateItem2(3, false)
      } else {
        ZConsole('CNResponse No')
        updateItem2(4, false)
        updateItem2(5, false)
        updateItem2(3, false)
      } */
    }
  };

  const updateItem2 = (itemId, setDisable) => {
    const updatedItems = [...radioSiteAttend];
    const index = updatedItems.findIndex((item) => item.id === itemId);

    ZConsole("Find Index ", itemId, " index", index);

    updatedItems[index].disable = setDisable;

    if (itemId === 3) {
      ZConsole("index for CNR ", index);

      if (ZData.customerNoResTime) {
        if (CNResponse > 10) {
          updatedItems.splice(3, 1);
        } /* else if (CNResponse > -1) {
          //updatedItems.splice(index, 1)
        } */
      } else {
        ZConsole("CNResponse Empty String");
        updatedItems.splice(index, 1);
      }

      /*  CNResponse
        ? CNResponse > 10
          ? updatedItems.splice(3, 1)
          : updatedItems.splice(index, 1)
        : updatedItems.splice(index, 1) */
    }

    if (itemId === 4) {
      setDisable ? updatedItems.splice(index, 1) : null;
    }

    ZConsole(updatedItems);
    setRadioSiteAttended(updatedItems);
  };

  const SiteAttendedDelay = () => {
    ZConsole("DelayTimeMinutes ", DelayTimeMinutes);
    ZConsole("DelayTime ", DelayTime);
    if (DelayTime >= DelayTimeMinutes) {
      // DelayUpdated()
      ZConsole("Delay false and updated");
      updateItem(5, false);
    } else {
      ZConsole("Delay true");
      updateItem(5, true);
    }
  };

  const SiteAttendedDelay2 = () => {
    ZConsole("DelayTimeMinutes ", DelayTimeMinutes);
    ZConsole("DelayTime ", DelayTime);
    if (DelayTime >= DelayTimeMinutes) {
      DelayUpdated();
      ZConsole("Delay false and updated");
      updateItem2(6, false);
    } else {
      ZConsole("Delay true");
      updateItem2(6, true);
    }
  };

  const updateItem = (itemId, setDisable) => {
    // Create a copy of the original array
    const updatedItems = [...radioSiteAttended];

    ZConsole("Current Array ", updatedItems);
    // Locate the object you want to update in the copied array
    const index = updatedItems.findIndex((item) => item.id === itemId);

    ZConsole("index ", index);

    updatedItems[index].disable = setDisable;

    ZConsole(updatedItems);
    // Set the state of the original array to the updated copy
    setRadioSiteAttended(updatedItems);
  };

  /* Work Order Notes */
  const loadTask = async () => {
    taskCompleteCount = 0;
    taskAllcount = 0;
    if (offline) {
      ZCommon.ShowLoading(true);
      const arr = fetchLocalWOMeta1("Taskline", "WOId", ZData.WOId);
      if (arr) {
        const WOTask = arr;
        taskAllcount = WOTask.length;
        ZConsole("offline loadTask All count", taskAllcount);

        WOTask.forEach((item) => {
          item.IsCompleted === "True" ? taskCompleteCount++ : "";
        });
      }

      ZCommon.ShowLoading(false);
      if (taskAllcount === taskCompleteCount) {
        props.navigation.navigate("WorkOrderStack", {
          screen: "ChangeStatus",
          params: {
            work_order_item: ZData,
            fromScreen: "1",
            onPhoto: () => {},
            onStatusUpdate: () => {},
          },
        });
      } else {
        ZCommon.ShowSnack("Please complete all task!");
      }

      return;
    }

    ZCommon.ShowLoading(true);

    const params = {
      WorkOrderId: ZData.WOId,
      StatusId: "0",
    };

    ZConsole("calling Task Line api");
    const response = await apiPPMTask(params);

    if (response && response.Status === "1") {
      //Console(response.WorkOrders[0].PPMPendingWorkOrderView)
      const WOTask2 = response.WorkOrders[0]?.PPMPendingWorkOrderView;
      if (WOTask2) {
        const WOTask = response.WorkOrders[0]?.PPMPendingWorkOrderView;

        // WODescription = WOTask[0].WorkDescription

        /* Work Order Total count */
        taskAllcount = WOTask.length;
        ZConsole("All count", taskAllcount);

        WOTask.forEach((item) => {
          item.IsCompleted === "True" ? taskCompleteCount++ : "";
        });
      }
    }

    ZCommon.ShowLoading(false);
    await loadPPMCount();
    /*  if (taskAllcount === taskCompleteCount) {
 
       props.navigation.navigate('WorkOrderStack', {
         screen: 'ChangeStatus',
         params: {
           work_order_item: ZData,
           fromScreen: '1',
           onPhoto: () => { },
           onStatusUpdate: () => { },
         },
       })
     } else {
       ZCommon.ShowSnack('Please complete all task!')
     } */
  };

  /* Task Line Count */
  const loadPPMCount = async () => {
    /// ZCommon.ShowLoading(true)
    try {
      const params = {
        WorkOrderId: ZData.WOId,
        PhotoSource: Zbox.WorkOrder,
        ClientContractId: ZData.ClientContractId,
        AssetId: ZData.AssetId,
      };
      ZConsole("calling WO Details api");
      const response = await apiWODetailsCount(params);
      if (
        response &&
        response.Status === "1" &&
        response.WODetailsCount?.length
      ) {
        allCount = response.WODetailsCount[0];

        PendingPPMTaskCount = Number(allCount.PendingPPMTaskCount);
        TotalPPMTaskLineCount = Number(allCount.TotalPPMTaskLineCount);
        CompletedPPMTaskCount = Number(allCount.CompletedPPMTaskCount);

        let totalPPM = PendingPPMTaskCount + CompletedPPMTaskCount;
        ZConsole(
          "Both The Total PendingPPMTaskCount + CompletedPPMTaskCount ",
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
              props.navigation.navigate("WorkOrderStack", {
                screen: "ChangeStatus",
                params: {
                  work_order_item: ZData,
                  fromScreen: "1",
                  onPhoto: () => {},
                  onStatusUpdate: () => {},
                },
              });
            } else {
              ZConsole("Reload 3");
              ZCommon.ShowSnack("Please complete all task!");
            }
          } else {
            // Some tasks are pending
            ZCommon.ShowSnack("Please complete all task!");
            // Reload the task list
            ZConsole("Reload 2");
          }
        } else {
          ZConsole("Reload 1");
          // There are tasks to reload
          ZCommon.ShowSnack("Please complete all task!");
        }
      }
    } catch (err) {
      // handle rejection
      console.error(err);
    }
  };

  const CallWO = (WOItems) => {
    //Clear data
    setValue("");

    setzData(WOItems);
    ZData = WOItems;
    ZConsole("Selected Status " + ZData.StatusId);

    StatusId = ZData.StatusId;

    ZConsole("WorkorderType " + ZData.WorkorderType);
    //Based on the Work Order Type

    if (StatusId === "17") {
      if (ZData.WorkorderType !== "Reactive Maintenance") {
        loadTask();
      } else {
        props.navigation.navigate("WorkOrderStack", {
          screen: "ChangeStatus",
          params: {
            work_order_item: ZData,
            fromScreen: "1",
            onPhoto: () => {},
            onStatusUpdate: () => {},
          },
        });
      }
    } else if (ZData.WorkorderType === "Preventive Maintenance") {
      PPM_Navigation();
    } else if (ZData.WorkorderType === "Reactive Maintenance") {
      RM_Navigation();
    } else if (ZData.WorkorderType === "Soft Services") {
      SS_Navigation();
    }

    //Assign 2
    //Site Attended 3
    //Trip Start 402
    // Work Start 17

    /*  if (StatusId === "2") {
       setShowTripStart(!showTripStart)
     } else if (StatusId === "3") {
 
     } else if (StatusId === "402") {
       setShowSiteAttend(!showSiteAttend)
     } */

    // DelayUpdated();
  };

  // Transfer Technician List Call
  const loadTransferTechnician = async (id) => {
    ZCommon.ShowLoading(true);
    ZConsole("calling Transfer Technician api");
    const params = {
      AppointmentDateTime: moment().format("yyyy-MM-DD hh:mm:ss"),
      AssignedTechnicianId: Config.userInfo.StaffId,
      WorkOrderId: id,
    };
    ZConsole("Transfer Technician Data ", params);

    const response = await apiTransferTechnician(params);
    ZConsole("Transfer Technician List response ", response);
    if (
      response &&
      response.Status === "1" &&
      response?.TechnicianList?.length
    ) {
      var arr = response?.TechnicianList;

      settransferTechList(arr);

      setshowTransfer(true);
    }
    ZCommon.ShowLoading(false);
  };

  const TransferWorkOrder = (WOItems) => {
    ZDataTransfer = WOItems;
    loadTransferTechnician(WOItems.WOId);
    // setshowTransfer(true)
  };

  const UpdateTransferTech = async () => {
    if (!selectedTransfer || !checkValidString(selectedTransfer.Id)) {
      ZCommon.ShowSnack("Please select Technician for transfer");
      return;
    }
    setshowTransfer(false);
    await updateWOTechnician();
  };

  //Updated Transfer Technician List Call
  const updateWOTechnician = async () => {
    ZCommon.ShowLoading(true);
    ZConsole("calling Updated Transfer Technician api");
    const params = {
      AppointmentDateTime: moment().format("yyyy-MM-DD hh:mm:ss"),
      TechnicianId: selectedTransfer.Id,
      WorkOrderId: ZDataTransfer.WOId,
    };
    ZConsole("Updated Transfer Technician Data ", params);

    const response = await apiUpdateWOTechnician(params);
    ZConsole("Updated Transfer Technician List response ", response);
    if (response && response.Status === "1") {
      ZCommon.ShowSnack("Workorder Transfered Successfully..!");
      //loadWOData();
      LoadLocation();
    }
    ZCommon.ShowLoading(false);
  };

  const SS_Navigation = () => {
    CommonDataCollections();

    ZConsole("SS Details ", WorkOrderStatus);
    if (WorkOrderStatus === "2") {
      setShowSSWo(true);
    } else {
    }
    /*  const arr2 = ['17', '6', '3', '402', '401']

    if (arr2.includes(WorkOrderStatus)) {
      if (Status === 'Trip Started' || Status === 'TRIP STARTED') {
        SiteAttend()
      } else {
        if (ZData.IsCreditHold === 'True') {
          ZConsole('RecieptScreen')
        } else {
          //props.navigation.navigate('ChangeStatus', { work_order_item: ZData })
          ZConsole('SS Details Screen')
          WorkOrderType()
        }
      }
    } else {
      TripStart()
    } */
  };
  // RM and PPM Conditions to work order view or popups are trip start and site attend
  const RM_Navigation = () => {
    CommonDataCollections();
    const arr2 = ["17", "6", "3", "80", "402", "401"];

    if (arr2.includes(WorkOrderStatus)) {
      if (Status === "Trip Started" || Status === "TRIP STARTED") {
        SiteAttend();
      } else {
        if (IsEOL === "YES" && EOLQTNRevision === "YES") {
          WorkOrderType();
        } else {
          if (WorkOrderSourceId === "95") {
            //Invoice API call
            InvoiceAPI();
          } else {
            // if Inscope is true and IsCreditHold is true call the Inovice API, else go for the WO Details page
            // if Inscope is false check the IsCreditAvailable id 0 call the Inovice API, else go for the WO Details page
            if (inscope === "True") {
              if (IsCreditHold === "True") {
                //Invoice API call
                InvoiceAPI();
              } else {
                //flag 0
                // WO details page

                ZConsole("RM Details Screen 1");
                WorkOrderType();
              }
            } else {
              // WO details page
              if (IsCreditAvailable === "0") {
                //Invoice API call
                InvoiceAPI();
              } else {
                //flag 0
                // WO details page
                //props.navigation.navigate('RMDetails', { work_order_item: ZData })
                ZConsole("RM Details Screen 2");
                WorkOrderType();
              }
            }
          }
        }
      }
    } else {
      TripStart();
    }
  };

  const PPM_Navigation = () => {
    CommonDataCollections();
    const arr2 = ["17", "6", "3", "402", "401"];

    if (arr2.includes(WorkOrderStatus)) {
      if (Status === "Trip Started" || Status === "TRIP STARTED") {
        SiteAttend();
      } else {
        if (ZData.IsCreditHold === "True") {
          ZConsole("RecieptScreen");
        } else {
          WorkOrderType();
        }
      }
    } else {
      TripStart();
    }
  };

  const SiteAttend = () => {
    // if IsSupervisor is 1 and checking the staffid and assigedTO is equal open popup the site attended
    // if IsSupervisor is 1 and checking the staffid and assigedTO is not equal just navigate to WO details page
    // if IsSupervisor is 0 open the site attended popup

    if (IsSupervisor === "1") {
      //checking the staffId and assignedTo
      if (StaffId === AssignedTo) {
        // Site Attended Popup
        setShowSiteAttend(true);
      } else {
        //flag 2
        //Supervisor can view the WO details can't update any status of wo
        // Need add one flag for hide the bottom footer in Details page

        ZConsole("SiteAttend Details Screen");
        WorkOrderType();
      }
    } else {
      // Site Attended Popup
      setShowSiteAttend(true);
    }
  };

  const TripStart = () => {
    // if IsSupervisor is 1 and checking the staffid and assigedTO is equal open popup the trip start
    // if IsSupervisor is 1 and checking the staffid and assigedTO is not equal just navigate to WO details page
    // if IsSupervisor is 0 open the trip start popup

    if (IsSupervisor === "1") {
      //checking the staffId and assignedTo
      if (StaffId === AssignedTo) {
        // Trip Start Popup
        setShowTripStart(true);
      } else {
        //flag 2
        //Supervisor can view the WO details can't update any status of wo
        // Need add one flag for hide the bottom footer in Details page

        ZConsole("SiteAttend Details Screen");

        WorkOrderType();
      }
    } else {
      // Trip Start Popup
      setShowTripStart(true);
    }
  };

  const WorkOrderDetails = (status) => {
    ZConsole("Work Order Type Details", status);

    props.navigation.navigate("WorkOrderStack", {
      screen: "WorkOrderdetails",
      params: {
        work_order_item: ZData,
        fromScreen: "2",
        Status: status,
        item_from: "0",
      },
    });
  };

  const WorkOrderType = () => {
    ZConsole("Work Order Type Change Status");
    props.navigation.navigate("WorkOrderStack", {
      screen: "ChangeStatus",
      params: {
        work_order_item: ZData,
        fromScreen: "1",
        onPhoto: () => {},
        onStatusUpdate: () => {},
      },
    });
  };

  const InvoiceAPI = async () => {
    ZCommon.ShowLoading(true);

    const params = {
      ClientId: ClientId,
      ClientContractId: ClientContractId,
      WorkOrderId: WOId,
    };

    const response = await apiGetInvoicelistbycustomer(params);
    //{"CustomerInvoiceDetail":null,"Error":null,"Message":"No Invoices Available","Status":"0"}
    if (response && response.Status === "0") {
      WorkOrderType();
    } else {
      ZConsole("Receipt Screen");
    }

    ZCommon.ShowLoading(false);
  };

  const TripStartWorkOrderNavigation = () => {
    ZConsole("ZData from WO ", ZData.WorkorderType);

    if (Object.keys(value).length == 0) {
      ZCommon.ShowSnack("Please Select Options !");

      return;
    }

    setShowTripStart(!showTripStart);
    value === "yes"
      ? TripStartWorkOrderNavigation2()
      : value === "no"
      ? ZConsole("Status Change no")
      : value === "delayed"
      ? setShowDelayed(!showDelayed)
      : null;
  };

  const TripStartWorkOrderNavigation2 = () => {
    ZConsole("ZData from WO ", ZData.WorkorderType);

    value === "yes"
      ? ZConsole("Status Change yes")
      : value === "no"
      ? ZConsole("Status Change no")
      : value === "delayed"
      ? ZConsole("Status Change no")
      : ZConsole("Status Change nothing");

    ZConsole(" ZData.WOId, ", ZData.WOId);
    if (WorkOrderStatus === "2") {
      strStsId = "1";
    } else {
      strStsId = WorkOrderStatus;
    }

    const arr2 = ["2", "25", "5", "19"];

    if (arr2.includes(WorkOrderStatus)) {
      Acknowleged();
    } else if (WorkOrderStatus === "402") {
      Acknowleged();
    } else {
      WorkOrderDetails("0");
    }
  };

  /*   {
      id: '3',
      label: 'Customer Not Responding',
      value: 'customer not responding',
    },
    {
      id: '4',
      label: 'Security Access Issue',
      value: 'security access issue',
    },
    { */
  // Site Attended yes option is pressed
  const SiteWorkOrderNavigation = () => {
    ZConsole("ZData from WO ", ZData.WorkorderType);

    if (Object.keys(value).length == 0) {
      ZCommon.ShowSnack("Please Select Options !");
      return;
    }

    setShowSiteAttend(!showSiteAttend);
    value === "yes"
      ? SiteWorkOrderNavigation2()
      : value === "no"
      ? ZConsole("Status Change no")
      : value === "delayed"
      ? setShowDelayed(!showDelayed)
      : value === "customer not responding"
      ? setShowSecurity(!showSecurity)
      : value === "security access issue"
      ? setShowSecurity(!showSecurity)
      : value === "customer unavailable"
      ? CustomerUnavailable()
      : null;
  };

  /* const CustomerUnavailable = () => {
    props.navigation.navigate("WorkOrderStack", {
      screen: "ChangeStatus",
      params: {
        work_order_item: ZData,
        fromScreen: "1",
        onPhoto: () => {},
        onStatusUpdate: () => {},
      },
    });
  }; */

  const CustomerUnavailable = (prop) => {
    //Client will be alerted on this are you sure you want to proceed?
    Alert.alert(
      "Client will be Notified !",
      "Are you sure you want to proceed ?",
      [
        {
          text: "No",
          onPress: () => ZConsole("Cancel Pressed"),
          style: "cancel",
        },
        {
          text: "Yes",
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
      WorkOrderId: ZData.WOId,
      StatusId: "6",

      StaffId: "0",
      MobileNumber: Config.userInfo.MobileNumber,
      StatusTime: DateAndTime,

      Notes: "",
      Latitude: Config.latitude,
      Longitude: Config.longitude,

      SignatureHold: "0",
      ServiceReportRequested: "0",
      ServiceReportEmailId: "",

      Rating: "",
      Remarks: "Customer Unavailable",
      AppVersion: Config.AppVersion,

      ExtendDate: "",
      DurationTime: "",
      HoldReasonId: "",

      causeID: "0",
      ResolutionID: "0",
      rootCauseRemark: "",
      ResolutionRemark: "",
      SelfHoldDate: "",
      SelfHoldEndDate: "",
      ReviewedBy: "0",
    };

    ZConsole("Customer Unavailable ", Status_params);

    ZCommon.ShowLoading(true);

    const response = await apiSaveStatusChange(Status_params);
    ZConsole("Updated Status Change Response  ", JSON.stringify(response));
    if (
      response &&
      response?.MRRequestStatus === "true" &&
      response?.Status === "true"
    ) {
      ZCommon.ShowSnack("Status Updated");
      ReloadAPI();
    }
    ZCommon.ShowLoading(false);
  };

  // Site Attended yes option is pressed
  const SiteWorkOrderNavigation2 = () => {
    ZConsole("ZData from WO ", ZData.WorkorderType);

    ZConsole(" ZData.WOId, ", ZData.WOId);
    if (WorkOrderStatus === "2") {
      strStsId = "1";
    } else {
      strStsId = WorkOrderStatus;
    }

    /* --------------- */
    if (WorkOrderStatus === "402") {
      //Acknowleged()

      if (ZData.WorkorderType === "Reactive Maintenance") {
        Acknowleged();
      } else {
        IsScanValid();
      }

      // const daa = {...ZData,StatusId:'3',Status:'Site Attended'}

      //ZConsole('Updated Data ', daa)
    } else {
      WorkOrderDetails("0");
    }
  };

  /* {
    "Error": null,
    "IsValid": "0",
    "Message": "Timeout please scan again.",
    "Status": "0"
} */
  // Is Scan API Call
  const IsScanValid = async () => {
    ZCommon.ShowLoading(true);
    ZConsole("calling IsScanValid api");
    const params = {
      WorkOrderId: ZData.WOId,
    };
    ZConsole("IsScanValid Data ", params);

    const response = await apiIsScanValid(params);

    if (response && response?.Status === "1") {
      // Acknowleged()
      if (ZData.WorkorderType === "Soft Services") {
        AcknowlegedSSWO();
      } else {
        Acknowleged();
      }
    } else {
      if (IsMandatory === "True") {
        if (TypeId === Config.userInfo.BeaconTypeId) {
          WOTypeId = TypeId;
          await startScan();
          setReload(true);
        } else if (TypeId === Config.userInfo.BarCodeTypeId) {
          WOTypeId = TypeId;
          setScan(true);
          setResult();
          setReload(true);
        } else if (TypeId === Config.userInfo.QRTypeId) {
          WOTypeId = TypeId;
          setScan(true);
          setResult();
          setReload(true);
        } else if (TypeId === Config.userInfo.RFIDTypeId) {
          WOTypeId = TypeId;
        }
      } else {
        if (ZData.WorkorderType === "Soft Services") {
          AcknowlegedSSWO();
        } else {
          Acknowleged();
        }
      }
    }

    ZCommon.ShowLoading(false);
  };

  // Is Scan DetailsAPI Call
  const IsScanDetails = async (ScanCode) => {
    ZConsole("calling Scan Details api");
    const params = {
      ScanType: WOTypeId,
      ScanCode: ScanCode,
      DeviceDateTime: moment().format("yyyy-MM-DD hh:mm:ss"),
      AppScreen: "Workorder List",
    };
    ZConsole("Scan Details Data ", params);

    const response = await apiScanDetails(params);
    ZConsole("Scan Details response ", response);
  };

  // WorkOrderAcknowledged API Call
  const Acknowleged = async () => {
    ZCommon.ShowLoading(true);
    ZConsole("calling Acknowleged api");
    const params = {
      WorkOrderId: ZData.WOId,
    };
    ZConsole("Acknowleged Data ", params);

    if (offline) {
      await insertEditingAcknowledge(ZData.WOId, { list1Params: params });
      StatusUpdate();
      return;
    }

    const response = await apiAcknowleged(params);
    /* {
  "Error": null,
  "Message": "Success",
  "Status": "true",
  "WorkOrderAcknowledged": {
    "Status": "true"
  }
} 
 {"Error":null,"Message":"Something went wrong!","Status":"0","WorkOrderAcknowledged":null}
*/
    // ZConsole('Acknowleged Response  ', JSON.stringify(response))
    if (response && response?.Message === "Success") {
      ZConsole("Acknowleged Response  ", JSON.stringify(response));
      StatusUpdate();
      ZConsole("StatusUpdate", WorkOrderStatus);
    } else {
      ZCommon.ShowLoading(false);
    }
  };

  // Work Order Status Change API Call

  const StatusUpdate = async () => {
    // 402 - Trip Started
    // 3 - Site Attended
    ZConsole("StatusUpdate", WorkOrderStatus);

    const arr2 = ["2", "25", "5", "19"];

    if (arr2.includes(WorkOrderStatus)) {
      Status_params = {
        WorkOrderId: ZData.WOId,
        StatusId: "402",

        StaffId: "0",
        MobileNumber: Config.userInfo.MobileNumber,
        StatusTime: DateAndTime,

        Notes: "",
        Latitude: Config.latitude,
        Longitude: Config.longitude,

        SignatureHold: "0",
        ServiceReportRequested: "0",
        ServiceReportEmailId: "",

        Rating: "",
        Remarks: "",
        AppVersion: Config.AppVersion,

        ExtendDate: "",
        DurationTime: "",
        HoldReasonId: "",

        causeID: "0",
        ResolutionID: "0",
        rootCauseRemark: "",
        ResolutionRemark: "",
        SelfHoldDate: "",
        SelfHoldEndDate: "",
      };
      ZConsole("StatusUpdate Data 1 ", Status_params);
    } else if (WorkOrderStatus === "402") {
      Status_params = {
        WorkOrderId: ZData.WOId,
        StatusId: "3",

        StaffId: "0",
        MobileNumber: Config.userInfo.MobileNumber,
        StatusTime: DateAndTime,

        Notes: "",
        Latitude: Config.latitude,
        Longitude: Config.longitude,

        SignatureHold: "0",
        ServiceReportRequested: "0",
        ServiceReportEmailId: "",

        Rating: "",
        Remarks: "",
        AppVersion: Config.AppVersion,

        ExtendDate: "",
        DurationTime: "",
        HoldReasonId: "",

        causeID: "0",
        ResolutionID: "0",
        rootCauseRemark: "",
        ResolutionRemark: "",
        SelfHoldDate: "",
        SelfHoldEndDate: "",
        ReviewedBy: "0",
      };
      ZConsole("StatusUpdate Data 2 ", Status_params);
    }

    //   setLoading(true)
    ZCommon.ShowLoading(true);
    ZConsole("calling Updated Status api");
    //{"Error":null,"MRRequest":{"Status":"true"},"Message":"Success","Status":"true"}

    if (offline) {
      //  await insertEditingAcknowledge(ZData.WOId, { list2Params: Status_params })
      Status_params.Status = Status;
      Status_params.savedInServerStatus = false;
      insertEditingWorkOrderList(Status_params);

      var sts1 = "";

      if (Status_params.StatusId === "3") sts1 = "Site Attended";
      else if (Status_params.StatusId === "402") sts1 = "Trip Started";
      const obj2 = {
        WorkOrderId: ZData.WOId,
        StatusId: Status_params.StatusId,
        Status: sts1,
      };
      UpdateStatusLocal(obj2);
      if (WorkOrderStatus === "402") {
        setShowSiteAttend(!showSiteAttend);
      } else {
        setShowTripStart(!showTripStart);
      }

      if (WorkOrderStatus === "2") {
        //   strStatus = "TRIP STARTED";
      } else {
        //   strStatus = "Site Attended";
      }

      const arr2 = ["2", "25", "5", "19"];

      if (arr2.includes(WorkOrderStatus)) {
        ReloadAPI();
      } else {
        if (
          ZData.WorkorderType === "Preventive Maintenance" ||
          ZData.WorkOrderType === "Soft Services"
        ) {
          if (IsCreditHold === "True") {
            ZConsole("Receipt Screen");
          } else {
            WorkOrderDetails("1");
          }
        } else {
          if (IsEOL === "YES" && EOLQTNRevision === "YES") {
            // ZCommon.ShowSnack('Its EOL Work Order')
            WorkOrderType();
          } else {
            if (WorkOrderSourceId === "95") {
              ZConsole("Receipt Screen");
            } else {
              if (inscope === "True") {
                if (IsCreditHold === "True") {
                  ZConsole("Receipt Screen");
                } else {
                  WorkOrderDetails("1");
                }
              } else {
                if (IsCreditAvailable === "0") {
                  ZConsole("Receipt Screen");
                } else {
                  WorkOrderDetails("1");
                }
              }
            }
          }
        }
      }

      ZCommon.ShowLoading(false);
      return;
    }

    const response = await apiSaveStatusChange(Status_params);

    ZConsole("Updated Status Change Response  ", JSON.stringify(response));

    if (
      response &&
      response?.MRRequestStatus === "true" &&
      response?.Status === "true"
    ) {
      if (WorkOrderStatus === "402") {
        setShowSiteAttend(!showSiteAttend);
      } else {
        setShowTripStart(!showTripStart);
      }

      if (WorkOrderStatus === "2") {
        //   strStatus = "TRIP STARTED";
      } else {
        //   strStatus = "Site Attended";
      }

      const arr2 = ["2", "25", "5", "19"];

      if (arr2.includes(WorkOrderStatus)) {
        ReloadAPI();
      } else {
        if (
          ZData.WorkorderType === "Preventive Maintenance" ||
          ZData.WorkOrderType === "Soft Services"
        ) {
          if (IsCreditHold === "True") {
            ZConsole("Receipt Screen");
          } else {
            WorkOrderDetails("1");
          }
        } else {
          if (IsEOL === "YES" && EOLQTNRevision === "YES") {
            // ZCommon.ShowSnack('Its EOL Work Order')
            WorkOrderType();
          } else {
            if (WorkOrderSourceId === "95") {
              ZConsole("Receipt Screen");
            } else {
              if (inscope === "True") {
                if (IsCreditHold === "True") {
                  ZConsole("Receipt Screen");
                } else {
                  WorkOrderDetails("1");
                }
              } else {
                if (IsCreditAvailable === "0") {
                  ZConsole("Receipt Screen");
                } else {
                  WorkOrderDetails("1");
                }
              }
            }
          }
        }
      }
    } else {
      statusMSG = response?.Message;
      setShowStatus(true);
    }

    ZCommon.ShowLoading(false);
  };

  // WorkOrderAcknowledged API Call
  const AcknowlegedSSWO = async () => {
    setShowSSWo(false);
    // ZCommon.ShowLoading(true)

    ZConsole("calling Acknowleged api");
    const params = {
      WorkOrderId: ZData.WOId,
    };
    ZConsole("Acknowleged Data ", params);
    ZConsole("Acknowleged WorkOrderStatus ", WorkOrderStatus);

    if (offline) {
      await insertEditingAcknowledgeSS(ZData.WOId, { list1Params: params });
      StatusUpdateSSWO();
      return;
    }

    const response = await apiAcknowleged(params);
    if (response && response?.Message === "Success") {
      ZConsole("Acknowleged Response  ", JSON.stringify(response));
      StatusUpdateSSWO();
    } else {
      ZCommon.ShowLoading(false);
    }
  };

  // Work Order Status Change API Call
  const StatusUpdateSSWO = async () => {
    ZConsole("StatusUpdate", WorkOrderStatus);

    if (WorkOrderStatus === "2") {
      Status_params = {
        WorkOrderId: ZData.WOId,
        StatusId: "402",

        StaffId: "0",
        MobileNumber: Config.userInfo.MobileNumber,
        StatusTime: DateAndTime,

        Notes: "",
        Latitude: Config.latitude,
        Longitude: Config.longitude,

        SignatureHold: "0",
        ServiceReportRequested: "0",
        ServiceReportEmailId: "",

        Rating: "",
        Remarks: "",
        AppVersion: Config.AppVersion,

        ExtendDate: "",
        DurationTime: "",
        HoldReasonId: "",

        causeID: "0",
        ResolutionID: "0",
        rootCauseRemark: "",
        ResolutionRemark: "",
        SelfHoldDate: "",
        SelfHoldEndDate: "",
      };

      WorkOrderStatus = "402";
      ZConsole("StatusUpdate Data 402 ", Status_params);
      ZConsole("New Status ", WorkOrderStatus);
    } else if (WorkOrderStatus === "402") {
      Status_params = {
        WorkOrderId: ZData.WOId,
        StatusId: "3",

        StaffId: "0",
        MobileNumber: Config.userInfo.MobileNumber,
        StatusTime: DateAndTime,

        Notes: "",
        Latitude: Config.latitude,
        Longitude: Config.longitude,

        SignatureHold: "0",
        ServiceReportRequested: "0",
        ServiceReportEmailId: "",

        Rating: "",
        Remarks: "",
        AppVersion: Config.AppVersion,

        ExtendDate: "",
        DurationTime: "",
        HoldReasonId: "",

        causeID: "0",
        ResolutionID: "0",
        rootCauseRemark: "",
        ResolutionRemark: "",
        SelfHoldDate: "",
        SelfHoldEndDate: "",
      };

      WorkOrderStatus = "3";
      ZConsole("StatusUpdate Data 3 ", Status_params);
      ZConsole("New Status ", WorkOrderStatus);
    }

    if (offline) {
      // await insertEditingAcknowledgeSS(ZData.WOId, {
      //   list2Params: Status_params,
      // })

      Status_params.Status = Status;
      Status_params.savedInServerStatus = false;
      insertEditingWorkOrderList(Status_params);

      /*  var sts1 = ''
 
       if (Status_params.StatusId === '3') sts = 'Site Attended'
       else if (Status_params.StatusId === '402') sts = 'Trip Started' */
      const obj2 = {
        WorkOrderId: ZData.WOId,
        StatusId: "3",
        Status: "Site Attended",
      };
      UpdateStatusLocal(obj2);
      if (WorkOrderStatus === "402") {
        await AcknowlegedSSWO();
      } else if (WorkOrderStatus === "3") {
        Status_params = {
          WorkOrderId: ZData.WOId,
          StatusId: "17",

          StaffId: "0",
          MobileNumber: Config.userInfo.MobileNumber,
          StatusTime: DateAndTime,

          Notes: "",
          Latitude: Config.latitude,
          Longitude: Config.longitude,

          SignatureHold: "0",
          ServiceReportRequested: "0",
          ServiceReportEmailId: "",

          Rating: "",
          Remarks: "",
          AppVersion: Config.AppVersion,

          ExtendDate: "",
          DurationTime: "",
          HoldReasonId: "",

          causeID: "0",
          ResolutionID: "0",
          rootCauseRemark: "",
          ResolutionRemark: "",
          SelfHoldDate: "",
          SelfHoldEndDate: "",
          ReviewedBy: "0",
        };

        WorkOrderStatus = "17";
        ZConsole("StatusUpdate Data 17 ", Status_params);
        ZConsole("New Status ", WorkOrderStatus);

        await finalStatusChange();
      } else if (WorkOrderStatus === "17") {
        ZConsole("New Status WO details moved", WorkOrderStatus);

        ZCommon.ShowLoading(false);

        var data = [{ ...zData, Status: "Work Started", StatusId: "17" }];
        ZData = data[0];

        ZConsole("New Status WO details moved", ZData);
        WorkOrderDetails("0");
      } else {
        ZCommon.ShowLoading(false);
      }
      return;
    }

    const response = await apiSaveStatusChange(Status_params);
    ZConsole("Updated Status Change Response  ", JSON.stringify(response));

    if (
      response &&
      response?.MRRequestStatus === "true" &&
      response?.Status === "true"
    ) {
      if (WorkOrderStatus === "402") {
        await AcknowlegedSSWO();
      } else if (WorkOrderStatus === "3") {
        Status_params = {
          WorkOrderId: ZData.WOId,
          StatusId: "17",

          StaffId: "0",
          MobileNumber: Config.userInfo.MobileNumber,
          StatusTime: DateAndTime,

          Notes: "",
          Latitude: Config.latitude,
          Longitude: Config.longitude,

          SignatureHold: "0",
          ServiceReportRequested: "0",
          ServiceReportEmailId: "",

          Rating: "",
          Remarks: "",
          AppVersion: Config.AppVersion,

          ExtendDate: "",
          DurationTime: "",
          HoldReasonId: "",

          causeID: "0",
          ResolutionID: "0",
          rootCauseRemark: "",
          ResolutionRemark: "",
          SelfHoldDate: "",
          SelfHoldEndDate: "",
        };

        WorkOrderStatus = "17";
        ZConsole("StatusUpdate Data 17 ", Status_params);
        ZConsole("New Status ", WorkOrderStatus);

        await finalStatusChange();
      } else if (WorkOrderStatus === "17") {
        ZConsole("New Status WO details moved", WorkOrderStatus);

        ZCommon.ShowLoading(false);

        var data = [{ ...zData, Status: "Work Started", StatusId: "17" }];
        ZData = data[0];

        ZConsole("New Status WO details moved", ZData);
        WorkOrderDetails("0");
      }
    } else {
      ZCommon.ShowLoading(false);
      statusMSG = response?.Message;
      setShowStatus(true);
    }
  };

  const finalStatusChange = async () => {
    ZConsole("finalStatusChange Status ", WorkOrderStatus);
    ZConsole("New Status ", WorkOrderStatus);
    Status_params = {
      WorkOrderId: ZData.WOId,
      StatusId: "17",

      StaffId: "0",
      MobileNumber: Config.userInfo.MobileNumber,
      StatusTime: DateAndTime,

      Notes: "",
      Latitude: Config.latitude,
      Longitude: Config.longitude,

      SignatureHold: "0",
      ServiceReportRequested: "0",
      ServiceReportEmailId: "",

      Rating: "",
      Remarks: "",
      AppVersion: Config.AppVersion,

      ExtendDate: "",
      DurationTime: "",
      HoldReasonId: "",

      causeID: "0",
      ResolutionID: "0",
      rootCauseRemark: "",
      ResolutionRemark: "",
      SelfHoldDate: "",
      SelfHoldEndDate: "",
      ReviewedBy: "0",
    };

    if (offline) {
      await insertEditingAcknowledgeSS(ZData.WOId, {
        list3Params: Status_params,
      });
      await StatusUpdateSSWO();
      return;
    }

    const response = await apiSaveStatusChange(Status_params);
    ZConsole("Updated Status Change Response  ", JSON.stringify(response));
    if (
      response &&
      response?.MRRequestStatus === "true" &&
      response?.Status === "true"
    ) {
      await StatusUpdateSSWO();
    } else {
      statusMSG = response?.Message;
      setShowStatus(true);
    }
  };

  /* Reload the API */
  const ReloadAPI = async () => {
    CNResponse = "";
    DelayTimeMinutes = "";
    DelayTime = "";

    setFilteredDataSource([]);
    setMasterDataSource([]);
    setResetDataSource([]);

    ZCommon.ShowLoading(true);

    const params = {
      IsSupervisor: "0",
    };
    const response = await apiCalendarTechnician(params);
    var currentDate = moment().format("YYYY-MM-DD HH:mm:ss");
    var currentDate_ = moment().format("DD-MM-YYYY");
    if (response && response.Status === "1") {
      var arr = response.TechnicianCount[0]?.CalendarTechnician;

      if (arr) {
        arr = arr.map((ele) => {
          var date = moment(
            ele.AppointmentDateIOS,
            "YYYY-MM-DD hh:mm:ss A",
          ).format("DD-MM-YYYY");
          let newField;
          let parsedDate = moment(
            ele.ScheduledDate1,
            "DD MMM YYYY HH:mm:ss:SSS",
          );
          let formattedDate = parsedDate.format("YYYY-MM-DD HH:mm:ss");
          let startDate = moment(formattedDate, "YYYY-MM-DD HH:mm:ss");
          let endDate = moment(currentDate, "YYYY-MM-DD HH:mm:ss");
          let calDate = diffYMDHMS(endDate, startDate);

          let TypeName = "";
          if (ele.WorkOrderTypeId === "1") {
            TypeName = "RM";
          } else if (ele.WorkOrderTypeId === "2") {
            TypeName = "PPM";
          } else if (ele.WorkOrderTypeId === "30") {
            TypeName = "SS";
          }
          const obj = {
            ...ele,
            WOStatusColor: getRandomColor(),
            WOPColor: getRandomColor(),
            WorkOrderTypeName: TypeName,
            isPhotoRestricted: ele.isPhotoRestricted === "False" ? false : true,
            IsCustomerSignature:
              ele.IsCustomerSignature === "False" ? false : true,
            IsTechnicianSignature:
              ele.IsTechnicianSignature === "False" ? false : true,
            IsBulkSignature: ele.IsBulkSignature === "False" ? false : true,
            IsRequesterNotAvailable:
              ele.IsRequesterNotAvailable === "False" ? false : true,
            IsSkip: ele.IsSkip === "False" ? false : true,
            scheduledDays: calDate,
            isEnableWO:
              ele.AssignedTo === Config.userInfo.StaffId ? false : true,
            Date: date,
          };
          return obj;
        });

        const obj = {};

        arr.forEach((ele) => {
          // '2023-05-05'
          // "AppointmentDateIOS": "4/27/2023 3:30:00 PM",
          newDateFormat = moment(
            ele.AppointmentDateIOS,
            "YYYY-MM-DD hh:mm:ss A",
          ).format("YYYY-MM-DD");
          // ).format('DD-MM-YYYY')

          if (obj[newDateFormat]) {
            let cnt = obj[newDateFormat].dots.length;
            obj[newDateFormat].dots.push({
              key: newDateFormat + "_" + (cnt + 1),
              color: ele.AppointmentStatusColor,
            });
          } else {
            obj[newDateFormat] = {
              dots: [
                {
                  key: newDateFormat + "_1",
                  color: ele.AppointmentStatusColor,
                },
              ],
            };
          }
        });

        ZConsole(JSON.stringify(obj));
        setMarkedDates(obj);
        ZConsole(JSON.stringify(arr));
        setArrayDates(arr);
        setRawdata(arr);

        const newarr = arr.filter((item) => item.Date.startsWith(currentDate_));

        if (newarr) {
          setHideOption(true);
        } else {
          setHideOption(false);
        }

        setFilterDates(newarr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const requestLocationPermission = async () => {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: "Location Permission",
          message:
            "This example app needs to access your location in order to use bluetooth beacons.",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK",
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

    const startScan = async () => {
    if (isAndroid) {
      try {
        woArrayList2 = [...filteredDataSource];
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


  React.useEffect(() => {
    const handleDeepLink = ({ url }) => {
      ZConsole('🔗 Deep link received: from Cal WO List', url);
      try {
        const parsedUrl = new URL(url);
        const params = Object.fromEntries(parsedUrl.searchParams.entries());
        ZConsole('📦 Parsed params: from Cal WO List', params);
        const payloadString = params.payload;
        const beaconArray = JSON.parse(payloadString);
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

  const BeaconFliter = async bleArray => {
    let matched = [];
    let beaconMCA = '';

    if (!Array.isArray(bleArray) || !bleArray.length) {
      ZConsole('No beacons found');
      return;
    }

    // Loop through ALL filteredDataSource
    for (let i = 0; i < woArrayList2.length; i++) {
      const workOrder = woArrayList2[i];

      // Loop through ALL beacons
      for (let j = 0; j < bleArray.length; j++) {
        const beacon = bleArray[j];

        if (
          beacon.macAddress?.toLowerCase() ===
          workOrder.MACAddress?.toLowerCase()
        ) {
          matched.push(workOrder);
          break; // stop inner loop once matched
        }
      }
    }

    // Build beaconMCA string
    beaconMCA = bleArray.map(b => b.macAddress).join(',');

    ZConsole('Matched WorkOrders:', matched);

    if (matched.length > 0) {
      const updatedData = matched.map(item => ({
        ...item,
        IsBeaconMandatory: 'False',
      }));

      setMasterDataSource(updatedData);
      ZCommon.ShowSnack(
        'Beacon scanning completed. Showing matched workorders.',
      );
      await IsScanDetails(beaconMCA, Config.userInfo.BeaconTypeId);
    } else {
      setMasterDataSource(masterDataSource);
      ZConsole('No Beacon Found..!');
    }

    woArrayList2 = [];
  };

  const renderItem = ({ item }) => {
    return <WorkOrderItem witem={item} />;
  };

  //Signature Image Capture
  const handleOK = (signature) => {
    ZConsole("handleOK " + signature);
    signString = signature;
  };

  /* Customer Deferred Updated */
  const CustomerDeferredUpdate = async () => {
    if (Object.keys(delayRemarks).length == 0) {
      ZCommon.ShowSnack("Please fill reason !");

      return;
    }
    ZConsole("Customer Deferred Data Remarks ", delayRemarks);

    ZCommon.ShowLoading(true);

    Status_params = {
      WorkOrderId: ZData.WOId,
      StatusId: "910",

      StaffId: "0",
      MobileNumber: Config.userInfo.MobileNumber,
      StatusTime: DateAndTime,

      Notes: !isNullOrEmpty(delayRemarks)
        ? delayRemarks.replace(/\n/g, " ")
        : delayRemarks,
      Latitude: Config.latitude,
      Longitude: Config.longitude,

      SignatureHold: "0",
      ServiceReportRequested: "0",
      ServiceReportEmailId: "",

      Rating: "",
      Remarks: "Customer deferred, will revert",
      AppVersion: Config.AppVersion,

      ExtendDate: "",
      DurationTime: "",
      HoldReasonId: "",

      causeID: "0",
      ResolutionID: "0",
      rootCauseRemark: "",
      ResolutionRemark: "",
      SelfHoldDate: "",
      SelfHoldEndDate: "",
      ReviewedBy: "0",
    };

    ZConsole("Customer Deferred Params ", Status_params);

    const response_status = await apiSaveStatusChange(Status_params);
    ZConsole(
      "Updated Status Change Response  ",
      JSON.stringify(response_status),
    );
    if (
      response_status &&
      response_status?.MRRequestStatus === "true" &&
      response_status?.Status === "true"
    ) {
      setSelected("");
      setdelayRemarks("");
      setShowSecurity(!showSecurity);
      ZCommon.ShowSnack("Status Updated");
      ReloadAPI();
    }

    ZCommon.ShowLoading(false);
  };

  /* Security Access Updated */
  const SecurityAccessUpdate = async () => {
    if (Object.keys(delayRemarks).length == 0) {
      ZCommon.ShowSnack("Please fill reason !");

      return;
    }
    ZConsole("Security Data Remarks ", delayRemarks);

    ZCommon.ShowLoading(true);
    ZConsole("calling Security api");
    const params = {
      WorkOrderId: ZData.WOId,
      Reason: !isNullOrEmpty(delayRemarks)
        ? delayRemarks.replace(/\n/g, " ")
        : delayRemarks,
    };
    ZConsole("Security Data ", params);
    const response = await apiWorkOrderRegret(params);

    ZConsole(JSON.stringify(response));
    if (response && response.WorkOrderRegretDet.Status === "true") {
      ZConsole(
        "Your workorder has been regretted and unassigned from your queue!!",
      );
      Status_params = {
        WorkOrderId: ZData.WOId,
        StatusId: "6",

        StaffId: "0",
        MobileNumber: Config.userInfo.MobileNumber,
        StatusTime: DateAndTime,

        Notes: !isNullOrEmpty(delayRemarks)
          ? delayRemarks.replace(/\n/g, " ")
          : delayRemarks,
        Latitude: Config.latitude,
        Longitude: Config.longitude,

        SignatureHold: "0",
        ServiceReportRequested: "0",
        ServiceReportEmailId: "",

        Rating: "",
        Remarks: "Security Access Issues",
        AppVersion: Config.AppVersion,

        ExtendDate: "",
        DurationTime: "",
        HoldReasonId: "",

        causeID: "0",
        ResolutionID: "0",
        rootCauseRemark: "",
        ResolutionRemark: "",
        SelfHoldDate: "",
        SelfHoldEndDate: "",
        ReviewedBy: "0",
      };

      ZConsole("Customer Unavailable ", Status_params);

      const response_status = await apiSaveStatusChange(Status_params);
      ZConsole(
        "Updated Status Change Response  ",
        JSON.stringify(response_status),
      );
      if (
        response_status &&
        response_status?.MRRequestStatus === "true" &&
        response_status?.Status === "true"
      ) {
        setSelected("");
        setdelayRemarks("");
        setShowSecurity(!showSecurity);
        ZCommon.ShowSnack("Status Updated");
        ReloadAPI();
      }
    }
    ZConsole(
      "WorkOrder Delay Notification Response  ",
      JSON.stringify(response),
    );

    ZCommon.ShowLoading(false);
  };

  const delay_ValidationSite = async () => {
    if (delayRemarks.trim().length < 1) {
      ZCommon.ShowSnack("Please fill reason !");
      return;
    }

    ZConsole("Delay Data Remarks ", delayRemarks);
    ZCommon.ShowLoading(true);
    ZConsole("calling Customer Not Responding api");
    const params = {
      WorkOrderId: ZData.WOId,
      Remarks: !isNullOrEmpty(delayRemarks)
        ? delayRemarks.replace(/\n/g, " ")
        : delayRemarks,
    };
    ZConsole("Customer Not Responding Data ", params);
    const response = await apiCustomerNotRespondingNotification(params);
    // {"Result":[{"ResponseStatus":"Success","SessionID":1,"ExpenseSave":{"Id":1510690,"Activity":null,"Expense":null,"Amount":0}}]}
    if (response) {
      if (response && response.Result[0]?.ResponseStatus === "Success") {
        setdelayRemarks("");
        setShowSecurity(!showSecurity);
        ZCommon.ShowSnack("Saved successfully !");
        ReloadAPI();
      }
      ZConsole("Customer Not Responding  Response  ", JSON.stringify(response));
    }
    ZCommon.ShowLoading(false);
  };

  const delay_Validation = async () => {
    if (Object.keys(delayRemarks).length == 0) {
      ZCommon.ShowSnack("Please fill reason !");
      return;
    }

    if (Object.keys(selected).length == 0) {
      ZCommon.ShowSnack("Select Delay time(Minutes)");
      return;
    }

    ZConsole(
      "Delay Data Remarks ",
      delayRemarks + " Selected Time " + selected,
    );
    ZCommon.ShowLoading(true);
    ZConsole("calling WorkOrderDelayNotification api");
    const params = {
      WorkOrderId: ZData.WOId,
      DelayMinutes: selected,
      Remarks: !isNullOrEmpty(delayRemarks)
        ? delayRemarks.replace(/\n/g, " ")
        : delayRemarks,
    };
    ZConsole("WorkOrderDelayNotification Data ", params);
    const response = await apiWorkOrderDelayNotification(params);
    // {"Result":[{"ResponseStatus":"Success","SessionID":1,"ExpenseSave":{"Id":1510690,"Activity":null,"Expense":null,"Amount":0}}]}
    if (response) {
      ZConsole(JSON.stringify(response));
      if (response && response.Result[0]?.ResponseStatus === "Success") {
        setSelected("");
        setdelayRemarks("");
        setShowDelayed(!showDelayed);
        ZCommon.ShowSnack("Saved successfully !");
        ReloadAPI();
      }
      ZConsole(
        "WorkOrder Delay Notification Response  ",
        JSON.stringify(response),
      );
    }
    ZCommon.ShowLoading(false);
  };

  const DelayUpdated = async () => {
    //setLoading(true)
    //ZCommon.ShowLoading(true)
    ZConsole("calling Delay Update api");
    const params = {
      WorkOrderId: ZData.WOId,
    };

    const response = await apiUpdateDelayTimeAsRead(params);
    if (response) {
      ZConsole("Delay Response ", JSON.stringify(response));

      ///  WorkOrderStatus === '402' ? SiteAttendedDelay2() : null
    }
    //setLoading(false)
    //ZCommon.ShowLoading(false)
  };

  //Checking the Delay
  const delayChecking = () => {
    ZConsole("DelayTime Minutes delayChecking ", DelayTime, DelayTimeMinutes);

    if (DelayTime >= DelayTimeMinutes) {
      DelayUpdated();
      return delayEnable();
    } else {
      return delayDisable();
    }
  };

  const delayEnable = () => {
    return (
      <View>
        {radioTrip.map((text, index) => {
          const disable =
            offline && text.label === "Delayed" ? true : text.disable;
          return (
            <TouchableOpacity
              key={index}
              disabled={disable}
              style={{
                alignItems: "center",
                flexDirection: "row",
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
            style={{ alignItems: "center", flexDirection: "row" }}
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

  const LocationDetails = () => {
    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          // justifyContent: 'space-between',
          //  paddingVertical: 10,
          paddingHorizontal: 15,
        }}
      >
        {WO_Lat ? (
          <View
            style={{
              borderWidth: 1,
              borderColor: "lightgray",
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
                  latitude: parseFloat(WO_Lat),
                  longitude: parseFloat(WO_Long),
                  latitudeDelta: 0.006,
                  longitudeDelta: 0.006,
                }}
              >
                <Marker
                  coordinate={{
                    latitude: parseFloat(WO_Lat),
                    longitude: parseFloat(WO_Long),
                  }}
                ></Marker>
              </MapView>
            </View>

            <View
              style={{
                paddingHorizontal: 20,
                paddingVertical: 10,
                flexDirection: "row",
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
                Distance:{" "}
                {(WO_Lat
                  ? ZDistance(
                      WO_Lat,
                      WO_Long,
                      Config.latitude,
                      Config.longitude,
                      "K",
                    ).toFixed(0)
                  : "NA") + (WO_Lat ? " KM" : null)}
              </ZText>
              <TouchableOpacity
                onPress={() => openMap(parseFloat(WO_Lat), parseFloat(WO_Long))}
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
              backgroundColor: "#ECEFF1",
              height: (Config.devHeight * 0.4) / 2,
              marginHorizontal: 10,
              width: Config.devWidth,
              borderWidth: 1,
              borderColor: "#D5D9DA",
              // borderRadius: 5,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {/*   <Image
              source={require('../Assets/Images/location_not_found.png')}
            /> */}
            <ZText
              style={{
                fontSize: 14,
                color: "#798489",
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
  /* 
  const searchFilterFunction = text => {
    if (text) {
      const newData = masterDataSource.filter(function (item) {
        const itemData = item.WONo ? item.WONo.toUpperCase() : ''.toUpperCase()
        const textData = text.toUpperCase()
        return itemData.indexOf(textData) > -1
      })
      setFilteredDataSource(newData)
      setSearch(text)
    } else {
      setFilteredDataSource(masterDataSource)
      setSearch(text)
    }
  } */

  const searchInList = (txt) => {
    setSearch(txt);

    if (txt.trim().length < 1) {
      setMasterDataSource(filteredDataSource);
      return;
    }

    txt = txt.toLowerCase();

    const arr = filteredDataSource.filter((ele) =>
      ele.searchField.includes(txt),
    );
    setMasterDataSource(arr);
  };

  const searchSupervior = (txt) => {
    // setSearch(txt)

    ZConsole("Search ", txt);
    if (txt.trim().length < 1) {
      setMasterDataSource(filteredDataSource);
      return;
    }

    txt = txt.toLowerCase();

    const arr = filteredDataSource.filter((ele) =>
      ele.searchField.includes(txt),
    );

    ZConsole("Array ");
    setMasterDataSource(arr);
  };


  /* 
    useEffect(() => {
      if (!beaconArray.length) return
  
      setTimeout(() => {
        ZConsole('Beacone Time Out')
  
        if (isAndroid) {
          kontaktEmitter.removeAllListeners('beaconsDidUpdate')
        } else {
          kontaktEmitter.removeAllListeners('didDiscoverDevices')
          kontaktEmitter.removeAllListeners('didRangeBeacons')
        }
  
        BeaconFliter()
      }, 5000)
    }, [beaconArray])
  
    useEffect(() => {
      ZConsole('witem.WorkOrderTypeName ', witem.WorkOrderTypeName)
      devLocation()
      const unsubscribe = navigation.addListener('focus', () => {
        if (offline) {
          loadWOListLocal()
        } else {
          loadWOData()
        }
      })
      return unsubscribe
    }, [navigation]) */

  const LoadLocation = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      IsSupervisor: "0",
    };
    const response = await apiCalendarTechnician(params);
    ZConsole("apiMobCalenderMap ", JSON.stringify(response));
    var currentDate = moment().format("YYYY-MM-DD HH:mm:ss");
    var currentDate_ = moment().format("DD-MM-YYYY");
    if (response && response.Status === "1") {
      var arr = response.TechnicianCount[0]?.CalendarTechnician;

      if (arr) {
        arr = arr.map((ele) => {
          var date = moment(
            ele.AppointmentDateIOS,
            "YYYY-MM-DD hh:mm:ss A",
          ).format("DD-MM-YYYY");
          let newField;
          let parsedDate = moment(
            ele.ScheduledDate1,
            "DD MMM YYYY HH:mm:ss:SSS",
          );
          let formattedDate = parsedDate.format("YYYY-MM-DD HH:mm:ss");
          let startDate = moment(formattedDate, "YYYY-MM-DD HH:mm:ss");
          let endDate = moment(currentDate, "YYYY-MM-DD HH:mm:ss");
          let calDate = diffYMDHMS(endDate, startDate);

          let TypeName = "";
          if (ele.WorkOrderTypeId === "1") {
            TypeName = "RM";
          } else if (ele.WorkOrderTypeId === "2") {
            TypeName = "PPM";
          } else if (ele.WorkOrderTypeId === "30") {
            TypeName = "SS";
          }
          const obj = {
            ...ele,
            WOStatusColor: getRandomColor(),
            WOPColor: getRandomColor(),
            WorkOrderTypeName: TypeName,
            isPhotoRestricted: ele.isPhotoRestricted === "False" ? false : true,
            IsCustomerSignature:
              ele.IsCustomerSignature === "False" ? false : true,
            IsTechnicianSignature:
              ele.IsTechnicianSignature === "False" ? false : true,
            IsBulkSignature: ele.IsBulkSignature === "False" ? false : true,
            IsRequesterNotAvailable:
              ele.IsRequesterNotAvailable === "False" ? false : true,
            IsSkip: ele.IsSkip === "False" ? false : true,
            scheduledDays: calDate,
            isEnableWO:
              ele.AssignedTo === Config.userInfo.StaffId ? false : true,
            Date: date,
          };
          return obj;
        });

        const obj = {};

        arr.forEach((ele) => {
          // '2023-05-05'
          // "AppointmentDateIOS": "4/27/2023 3:30:00 PM",
          newDateFormat = moment(
            ele.AppointmentDateIOS,
            "YYYY-MM-DD hh:mm:ss A",
          ).format("YYYY-MM-DD");
          // ).format('DD-MM-YYYY')

          if (obj[newDateFormat]) {
            let cnt = obj[newDateFormat].dots.length;
            obj[newDateFormat].dots.push({
              key: newDateFormat + "_" + (cnt + 1),
              color: ele.AppointmentStatusColor,
            });
          } else {
            obj[newDateFormat] = {
              dots: [
                {
                  key: newDateFormat + "_1",
                  color: ele.AppointmentStatusColor,
                },
              ],
            };
          }
        });

        ZConsole(JSON.stringify(obj));
        setMarkedDates(obj);
        ZConsole(JSON.stringify(arr));
        setArrayDates(arr);
        setRawdata(arr);

        const newarr = arr.filter((item) => item.Date.startsWith(currentDate_));
        ZConsole("Current Length ", newarr.length);
        ZConsole(JSON.stringify(newarr));
        if (newarr) {
          setHideOption(true);
        } else {
          setHideOption(false);
        }

        setFilterDates(newarr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const updateHistoryList = () => {
    var farr = [];

    if (showCancelled && isComplete && isPending) {
      farr = [...rawdata];
    } else if (!showCancelled && !isComplete && !isPending) {
      farr = [];
    } else {
      if (isComplete) {
        farr = rawdata.filter((item) => item["WorkOrderTypeName"] === "SS");
      }
      if (isPending) {
        farr = farr.concat(
          rawdata.filter((item) => item["WorkOrderTypeName"] === "PPM"),
        );
      }
      if (showCancelled) {
        farr = farr.concat(
          rawdata.filter((item) => item["WorkOrderTypeName"] === "RM"),
        );
      }
    }

    const arr = farr.filter((item) => item.Date.startsWith(currentDate));

    ZConsole("SIZE: ", arr.length);

    if (arr) {
      setHideOption(true);
    } else {
      setHideOption(false);
    }

    setFilterDates(arr);
  };

  React.useEffect(() => {
    updateHistoryList();
  }, [isPending, isComplete, showCancelled]);

  useEffect(() => {
    // currentDate = moment().format('DD-MM-YYYY')
    const unsubscribe = navigation.addListener("focus", () => {
      setCurrentDate2(moment().format("YYYY-MM-DD"));
      setMonth(moment().format("MMM"));
      LoadLocation();
    });
    return unsubscribe;
  }, [navigation]);

  return (
    <Provider>
      <ScrollView
        keyboardShouldPersistTaps={"handled"}
        style={{ flex: 1, backgroundColor: colors.pagebackground }}
      >
        <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
          {/*   <TouchableOpacity
            onPress={() => setShowCalendar(true)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 15,
              paddingVertical: 15,
              backgroundColor: colors.bgColor,
            }}
          >
            <ZText style={{}}>{moment().format('MMM YYYY')}</ZText>

            <Ionicons
              style={{ paddingLeft: 10 }}
              name="chevron-down-outline"
              size={20}
              color={colors.black}
            />
          </TouchableOpacity> */}
          <Calendar
            current={currentDate2}
            key={currentDate2}
            markedDates={markedDates}
            markingType={"multi-dot"}
            enableSwipeMonths={true}
            onDayPress={(day) => {
              setFilterDates([]);
              const maxDate = moment(day.dateString).format("DD-MM-YYYY");
              setCurrentDate(maxDate);
              setIsComplete(true);
              setIsPending(true);
              setShowCancelled(true);
              setFilterDates(
                arrayDates.filter((item) => item.Date.startsWith(maxDate)),
              );
            }}
            theme={{
              //  backgroundColor: '#ffffff',
              //  calendarBackground: '#ffffff',
              //  textSectionTitleColor: '#b6c1cd',
              //  textSectionTitleDisabledColor: '#d9e1e8',
              //  selectedDayBackgroundColor: '#00adf5',
              //  selectedDayTextColor: '#ffffff',
              todayTextColor: colors.button,
              dayTextColor: "#2d4150",
              //  textDisabledColor: '#d9e1e8',
              //  dotColor: '#00adf5',
              //  selectedDotColor: '#ffffff',
              arrowColor: colors.button,
              disabledArrowColor: "#C1C6C8",
              //  monthTextColor: 'blue',
              //  indicatorColor: 'blue',
              textDayFontFamily: Config.font.regular,
              textMonthFontFamily: Config.font.regular,
              textDayHeaderFontFamily: Config.font.regular,
              //  textDayFontWeight: '300',
              //  textMonthFontWeight: 'bold',
              //  textDayHeaderFontWeight: '300',
              //  textDayFontSize: 16,
              //  textMonthFontSize: 16,
              //  textDayHeaderFontSize: 16,
            }}
          />
          <View style={{ paddingVertical: 10 }}>
            <FlatList
              data={filterDates}
              renderItem={renderItem}
              keyExtractor={(item, index) => "" + index}
              ItemSeparatorComponent={SeperatorLine}
            />
          </View>
        </View>
      </ScrollView>
      {/*    {hideOption ? <> */}

      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <View style={[styles.bottomStyle, { paddingBottom: insets.bottom }]}>
        <TouchableOpacity
          style={styles.bottomContent}
          onPress={() => {
            setShowCancelled(!showCancelled);
          }}
        >
          <Image
            style={{ width: 25, height: 25, tintColor: "gray" }}
            source={showCancelled ? PendingIcon : EmptyIcon}
            resizeMode={"cover"}
          />
          <ZText style={([styles.titleStyle], { marginLeft: 5 })}>
            RM / Additional
          </ZText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.bottomContent, { marginHorizontal: 10 }]}
          onPress={() => {
            setIsPending(!isPending);
          }}
        >
          <Image
            style={{ width: 25, height: 25, tintColor: "gray" }}
            source={isPending ? PendingIcon : EmptyIcon}
            resizeMode={"cover"}
          />
          <ZText style={([styles.titleStyle], { marginLeft: 5 })}>PPM</ZText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bottomContent}
          onPress={() => {
            setIsComplete(!isComplete);
          }}
        >
          <Image
            style={{ width: 25, height: 25, tintColor: "gray" }}
            source={isComplete ? PendingIcon : EmptyIcon}
            resizeMode={"cover"}
          />

          <ZText style={([styles.titleStyle], { marginLeft: 5 })}>SS</ZText>
        </TouchableOpacity>
      </View>
      {/*  </> : null} */}

      <Portal>
        {/* Calendar */}
        <Modal style={{ justifyContent: "flex-end" }} visible={showCalendar}>
          <TouchableOpacity
            style={{
              alignItems: "flex-end",
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setShowCalendar(!showCalendar)}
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
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 15,
              }}
            >
              <Ionicons
                name="chevron-back-outline"
                size={20}
                color={colors.black}
              />
              <ZText style={{ fontSize: 16, fontWeight: "bold" }}>
                {moment().format("YYYY")}
              </ZText>
              <Ionicons
                name="chevron-forward-outline"
                size={20}
                color={colors.black}
              />
            </View>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "space-evenly",
                marginVertical: 20,
                alignItems: "center",
              }}
            >
              <IconButton text={"Jan"} index="01" />
              <IconButton text={"Feb"} index="02" />
              <IconButton text={"Mar"} index="03" />
              <IconButton text={"Apr"} index="04" />
              <IconButton text={"May"} index="05" />
              <IconButton text={"Jun"} index="06" />
              <IconButton text={"Jul"} index="07" />
              <IconButton text={"Aug"} index="08" />
              <IconButton text={"Sep"} index="09" />
              <IconButton text={"Oct"} index="10" />
              <IconButton text={"Nov"} index="11" />
              <IconButton text={"Dec"} index="12" />
            </View>
          </View>
        </Modal>
        {/* Trip Start Popup */}
        <Modal style={{ justifyContent: "flex-end" }} visible={showTripStart}>
          <TouchableOpacity
            style={{
              alignItems: "flex-end",
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setShowTripStart(!showTripStart)}
          >
            <Ionicons name="close-circle" size={25} color={"white"} />
          </TouchableOpacity>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              borderTopRightRadius: 20,
              borderTopLeftRadius: 20,
            }}
          >
            <ZText style={{ fontSize: 18, fontWeight: "600", paddingLeft: 15 }}>
              Are you starting the trip?
            </ZText>
            <View
              style={{
                flexDirection: "row",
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
                {ZData.Location}
              </ZText>
            </View>
            <LocationDetails />
            <View
              style={{
                alignContent: "center",
                justifyContent: "center",
                paddingHorizontal: 15,
                paddingTop: 10,
              }}
            >
              <RadioButton.Group
                onValueChange={(newValue) => setValue(newValue)}
                value={value}
              >
                {!DelayTimeMinutes
                  ? delayEnable()
                  : WorkOrderStatus !== "402"
                  ? delayChecking()
                  : ZConsole("delayChecking WorkOrderStatus")}
              </RadioButton.Group>
            </View>

            <View
              style={{
                height: 1,
                backgroundColor: "lightgray",
                marginVertical: 10,
              }}
            />
            <ZAppButton
              style={{ marginHorizontal: 15 }}
              caption={"Submit"}
              onPress={() => TripStartWorkOrderNavigation()}
              // onPress={() => ZConsole("Selected " + value)}
            />
          </View>
        </Modal>
        {/* Site Attend Popup */}
        <Modal style={{ justifyContent: "flex-end" }} visible={showSiteAttend}>
          <View>
            <TouchableOpacity
              style={{
                alignItems: "flex-end",
                marginBottom: 15,
                marginRight: 15,
              }}
              onPress={() => setShowSiteAttend(!showSiteAttend)}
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
                Are you at the site?
              </ZText>
              <View
                style={{
                  flexDirection: "row",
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
                  {ZData.Location}
                </ZText>
              </View>
              <LocationDetails />
              <View
                style={{
                  alignContent: "center",
                  justifyContent: "center",
                  paddingHorizontal: 15,
                  paddingTop: 10,
                }}
              >
                <RadioButton.Group
                  onValueChange={(newValue) => setValue(newValue)}
                  value={value}
                >
                  <View>
                    {radioSiteAttended.map((text, index) => {
                      var disable = text.disable;

                      if (offline) {
                        if (text.label === "Yes" || text.label === "No") {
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
                            alignItems: "center",
                            flexDirection: "row",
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
                              color: disable ? "gray" : "black",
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
                  backgroundColor: "lightgray",
                  marginVertical: 10,
                }}
              />
              <ZAppButton
                style={{ marginHorizontal: 15 }}
                caption={"Submit"}
                onPress={() => SiteWorkOrderNavigation()}
              />
            </View>
          </View>
        </Modal>
        {/* Completed Popup */}
        <Modal
          propagateSwipe={true}
          style={{ justifyContent: "flex-end" }}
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
            <View>
              <TouchableOpacity
                style={{
                  alignItems: "flex-end",
                  marginBottom: 15,
                  marginRight: 15,
                }}
                onPress={() => setShowComplete(!showComplete)}
              >
                <Ionicons name="close-circle" size={25} color={"white"} />
              </TouchableOpacity>
              <View
                style={{
                  backgroundColor: "white",
                  paddingVertical: 20,
                  paddingHorizontal: 10,
                  borderTopRightRadius: 20,
                  borderTopLeftRadius: 20,
                }}
              >
                <ZText
                  style={{
                    fontSize: 18,
                    fontWeight: "600",
                    marginVertical: 10,
                  }}
                >
                  Customer Confrimation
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
                  <View style={{ flexDirection: "row", flex: 1 }}>
                    <ZText
                      style={{
                        flex: 1,
                        fontSize: 10,
                        //  color: colors.text1,
                        //width: '70%',
                      }}
                    >
                      WO #1009028
                    </ZText>
                    <ZText
                      style={{
                        fontSize: 10,
                        // color: colors.text1,
                        //width: '70%',
                      }}
                    >
                      Completed
                    </ZText>
                  </View>

                  <View
                    style={{
                      height: 1,
                      backgroundColor: "lightgray",
                      marginVertical: 15,
                    }}
                  />
                  <ZText
                    color2="t2"
                    style={{
                      fontSize: 10,
                      //color: 'gray',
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
                    Aravind Chinnadurai{"\n"}+97189990999{"\n"}Villa {"\n"}
                    Gold-M
                  </ZText>

                  <View
                    style={{
                      height: 1,
                      backgroundColor: "lightgray",
                      marginVertical: 15,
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
                    Location
                  </ZText>
                  <ZText
                    style={{
                      fontSize: 10,
                      // color: colors.text1,
                      //width: '70%',
                    }}
                  >
                    Building # 2 Shjsbjdsab dsalhdsanj sajsajhj Building # 2
                    Shjsbjdsab dsalhdsanj sajsajhj
                  </ZText>

                  <View
                    style={{
                      height: 1,
                      backgroundColor: "lightgray",
                      marginVertical: 10,
                    }}
                  />
                  <ZText
                    color2="t2"
                    style={{
                      fontSize: 13,
                      //color: 'gray',
                      //width: '70%',
                    }}
                  >
                    Service
                  </ZText>
                  <ZText
                    style={{
                      fontSize: 10,
                      // color: colors.text1,
                      //width: '70%',
                    }}
                  >
                    AC Call Out
                  </ZText>
                </View>
                <ZText
                  style={{
                    marginTop: 15,
                    fontSize: 13,
                    // color: colors.text1,

                    //width: '70%',
                  }}
                >
                  Leave your remarks
                </ZText>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    paddingVertical: 10,
                  }}
                >
                  <Star filled={rating >= 1} onPress={() => handleRating(1)} />
                  <Star filled={rating >= 2} onPress={() => handleRating(2)} />
                  <Star filled={rating >= 3} onPress={() => handleRating(3)} />
                  <Star filled={rating >= 4} onPress={() => handleRating(4)} />
                  <Star filled={rating >= 5} onPress={() => handleRating(5)} />
                </View>
                <TextInput
                  textAlignVertical="top"
                  placeholder={"Write Remarks"}
                  placeholderTextColor={"gray"}
                  multiline={true}
                  numberOfLines={2}
                  onChangeText={setdelayRemarks}
                  value={delayRemarks}
                  style={{
                    marginBottom: 10,
                    marginTop: 15,
                    paddingHorizontal: 8,
                    borderWidth: 0.5,
                    borderColor: "silver",
                    borderRadius: 5,
                    color: colors.black,
                    backgroundColor: colors.textbackgroundclr,
                    height: 100,
                  }}
                />
                <ZText
                  style={{
                    fontSize: 13,
                    // color: colors.text1,
                    //width: '70%',
                  }}
                >
                  Customer Signature
                </ZText>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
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
                      width: "100%",
                    }}
                  >
                    <SignatureScreens
                      backgroundColor="#ffffff"
                      ref={ref}
                      onBegin={() => setScrollEnabled(false)}
                      onEnd={() => {
                        setScrollEnabled(true);
                        ZConsole("On End ", ref.current.readSignature());
                        //  ref.current.readSignature()
                      }}
                      onOK={handleOK}
                      webStyle={style}
                    />
                  </View>
                </View>
                <View
                  style={{
                    height: 1,
                    backgroundColor: "lightgray",
                    marginVertical: 10,
                  }}
                />
                <ZAppButton
                  style={{ marginHorizontal: 15 }}
                  caption={"Submit"}
                  onPress={() => FilePath()}
                />
              </View>
            </View>
          </ScrollView>
        </Modal>

        {/* Delayed Popup */}
        <Modal style={{ justifyContent: "flex-end" }} visible={showDelayed}>
          <View>
            <TouchableOpacity
              style={{
                alignItems: "flex-end",
                marginBottom: 15,
                marginRight: 15,
              }}
              onPress={() => setShowDelayed(!showDelayed)}
            >
              <Ionicons name="close-circle" size={25} color={"white"} />
            </TouchableOpacity>
            <View
              style={{
                backgroundColor: "white",
                paddingVertical: 20,
                paddingHorizontal: 10,
                borderTopRightRadius: 20,
                borderTopLeftRadius: 20,
              }}
            >
              <ZText
                style={{
                  fontSize: 18,
                  fontWeight: "600",
                  marginVertical: 10,
                }}
              >
                Enter the remarks for delay
              </ZText>
              <TextInput
                textAlignVertical="top"
                placeholder={"Write Remarks *"}
                placeholderTextColor={"gray"}
                multiline={true}
                numberOfLines={2}
                onChangeText={setdelayRemarks}
                value={delayRemarks}
                style={{
                  marginBottom: 10,
                  marginTop: 15,
                  paddingHorizontal: 8,
                  borderWidth: 0.5,
                  borderColor: "silver",
                  borderRadius: 5,
                  color: colors.black,
                  backgroundColor: colors.textbackgroundclr,
                  height: 100,
                }}
              />
              <View style={{ height: 70, marginBottom: 10 }}>
                <ZFldDropDown
                  ddSearchProp={"label"}
                  ddLabelProp={"label"}
                  ddValueProp={"value"}
                  label={"Select Delay time(Minutes)"}
                  mandatory={true}
                  list={arrDelayed}
                  value={selected}
                  dropdownPosition={"top"}
                  placeholder={"Select Minutes"}
                  onChange={(item) => {
                    setSelected(item.value);
                  }}
                />
              </View>
              <View
                style={{
                  height: 1,
                  backgroundColor: "lightgray",
                  marginVertical: 10,
                }}
              />
              <ZAppButton
                style={{ marginHorizontal: 15 }}
                caption={"Submit"}
                onPress={() => delay_Validation()}
              />
            </View>
          </View>
        </Modal>
        {/* Security Access and customer no responding */}
        <Modal style={{ justifyContent: "flex-end" }} visible={showSecurity}>
          <View>
            <TouchableOpacity
              style={{
                alignItems: "flex-end",
                marginBottom: 15,
                marginRight: 15,
              }}
              onPress={() => setShowSecurity(!showSecurity)}
            >
              <Ionicons name="close-circle" size={25} color={"white"} />
            </TouchableOpacity>
            <View
              style={{
                backgroundColor: "white",
                paddingVertical: 20,
                paddingHorizontal: 10,
                borderTopRightRadius: 20,
                borderTopLeftRadius: 20,
              }}
            >
              <ZText
                style={{
                  fontSize: 18,
                  fontWeight: "600",
                  marginVertical: 10,
                }}
              >
                {value === "customer not responding"
                  ? "Remarks "
                  : value === "deferred"
                  ? "Enter the Reason for Customer deferred, will revert"
                  : "Enter the Reason for Security Access Issues"}
              </ZText>
              <TextInput
                textAlignVertical="top"
                placeholder={
                  value === "customer not responding"
                    ? "Enter Remarks *"
                    : "Enter Reason *"
                }
                placeholderTextColor={"gray"}
                multiline={true}
                numberOfLines={2}
                onChangeText={setdelayRemarks}
                value={delayRemarks}
                style={{
                  marginBottom: 10,
                  marginTop: 15,
                  paddingHorizontal: 8,
                  borderWidth: 0.5,
                  borderColor: "silver",
                  borderRadius: 5,
                  color: colors.black,
                  backgroundColor: colors.textbackgroundclr,
                  height: 100,
                }}
              />
              <View
                style={{
                  height: 1,
                  backgroundColor: "lightgray",
                  marginVertical: 10,
                }}
              />
              <ZAppButton
                style={{ marginHorizontal: 15 }}
                caption={"Submit"}
                onPress={() =>
                  value === "customer not responding"
                    ? delay_ValidationSite()
                    : value === "deferred"
                    ? CustomerDeferredUpdate()
                    : SecurityAccessUpdate()
                }
              />
            </View>
          </View>
        </Modal>

        {/* Soft Service Popup */}
        <Modal style={{ justifyContent: "flex-end" }} visible={showSSWo}>
          <View>
            <TouchableOpacity
              style={{
                alignItems: "flex-end",
                marginBottom: 15,
                marginRight: 15,
              }}
              onPress={() => setShowSSWo(!showSSWo)}
            >
              <Ionicons name="close-circle" size={25} color={"white"} />
            </TouchableOpacity>
            <View
              style={{
                backgroundColor: "white",
                justifyContent: "center",
                alignItems: "center",
                paddingVertical: 20,
                paddingHorizontal: 10,
                borderTopRightRadius: 20,
                borderTopLeftRadius: 20,
              }}
            >
              <ZText
                style={{
                  fontSize: 25,
                  fontWeight: "600",
                  marginVertical: 20,
                }}
              >
                Are you starting the work ?
              </ZText>

              <View style={{ flexDirection: "row" }}>
                <ZAppButton
                  style={{ marginHorizontal: 15 }}
                  caption={"Yes"}
                  onPress={() => {
                    ZCommon.ShowLoading(true), AcknowlegedSSWO();
                  }}
                />
                <ZAppButton
                  style={{ marginHorizontal: 15 }}
                  caption={"No"}
                  onPress={() => setShowSSWo(!showSSWo)}
                />
              </View>
            </View>
          </View>
        </Modal>

        {/* Transfer Technician Popup */}
        <Modal style={{ justifyContent: "flex-end" }} visible={showTransfer}>
          <View>
            <TouchableOpacity
              style={{
                alignItems: "flex-end",
                marginBottom: 15,
                marginRight: 15,
              }}
              onPress={() => setshowTransfer(!showTransfer)}
            >
              <Ionicons name="close-circle" size={25} color={"white"} />
            </TouchableOpacity>
            <View
              style={{
                backgroundColor: "white",
                // justifyContent: 'center',
                //alignItems: 'center',
                paddingVertical: 20,
                paddingHorizontal: 10,
                borderTopRightRadius: 20,
                borderTopLeftRadius: 20,
              }}
            >
              <ZText
                style={{
                  fontSize: 25,
                  fontWeight: "600",
                  marginVertical: 20,
                }}
              >
                Transfer Technician
              </ZText>

              <View style={{ marginVertical: 5 }}>
                <ZText
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    paddingVertical: 10,
                  }}
                >
                  Current Technician
                </ZText>

                <ZText
                  style={{
                    fontSize: 14,
                  }}
                >
                  {ZDataTransfer.AssignedToName}
                </ZText>
                <ZText
                  style={{
                    fontSize: 14,
                  }}
                >
                  {"+971 " + ZDataTransfer.AssignedToMobile}
                </ZText>
              </View>

              <ZFormField
                mt={5}
                label={"Transfer To"}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={{ color: colors.black }}
                    style={styles.dropdown}
                    search={true}
                    data={transferTechList}
                    dropdownPosition="top"
                    labelField="StaffName"
                    valueField="Id"
                    placeholder={"Transfer To"}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    value={selectedTransfer}
                    onChange={(item) => {
                      ZConsole("Selected Item ", item);
                      setselectedTransfer(item);
                    }}
                  />
                }
              />

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  marginVertical: 10,
                }}
              >
                <ZAppButton
                  style={{ marginHorizontal: 15 }}
                  caption={"Cancel"}
                  onPress={() => setshowTransfer(!showTransfer)}
                />
                <ZAppButton
                  style={{ marginHorizontal: 15 }}
                  caption={"Submit"}
                  onPress={() => {
                    UpdateTransferTech();
                  }}
                />
              </View>
            </View>
          </View>
        </Modal>

        {/* Status  Popup */}
        <Modal style={{ justifyContent: "flex-end" }} visible={showStatus}>
          <View>
            <TouchableOpacity
              style={{
                alignItems: "flex-end",
                marginBottom: 15,
                marginRight: 15,
              }}
              onPress={() => setShowStatus(!showStatus)}
            >
              <Ionicons name="close-circle" size={25} color={"white"} />
            </TouchableOpacity>
            <View
              style={{
                backgroundColor: "white",
                justifyContent: "center",
                alignItems: "center",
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

              <View style={{ flexDirection: "row" }}>
                <ZAppButton
                  style={{ marginHorizontal: 15, fontSize: 12 }}
                  caption={"Ok"}
                  onPress={() => {
                    setShowStatus(!showStatus);
                  }}
                />
              </View>
            </View>
          </View>
        </Modal>
      </Portal>
    </Provider>
  );
};

function diffYMDHMS(date1, date2) {
  let years = date1.diff(date2, "year");
  date2.add(years, "years");

  let months = date1.diff(date2, "months");
  date2.add(months, "months");

  let days = date1.diff(date2, "days");
  date2.add(days, "days");

  let hours = date1.diff(date2, "hours");
  date2.add(hours, "hours");

  let minutes = date1.diff(date2, "minutes");
  date2.add(minutes, "minutes");

  let seconds = date1.diff(date2, "seconds");

  const values = days + "D : " + hours + "H : " + minutes + "M ";

  return values;
}

const styles = StyleSheet.create({
  buttonText: {
    fontSize: 21,
    fontWeight: "bold",
    color: "white",
  },
  buttonTouchable: {
    // flex: 1,
    width: Config.devWidth,
    backgroundColor: colors.button,
    padding: 16,
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    top: Config.devHeight - 120,
  },
  dropdown: {
    height: 45,
    marginVertical: 3,
    borderColor: "silver",
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: "red",
    fontFamily: Config.font.regular,
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
  },
  closebox: {
    alignItems: "flex-end",
    alignContent: "flex-end",
    justifyContent: "flex-end",
    position: "absolute",
  },
  dropdown2: {
    height: 45,
    borderWidth: 1,
    borderColor: colors.borderclr,
    borderRadius: 5,
    color: colors.black,
    marginTop: 5,
    // paddingVertical: 3,
    paddingHorizontal: 3,
    fontFamily: Config.font.regular,
    // width: '90%',
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 12,
    paddingLeft: 10,
    fontFamily: Config.font.regular,
  },
  bottomStyle: {
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    paddingVertical: 10,
    paddingHorizontal: 5,
  },
  titleStyle: {
    color: colors.text2,
    fontFamily: Config.font.regular,
    fontSize: 16,
    marginLeft: 10,
  },
  bottomContent: {
    flexDirection: "row",
    alignItems: "center",
  },
});
