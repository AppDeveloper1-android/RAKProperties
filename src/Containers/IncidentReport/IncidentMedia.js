import { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import moment from "moment";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import ZPhotos from "@/Components/ZPhotos";
import {
  ZConsole,
  mediaCamera,
  mediaVideo,
  ZCommon,
  is_DeleteFile,
} from "@/Services/zFunctions";
import MapView, { Marker } from "react-native-maps";
import { ZAppButton, SeperatorLine } from "@/Components/appComps";
import {
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import IncidentForm from "./IncidentForm";

//Image and Details Uploaded count
var ImageFileName;

export default IncidentMedia = (props) => {
  const [IsPhoto, setIsPhoto] = useState(false);

  const { navigation } = props;
  /* Image */
  const [imgList, setIMGList] = useState([]);
  /* Photo and Video*/
  const [photosList, setPhotosList] = useState([]);
  const [videosList, setVideosList] = useState([]);

  const insets = useSafeAreaInsets();

  const openCamera = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];

      ImageFileName = "Incident_" + moment().format("DDMMYYYYHHmmssA") + ".png";

      ZConsole("File Name ", ImageFileName);

      if (imgList.find((ele) => ele.uri === img.uri)) {
        ZCommon.ShowSnack("it seems image already exists");
        return;
      }

      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        fileSize: img.fileSize,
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

      ImageFileName = moment().format("DDMMYYYYHHmmssA") + ".mp4";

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
        fileSize: img.fileSize,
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

  const TypeView = (index) => {
    props.navigation.navigate("PhotoView", {
      Photos: imgList,
      Page: "2",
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

  /*   const submitMedia = async () => {
        ZCommon.ShowLoading(true)
        img_count_uploaded = 0
    
        if (imgList.length < 1) {
          return 0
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
            StatusId: work_order_item.StatusId,
            WOTaskId: '0',
          }
          ZConsole('offline Save Photo Data ', imgMetaData)
    
          const obj = {
            imgList: imgList,
            imgMetaData: imgMetaData,
          }
    
          insertEditingPhotoList2(work_order_item.WOId, obj)
          ZCommon.ShowLoading(false)
          props.route.params.onPhoto(imgList.length)
          navigation.pop()
          return
        }
    
        if (imgList.length < 1) return
        for (let i = 0; i < imgList.length; i++) {
          const fileUri = imgList[i]['uri']
          const imageDateTime = imgList[i]['imageDateTime']
          const fileName = imgList[i]['fileName']
          const fileTypes = imgList[i]['type']
          const ftype = imgList[i]['ftype']
    
          //   const ext2 = fileTypes.substring(fileTypes.lastIndexOf('.') + 1)
          ZConsole('File ', fileName)
          ZConsole('File Type ', fileTypes)
          ZConsole('File URI ', fileUri)
    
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
              const json1 = res.json()
              ZConsole('Submit Media ', json1)
              if (
                json1 &&
                json1.Project?.Message === 'Recieved the image on server'
              ) {
                ZConsole('Upload success')
                SavePhotoDetails(imageDateTime, ftype)
              }
            })
            .catch(err => {
              ZConsole('Submit Media Error', err)
            })
        }
      }
    
      const SavePhotoDetails = async (fName, ftype) => {
        ZConsole('fName ', fName)
        ZConsole('ftype ', ftype)
    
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
          StatusId: work_order_item.StatusId,
          WOTaskId: '0',
        }
        ZConsole('Save Photo Data ', params)
    
        const response = await apisavePhotoDetails(params)
    
        if (response.Status === '1') {
          img_count_uploaded = img_count_uploaded + 1
          ZConsole('img_count_uploaded ', img_count_uploaded)
          ZConsole(' imgList.length ', imgList.length)
    
          if (img_count_uploaded === imgList.length) {
            ZCommon.ShowLoading(false)
            props.route.params.onPhoto(imgList.length)
            navigation.pop()
            // ZCommon.ShowSnack('Successfully Uploaded')
          }
        }
      } */

  useEffect(() => {}, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
        paddingHorizontal: 15,
      }}
    >
      <ScrollView>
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
            {/* {`Photos (${photosList?.length || 0})`} */}
            {`Photos / Videos (${imgList?.length || 0})`}
            {/*!IsPhoto ? <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText> : null*/}
          </ZText>
          <ZPhotos
            rawdata={imgList}
            enableClose={true}
            // OnPhotoPress={PhotoView}
            OnPhotoPress={TypeView}
            OnDelectPress={deleteAlert}
          />
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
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
                flex: 1,
              }}
            >
              <Ionicons name="camera-outline" size={50} color={colors.button} />
            </TouchableOpacity>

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
                flex: 1,
                marginLeft: 10,
              }}
            >
              <Ionicons
                name="videocam-outline"
                size={50}
                color={colors.button}
              />
            </TouchableOpacity>
          </View>

          <View style={{ flex: 1 }}>
            <MapView
              style={{
                width: Config.devWidth,
                //height: (Config.devHeight * 0.7) / 2,
                height: Config.devHeight / 2,
              }}
              initialRegion={{
                latitude: parseFloat(Config.latitude),
                longitude: parseFloat(Config.longitude),
                latitudeDelta: 0.006,
                longitudeDelta: 0.006,
              }}
            >
              <Marker
                coordinate={{
                  latitude: parseFloat(Config.latitude),
                  longitude: parseFloat(Config.longitude),
                }}
              ></Marker>
            </MapView>
          </View>
        </View>
      </ScrollView>
      <SeperatorLine />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZAppButton
          style={{ marginVertical: 10 }}
          caption={"Continue"}
          onPress={() => {
            IncidentForm.imgList = imgList;
            props.navigation.navigate("IncidentUpdate");
          }}
        />
      </View>
    </View>
  );
};
