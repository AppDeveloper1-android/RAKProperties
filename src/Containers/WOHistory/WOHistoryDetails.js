import React, { useState, useEffect, useRef } from "react";
import {
  View,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Provider, Portal } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import { SectionTitle } from "@/Components/appComps";
import { Config, colors, EndPoints } from "@/Config";
import { ZConsole, ZCommon } from "@/Services/zFunctions";
import {
  apiPhotoDetails,
  apiGetWOHistory,
  apiPPMTask,
} from "@/Services/getDBData";
import ZDistance from "@/Components/ZDistance";
import Zbox from "@/Config/Zbox";
import MapView, { Marker } from "react-native-maps";
//Image Upload
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ZPhotos from "@/Components/ZPhotos";
import ZPhotosHistory from "@/Components/ZPhotosHistory";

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
let CT_Photo = 0;
let CT_Notes = 0;
let CT_WOHistory = 0;
let CT_Booked = 0;
let CT_Estimate = 0;
let CT_CHistory = 0;
var Reload = "";
var arrayAddInfo = "";
//Change the URL for Live and Local
const endpoint = Config.baseURLLocal + EndPoints.postImageAPI;
const sectionAddress = {};

const title = [
  { name: "General Info", section: "General Information" },
  {
    name: "Location",
    section: "Location ",
  },
  { name: "Service Detail", section: "Service Detail" },
  { name: "Description", section: "Description" },
  { name: "Special Instruction", section: "Special Instruction" },
  //   { name: 'Additional Information', section: 'Additional Information' },
];

