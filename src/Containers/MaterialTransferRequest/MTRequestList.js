import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { setMTRList } from "@/Store/globalReducer";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText, formatNumberWithCommas } from "@/Components/zComps";
import { colors, Config, EndPoints } from "@/Config";
import moment from "moment";
import {
  ZConsole,
  ZCommon,
  mediaCamera,
  is_DeleteFile,
} from "@/Services/zFunctions";
import { SeperatorLine } from "@/Components/appComps";
import { Card } from "react-native-paper";
import {
  apiMTRRequestDetails,
  apiMTRChildSave,
  apiMTRMasterSave,
  apiMTRPhotoDetails,
  apiMTRDocumentsList,
  apiDeleteMTRDocumentById,
} from "@/Services/getDBData";
import ZPhotosSmall from "@/Components/ZPhotosSmall";
import ZPhotosMTR from "@/Components/ZPhotosMTR";
import ReactNativeBlobUtil from "react-native-blob-util";
var ImageFileName;

export default MTRequestList = (props) => {
  const navigation = props.navigation;

  const [enable, setEnable] = useState(false);
  const dispatch = useDispatch();
  const mTRList = useSelector((state) => state.global.mTRList);
  const { mTR_item } = props.route.params;
  const [DocDate, setDocDate] = useState("");
  const [masterDetails, setMasterDetails] = useState({});
  const [netTotal, setnetTotal] = useState(0);

  /* Image */
  const [imgList, setIMGList] = useState([]);
  const [imgDocList, setIMGDocList] = useState([]);

  const openCamera = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];
      ImageFileName = "MTR_" + moment().format("DDMMYYYYHHmmssA") + ".png";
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
    }
  };

  const OnTimeStampAdded = (new_Item) => {
    ZConsole("Added Item ", new_Item);
    const arr = [...imgList];
    arr.push(new_Item);
    setIMGList(arr);
  };

  const PhotoView = (index) => {
    props.navigation.navigate("PhotoView", {
      Photos: photosList,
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
  };

  const deleteDocAlert = (name) => {
    Alert.alert("Warning!", "Are you sure want to delete!", [
      {
        text: "No",
        onPress: () => ZConsole("Cancel Pressed"),
        style: "cancel",
      },
      { text: "Yes", onPress: () => deleteDoc(name) },
    ]);
  };

  const deleteDoc = async (name) => {
    await DelectDocList(name);
  };

  const loadMTRList = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      MTRRequestMasterId: mTR_item.Id,
    };
    const response = await apiMTRRequestDetails(params);
    if (response && response.Status === "1") {
      if (response.MTRRequestDetails[0]?.MTRRequestChildDetails?.length) {
        //  setmTRList(response.MTRRequestDetails[0].MTRRequestChildDetails)
        var arr = response.MTRRequestDetails[0].MTRRequestChildDetails;
        arr = arr.map((ele) => {
          const valueToRemove = ".00";
          const reqQty = ele.ReqQty.replace(valueToRemove, "");
          const rate = ele.Rate.replace(valueToRemove, "");
          const availableStock = ele.AvailableStock.replace(valueToRemove, "");
          const netAmount = ele.NetAmount.replace(valueToRemove, "");
          return {
            ...ele,
            AvailableStock: Number(availableStock),
            Rate: Number(rate),
            ReqQty: reqQty,
            NetAmount: Number(netAmount),
          };
        });

        ZConsole("New Array ", arr);
        //  setmTRList(arr)

        dispatch(setMTRList(arr));
      }

      if (response.MTRRequestDetails[0]?.MTRRequestMasterDetails?.length) {
        ZConsole(
          "Master Item ",
          response.MTRRequestDetails[0].MTRRequestMasterDetails[0]
        );
        setMasterDetails(
          response.MTRRequestDetails[0].MTRRequestMasterDetails[0]
        );
        const StatusId =
          response.MTRRequestDetails[0]?.MTRRequestMasterDetails[0].StatusId;

        if (StatusId === "1") {
          setEnable(true);
        }
        const dates = moment(
          response.MTRRequestDetails[0]?.MTRRequestMasterDetails[0]
            .MaterialTRDate,
          "YYYY-MM-DD h:mm:ss A"
        ).format("DD MMM yyyy");
        setDocDate(dates);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const loadDocList = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      MasterId: mTR_item.Id,
    };
    const response = await apiMTRDocumentsList(params);
    if (response && response?.Status === "1") {
      if (response.MTRDocumentsList?.length) {
        /*  var arr = response.MTRDocumentsList
                 arr = arr.map(ele => {
                     return {
                         ...ele,
                         DocumentDestination: 'http://latticedxb.fortiddns.com:4089/Img/reflexion.png',
                     }
                 })
                 ZConsole('Image Array ', arr)
                 setIMGDocList(arr) */
        setIMGDocList(response.MTRDocumentsList);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const ReloadDocList = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      MasterId: mTR_item.Id,
    };
    const response = await apiMTRDocumentsList(params);
    if (response && response?.Status === "1") {
      if (response.MTRDocumentsList?.length) {
        /*    var arr = response.MTRDocumentsList
                   arr = arr.map(ele => {
                       return {
                           ...ele,
                           DocumentDestination: 'http://latticedxb.fortiddns.com:4089/Img/reflexion.png',
                       }
                   })
                   ZConsole('Image Array ', arr)
                   setIMGDocList(arr) */
        setIMGDocList(response.MTRDocumentsList);
      }
    }
    ZCommon.ShowLoading(false);
  };

  /* {
      "DocumentsDetails": [
        {
          "MasterId": "23"
        }
      ],
      "Error": null,
      "Message": "Success",
      "Status": "1"
    } */
  const DelectDocList = async (DocID) => {
    ZCommon.ShowLoading(true);
    const params = {
      MasterId: mTR_item.Id,
      DocumentId: DocID,
    };
    const response = await apiDeleteMTRDocumentById(params);
    if (response && response.Status === "1") {
      response.DocumentsDetails;

      /* const temparr = imgDocList.slice()
            const index = temparr.findIndex(ele => ele.DocumentId === DocID)
            temparr.splice(index, 1)
            setIMGDocList(temparr)
 */
      ZCommon.ShowSnack("Deleted Successfully");
      await ReloadDocList();
    }

    ZCommon.ShowLoading(false);
  };

  const renderMBItems = ({ item }) => {
    return (
      <Card style={{ marginVertical: 4 }}>
        <TouchableOpacity
          disabled={!enable}
          onPress={() => {
            props.navigation.navigate("editMTR", {
              mTR_edit_item: item,
            });
          }}
          style={{
            paddingHorizontal: 10,
            paddingVertical: 10,
          }}
        >
          <View style={{ flexDirection: "row" }}>
            <View
              style={{
                flex: 0.9,
                justifyContent: "space-around",
                paddingHorizontal: 3,
              }}
            >
              <View style={{}}>
                <ZText style={styles.rateLable}>Item Name</ZText>
                <ZText style={styles.rateValue}>{item.Description}</ZText>
              </View>

              <View style={{}}>
                <ZText style={styles.rateLable}>Item Store</ZText>
                <ZText style={styles.rateValue}>{item.ToStore}</ZText>
              </View>

              <View style={{}}>
                <ZText style={styles.rateLable}>Net Amount</ZText>
                <ZText style={styles.rateValue}>
                  {formatNumberWithCommas(Number(item.NetAmount))} AED
                </ZText>
              </View>
            </View>
            <View style={{ justifyContent: "center" }}>
              <View style={{}}>
                <ZText style={styles.rateLable}>Req.Qty</ZText>
                <ZText style={{ ...styles.rateValue, marginLeft: 5 }}>
                  {item.ReqQty} X {item.ReqQty}
                </ZText>
              </View>
              <View style={{ paddingVertical: 8 }}>
                <ZText style={styles.rateLable}>Tran.Qty</ZText>
                <ZText style={{ ...styles.rateValue, marginLeft: 5 }}>
                  {item.ReqQty}
                </ZText>
              </View>
              <View style={{}}>
                <ZText style={styles.rateLable}>Rec.Qty</ZText>
                <ZText style={{ ...styles.rateValue, marginLeft: 5 }}>
                  {item.ReqQty}
                </ZText>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Card>
    );
  };

  const MTRMasterSave = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      MaterialTRDate: DocDate,
      MaterialTRNo: masterDetails.MaterialTRNo,
      ToStoreId: masterDetails.ToStoreId,
      Remarks: masterDetails.Remarks,
      StatusId: "2",
      AttachedFiles: "",
      PriorityId: masterDetails.PriorityId,
      MTRCategory1Id: masterDetails.MTRCategory1Id,
      MTRCategory2Id: masterDetails.MTRCategory2Id,
      MTRCategory3Id: masterDetails.MTRCategory3Id,
      NetValue: netTotal,
    };
    ZConsole("Master Header ", params);
    const response = await apiMTRMasterSave(params);

    if (response && response.Status === "1") {
      //  MTRRequestId = response.MTRRequestId

      MTRChildSave(masterDetails.Id);
    }
  };

  const MTRChildSave = async (id) => {
    var count = 0;
    for (let i = 0; i < mTRList.length; i++) {
      const params = {
        MasterId: id,
        ItemId: mTRList[i]["ItemId"],
        ReqQty: mTRList[i]["ReqQty"],
        UnitId: mTRList[i]["UnitId"],
        Rate: mTRList[i]["Rate"],
        ToStoreId: mTRList[i]["ToStoreId"],
        NetAmount: mTRList[i]["NetAmount"],
        IsBillable: mTRList[i]["Billable"],
        AvailableStock: mTRList[i]["AvailableStock"],
      };
      ZConsole("Child Header ", params);
      const response = await apiMTRChildSave(params);
      ZConsole("Response", JSON.stringify(response));
      if (response && response.Status === "1") {
        count += 1;
        ZConsole("Count ", count);
      }
    }
    if (count > 0) {
      if (imgList?.length) {
        await submitMedia();
      } else {
        await CloseMTR();
      }
    }
  };

  const submitMedia = async () => {
    if (imgList.length < 1) {
      return 0;
    }
    if (imgList.length < 1) return;
    for (let i = 0; i < imgList.length; i++) {
      const fileUri = imgList[i]["uri"];
      const imageDateTime = imgList[i]["imageDateTime"];
      const fileName = imgList[i]["fileName"];
      const fileTypes = imgList[i]["type"];
      const ftype = imgList[i]["ftype"];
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
      DocumentFileName: fName,
      IssueDate: moment().format("yyyy-MM-DD"),
      AttachDate: moment().format("yyyy-MM-DD"),
      FileSize: "0",
      FileType: ftype,
      MasterId: masterDetails.Id,
      DocumentTypeId: "49",
      DocumentSource: "MTR Request",
      DocumentSourceId: "19",
      ReferenceId: "0",
    };
    ZConsole("Save Photo Data ", params);
    const response = await apiMTRPhotoDetails(params);

    if (response && response.Status === "1") {
      img_count_uploaded = img_count_uploaded + 1;
      ZConsole("img_count_uploaded ", img_count_uploaded);
      ZConsole(" imgList.length ", imgList.length);

      if (img_count_uploaded === imgList.length) {
        ZConsole("Successfully updated SavePhotosInfo");
        await CloseMTR();
      }
    }
  };

  const CloseMTR = async () => {
    ZCommon.ShowLoading(false);
    ZCommon.ShowSnack("MTR Successfully Updated");
    navigation.pop();
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadMTRList();
    await loadDocList();
  };

  useEffect(() => {
    PageData();
  }, []);

  useEffect(() => {
    let total = 0;
    mTRList.forEach((ele) => {
      total = total + ele.NetAmount;
    });
    ZConsole("Total Net Value", total);

    setnetTotal(total);
  }, [mTRList]);

  return (
    <View
      style={{
        backgroundColor: colors.pagebackground,
        flex: 1,
      }}
    >
      <ScrollView>
        <View style={{ paddingHorizontal: 10, paddingVertical: 10 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 10,
              paddingVertical: 10,
              backgroundColor: "#F4F8FB",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="calendar-outline" size={18} color={"gray"} />
              <ZText style={{ fontSize: 14, paddingLeft: 10 }}>{DocDate}</ZText>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="document-outline" size={18} color={"gray"} />
              <ZText style={{ fontSize: 14, paddingLeft: 10 }}>
                {masterDetails.MaterialTRNo}
              </ZText>
            </View>
          </View>

          <FlatList
            data={mTRList}
            renderItem={renderMBItems}
            keyExtractor={(item, index) => "" + index}
            contentContainerStyle={{
              flexGrow: 1,
            }}
          />

          {imgDocList?.length > 0 ? (
            <View
              style={{
                backgroundColor: colors.button,
                paddingHorizontal: 10,
                paddingVertical: 10,
              }}
            >
              <ZText
                style={{ marginLeft: 10, color: colors.white }}
              >{`Attchements (${imgDocList?.length || 0})`}</ZText>
            </View>
          ) : null}

          <ZPhotosMTR
            rawdata={imgDocList}
            enableClose={true}
            OnPhotoPress={PhotoView}
            OnDelectPress={deleteDocAlert}
          />
          {imgList?.length > 0 ? (
            <View
              style={{
                paddingHorizontal: 10,
                paddingVertical: 10,
              }}
            >
              <ZText
                style={{
                  marginLeft: 10,
                  color: colors.black,
                  fontSize: 16,
                  // fontWeight: 'bold',
                  marginTop: 10,
                }}
              >{`Photos (${imgList?.length || 0})`}</ZText>
            </View>
          ) : null}

          <ZPhotosSmall
            rawdata={imgList}
            enableClose={true}
            OnPhotoPress={PhotoView}
            OnDelectPress={deleteAlert}
          />
        </View>
      </ScrollView>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          paddingHorizontal: 10,
          marginVertical: 10,
        }}
      >
        {enable ? (
          <TouchableOpacity
            onPress={() => {
              //props.navigation.navigate('attcheMTR')
              openCamera();
            }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: colors.button,
              paddingHorizontal: 10,
              paddingVertical: 10,
              borderRadius: 5,
            }}
          >
            <Ionicons name="camera-outline" size={20} color={colors.white} />
            <ZText style={{ marginLeft: 10, color: colors.white }}>
              Add Attchement
            </ZText>
          </TouchableOpacity>
        ) : (
          <View style={{ flex: 1 }} />
        )}

        <View style={{ width: 5 }} />
        <View
          style={{
            flex: 1,
            borderColor: colors.button,
            borderWidth: 1,
            alignItems: "flex-end",
            borderRadius: 5,
            paddingHorizontal: 15,
            paddingVertical: 10,
          }}
        >
          <ZText
            style={{
              color: colors.button,
            }}
          >{`Total (AED): ${formatNumberWithCommas(Number(netTotal))}`}</ZText>
        </View>
      </View>

      {/*   <View style={{
                flexDirection: 'row-reverse',
                paddingHorizontal: 10,
                marginVertical: 10,
            }}>
                <ZText style={{
                    borderRadius: 5,
                    paddingHorizontal: 15,
                    paddingVertical: 10,
                    borderColor: colors.button,
                    borderWidth: 1,
                    borderRadius: 12,
                    color: colors.button
                }}> {`Total (AED): ${formatNumberWithCommas(Number(netTotal))}`}</ZText>
            </View> */}
      {enable ? (
        <>
          <SeperatorLine style={{ marginHorizontal: -15 }} />
          <View
            style={{
              paddingHorizontal: 10,
              flexDirection: "row",
              marginVertical: 10,
            }}
          >
            <TouchableOpacity
              onPress={() => {
                MTRMasterSave();
              }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: colors.button,
                paddingHorizontal: 10,
                paddingVertical: 10,
                borderRadius: 5,
                flex: 1,
              }}
            >
              <ZText style={{ marginLeft: 10, color: colors.white }}>
                Submit
              </ZText>
            </TouchableOpacity>
          </View>
        </>
      ) : null}
    </View>
  );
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
  placeholderStyles: {
    color: "#A9AFB3",
    fontSize: 13,
  },
  dropdown: {
    height: 45,
    borderWidth: 1,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginTop: 10,
    borderColor: "lightgray",
    marginHorizontal: 15,
    marginVertical: 10,
    backgroundColor: "#ECEFF1",
  },
});
