import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import moment from "moment";
import ReactNativeBlobUtil from "react-native-blob-util";
import { useSelector } from "react-redux";
import { fetchLocalPhoto, insertEditingPhotoList2 } from "../offlineBox";
import { ZText } from "@/Components/zComps";
import { colors, Config, EndPoints } from "@/Config";
import Zbox from "@/Config/Zbox";
import ZPhotosDetails from "@/Components/ZPhotosDetails";
import ZPhotos from "@/Components/ZPhotos";
import {
  ZConsole,
  mediaCamera,
  mediaVideo,
  ZCommon,
  is_DeleteFile,
} from "@/Services/zFunctions";
//Image Upload

import { apiPhotoDetails, apisavePhotoDetails } from "@/Services/getDBData";
import { ZAppButton, SeperatorLine } from "@/Components/appComps";
import { List } from "react-native-paper";

//Image and Details Uploaded count
var img_count_uploaded;
let TypeOfWorkOrder;
var ImageFileName;

export default AddPhotoVideo = (props) => {
  const [IsPhoto, setIsPhoto] = useState(false);
  const { offline } = useSelector((state) => state.global);
  const { navigation } = props;
  const { work_order_item } = props.route.params;
  const insets = useSafeAreaInsets();
  /* Image */
  const [imgList, setIMGList] = useState([]);
  /* Photo and Video*/
  const [photosList, setPhotosList] = useState([]);
  const [videosList, setVideosList] = useState([]);

  const [rawImge, setrawImge] = useState([]);
  const [mediaExpanded, setMediaExpanded] = useState(false);

  /* Work Order Type */
  const arrWOType = [
    { woType: "Reactive Maintenance", value: "RM" },
    { woType: "Preventive Maintenance", value: "PPM" },
    { woType: "Soft Services", value: "SS" },
  ];

  const openCamera = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];

      ImageFileName =
        work_order_item.WOId +
        "_" +
        moment().format("DDMMYYYYHHmmssA") +
        work_order_item.StatusId +
        ".png";

      ZConsole("File Name ", ImageFileName);

      if (imgList.find((ele) => ele.uri === img.uri)) {
        ZCommon.ShowSnack("it seems image already exists");
        return;
      }

      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        imageDateTime: ImageFileName,
        DocumentDestination: img.uri,
        ftype: "png",
        Id: Math.floor(Math.random() * 100) + 1,
      };

      props.navigation.navigate("imageTimeStamp", {
        image_obj: new_Item,
        onTimeStampAdded: OnTimeStampAdded,
      });

      return;

      /*  const arr = [...imgList]
       const new_Item = {
         uri: img.uri,
         fileName: img.fileName,
         type: img.type,
         imageDateTime: ImageFileName,
         ftype: 'png',
         Id: Math.floor(Math.random() * 100) + 1,
       }
       arr.push(new_Item)
       var photos = arr.filter(item => item.type.startsWith('i'))
       setPhotosList(photos)
       setIMGList(arr) */
    }
  };

  const OnTimeStampAdded = (new_Item) => {
    ZConsole("Added Item ", new_Item);
    const arr = [...imgList];
    /*  const new_Item = {
       uri: img.uri,
       fileName: img.fileName,
       type: img.type,
       imageDateTime: ImageFileName,
       ftype: 'png',
       Id: Math.floor(Math.random() * 100) + 1,
     } */
    arr.push(new_Item);
    var photos = arr.filter((item) => item.type.startsWith("i"));
    setPhotosList(photos);
    setIMGList(arr);
  };
  const openVideo = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaVideo();
    if (pictures) {
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];

      ImageFileName =
        work_order_item.WOId +
        "_" +
        moment().format("DDMMYYYYHHmmssA") +
        work_order_item.StatusId +
        ".mp4";

      ZConsole("File Name ", ImageFileName);

      if (imgList.find((ele) => ele.uri === img.uri)) {
        ZCommon.ShowSnack("it seems video already exists");
        return;
      }
      const arr = [...imgList];
      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        imageDateTime: ImageFileName,
        DocumentDestination: img.uri,
        ftype: "mp4",
        Id: Math.floor(Math.random() * 100) + 1,
      };
      arr.push(new_Item);
      var videos = arr.filter((item) => item.type.startsWith("v"));
      setVideosList(videos);
      setIMGList(arr);
    }
  };

  const PhotoView = (index) => {
    props.navigation.navigate("PhotoView", {
      Photos: photosList,
      Page: "2",
      item_index: index,
    });
  };
  const VideoView = (index) => {
    props.navigation.navigate("PhotoView", {
      Photos: videosList,
      Page: "2",
      item_index: index,
    });
  };
  // View All Images
  const MediaView = (index) => {
    props.navigation.navigate("PhotoView", {
      Photos: rawImge,
      Page: "1",
      item_index: index,
    });
  };

  const deleteAlert = (name) => {
    Alert.alert("Warning!", "Are you sure want to delete!", [
      {
        text: "No",
        onPress: () => ZConsole("Cancel Pressed"),
        style: "cancel",
      },
      { text: "Yes", onPress: () => delete2(name) },
    ]);
  };

  const delete2 = (name) => {
    const temparr = imgList.slice();
    const index = temparr.findIndex((ele) => ele.fileName === name);
    ZConsole("File Name  " + name + " " + index);
    is_DeleteFile(imgList[index].uri);
    temparr.splice(index, 1);
    setIMGList(temparr);
    var videos = temparr.filter((item) => item.type.startsWith("v"));
    setVideosList(videos);
    var photos = temparr.filter((item) => item.type.startsWith("i"));
    setPhotosList(photos);
  };

  const Vaildation = () => {
    if (imgList.length < 1) {
      ZCommon.ShowSnack(
        "Minimum mandatory restriction applicable for this action. Please attach the 1 Photo or 1 Video."
      );
      return 0;
    }
    ZConsole("Validation done success");
    submitMedia();
  };

  const submitMedia = async () => {
    ZCommon.ShowLoading(true);
    img_count_uploaded = 0;

    if (imgList.length < 1) {
      return 0;
    }
    if (offline) {
      const imgMetaData = {
        WorkOrderId: work_order_item.WOId,
        DocumentTypeId: TypeOfWorkOrder,
        DocumentSource: "Status Change",
        DocumentSourceId: "2",
        DocumentFileName: "fileName",
        AttachedBy: Config.userInfo.ID,
        IssueDate: moment().format("yyyy-MM-DD"),
        AttachDate: moment().format("yyyy-MM-DD"),
        FileSize: "0",
        FileType: "png",
        StatusId: work_order_item.StatusId,
        WOTaskId: "0",
      };
      ZConsole("offline Save Photo Data ", imgMetaData);

      const obj = {
        imgList: imgList,
        imgMetaData: imgMetaData,
      };

      insertEditingPhotoList2(work_order_item.WOId, obj);
      ZCommon.ShowLoading(false);
      props.route.params.onPhoto(imgList.length);
      navigation.pop();
      return;
    }

    if (imgList.length < 1) return;
    for (let i = 0; i < imgList.length; i++) {
      const fileUri = imgList[i]["uri"];
      const imageDateTime = imgList[i]["imageDateTime"];
      const fileName = imgList[i]["fileName"];
      const fileTypes = imgList[i]["type"];
      const ftype = imgList[i]["ftype"];

      //   const ext2 = fileTypes.substring(fileTypes.lastIndexOf('.') + 1)
      ZConsole("File ", fileName);
      ZConsole("File Type ", fileTypes);
      ZConsole("File URI ", fileUri);

      ReactNativeBlobUtil.fetch(
        "POST",
        Config.baseURLLocal + EndPoints.postImageAPI,
        {
          FileName: imageDateTime,
          SessionId: Config.deviceID,
          Token: Config.Token,
          DeviceName: Config.DeviceName,
          IPAddress: Config.IpAddress,
          UniqueReferenceKey: Config.deviceID,
          Accept: "application/json",
          "Content-Type": "application/octet-stream",
        },
        ReactNativeBlobUtil.wrap(fileUri)
      )
        .then((res) => {
          const json1 = res.json();
          ZConsole("Submit Media ", json1);
          if (
            json1 &&
            json1.Project?.Message === "Recieved the image on server"
          ) {
            ZConsole("Upload success");
            SavePhotoDetails(imageDateTime, ftype);
          }
        })
        .catch((err) => {
          ZConsole("Submit Media Error", err);
        });
    }
  };

  const SavePhotoDetails = async (fName, ftype) => {
    ZConsole("fName ", fName);
    ZConsole("ftype ", ftype);

    const params = {
      WorkOrderId: work_order_item.WOId,
      DocumentTypeId: TypeOfWorkOrder,
      DocumentSource: "Status Change",
      DocumentSourceId: "2",
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: moment().format("yyyy-MM-DD"),
      AttachDate: moment().format("yyyy-MM-DD"),
      FileSize: "0",
      FileType: ftype,
      StatusId: work_order_item.StatusId,
      WOTaskId: "0",
    };
    ZConsole("Save Photo Data ", params);

    const response = await apisavePhotoDetails(params);

    if (response.Status === "1") {
      img_count_uploaded = img_count_uploaded + 1;
      ZConsole("img_count_uploaded ", img_count_uploaded);
      ZConsole(" imgList.length ", imgList.length);

      if (img_count_uploaded === imgList.length) {
        for (let i = 0; i < imgList.length; i++) {
          is_DeleteFile(imgList[i]["uri"]);
        }
        ZCommon.ShowLoading(false);
        props.route.params.onPhoto(imgList.length);
        navigation.pop();
        // ZCommon.ShowSnack('Successfully Uploaded')
      }
    }
  };

  /* Work Order Image */
  const loadWOPhoto = async () => {
    if (offline) {
      ZCommon.ShowLoading(true);

      var arr = fetchLocalPhoto(work_order_item.WOId);
      if (arr && arr.length) {
        arr = arr.map((ele) => {
          return { ...ele, IsExit: 1, Uri: "" };
        });
        ZConsole("Count Photo ", arr.length);
        setrawImge(arr);
      }

      ZCommon.ShowLoading(false);
      return;
    }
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
        var arr = response.Photos[0]?.Photo;

        let i = 0;
        arr = arr.map((ele) => {
          i += 1;
          return { ...ele, IsExit: 1, Uri: "", Id: i };
        });
        setrawImge(arr);
      }
    }

    ZCommon.ShowLoading(false);
  };

  const PageData = async () => {
    await loadWOPhoto();
  };

  useEffect(() => {
    Config.isPhotoRestricted
      ? setIsPhoto(true)
      : work_order_item.isPhotoRestricted
      ? setIsPhoto(true)
      : setIsPhoto(false);

    // Base on the WO type for the soucre Id
    for (let i = 0; i < arrWOType.length; i++) {
      if (arrWOType[i].woType === work_order_item.WorkorderType) {
        TypeOfWorkOrder = arrWOType[i].value;
      }
    }

    PageData();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        // backgroundColor: colors.mainBackground,
        paddingHorizontal: 15,
      }}
    >
      <ScrollView
        style={{
          flexGrow: 1,
          backgroundColor: colors.pagebackground,
        }}
      >
        <View>
          <ZText
            style={{
              //  color: colors.black,
              fontSize: 16,
              fontWeight: "bold",
              marginTop: 10,
              opacity: IsPhoto ? 0.5 : 1,
            }}
          >
            {`Photos (${photosList?.length || 0})`}
            {!IsPhoto ? (
              <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText>
            ) : null}
          </ZText>
          <ZPhotos
            rawdata={photosList}
            enableClose={true}
            OnPhotoPress={PhotoView}
            OnDelectPress={deleteAlert}
          />
          <TouchableOpacity
            disabled={IsPhoto}
            onPress={() => openCamera()}
            style={{
              borderWidth: 1,
              opacity: IsPhoto ? 0.5 : 1,
              borderStyle: "dashed",
              borderColor: colors.button,
              paddingVertical: 20,
              marginVertical: 20,
              borderRadius: 5,
              alignItems: "center",
            }}
          >
            <Ionicons name="camera-outline" size={30} color={colors.button} />
            <ZText
              style={{
                paddingVertical: 10,
                // color: colors.black,
                fontWeight: "bold",
              }}
            >
              Add new photo
            </ZText>
            <ZText
              color2="t2"
              style={{
                // color: 'gray',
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
              // color: colors.black,
              fontSize: 16,
              fontWeight: "bold",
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
            OnPhotoPress={VideoView}
            enableClose={true}
            OnDelectPress={deleteAlert}
          />
          <TouchableOpacity
            disabled={IsPhoto}
            onPress={() => openVideo()}
            style={{
              borderWidth: 1,
              borderStyle: "dashed",
              opacity: IsPhoto ? 0.5 : 1,
              borderColor: colors.button,
              paddingVertical: 20,
              marginVertical: 20,
              borderRadius: 5,
              alignItems: "center",
            }}
          >
            <Ionicons name="videocam-outline" size={30} color={colors.button} />
            <ZText
              style={{
                paddingVertical: 10,
                // color: colors.black,
                fontWeight: "bold",
              }}
            >
              Add new video
            </ZText>
            <ZText
              color2="t2"
              style={{
                // color: 'gray',
                fontSize: 10,
              }}
            >
              Click thumbnail to view video
            </ZText>
          </TouchableOpacity>
        </View>

        <List.AccordionGroup>
          <List.Accordion
            title={`Photos / Videos (${rawImge?.length || 0})`}
            titleStyle={
              mediaExpanded ? styles.selectedTitle : styles.normalTitle
            }
            id={"1"}
          >
            <ZPhotosDetails
              rawdata={rawImge}
              OnPhotoPress={MediaView}
              enableClose={false}
              //  OnDelectPress={deleteAlert}
            />
          </List.Accordion>
        </List.AccordionGroup>
      </ScrollView>
      <SeperatorLine style={{ marginHorizontal: -15, marginVertical: 10 }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZAppButton
          disabled={IsPhoto}
          style={{ marginVertical: 10, opacity: IsPhoto ? 0.5 : 1 }}
          caption={"Submit"}
          //  onPress={() => props.navigation.navigate('AddDetails')}
          onPress={() => Vaildation()}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.mainBackground,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  sectionHead: {
    marginLeft: 15,
    marginRight: 5,
    marginTop: 20,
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
    backgroundColor: "white",
    // marginBottom: 2,
  },
  buttonText: {
    color: "white",
    fontSize: 13,
  },
  buttonTouchable: {
    //  flex: 1,
    //width: Config.devWidth,
    backgroundColor: colors.button,
    padding: 16,
    justifyContent: "center",
    alignItems: "center",
    // position: 'absolute',
    //top: Config.devHeight - 60,
  },
});