export default WOHistoryDetails = (props) => {
  const insets = useSafeAreaInsets();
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
  const { Status } = props.route.params;
  const [loading, setLoading] = useState(false);

  /* Work Order Type */
  const arrWOType = [
    { woType: "Reactive Maintenance", value: "RM" },
    { woType: "Preventive Maintenance", value: "PPM" },
    { woType: "Soft Services", value: "SS" },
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

  const arrayGeneral = [
    { title: "Priority", field: work_order_item.PriorityName },
    { title: "Payment Status", field: work_order_item.PaymentStatus },
    { title: "Booked By", field: work_order_item.BookedBy },
    {
      title: "Last Appointment By",
      field: work_order_item.LastApptBy,
    },
    { title: "Appoinment Date", field: work_order_item.ScheduledDate },
    { title: "Contract", field: work_order_item.ContractName },
    {
      title: "Assets",
      field:
        work_order_item.Asset.trim() !== "-"
          ? work_order_item.Asset
          : "No Asset Linked",
    },
  ];

  const arrayService = [
    { title: "Service Group", field: work_order_item.ServiceGroupName },
    { title: "Fault Category", field: work_order_item.FaultCategoryName },
    { title: "Fault Code", field: work_order_item.FaultCode },
  ];

  const [rawdataAddtion, setRawdataAddtion] = useState([
    {
      id: 3,
      iname: "timer-outline",
      category: "Workorder History",
      page: "WOHistoryFlow",
      count: "",
    },
  ]);

  const [rawdataAddtionInfo, setRawdataAddtionInfo] = useState(rawdataAddtion);

  const arrayAdditional = [
    {
      id: 1,
      iname: "albums-outline",
      category: "Photos / Video",
      page: "ViewMedia",
      count: "",
    },
    {
      id: 2,
      iname: "document-outline",
      category: "Notes",
      page: "",
      count: "",
    },
    {
      id: 3,
      iname: "timer-outline",
      category: "Workorder History",
      page: "ActionWorkOrder",
      count: "",
    },
    {
      id: 4,
      iname: "file-tray-outline",
      category: "Booked Material",
      page: "BookMaterial",
      count: "",
    },
    {
      id: 5,
      iname: "create-outline",
      category: "Estimation",
      page: "",
      count: "",
    },
    {
      id: 6,
      iname: "person-outline",
      category: "Customer History",
      page: "",
      count: "",
    },
  ];

  const arrayActions = [
    {
      iname: "calendar-outline",
      category: "Create New Request",
      page: "CreateNewRequestStack",
      details: "",
    },
    {
      iname: "camera-outline",
      category: "Add Photos/Video",
      page: "AddPhotoVideo",
      details: "",
    },
    {
      iname: "repeat-outline",
      category: "Change Status",
      page: "ChangeStatus",
      details: "",
    },
    {
      iname: "person-outline",
      category: "Add/Remove Member",
      page: "ViewTeamMemberWO",
      details: "",
    },
    { iname: "albums-outline", category: "Add Assets", page: "", details: "" },
    {
      iname: "file-tray-outline",
      category: "Booked Material",
      page: "NewMaterialBooking",
      details: "",
    },
    {
      iname: "newspaper-outline",
      category: "View Invoice",
      page: "",
      details: "",
    },
  ];

  const scrollRefWO = useRef();

  const taskFlag24 = ["2", "4"];
  const [generalInfo, setGeneralInfo] = useState([]);

  const [selectTitle, setSelectTitle] = React.useState({ name: "" });
  const [showaction, setShowAction] = useState(false);

  const [showButton, setShowButton] = useState(true);

  /* Work Order Image  */
  const [rawdataImg, setRawdataImg] = useState([]);
  const [photo, setPhoto] = useState([]);
  const [video, setVideo] = useState([]);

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

  const pagerRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [enable, setEnable] = useState(true);

  const gotoSection = (key) => {
    scrollRefWO.current.scrollTo({
      x: 0,
      y: sectionAddress[key],
      animated: true,
    });
  };

  const renderTitle = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => gotoSection(item.section)}
        style={{ marginHorizontal: 10 }}
      >
        <ZText
          style={{
            color: "silver",
            fontSize: 14,
            //   fontWeight: '600',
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
        <ZText
          style={{
            color: "silver",
            fontSize: 13,
            fontFamily: Config.font.bold,
          }}
        >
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
          })
        }
        //  props.navigation.navigate('WorkOrderdetails', { work_order_item: ZData })
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          {/* <Ionicons name={item.iname} size={20} color={colors.text2} /> */}
          <ZText
            style={{
              fontSize: 18,
              // fontWeight: '800',
              fontFamily: Config.font.bold,
              paddingVertical: 10,
              //paddingLeft: 10,
            }}
          >
            {item.category}
          </ZText>
        </View>
        <Ionicons
          name="chevron-forward-outline"
          size={25}
          color={colors.text2}
        />
      </TouchableOpacity>
    );
  };

  const renderAction = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          setShowAction(!showaction);
          Zbox.CreateNewRequest = {
            WOType: 2,
            work_order_item: work_order_item,
          };
          props.navigation.navigate(item.page, {
            WOcount: item.count,
            work_order_item: work_order_item,
          });
        }}
        //  props.navigation.navigate('WorkOrderdetails', { work_order_item: ZData })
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

    if (response.Status === "1") {
      if (response && response.Photos[0]?.Photo) {
        ZConsole("Count Photo ", response.Photos[0]?.Photo.length);
        //Count
        CT_Photo = response.Photos[0]?.Photo.length;
        // setRawdataImg(response.Photos[0]?.Photo)
        var arr = response.Photos[0]?.Photo;
        let i = 0;
        arr = arr.map((ele) => {
          return { ...ele, IsExit: 1, Uri: "", Id: i };
        });

        ZConsole("Count Photo ", response.Photos[0]?.Photo.length);
        //  setImgCount(response.Photos[0]?.Photo.length)

        const image = arr.filter((item) => item.FileType.startsWith("p"));
        const videos = arr.filter((item) => item.FileType.startsWith("m"));

        ZConsole("Image Length ", image.length);
        ZConsole("Video Length ", videos.length);
        // setVideosList(videos)

        //  const newArry = [...arr]

        setRawdataImg(arr);
        setPhoto(image);
        setVideo(videos);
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

    if (response.Status === "1") {
      if (response && response.WorkOrders[0]?.WorkOrderHistory) {
        ZConsole(response.WorkOrders[0].WorkOrderHistory);

        //Count
        CT_WOHistory = response.WorkOrders[0].WorkOrderHistory.length;
        ZConsole(
          "Count WorkOrderHistory ",
          response.WorkOrders[0].WorkOrderHistory.length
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
    }

    ZCommon.ShowLoading(false);
  };

  /* Work Order Notes */
  const loadTask = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: "0",
    };

    ZConsole("calling Task Line api");
    const response = await apiPPMTask(params);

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
          item.IsCompleted === "True" ? taskCompleteCount++ : "";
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
                ? ele.LOV.find((lov) => lov.SelectedStatus === "1")?.LovDesc ||
                  ""
                : "";
            return { ...ele, Photo: ele.Photo ? ele.Photo : [] };
          })
        );
        setSelectedValues(obj);
      }
    }

    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    ZConsole("Status", Status);
    await loadWOPhoto();
    //await loadTask()
  };

  const handleScroll = (event) => {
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

    ZConsole("WO Type ", work_order_item.WorkorderType);

    let arrItem = [];
    if (Config.IsPaymentStatusEnabled) {
      setGeneralInfo(arrayGeneral);
    } else {
      arrItem = arrayGeneral.filter((item) => item.title !== "Payment Status");

      setGeneralInfo(arrItem);
    }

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

  const PhotoView = (index) => {
    props.navigation.navigate("PhotoView", {
      Photos: rawdataImg,
      Page: "1",
      item_index: index,
    });
  };

  return (
    <Provider>
    
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: colors.mainBackground,
            paddingHorizontal: 15,
          }}
        >
          <ZText style={{ fontSize: 18, fontFamily: Config.font.bold }}>
            {Zbox.WorkOrder} WO# {work_order_item.WONo}
          </ZText>
          <ZText
            style={{
              color: "#43A047",
              fontSize: 12,
              textTransform: "uppercase",
            }}
          >
            {Status === 1 ? "Site Attended" : work_order_item.Status}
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

        <ScrollView
          onScroll={handleScroll}
          ref={scrollRefWO}
          contentContainerStyle={{}}
          style={{ flexGrow: 1, backgroundColor: colors.pagebackground }}
        >
          <View style={{ paddingBottom: insets.bottom }}>
          {/* General Information */}
          <View
            onLayout={(event) =>
              (sectionAddress["General Information"] =
                event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
              fontFamily: Config.font.bold,
            }}
          >
            <SectionTitle
              style={{
                paddingLeft: 15,
                fontSize: 18,
                fontFamily: Config.font.bold,
                paddingVertical: 10,
              }}
              title={"General Information"}
            />
            <FlatList
              data={generalInfo}
              renderItem={renderDetails}
              keyExtractor={(Item, index) => "" + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
          {/* Location */}
          <View
            onLayout={(event) =>
              (sectionAddress["Location"] = event.nativeEvent.layout.y)
            }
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
                  fontFamily: Config.font.bold,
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
                <ZText style={{ fontSize: 12 }}>
                  Distance:{" "}
                  {(work_order_item.Latitude
                    ? ZDistance(
                        work_order_item.Latitude,
                        work_order_item.Longitude,
                        Config.latitude,
                        Config.longitude,
                        "K"
                      ).toFixed(0)
                    : "NA") + (work_order_item.Latitude ? " KM" : null)}
                </ZText>
              </View>
            </View>
            <ZText style={{ marginTop: 10, paddingLeft: 15, fontSize: 13 }}>
              {work_order_item.Location}
            </ZText>

            {work_order_item.Latitude ? (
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
          {/* Service Details */}
          <View
            onLayout={(event) =>
              (sectionAddress["Service Datail"] = event.nativeEvent.layout.y)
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
                fontFamily: Config.font.bold,
                paddingVertical: 10,
              }}
              title={"Service Detail"}
            />
            <FlatList
              data={arrayService}
              renderItem={renderDetails}
              keyExtractor={(Item, index) => "" + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
          {/* Description */}
          <View
            onLayout={(event) =>
              (sectionAddress["Description"] = event.nativeEvent.layout.y)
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
                fontFamily: Config.font.bold,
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
            onLayout={(event) =>
              (sectionAddress["Special Instruction"] =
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
                fontFamily: Config.font.bold,
                paddingVertical: 10,
              }}
              title={"Special Instruction"}
            />
            <ZText style={{ fontSize: 13, marginTop: 10, color: "silver" }}>
              {work_order_item.SpecialInstructions}
            </ZText>
          </View>

          {/* Photos*/}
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
                fontFamily: Config.font.bold,
                paddingVertical: 10,
              }}
              title={`Photos/Videos (${rawdataImg?.length || 0})`}
            />
            <View style={{ fontSize: 13, marginTop: 10 }}>
              <ZPhotosHistory
                rawdata={rawdataImg}
                enableClose={false}
                OnPhotoPress={PhotoView}
                uriOrBase64={true}
                //  OnDelectPress={deleteAlert}
              />
            </View>
          </View>

          <View
            onLayout={(event) =>
              (sectionAddress["Additional Information"] =
                event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
              paddingHorizontal: 15,
              marginTop: 10,
              fontFamily: Config.font.bold,
            }}
          >
            <FlatList
              data={rawdataAddtionInfo}
              renderItem={renderAdditioanl}
              keyExtractor={(Item, index) => "" + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
          </View>
        </ScrollView>
      
      <Portal></Portal>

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
