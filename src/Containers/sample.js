import React, { useState, useEffect, useRef } from "react";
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
  ImageBackground,
  Dimensions,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Modal, Provider, Portal, RadioButton } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import {
  ZAppButton,
  ZAppButton2,
  ZText,
  ZSearchBar,
  SeperatorLine,
  SectionTitle,
  ZFormField,
  ZFormRadioButtons,
  ZFldTextBox2,
} from "@/Components/appComps";
import { Config, colors, EndPoints } from "@/Config";
import { ZConsole, ZCommon, mediaCamera } from "@/Services/zFunctions";
import {
  apiPhotoDetails,
  apiGetCustomerHistory,
  apiGetWOHistory,
  apiGetNotesList,
  apiGetViewTeamMemberWO,
  apiGetMaterialBookingListByWOId,
  apiPPMTask,
  apisavePhotoDetails,
  apiUpdatePpm,
} from "@/Services/getDBData";
import Zbox from "@/Config/Zbox";
//Image Upload
import ReactNativeBlobUtil from "react-native-blob-util";
import RNFS from "react-native-fs";
import SwiperFlatList from "react-native-swiper-flatlist";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
const { width, height } = Dimensions.get("window");

let WOVM_count = 0;
let TypeOfWorkOrder;
let TypeOfWorkOrderTitle;

var WODescription = "";
let taskCompleteCount;
let taskAllcount;
let TaskIds;
let LOV_Id;
let ImageDateAndTime, TodayDate, DateAndTime, ImageFileName;
var TaskWO,
  TasklovResultId = "",
  TaskReading = "",
  TaskIsCompleted = "",
  TaskRemarks = "";
