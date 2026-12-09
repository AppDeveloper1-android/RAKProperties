import React, { useState, useEffect, useRef } from "react";
import {
  View,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Linking,
  Text,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Provider, Portal } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import { SectionTitle, SeperatorLine } from "@/Components/appComps";
import { Config, colors, EndPoints } from "@/Config";
import { ZConsole, ZCommon, isNullOrEmpty } from "@/Services/zFunctions";
import {
  apiPhotoDetails,
  apiGetDetailList,
  apiGetGatePassOutListByMMGPId,
  apiGetNotesListByMMGPId,
  apiGetMMGPConsoleDocumentsDetails,
} from "@/Services/getDBData";
import Zbox from "@/Config/Zbox";
import ZPhotosHistory from "@/Components/ZPhotosHistory";
import moment from "moment";

let CT_Photo = 0;
let CT_Attchement_Image = 0;
let CT_Attchement_PDF = 0;
let CT_Attchement = 0;

const sectionLine = [
  { name: "MMGP Request Details", section: "MMGP Request Details" },
  { name: "GatePass-in Items", section: "GatePass-in Items" },
  { name: "Vehicle/Driver Details", section: "Vehicle  Driver Details" },
  { name: "Notes", section: "Notes" },
  { name: "Attachement", section: "Attachement" },
  { name: "Photos", section: "Photos" },
];

const sectionAddress = {};

const arrayWorDetail = [
  { title: "MMGP #", field: "XXX" },
  { title: "Requested By", field: "XXX" },
  { title: "Requested Date", field: "XXX" },
  {
    title: "Request Type",
    field: "XXX",
  },
  { title: "Status", field: "XXX" },
  { title: "From Location", field: "XXX" },
  { title: "To Location", field: "XXX" },
  { title: "Gater Pass #", field: "XXX" },
  {
    title: "Expected GatePass Movement",
    field: "XXX",
  },
  { title: "Item Type", field: "XXX" },
  { title: "Item Description", field: "XXX" },
  { title: "Qty", field: "XXX" },
  { title: "UOM", field: "XXX" },

  { title: "Vehicle Type", field: "XXX" },
  { title: "Vehicle Model", field: "XXX" },
  { title: "Vehicle No", field: "XXX" },
  { title: "Company", field: "XXX" },

  { title: "Name", field: "XXX" },
  { title: "Id", field: "XXX" },
  { title: "Notes", field: "XXX" },
  { title: "Attachement", field: "XXX" },
];

export default GatePassInDetails = (props) => {
  const { gate_pass_item } = props.route.params;
  const scrollRefWO = useRef();
  const [rawNotes, setRawNotes] = useState([]);
  const [rawdataImg, setRawdataImg] = useState([]);
  const [photosList, setPhotosList] = useState([]);
  const [imgList, setIMGList] = useState([]);
  const [gatepassHistory, setGatepassHistory] = useState([]);
  const [historyItem, setHistoryItem] = useState([]);
  const [seeDetails, setSeeDetails] = useState(false);
  const [seeItem, setSeeItem] = useState(false);
  const [seePhotos, setSeePhotos] = useState(false);
  const [seeAttachment, setSeeAttachments] = useState(false);
  const [seeNotes, setSeeNotes] = useState(false);
  const [notesList, setNotesList] = useState([]);
  const [rawData, setrawData] = useState([]);
  const [passCount, setPassCount] = useState("0");
  const gotoSection = (key) => {
    ZConsole(sectionAddress);
    ZConsole(key);
    scrollRefWO.current.scrollTo({
      x: 0,
      y: sectionAddress[key],
      animated: true,
    });
  };
  const imgWidth = Config.devWidth * 0.9;
  const imgHeight = 140;
  const style = `.m-signature-pad {box-shadow: none; border: none; } 
          .m-signature-pad--body {border: none;background-color: white;}
          .m-signature-pad--footer {display: none; margin: 0px;}
          body,html {
          width: ${imgWidth}px; height: ${imgHeight}px;}`;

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

  const renderItem = ({ item }) => {
    return (
      <View
        style={{
          marginVertical: 5,
          backgroundColor: colors.white,
          borderColor: colors.textbackgroundclr,
          borderRadius: 5,
          borderWidth: 1,
          paddingVertical: 3,
          paddingHorizontal: 3,
        }}
      >
        <View style={{ paddingVertical: 10 }}>
          <ZText style={{ fontSize: 12, fontFamily: Config.font.bold }}>
            {item.ItemName}
          </ZText>
          <ZText style={{ fontSize: 10, color: colors.gray }}>
            {item.ItemCode}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <ZText style={{ fontSize: 12 }}>
            Requested Qty: {Number(item.Qty)}
          </ZText>
          <ZText style={{ fontSize: 12 }}>Qty: {Number(item.Outpassqty)}</ZText>
        </View>
      </View>
    );
  };

  const ItemRender = ({ icon, value }) => {
    return (
      <View
        style={{
          flexDirection: "row",
          paddingVertical: 2,
          alignItems: "center",
        }}
      >
        <Ionicons style={{}} name={icon} size={15} color={colors.text2} />
        <ZText
          style={{
            fontSize: 14,
            paddingLeft: 10,
            width: "70%",
          }}
        >
          {value}
        </ZText>
      </View>
    );
  };

  const renderItemAttachment = ({ item, index }) => {
    return (
      <View
        style={{ marginVertical: 5, backgroundColor: "white", borderRadius: 5 }}
      >
        <TouchableOpacity
          onPress={() => {
            if (item.fromAttchements === "Attchement") {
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
            <View style={{ flexDirection: "row" }}>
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

            <View style={{ flexDirection: "row", alignItems: "center" }}>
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
                {item.AttachDate}
              </ZText>
            </View>

            <View style={{ flexDirection: "row", marginVertical: 2 }}>
              <View style={{ flex: 1 }}>
                <ItemRender
                  icon={"newspaper-outline"}
                  value={item.DocumentSource}
                />
                <ItemRender icon={"document-outline"} value={item.FileType} />
                <View style={{ flexDirection: "row", marginVertical: 2 }}>
                  <Ionicons
                    style={{ justifyContent: "center" }}
                    name={"link"}
                    size={15}
                    color={colors.text2}
                  />
                  <Text
                    style={{
                      flexShrink: 1,
                      textDecorationLine: "underline",
                      textDecorationColor: colors.button,
                      fontSize: 14,
                      color: colors.button,
                      paddingLeft: 10,
                      fontFamily: Config.font.regular,
                    }}
                  >
                    {/* {item.DocumentDestination} */}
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

  const renderNotesItem = ({ item }) => {
    return (
      <View
        style={{
          marginVertical: 5,
          backgroundColor: colors.white,
          borderColor: colors.textbackgroundclr,
          borderRadius: 5,
          borderWidth: 1,
          paddingVertical: 3,
          paddingHorizontal: 3,
        }}
      >
        <View style={{ marginVertical: 2, flexDirection: "row" }}>
          <View style={{ flex: 1 }}>
            <ZText style={{ fontSize: 12 }}>{item.NoteType}</ZText>
          </View>
          <View>
            <ZText style={{ fontSize: 11 }}>
              {moment(item.DateAndTime, "MM-DD-YYYY HH:mm:ss a").format(
                "DD-MMM-YYYY"
              )}
            </ZText>
          </View>
        </View>
        <View style={{ paddingVertical: 2, marginBottom: 3 }}>
          <ZText style={{ fontSize: 12, color: colors.text2 }}>
            Submitted by :{" "}
            <ZText style={{ fontSize: 12 }}>{item.SubmittedBy}</ZText>
          </ZText>
        </View>
        <ZText style={{ fontSize: 12, color: colors.text2 }}>
          Notes : <ZText style={{ fontSize: 12 }}>{item.Notes}</ZText>
        </ZText>
      </View>
    );
  };

  const OpenWEB = (url) => {
    Linking.openURL(url);
  };

  const CheckingFileType = (ele) => {
    props.navigation.navigate("WorkOrderStack", {
      screen: "AttachmentViewer",
      params: {
        document: ele,
      },
    });
  };

  const PhotoView = (index) => {
    props.navigation.navigate("PhotoView", {
      Photos: rawdataImg,
      Page: "1",
      item_index: index,
    });
  };

  const loadMMGPPhoto = async () => {
    // ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: gate_pass_item.Id,
      PhotoSource: "MMGP",
      InOutId: "0",
    };
    ZConsole("calling WO Photo api");
    const response = await apiPhotoDetails(params);
    ZConsole("photo", response);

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
        const image = arr.filter((item) => item.FileType.startsWith("p"));
        ZConsole("Image Length ", image.length);

        setRawdataImg(arr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadHistoryDetails = async () => {
    const params = {
      Id: gate_pass_item.Id,
    };
    const response = await apiGetDetailList(params);
    ZConsole("Histoy", response);
    if (response.Status === "1") {
      const arr = response.DetailList[0];
      const arr2 = response.DetailList;
      ZConsole("Histoy", arr);
      //setGatepassHistory(arr);
      setHistoryItem(arr2);
    }
  };

  const LoadHistoryOutList = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      RequestId: gate_pass_item.InOutid,
    };
    const response = await apiGetGatePassOutListByMMGPId(params);
    ZConsole("GatePass history Out", response);

    if (response && response.Message === "Success") {
      const arr = response.GatePassOut[0];
      const arr2 = response.GatePassOut;
      if (arr) {
        setGatepassHistory(arr);
        setHistoryItem(arr2);
        setPassCount(arr2.length);
      } else {
        //ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };
  const LoadNotes = async () => {
    ZCommon.ShowLoading(true);
    setRawNotes([]);
    const params = {
      RequestId: gate_pass_item.Id,
      InOutId: "0",
    };
    const response = await apiGetNotesListByMMGPId(params);
    ZConsole("GatePass history Out", response);

    if (response && response.Message === "Success") {
      const arr = response.NotesListByMMGPId;

      if (arr) {
        setRawNotes(arr);
      } else {
        // ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };

  const loadMMGPAttachment = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      Id: gate_pass_item.Id,
      InOutId: "0",
    };
    ZConsole("calling MMGP Attachment api");
    const response = await apiGetMMGPConsoleDocumentsDetails(params);
    ZConsole("response1A", response);

    let arrWebView = [];
    let arrAttchement = [];
    if (response && response.Status === "1") {
      if (response?.MMGPConsoleDocuments[0]?.WebViewer?.length) {
        const masterDataLinks = response?.MMGPConsoleDocuments[0]?.WebViewer;
        //    masterDataLinks = masterDataLinks.filter(ele => ele.DocumentVideoDestination !== null);

        const arr = [...masterDataLinks]; // api data
        arrWebView = arr.map((ele) => {
          const obj = {
            ...ele,
            DocumentSource: "Web Link",
            DocumentVideoDestination: "",
            VideoPath: "",
            fromAttchements: "WebViewer",
          };
          return obj;
        });

        ZConsole("arr WebView ", arrWebView);
      }

      if (response?.MMGPConsoleDocuments[0]?.MMGPConsoleDocument?.length) {
        var masterData = response?.MMGPConsoleDocuments[0]?.MMGPConsoleDocument;
        const arr = [...masterData]; // api data
        arrAttchement = arr.map((ele) => {
          const obj = {
            ...ele,
            fromAttchements: "Attchement",
          };
          return obj;
        });

        ZConsole("arr Attchement ", arrAttchement);

        const newarr = [...arrWebView, ...arrAttchement];

        ZConsole("New List Attchement ", newarr);

        setrawData(newarr);
      } else {
        //ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };

  React.useEffect(() => {
    loadMMGPPhoto();
    LoadHistoryOutList();
    //LoadHistoryDetails();
    LoadNotes();
    loadMMGPAttachment();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: "#F3F4F6" }}>
      {/* MMGP Request Details */}
      <View
        style={{
          backgroundColor: colors.button,
          paddingVertical: 10,
        }}
      >
        <ZText
          style={{
            paddingLeft: 15,
            fontSize: 16,
            fontFamily: Config.font.bold,
            paddingVertical: 10,
            color: colors.white,
          }}
        >
          GatePass Details
        </ZText>
        <View style={{ marginHorizontal: 15 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View
              style={{
                backgroundColor: "#F3F4F6",
                borderRadius: 15,
                padding: 5,
              }}
            >
              <ZText
                style={{
                  fontSize: 10,
                  fontFamily: Config.font.bold,
                  textalign: "center",
                  color: "#79818C",
                }}
              >
                {gate_pass_item.Requesttype}
              </ZText>
            </View>
            <View
              style={{
                borderWidth: 1,
                borderColor: colors.borderclr,
                paddingHorizontal: 5,
                paddingVertical: 5,
                borderRadius: 5,
              }}
            >
              <ZText style={{ color: colors.white, fontSize: 12 }}>
                {passCount} items
              </ZText>
            </View>
          </View>
          <ZText
            style={{
              color: colors.white,
              fontSize: 13,
              fontFamily: Config.font.bold,
              paddingVertical: 5,
            }}
          >
            {gate_pass_item.MMGPRef}
          </ZText>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 2,
              justifyContent: "space-between",
            }}
          >
            <ZText style={{ color: colors.gray, fontSize: 12 }}>
              {"Location Type"}
            </ZText>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <ZText
                style={{
                  fontSize: 12,
                  paddingRight: 5,
                  color: colors.white,
                  fontFamily: Config.font.bold,
                }}
              >
                {gate_pass_item.FromLocationtype}
              </ZText>
              <Ionicons name="repeat-outline" size={10} color={colors.white} />
              <ZText
                style={{
                  fontSize: 12,
                  paddingLeft: 5,
                  color: colors.white,
                  fontFamily: Config.font.bold,
                }}
              >
                {gate_pass_item.ToLocationtype}
              </ZText>
            </View>
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 2,
              justifyContent: "space-between",
            }}
          >
            <ZText style={{ color: colors.gray, fontSize: 12 }}>
              {"Location From"}
            </ZText>

            <ZText
              style={{
                fontSize: 12,
                paddingRight: 5,
                fontFamily: Config.font.bold,
                color: colors.white,
              }}
            >
              {gate_pass_item.fromlocation}
            </ZText>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 2,
              justifyContent: "space-between",
            }}
          >
            <ZText style={{ color: colors.gray, fontSize: 12 }}>
              {"Location To"}
            </ZText>

            <ZText
              style={{
                fontSize: 12,
                paddingLeft: 5,
                fontFamily: Config.font.bold,
                color: colors.white,
                //width: "80%",
              }}
            >
              {gate_pass_item.tolocation}
            </ZText>
          </View>
        </View>
      </View>

      {/*    <View
        style={{
          backgroundColor: "#F9FAFB",
          paddingVertical: 10,
        }}
      >
        <TouchableOpacity
          onPress={() => setSeeDetails(!seeDetails)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            borderWidth: 1,
            borderColor: colors.borderclr,
            // marginVertical: 10,
            paddingVertical: 15,
            borderRadius: 5,
            paddingHorizontal: 10,
            marginHorizontal: 10,
            backgroundColor: "#F9FAFB",
          }}
        >
          <ZText bold style={{ fontSize: 14 }}>
            {gatepassHistory.MMGPRef}
          </ZText>
          <Ionicons
            name={
              seeDetails === true
                ? "chevron-down-outline"
                : "chevron-down-outline"
            }
            size={18}
            color={"gray"}
          />
        </TouchableOpacity>

        {seeDetails ? (
          <View
            style={{
              paddingHorizontal: 15,
              borderWidth: 1,
              backgroundColor: colors.white,
              borderColor: colors.white,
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
              <View>
                <ZText style={{ fontSize: 12, color: colors.gray }}>
                  Requested Date
                </ZText>
                <ZText style={{ fontSize: 12, fontFamily: Config.font.bold, }}>
                  {gatepassHistory.requesteddate}
                </ZText>
              </View>
              <View>
                <ZText style={{ fontSize: 12, color: colors.gray }}>Time</ZText>
                <ZText style={{ fontSize: 12, fontFamily: Config.font.bold, }}>
                  {gatepassHistory.requesteddate}
                </ZText>
              </View>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingVertical: 10,
              }}
            >
              <ZText style={{ fontSize: 12, color: colors.gray }}>
                Requested By
              </ZText>
              <ZText style={{ fontSize: 12, fontFamily: Config.font.bold, }}>
                {gatepassHistory.Requestedby}
              </ZText>
            </View>
          </View>
        ) : null}
      </View> */}
      {/*  Gate pass Out */}
      <ScrollView>
        <View
          style={{
            backgroundColor: colors.white,
            paddingVertical: 10,
            marginVertical: 10,
            paddingHorizontal: 15,
          }}
        >
          <ZText style={{ fontSize: 14, fontFamily: Config.font.bold }}>
            {gate_pass_item.RequestStatus}
          </ZText>
          <View style={{ flexDirection: "row" }}>
            <Ionicons
              style={{ marginTop: 2 }}
              name="calendar-outline"
              size={12}
              color={colors.button}
            />
            <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
              {moment(
                gate_pass_item.requesteddate,
                "DD-MM-YYYY hh:mm:ss A"
              ).format("DD MMM yyyy")}
            </ZText>
          </View>
        </View>
        {/*  Driver details */}
        <View
          style={{
            paddingHorizontal: 15,
            marginVertical: 10,
            backgroundColor: "white",
            paddingVertical: 10,
          }}
        >
          <ZText
            style={{
              fontSize: 14,
              fontFamily: Config.font.bold,
              paddingVertical: 10,
            }}
          >
            Driver & Vehicle Information
          </ZText>
          <View
            style={{
              borderWidth: 1,
              borderColor: colors.borderclr,
              borderRadius: 10,
              paddingHorizontal: 10,
              paddingVertical: 5,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="person-outline" size={15} color={colors.button} />
              <View style={{ paddingLeft: 10 }}>
                <ZText style={{ fontSize: 12 }}>
                  {gatepassHistory.DriverName} ({gatepassHistory.IdNo})
                </ZText>
              </View>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="car-outline" size={15} color={colors.button} />
              <View style={{ paddingLeft: 10 }}>
                <ZText style={{ fontSize: 12 }}>
                  {gatepassHistory.VehicleType}- {gatepassHistory.VehicleModel}
                </ZText>
                <ZText style={{ fontSize: 12 }}>
                  {gatepassHistory.VehicleNo}
                </ZText>
              </View>
            </View>
          </View>
        </View>
        {/*  Item */}
        <View
          style={{
            backgroundColor: colors.white,
            paddingVertical: 10,
            marginVertical: 10,
            paddingHorizontal: 15,
          }}
        >
          <TouchableOpacity
            onPress={() => setSeeItem(!seeItem)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <ZText style={{ fontSize: 16, fontFamily: Config.font.bold }}>
              Items / Assets ({historyItem.length})
            </ZText>
            <Ionicons
              name={
                seeItem === true ? "chevron-up-outline" : "chevron-down-outline"
              }
              size={18}
              color={"gray"}
            />
          </TouchableOpacity>
          {seeItem ? (
            <FlatList
              data={historyItem}
              renderItem={renderItem}
              keyExtractor={(Item, index) => "" + index}
              style={{ marginTop: 10 }}
            />
          ) : null}
        </View>

        {/* Photos */}
        <View
          style={{
            backgroundColor: colors.mainBackground,
            paddingVertical: 10,
            paddingHorizontal: 15,
          }}
        >
          <TouchableOpacity
            onPress={() => setSeePhotos(!seePhotos)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <ZText style={{ fontSize: 14, fontFamily: Config.font.bold }}>
              {`Photos (${rawdataImg?.length || 0})`}
            </ZText>
            <Ionicons
              name={
                seePhotos === true
                  ? "chevron-up-outline"
                  : "chevron-down-outline"
              }
              size={18}
              color={"gray"}
            />
          </TouchableOpacity>
          {seePhotos === true ? (
            <ZPhotosHistory
              rawdata={rawdataImg}
              enableClose={false}
              uriOrBase64={true}
              OnPhotoPress={PhotoView}
              //  OnDelectPress={deleteAlert}
            />
          ) : null}
        </View>
        {/* Attachements */}

        <View
          style={{
            backgroundColor: colors.mainBackground,
            paddingVertical: 10,
            paddingHorizontal: 15,
            marginTop: 10,
          }}
        >
          <TouchableOpacity
            onPress={() => setSeeAttachments(!seeAttachment)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <ZText style={{ fontSize: 14, fontFamily: Config.font.bold }}>
              Attachments
            </ZText>
            <Ionicons
              name={
                seeAttachment === true
                  ? "chevron-up-outline"
                  : "chevron-down-outline"
              }
              size={18}
              color={"gray"}
            />
          </TouchableOpacity>
          {seeAttachment === true ? (
            <FlatList
              data={rawData}
              renderItem={renderItemAttachment}
              keyExtractor={(item) => "" + item.DocumentFileName}
            />
          ) : null}
        </View>
        {/* Notes */}
        <View
          style={{
            backgroundColor: colors.mainBackground,
            paddingVertical: 10,
            marginVertical: 10,
            paddingHorizontal: 15,
          }}
        >
          <TouchableOpacity
            onPress={() => setSeeNotes(!seeNotes)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <ZText style={{ fontSize: 14, fontFamily: Config.font.bold }}>
              Notes
            </ZText>
            <Ionicons
              name={
                seeNotes === true
                  ? "chevron-up-outline"
                  : "chevron-down-outline"
              }
              size={18}
              color={"gray"}
            />
          </TouchableOpacity>
          {seeNotes ? (
            <FlatList
              data={rawNotes}
              renderItem={renderNotesItem}
              keyExtractor={(item, index) => "" + index}
              style={{ marginTop: 10 }}
            />
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
};