let PhotoCount = 0;
let img_count_uploaded = 0;
var Reload = "";
//Change the URL for Live and Local
const endpoint = Config.baseURLLocal + EndPoints.postImageAPI;
export default WorkOrderDetails = (props) => {
  const condition = [
    { feedback: "Done-Ok" },
    { feedback: "Done-Not-Ok" },
    { feedback: "NA" },
  ];

  const arraytaskLines = [
    {
      photo: "Photos",
    },
    {
      photo: "Photos",
    },
    {
      photo: "Photos",
    },
  ];

  const { work_order_item } = props.route.params;

  /* Work Order Type */
  const arrWOType = [
    { woType: "Reactive Maintenance", value: "RM" },
    { woType: "Preventive Maintenance", value: "PPM" },
    { woType: "Soft Services", value: "SS" },
  ];
  const title = [
    { name: "General Info", onPress: null },
    {
      name: "Location",
      onPress: null,
    },
    { name: "Service Detail", onPress: null },
    { name: "Description", onPress: null },
    { name: "Special Instruction", onPress: null },
    { name: "Additional Information", onPress: null },
  ];

  const arrayWorDetail = [
    { title: "Priority", field: work_order_item.PriorityName },
    { title: "Payment Status", field: work_order_item.PaymentStatus },
    { title: "Booked By", field: work_order_item.BookedBy },
    {
      title: "Last Appointment By",
      field: work_order_item.LastApptBy,
    },
    { title: "Appoinment Date", field: work_order_item.ScheduledDate },
    { title: "Contract", field: work_order_item.ContractName },
    { title: "Assets", field: work_order_item.Asset },
    { title: "Service Group", field: work_order_item.ServiceGroupName },
    { title: "Fault Category", field: work_order_item.FaultCategoryName },
    { title: "Fault Code", field: work_order_item.FaultCode },
  ];

  const arrayAdditional = [
    {
      iname: "albums-outline",
      category: "Photos/Video (6)",
      page: "ViewMedia",
    },
    { iname: "document-outline", category: "Notes", page: "" },
    {
      iname: "timer-outline",
      category: "Work Order History",
      page: "ActionWorkOrder",
    },
    {
      iname: "file-tray-outline",
      category: "Booked Material (4)",
      page: "BookMaterial",
    },
    { iname: "create-outline", category: "Esimation", page: "" },
    { iname: "person-outline", category: "Customer History (2)", page: "" },
  ];

  const arrayActions = [
    {
      iname: "calendar-outline",
      category: "Create New Request",
      page: "CreateNewRequestStack",
    },
    {
      iname: "camera-outline",
      category: "Add Photos/Video",
      page: "AddPhotoVideo",
    },
    {
      iname: "repeat-outline",
      category: "Change Status",
      page: "ChangeStatus",
    },
    { iname: "person-outline", category: "Add/Remove Member", page: "" },
    { iname: "albums-outline", category: "Add Assets", page: "" },
    {
      iname: "file-tray-outline",
      category: "Booked Material",
      page: "NewMaterialBooking",
    },
    { iname: "newspaper-outline", category: "View Invoice", page: "" },
  ];

  const taskFlag24 = ["2", "4"];
  const [generalInfo, setGeneralInfo] = useState(arrayWorDetail);

  const [selectTitle, setSelectTitle] = React.useState({ name: "" });

  const [showaction, setShowAction] = useState(false);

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
  const [taskStatus, setTaskStatus] = useState({ feedback: "" });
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

  const renderTitle = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => setSelectTitle(item.name)}
        style={{ marginHorizontal: 10 }}
      >
        <ZText
          style={{
            color: "silver",
            fontSize: 14,
            fontWeight: "600",
            textAlign: "center",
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
          backgroundColor: "lightgray",
          marginVertical: 12,
          marginHorizontal: -15,
        }}
      />
    );
  };

  const renderDetails = ({ item }) => {
    return (
      <View style={{ paddingHorizontal: 15 }}>
        <ZText style={{ color: "silver", fontSize: 13, fontWeight: "500" }}>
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
        onPress={() => props.navigation.navigate(item.page)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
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

  /* Work Order Image */
  const loadWOPhoto = async () => {
    //  setLoadingnew(true)

    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: work_order_item.WOId,
      PhotoSource: Zbox.WorkOrder,
    };
    ZConsole("calling WO Photo api");
    const response = await apiPhotoDetails(params);
    if (response) {
      data1 = response;
      if (response.Status === "1") {
        if (response && response.Photos[0]?.Photo) {
          setRawdataImg(response.Photos[0]?.Photo);
        }
      }
    }

    loadCustomerHistory();
  };

  /*Work Order Customer History */
  const loadCustomerHistory = async () => {
    const params = {
      ClientContractId: work_order_item.ClientContractId,
    };

    ZConsole("calling CustomerHistory api");
    const response = await apiGetCustomerHistory(params);
    if (response) {
      if (response.Status === "1") {
        if (response && response.CustomerHistory[0]?.GetCustomerHistory) {
          setRawCustHistory(response.CustomerHistory[0].GetCustomerHistory);
          ZConsole(response.CustomerHistory[0].GetCustomerHistory);
        }
      }
    }

    loadWorkOrderHistory();
  };

  /* Work Order History */
  const loadWorkOrderHistory = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
    };
    ZConsole("calling WorkOrderHistory api");
    const response = await apiGetWOHistory(params);
    if (response) {
      if (response.Status === "1") {
        if (response && response.WorkOrders[0]?.WorkOrderHistory) {
          ZConsole(response.WorkOrders[0].WorkOrderHistory);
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
      }
    }

    loadNotes();
  };

  /* Work Order Notes */
  const loadNotes = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    ZConsole("calling Notes api");
    const response = await apiGetNotesList(params);
    if (response) {
      if (response.Status === "1") {
        if (response && response.NotesList) {
          setRawNotes(response.NotesList);
          ZConsole(response.NotesList);
        }
      }
    }

    loadWOViewTeam();
  };

  /* Work Order Team Count */
  const loadWOViewTeam = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    ZConsole("calling View Team api");
    const response = await apiGetViewTeamMemberWO(params);
    if (response) {
      if (response.Status === "1") {
        if (response && response.ViewTeamMemberWO[0]?.ViewTeamMembers) {
          WOVM_count = response.ViewTeamMemberWO[0].ViewTeamMembers.length;
          ZConsole(response.ViewTeamMemberWO[0].ViewTeamMembers);
        }
      }
    }

    loadMateralBooking();
  };

  /* Work Order Material Booking for both Booking and Esitmation */
  const loadMateralBooking = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    ZConsole("calling Material Booking api");
    const response = await apiGetMaterialBookingListByWOId(params);
    if (response) {
      if (response.Status === "1") {
        if (response && response.StockRequest) {
          var stocks = response.StockRequest;

          let booking = [];
          let estimate = [];
          for (let i = 0; i < stocks.length; i++) {
            let CategoryName = stocks[i].CategoryName;
            let Id = stocks[i].Id;
            let ItemCode = stocks[i].ItemCode;
            let ItemId = stocks[i].ItemId;
            let ItemName = stocks[i].ItemName;
            let ItemUnitId = stocks[i].ItemUnitId;
            let Qty = stocks[i].Qty;
            let QtyIssued = stocks[i].QtyIssued;
            let StoreName = stocks[i].StoreName;
            let TechnicianName = stocks[i].TechnicianName;
            let UnitName = stocks[i].UnitName;
            let VoucherId = stocks[i].VoucherId;
            let VoucherLineNo = stocks[i].VoucherLineNo;
            let VoucherType = stocks[i].VoucherType;
            let WorkOrderId = stocks[i].WorkOrderId;
            let storeid = stocks[i].storeid;
            let voucherdate = stocks[i].voucherdate;
            let voucherno = stocks[i].voucherno;

            if (VoucherId === "99") {
              estimate.push({
                CategoryName: CategoryName,
                Id: Id,
                ItemCode: ItemCode,
                ItemId: ItemId,
                ItemName: ItemName,
                ItemUnitId: ItemUnitId,
                Qty: Qty,
                QtyIssued: QtyIssued,
                StoreName: StoreName,
                TechnicianName: TechnicianName,
                UnitName: UnitName,
                VoucherId: VoucherId,
                VoucherLineNo: VoucherLineNo,
                VoucherType: VoucherType,
                WorkOrderId: WorkOrderId,
                storeid: storeid,
                voucherdate: voucherdate,
                voucherno: voucherno,
              });
            } else {
              booking.push({
                CategoryName: CategoryName,
                Id: Id,
                ItemCode: ItemCode,
                ItemId: ItemId,
                ItemName: ItemName,
                ItemUnitId: ItemUnitId,
                Qty: Qty,
                QtyIssued: QtyIssued,
                StoreName: StoreName,
                TechnicianName: TechnicianName,
                UnitName: UnitName,
                VoucherId: VoucherId,
                VoucherLineNo: VoucherLineNo,
                VoucherType: VoucherType,
                WorkOrderId: WorkOrderId,
                storeid: storeid,
                voucherdate: voucherdate,
                voucherno: voucherno,
              });
            }
          }

          setBooking(booking);
          setEstimate(estimate);

          ZConsole("Length Booking " + booking.length);
          ZConsole("Length Estimate " + estimate.length);
        }
      }
    }

    if (Zbox.WorkOrder === "PPM") {
      await loadTask();
    } else {
      ZCommon.ShowLoading(false);
    }
  };

  /* Work Order Notes */
  const loadTask = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: "0",
    };

    ZConsole("calling Task Line api");
    const response = await apiPPMTask(params);
    if (response) {
      if (response.Status === "1") {
        if (response && response.WorkOrders[0].PPMPendingWorkOrderView) {
          //Console(response.WorkOrders[0].PPMPendingWorkOrderView)

          const WOTask = response.WorkOrders[0].PPMPendingWorkOrderView;
          /* Work Order description */
          WODescription = WOTask[0].WorkDescription;

          /* Work Order Total count */
          taskAllcount = WOTask.length;
          ZConsole("All count", taskAllcount);

          /* Work Order Completed count */
          WOTask.forEach((item) => {
            item.IsCompleted === "True"
              ? taskCompleteCount++
              : item.Reading !== "0.00"
              ? taskCompleteCount++
              : "";
          });
          // ZConsole('IsCompleted count', taskCompleteCount)
          /* Check the Photo is null
          and updating the Lov based on updated data
          */

          /*   uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        id: Math.floor(Math.random() * 10 + 1),
        isExit: 0,
        */
          const obj = {};
          setTaskLines(
            WOTask.map((ele) => {
              obj[ele.Id] =
                ele.LOV && ele.LOV.length
                  ? ele.LOV.find((lov) => lov.SelectedStatus === "1")
                      ?.LovDesc || ""
                  : "";
              return { ...ele, Photo: ele.Photo ? ele.Photo : [] };
            }),
          );
          setSelectedValues(obj);
        }
      }
    }

    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    // await loadWOPhoto()
    await loadTask();
  };

  /* Added the Activity Indicator */
  useEffect(() => {
    ZConsole(Zbox.WorkOrder);
    WODescription = "";
    taskCompleteCount = 0;
    taskAllcount = 0;
    TaskIds = 0;
    LOV_Id = 0;

    formatDate();

    for (let i = 0; i < arrWOType.length; i++) {
      if (arrWOType[i].woType === work_order_item.WorkorderType) {
        TypeOfWorkOrder = arrWOType[i].value;
        TypeOfWorkOrderTitle = arrWOType[i].value;
      }
    }
    // props.navigation.setOptions({ title: work_order_item.WorkorderType + ' Details'})

    PageData();
  }, []);

  {
    /* 
          PPMTaskTypeId 1 --> IsCompleted True or False ( Done and Not Done )[Check Box --> Completed]
          PPMTaskTypeId 2 --> Reading update with reading
          PPMTaskTypeId 3 --> LOVDesc Done , Not Done[Radio Button]
          PPMTaskTypeId 4 --> Reading update with reading
          */
  }

  {
    /*  {item.PPMTaskTypeId === '2' || '4' ? item.Reading :
              item.PPMTaskTypeId === '3' ? item.LovDesc
                : item.PPMTaskTypeId === '1' ?
                  item.IsCompleted === 'True' ? 'Completed' : '' : ''
            } */
  }
  const renderTaskLine = ({ item, index }) => {
    return (
      <TouchableOpacity
        style={{ paddingRight: 10 }}
        onPress={() => {
          ZConsole("Task index ", index);
          setShowTask(true);
          setCurrentIndex(index);

          /// setCountIndex(index)
        }}
      >
        <ZText style={{ fontSize: 13 }}>{item.TaskName}</ZText>
        <View>
          {item.PPMTaskTypeId === "1" ? (
            item.IsCompleted === "True" ? (
              <ZText
                style={{
                  fontSize: 13,
                  fontWeight: "bold",
                  color: colors.button,
                  paddingVertical: 5,
                }}
              >
                Completed
              </ZText>
            ) : null
          ) : null}

          {item.PPMTaskTypeId === "2" ? (
            <ZText
              style={{
                fontSize: 13,
                fontWeight: "bold",
                color: colors.button,
                paddingVertical: 5,
              }}
            >
              {item.Reading}
            </ZText>
          ) : null}

          {item.PPMTaskTypeId === "4" ? (
            <ZText
              style={{
                fontSize: 13,
                fontWeight: "bold",
                color: colors.button,
                paddingVertical: 5,
              }}
            >
              {item.Reading}
            </ZText>
          ) : null}

          {item.PPMTaskTypeId === "3" ? (
            <ZText
              style={{
                fontSize: 13,
                fontWeight: "bold",
                color: colors.button,
                paddingVertical: 5,
              }}
            >
              {item.LOVDesc}
            </ZText>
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
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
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
    ZConsole("value ", value);
    ZConsole("groupIndex ", groupIndex);
    ZConsole("Task ID ", gId);
    const obj = { ...selectedValues };
    obj[gId] = value;
    setSelectedValues(obj);
    // Create a copy of the original array
    const updatedArray = [...taskLines];

    const item = updatedArray.find((ele) => ele.TaskId === gId);
    ZConsole("item before", JSON.stringify(item));

    var LovDataId;
    item.LOV.forEach((ele) => {
      ele.SelectedStatus = ele.LovDesc === value ? "1" : "0";
      LovDataId = ele.LovDesc === value ? ele.LovId : "0";
    });
    updatedArray[groupIndex] = {
      ...updatedArray[groupIndex],
      IsCompleted: "True",
    };
    ZConsole("item after", JSON.stringify(item));

    ZConsole("Lov ID", LovDataId);
    // Set the state with the updated array of objects
    setTaskLines(updatedArray);
  };

  const openCamera = async () => {
    ZConsole("Open Camera", TaskIds);
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];
      //   if (imgList.find(ele => ele.uri === img.uri)) {
      //       ZCommon.ShowSnack('it seems image already exists')
      //       return
      //    }
      //    const arr = [...imgList]

      /*    imageListModelNew.setDocumentTypeId(jsonObjectj1.getString("DocumentTypeId"));
         imageListModelNew.setDocumentSource(jsonObjectj1.getString("DocumentSource"));
         imageListModelNew.setDocumentDestination(jsonObjectj1.getString("DocumentDestination"));
         imageListModelNew.setDocumentFileName(jsonObjectj1.getString("DocumentFileName"));
         imageListModelNew.setWOTaskId(jsonObjectj1.getString("WOTaskId"));
         imageListModelNew.setDocumentId(jsonObjectj1.getString("DocumentId"));
         imageListModelNew.setStrWoId("0");
         imageListModelNew.setPhotoBase64String(jsonObjectj1.getString("photoBase64String"));
         imageListModelNew.setStrImagePath("1");
         imageListModelNew.setStrUpdated("1");
         imageListModelNew.setTimeStamp("1"); */

      const dt = new Date();
      const dd = dt.getDate();
      const MM = dt.getMonth() + 1;
      const yyyy = dt.getFullYear();
      const hh = dt.getHours();
      const mm = dt.getMinutes();
      const ss = dt.getSeconds();

      DateAndTime = `${dd}${MM}${yyyy}${hh}${mm}${ss}`;
      ImageFileName = DateAndTime + "_" + TaskIds + ".png";
      //    ZConsole('File Name ', DateAndTime + '_' + TaskIds + '_' + work_order_item.WOId + '.png')
      ZConsole("File Name ", DateAndTime + "_" + TaskIds + ".png");

      const new_Item = {
        DocumentSource: "WOTaskPhoto",
        DocumentDestination: img.uri,
        DocumentFileName: ImageFileName,
        DocumentTypeId: img.type,
        DocumentId: Math.floor(Math.random() * 10 + 1),
        photoBase64String: "",
        WOTaskId: "0",
      };
      //  arr.push(new_Item)
      //   setIMGList(arr)

      addPhoto(TaskIds, new_Item);
    }
  };

  const removeSubitem = (itemId, subitemId) => {
    ZConsole("itemId ", itemId, " subitemId ", subitemId);
    const updatedItems = [...taskLines];
    ZConsole("updatedItems ", JSON.stringify(updatedItems));
    const item = updatedItems.find((item) => item.Id === itemId);
    ZConsole(item);
    const subitemIndex = item.Photo.findIndex(
      (Photo) => Photo.DocumentId === subitemId,
    );
    item.Photo.splice(subitemIndex, 1);
    setTaskLines(updatedItems);
  };

  const addPhoto = (itemId, newPhotoitem) => {
    const updatedItems = [...taskLines];
    const itemIndex = updatedItems.findIndex((item) => item.Id === itemId);
    updatedItems[itemIndex].Photo.push(newPhotoitem);
    setTaskLines(updatedItems);
  };

  const handleInputRemarks = (text, index) => {
    // ZConsole('Remarks ', text)
    // ZConsole('index ',  index)
    const originalArray = [...taskLines];
    originalArray[index] = { ...originalArray[index], Remarks: text };
    setTaskLines(originalArray);
  };

  const handleInputReading = (text, index) => {
    // ZConsole('Reading ', text)
    // ZConsole('index ', index)
    const originalArray = [...taskLines];
    originalArray[index] = { ...originalArray[index], Reading: text };
    setTaskLines(originalArray);
  };

  const handleInputCheckBox = (text, index) => {
    //  ZConsole('Check ', text)
    //   ZConsole('index ', index)
    const originalArray = [...taskLines];
    originalArray[index] = { ...originalArray[index], IsCompleted: text };
    setTaskLines(originalArray);
  };

  const goToNext = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
      ZConsole("goToNext ", currentIndex + 1);
    }
  };

  const handleLayout = (event) => {
    const { height } = event.nativeEvent.layout;
    setHeight(height);
  };

  const getUpdateTask = async (itemIndex) => {
    PhotoCount = 0;
    img_count_uploaded = 0;
    var lovIndex;
    var lovCheck = "0";
    const updatedItems = [...taskLines];
    // ZConsole(JSON.stringify(updatedItems[itemIndex].Photo))
    const ItemIndex = updatedItems[itemIndex];
    ZConsole(updatedItems[itemIndex].TaskId);
    ZConsole(ItemIndex.IsPhotoMandatory);
    /* LOV values */
    /*    {
         ItemIndex.LOV && ItemIndex.LOV.length ?
           lovIndex = ItemIndex.LOV.findIndex((lov) => lov.SelectedStatus === '1' ? LOV_Id = updatedItems[itemIndex].LOV[lovIndex].LovId : '')
           : ''
       } */

    ItemIndex.LOV && ItemIndex.LOV.length ? (lovCheck = "1") : (lovCheck = "0");

    if (lovCheck === "1") {
      for (let i = 0; i < ItemIndex.LOV.length; i++) {
        if (ItemIndex.LOV[i].SelectedStatus === "1") {
          ZConsole("Lov LovDesc ", ItemIndex.LOV[i].LovDesc);

          LOV_Id = ItemIndex.LOV[i].LovId;
          ZConsole("Lov LovId ", ItemIndex.LOV[i].LovId);
          ZConsole("Lov SelectedStatus ", ItemIndex.LOV[i].SelectedStatus);
        }
      }
    }

    //  ZConsole('Lov Index ', lovIndex)

    /*  {
       ItemIndex.LOV && ItemIndex.LOV.length ?
         LOV_Id = updatedItems[itemIndex].LOV[lovIndex].LovId
         : ''
     } */

    //   ItemIndex.IsPhotoMandatory ? goToPrevious() : ''
    //   const item = updatedItems[itemIndex];
    //    const subitemIndex = item.Photo.map((ele) => ({ ...ele, isExit: ele.isExit === 0 ? 1 : ele.isExit }))
    //  ZConsole(subitemIndex)

    TaskWO = updatedItems[itemIndex].TaskId;
    TasklovResultId = LOV_Id;
    TaskReading =
      updatedItems[itemIndex].Reading !== ""
        ? updatedItems[itemIndex].Reading
        : "0";
    TaskIsCompleted = updatedItems[itemIndex].IsCompleted;
    TaskRemarks = updatedItems[itemIndex].Remarks;

    ZConsole("TaskWO ", TaskWO);
    ZConsole("TasklovResultId ", TasklovResultId);
    ZConsole("TaskReading ", TaskReading);
    ZConsole("TaskIsCompleted ", TaskIsCompleted);
    ZConsole("TaskRemarks ", TaskRemarks);
    ZConsole("Asset ", work_order_item.AssetId ? work_order_item.AssetId : "0");
    ZConsole("SubZoneId ", work_order_item.SubZoneId);
    ZConsole("BaseUnitId ", work_order_item.BaseUnitId);
    ZConsole("SubCommunity ", work_order_item.SubCommunity);
    ZConsole("ClientContractId ", work_order_item.ClientContractId);

    if (ItemIndex.Photo.length < 1) {
      return 0;
    }
    ZConsole("Photo Count before ", PhotoCount);

    ItemIndex.Photo.forEach((ele) => {
      ele.WOTaskId === "0" ? PhotoCount++ : "";
    });

    ZConsole("Photo Count after ", PhotoCount);

    //   ZConsole('Photo Array ', JSON.stringify(ItemIndex.Photo));
    /* {
        "DocumentSource": "WOTaskPhoto",
        "DocumentDestination": "file:///data/user/0/com.mplustechnician/cache/rn_image_picker_lib_temp_6005bee2-e793-4ab2-9685-cc529c619595.jpg",
        "DocumentFileName": "3032023163446_1032397_145030.png",
        "DocumentTypeId": "image/jpeg",
        "DocumentId": 3,
        "photoBase64String": "",
        "WOTaskId": "0"
      } */

    const params = {
      PPMWOId: work_order_item.WOId,
      woTaskId: TaskWO,
      IsCompleted: TaskIsCompleted,
      Reading: TaskReading,
      LOVResultId: TasklovResultId,
      SubZone: work_order_item.SubZoneId,
      SubCommunityId: work_order_item.SubCommunity,
      AssetId: work_order_item.AssetId ? work_order_item.AssetId : "0",
      BaseunitId: work_order_item.BaseUnitId,
      ClientContractId: work_order_item.ClientContractId,
      Remarks: TaskRemarks,
    };

    ZConsole("calling Updatd PPM APi api");
    const response = await apiUpdatePpm(params);
    if (response) {
      ZConsole(JSON.stringify(response));

      for (let i = 0; i < ItemIndex.Photo.length; i++) {
        if (ItemIndex.Photo[i].WOTaskId === "0") {
          const URI = ItemIndex.Photo[i].DocumentDestination;
          const FaileName = ItemIndex.Photo[i].DocumentFileName;
          ZConsole("File Path ", ItemIndex.Photo[i].DocumentDestination);
          ZConsole("FileName ", ItemIndex.Photo[i].DocumentFileName);
          ReactNativeBlobUtil.fetch(
            "POST",
            endpoint,
            {
              FileName: ItemIndex.Photo[i].DocumentFileName,
              SessionId: Config.deviceID,
              Token: Config.Token,
              DeviceName: Config.DeviceName,
              IPAddress: Config.IpAddress,
              UniqueReferenceKey: Config.deviceID,
              Accept: "application/json",
              "Content-Type": "application/octet-stream",
            },
            ReactNativeBlobUtil.wrap(URI),
          )
            .then((res) => {
              const json1 = res.json();
              ZConsole("Submit Media ", json1);
              if (
                json1 &&
                json1.Project?.Message === "Recieved the image on server"
              ) {
                ZConsole("Upload success");
                SavePhotoDetails(FaileName);
              }
            })
            .catch((err) => {
              ZConsole("Submit Media Error", err);
            });
        }
      }
    }
  };

  const SavePhotoDetails = async (fName) => {
    ZConsole("fName ", fName);
    const params = {
      WorkOrderId: work_order_item.WOId,
      DocumentTypeId: "WOTaskPhoto",
      DocumentSource: "WOTaskPhoto",
      DocumentSourceId: "11",
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: TodayDate,
      AttachDate: TodayDate,
      FileSize: "0",
      FileType: "png",
      StatusId: work_order_item.StatusId,
      WOTaskId: TaskWO,
    };
    ZConsole("Save Photo Data ", params);
    const response = await apisavePhotoDetails(params);
    if (response) {
      if (response.Status === "1") {
        img_count_uploaded = img_count_uploaded + 1;
        if (img_count_uploaded === PhotoCount) {
          ZConsole("Successfully updated SavePhotosInfo");

          if (Reload === "1") {
            setShowTask(!showTask);
            await ReloadTask();
          }
        }
      }
    }
  };

  /* Work Order Notes */
  const ReloadTask = async () => {
    taskCompleteCount = 0;
    taskAllcount = 0;
    TaskIds = 0;
    LOV_Id = 0;
    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: "0",
    };

    ZConsole("calling Task Line api");
    const response = await apiPPMTask(params);
    if (response) {
      if (response.Status === "1") {
        if (response && response.WorkOrders[0].PPMPendingWorkOrderView) {
          const WOTask = response.WorkOrders[0].PPMPendingWorkOrderView;
          /* Work Order description */
          WODescription = WOTask[0].WorkDescription;

          /* Work Order Total count */
          taskAllcount = WOTask.length;
          ZConsole("All count", taskAllcount);

          /* Work Order Completed count */
          WOTask.forEach((item) => {
            item.IsCompleted === "True"
              ? taskCompleteCount++
              : item.Reading !== "0.00"
              ? taskCompleteCount++
              : "";
          });
          const obj = {};
          setTaskLines(
            WOTask.map((ele) => {
              obj[ele.Id] =
                ele.LOV && ele.LOV.length
                  ? ele.LOV.find((lov) => lov.SelectedStatus === "1")
                      ?.LovDesc || ""
                  : "";
              return { ...ele, Photo: ele.Photo ? ele.Photo : [] };
            }),
          );
          setSelectedValues(obj);
          ZCommon.ShowSnack("Task Updated");
        }
      }
    }
    ZCommon.ShowLoading(false);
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
      AssetId: work_order_item.AssetId ? work_order_item.AssetId : "0",
      BaseunitId: work_order_item.BaseUnitId,
      ClientContractId: work_order_item.ClientContractId,
      Remarks: TaskRemarks,
    };

    ZConsole("calling Updatd PPM APi api");
    const response = await apiUpdatePpm(params);
    if (response) {
      ZConsole(JSON.stringify(response));

      for (let i = 0; i < ItemIndex.Photo.length; i++) {
        if (ItemIndex.Photo[i].WOTaskId === "0") {
          const URI = ItemIndex.Photo[i].DocumentDestination;
          const FaileName = ItemIndex.Photo[i].DocumentFileName;
          ZConsole("File Path ", ItemIndex.Photo[i].DocumentDestination);
          ZConsole("FileName ", ItemIndex.Photo[i].DocumentFileName);
          ReactNativeBlobUtil.fetch(
            "POST",
            endpoint,
            {
              FileName: ItemIndex.Photo[i].DocumentFileName,
              SessionId: Config.deviceID,
              Token: Config.Token,
              DeviceName: Config.DeviceName,
              IPAddress: Config.IpAddress,
              UniqueReferenceKey: Config.deviceID,
              Accept: "application/json",
              "Content-Type": "application/octet-stream",
            },
            ReactNativeBlobUtil.wrap(URI),
          )
            .then((res) => {
              const json1 = res.json();
              ZConsole("Submit Media ", json1);
              if (
                json1 &&
                json1.Project?.Message === "Recieved the image on server"
              ) {
                ZConsole("Upload success");
                SavePhotoDetails(FaileName);
              }
            })
            .catch((err) => {
              ZConsole("Submit Media Error", err);
            });
        }
      }
    }
  };

  const goToPrevious = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollToIndex({ index: currentIndex - 1 });
      setCurrentIndex(currentIndex - 1);
      ZConsole("goToPrevious ", currentIndex - 1);
    }
  };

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
      <View>
        <ScrollView
          contentContainerStyle={{}}
          style={{ flexGrow: 1, backgroundColor: colors.pagebackground }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: colors.mainBackground,
              paddingHorizontal: 15,
            }}
          >
            <ZText style={{ fontSize: 18, fontWeight: "bold" }}>
              {Zbox.WorkOrder} WO# {work_order_item.WONo}
            </ZText>
            <ZText
              style={{
                color: "#43A047",
                fontSize: 12,
                textTransform: "uppercase",
              }}
            >
              {work_order_item.Status}
            </ZText>
          </View>
          <View style={{ backgroundColor: colors.mainBackground }}>
            <FlatList
              data={title}
              renderItem={renderTitle}
              keyExtractor={(Item, index) => "" + index}
              horizontal={true}
              contentContainerStyle={{ paddingVertical: 10 }}
            />
          </View>

          {/* General Information */}
          <View
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
            }}
          >
            <SectionTitle
              style={{
                paddingLeft: 15,
                fontSize: 18,
                fontWeight: "800",
                paddingVertical: 10,
              }}
              title={"General Information"}
            />
            <FlatList
              data={arrayWorDetail.slice(0, 7)}
              renderItem={renderDetails}
              keyExtractor={(Item, index) => "" + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
          {/* Location */}
          <View
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
              marginVertical: 10,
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
              <SectionTitle
                style={{
                  fontSize: 18,
                  fontWeight: "800",
                  paddingVertical: 10,
                }}
                title={"Location"}
              />
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons
                  name="location-outline"
                  size={20}
                  color={colors.button}
                />
                <ZText style={{ fontSize: 12 }}>Distance: 14.18 KM</ZText>
              </View>
            </View>
            <ZText style={{ marginTop: 10, paddingLeft: 15 }}>
              {work_order_item.Location}
            </ZText>
            <Image
              style={{ width: "100%", height: 100 }}
              source={{
                uri: "https://www.google.com/maps/d/thumbnail?mid=1iU9Ws4OOd9KL8ujVvHUhDlHZ0fs&hl=en_US",
              }}
            />
          </View>
          {/* Service Datail */}
          <View
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
            }}
          >
            <SectionTitle
              style={{
                paddingLeft: 15,
                fontSize: 18,
                fontWeight: "800",
                paddingVertical: 10,
              }}
              title={"Service Datail"}
            />
            <FlatList
              data={arrayWorDetail.slice(7, 11)}
              renderItem={renderDetails}
              keyExtractor={(Item, index) => "" + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
          {/* Description */}
          <View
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
                fontWeight: "800",
                paddingVertical: 10,
              }}
              title={"Description"}
            />
            <ZText style={{ fontSize: 13, marginTop: 10 }}>
              {work_order_item.WorkDescription}
            </ZText>
          </View>
          {/* Special Instruction */}
          <View
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
              paddingHorizontal: 15,
            }}
          >
            <SectionTitle
              style={{
                fontSize: 18,
                fontWeight: "800",
                paddingVertical: 10,
              }}
              title={"Special Instruction"}
            />
            <ZText style={{ fontSize: 13, marginTop: 10, color: "silver" }}>
              {work_order_item.SpecialInstructions}
            </ZText>
          </View>

          {/* Task Lines */}

          <View
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
              paddingHorizontal: 15,
              marginTop: 10,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <SectionTitle
                style={{
                  fontSize: 18,
                  fontWeight: "800",
                  paddingVertical: 10,
                }}
                title={"Tasks"}
              />
              <TouchableOpacity onPress={() => setShowTask(true)}>
                <ZText style={{ fontWeight: "bold", color: colors.button }}>
                  View All
                </ZText>
              </TouchableOpacity>
            </View>
            {/* Task Line Description */}
            <ZText
              style={{ fontSize: 13, fontWeight: "bold", paddingVertical: 5 }}
            >
              {WODescription}
            </ZText>
            {/* Task Line Count */}
            <ZText
              style={{ fontSize: 13, fontWeight: "bold", paddingVertical: 10 }}
            >
              {`Task Lines : ${taskCompleteCount || 0} / ${taskAllcount || 0}`}
            </ZText>
            {/* Task List */}
            <FlatList
              data={taskLines}
              renderItem={renderTaskLine}
              keyExtractor={(Item, index) => "" + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>

          <View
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
                fontWeight: "800",
                paddingVertical: 10,
              }}
              title={"Additional Information"}
            />
            <FlatList
              data={arrayAdditional}
              renderItem={renderAdditioanl}
              keyExtractor={(Item, index) => "" + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
          <TouchableOpacity
            onPress={() => setShowAction(!showaction)}
            style={{
              flexDirection: "row",
              alignSelf: "center",
              backgroundColor: colors.button,
              marginVertical: 10,
              paddingHorizontal: 20,
              paddingVertical: 10,
              borderRadius: 30,
              alignItems: "center",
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
        </ScrollView>
      </View>
      <Portal>
        <Modal style={{ justifyContent: "flex-end" }} visible={showaction}>
          <TouchableOpacity
            style={{
              alignItems: "flex-end",
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setShowAction(!showaction)}
          >
            <Ionicons name="close-circle" size={25} color={"white"} />
          </TouchableOpacity>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              borderTopRightRadius: 20,
              borderTopLeftRadius: 20,
              paddingHorizontal: 15,
            }}
          >
            <ZText
              style={{
                color: colors.text1,
                fontSize: 18,
                fontWeight: "bold",
                paddingVertical: 20,
              }}
            >
              Select an Action
            </ZText>
            <FlatList
              data={arrayActions}
              renderItem={renderAdditioanl}
              keyExtractor={(Item, index) => "" + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
        </Modal>

        {/* Task Line */}
        <Modal
          style={{ justifyContent: "flex-end", flex: 1 }}
          visible={showTask}
        >
          <ScrollView
            style={
              {
                // alignItems: 'center',
                // justifyContent: 'center',
              }
            }
          >
            <TouchableOpacity
              style={{
                alignItems: "flex-end",
                marginBottom: 15,
                marginRight: 15,
              }}
              onPress={() => {
                Reload = "0";
                setShowTask(!showTask);
                //  ReloadTask()
              }}
            >
              <Ionicons name="close-circle" size={25} color={"white"} />
            </TouchableOpacity>
            <View
              style={{
                marginTop: 10,
                backgroundColor: "white",
                borderTopRightRadius: 20,
                borderTopLeftRadius: 20,
                paddingHorizontal: 10,
              }}
            >
              <ZText
                style={{
                  color: colors.text1,
                  fontSize: 18,
                  fontWeight: "bold",
                  paddingVertical: 10,
                  marginTop: 10,
                }}
              >
                Tasks Lines
              </ZText>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  paddingVertical: 15,
                }}
              >
                <TouchableOpacity
                  ref={perviousRef}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    flex: 1,
                  }}
                  onPress={() => goToPrevious}
                  disabled={currentIndex === 0}
                >
                  <Ionicons
                    name="chevron-back-outline"
                    size={23}
                    color={currentIndex === 0 ? colors.bgColor : colors.button}
                  />
                  <Text
                    style={{
                      fontSize: 16,
                      color:
                        currentIndex === 0 ? colors.bgColor : colors.button,
                    }}
                  >
                    Previous
                  </Text>
                </TouchableOpacity>

                <View style={{ flex: 1, alignItems: "center" }}>
                  <Text style={{ fontSize: 16, fontWeight: "bold" }}>
                    {currentIndex + 1} of {taskAllcount}
                  </Text>
                </View>
                <TouchableOpacity
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    flex: 1,
                  }}
                  onPress={() => goToNext}
                  disabled={currentIndex === taskLines.length - 1}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      color:
                        currentIndex === taskLines.length - 1
                          ? colors.bgColor
                          : colors.button,
                    }}
                  >
                    Next
                  </Text>
                  <Ionicons
                    name="chevron-forward-outline"
                    size={23}
                    color={
                      currentIndex === taskLines.length - 1
                        ? colors.bgColor
                        : colors.button
                    }
                  />
                </TouchableOpacity>
              </View>

              <View>
                <SwiperFlatList
                  ref={scrollRef}
                  onChangeIndex={({ index, prevIndex }) => {
                    // return
                    //   setCountIndex(index)
                    ZConsole("onChangeIndex ", { index, prevIndex });
                    setCurrentIndex(index);
                    //   ZConsole({ index, prevIndex })
                    getUpdateTask(prevIndex);
                  }}
                  index={currentIndex}
                  data={taskLines}
                  renderItem={({ item, index }) => (
                    <View
                      style={{
                        // borderColor: 'green',
                        // borderWidth: 1,
                        width: Config.devWidth * 0.94,
                        height: Config.devHeight * 0.6,
                        //  alignItems: 'center',
                        // justifyContent: 'center',
                        backgroundColor: "white",
                      }}
                    >
                      <View
                        style={{
                          // flex: 1,
                          //   justifyContent:'flex-start',
                          //  alignItems:'flex-start'
                          paddingHorizontal: 10,
                        }}
                      >
                        <Text style={{ fontSize: 17, color: colors.black }}>
                          {item.TaskName}
                        </Text>

                        {/* PPM Task CheckBox for Type 3 */}
                        {item.PPMTaskTypeId === "3" ? (
                          <View
                            style={{
                              alignContent: "center",
                              justifyContent: "center",
                              // paddingHorizontal: 15,
                              paddingTop: 10,
                            }}
                          >
                            {item.LOV && item.LOV.length ? (
                              <RadioButton.Group
                                key={item.Id}
                                onValueChange={(value) =>
                                  handleSelection(value, index, item.Id)
                                }
                                value={selectedValues[item.Id]}
                              >
                                {item.LOV.map((option, index) => (
                                  <TouchableOpacity
                                    key={index}
                                    style={{
                                      alignItems: "center",
                                      flexDirection: "row",
                                    }}
                                  >
                                    <RadioButton.Android
                                      value={option.LovDesc}
                                      uncheckedColor={colors.text2}
                                      color={colors.button}
                                    />
                                    <Text
                                      style={{
                                        marginLeft: 5,
                                        fontSize: 14,
                                        color: "black",
                                      }}
                                      key={index}
                                    >
                                      {option.LovDesc}
                                    </Text>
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
                                flexDirection: "row",
                                borderWidth: 0.5,
                                borderColor: "silver",
                                borderRadius: 5,
                              }}
                            >
                              <TextInput
                                style={{
                                  flex: 5,
                                  backgroundColor: colors.textbackgroundclr,
                                  height: Config.devHeight * 0.05,
                                  fontFamily: Config.font.regular,
                                }}
                                onChangeText={(text) =>
                                  handleInputReading(text, index)
                                }
                                value={
                                  item.Reading === "0.00" ? "0" : item.Reading
                                }
                                keyboardType="number-pad"
                                maxLength={10}
                              />
                              <View
                                style={{
                                  justifyContent: "center",
                                  alignItems: "center",
                                  flex: 1,
                                  backgroundColor: "gray",
                                }}
                              >
                                <Text
                                  style={{
                                    justifyContent: "center",
                                    alignItems: "center",
                                    fontSize: 16,
                                  }}
                                >
                                  {item.Unit}
                                </Text>
                              </View>
                            </View>
                          </View>
                        ) : null}

                        {/* PPM Task CheckBox for Type 1 */}
                        {item.PPMTaskTypeId === "1" ? (
                          <View
                            style={{
                              justifyContent: "center",
                              alignItems: "center",
                              marginTop: 10,
                            }}
                          >
                            <TouchableOpacity
                              key={item.Id + "check"}
                              style={{ marginTop: 5 }}
                              onPress={() =>
                                item.IsCompleted === "True"
                                  ? handleInputCheckBox("False", index)
                                  : handleInputCheckBox("True", index)
                              }
                            >
                              <View
                                style={{
                                  flexDirection: "row",
                                  alignItems: "center",
                                }}
                              >
                                <Icon
                                  name={
                                    item.IsCompleted === "True"
                                      ? "checkbox-marked-outline"
                                      : "checkbox-blank-outline"
                                  }
                                  size={25}
                                  color={
                                    item.IsCompleted === "True"
                                      ? "green"
                                      : "gray"
                                  }
                                />
                                <Text>
                                  {" "}
                                  {item.IsCompleted === "True"
                                    ? "DONE"
                                    : "NOT DONE"}{" "}
                                </Text>
                              </View>
                            </TouchableOpacity>
                          </View>
                        ) : null}

                        {/* Remarks for Type 3 */}
                        {item.PPMTaskTypeId === "3" ? (
                          <View
                            style={{
                              marginTop: 10,
                            }}
                          >
                            <ZFldTextBox2
                              key={item.Id}
                              label={"Remarks"}
                              mandatory={false}
                              onChangeText={(text) =>
                                handleInputRemarks(text, index)
                              }
                              value={item.Remarks}
                              placeholder={"Write Remarks"}
                              style={{
                                backgroundColor: colors.textbackgroundclr,
                                // paddingVertical: -10
                              }}
                            />
                          </View>
                        ) : null}

                        <View
                          style={{
                            flexDirection: "row",
                            flexWrap: "wrap",
                            marginVertical: 10,
                          }}
                        >
                          {item.Photo.map((Photo) => (
                            <View
                              key={Photo.DocumentId}
                              style={{
                                marginRight: 15,
                                marginTop: 5,
                                marginLeft: 5,
                                flexDirection: "row",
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
                                        Photo.WOTaskId === "0"
                                          ? Photo.DocumentDestination
                                          : "data:image/png;base64," +
                                            Photo.photoBase64String,
                                    }}
                                  />
                                </TouchableOpacity>
                              </View>
                              <View
                                style={{
                                  alignItems: "flex-end",
                                  alignContent: "flex-end",
                                  justifyContent: "flex-end",
                                  position: "absolute",
                                  marginLeft: 20,
                                }}
                              >
                                <TouchableOpacity
                                  style={{ bottom: 8, left: 24 }}
                                  onPress={() =>
                                    removeSubitem(item.Id, Photo.DocumentId)
                                  }
                                >
                                  <Image
                                    style={{
                                      marginLeft: 25,
                                      height: 20,
                                      width: 20,
                                    }}
                                    source={require("@/Assets/Images/close.png")}
                                  />
                                </TouchableOpacity>
                              </View>
                            </View>
                          ))}

                          <TouchableOpacity
                            onPress={() => {
                              TaskIds = item.Id;
                              openCamera();
                            }}
                            style={{
                              borderWidth: 1,
                              borderStyle: "dashed",
                              borderColor: colors.button,
                              paddingVertical: 20,
                              marginTop: 5,
                              borderRadius: 5,
                              alignItems: "center",
                              width: Config.devWidth * 0.2,
                              height: Config.devWidth * 0.25,
                              //   marginLeft: 10,
                              //  marginHorizontal: 10,
                              justifyContent: "center",
                              backgroundColor: "#ECEFF1",
                            }}
                          >
                            <Ionicons
                              name="camera-outline"
                              size={30}
                              color={colors.button}
                            />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  )}
                />
              </View>
              <Seperaterline
                style={{ marginHorizontal: -15, marginVertical: 5 }}
              />
              <ZAppButton
                onPress={() => {
                  Reload = "1";
                  getUpdateTask(currentIndex);
                }}
                caption={"Submit"}
              />
            </View>
            <View></View>
          </ScrollView>
        </Modal>
      </Portal>

      {/*  </>
      )} */}
    </Provider>
  );
};

const formatDate = () => {
  var monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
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
    year + "-" + month + "-" + date + " " + hours + ":" + min + ":" + sec;
  ZConsole("Current Date and Time  ", DateAndTime);
  //yyyy-MM-dd
  TodayDate = year + "-" + month + "-" + date;

  ZConsole("Today ", TodayDate);
};
