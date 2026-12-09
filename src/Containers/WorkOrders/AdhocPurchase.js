import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { colors, Config, EndPoints } from "@/Config";
import {
  ZAppButton,
  SeperatorLine,
  ZFormField,
  ZFldTextBox2,
} from "@/Components/appComps";
import {
  ZConsole,
  ZCommon,
  isNullOrEmpty,
  mediaCamera,
  is_DeleteFile,
  checkValidString,
} from "@/Services/zFunctions";
import Zbox from "@/Config/Zbox";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Dropdown } from "react-native-element-dropdown";
import { ZText, formatNumberWithCommas } from "@/Components/zComps";
import {
  apiPurchaseItemType,
  apiSaveAdhocPurchase,
  apisavePhotoDetails,
} from "@/Services/getDBData";
import moment from "moment";
import ZPhotos from "@/Components/ZPhotos";
import ReactNativeBlobUtil from "react-native-blob-util";
import RNFS from "react-native-fs";

const AdhocPurchase = (props) => {
  const { navigation } = props;
  const { work_order_item } = props.route.params;
  const [ItemName, setItemName] = useState("");

  const [amount, setAmount] = useState("");
  const [ItemType, setItemType] = useState([]);
  const [selectedType, setSelectedType] = useState({});

  const [remarks, setRemarks] = useState("");

  const [photosList, setPhotosList] = useState([]);
  const [imgList, setIMGList] = useState([]);
  const [showPhoto, setShowPhoto] = useState(false);

  const deleteAlert = (name) => {
    Alert.alert("Warning!", "Are you sure want to delete photo!", [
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
    ZConsole("File Name URL " + imgList[index].uri);
    is_DeleteFile(imgList[index].uri);
    temparr.splice(index, 1);
    setIMGList(temparr);

    var photos = temparr.filter((item) => item.type.startsWith("i"));
    setPhotosList(photos);
  };

  const PhotoView = (index) => {
    props.navigation.navigate("PhotoView", {
      Photos: imgList,
      Page: "2",
      item_index: index,
    });
  };

  const openCamera = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];

      ImageFileName = "Adhoc_" + moment().format("DDMMYYYYHHmmssA") + ".png";

      ZConsole("File Name ", ImageFileName);

      if (imgList.find((ele) => ele.uri === img.uri)) {
        ZCommon.ShowSnack("it seems image already exists");
        return;
      }

      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        ftype: "png",
        DocumentDestination: img.uri,
        imageDateTime: ImageFileName,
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
    var photos = arr.filter((item) => item.type.startsWith("i"));
    setPhotosList(photos);
    setIMGList(arr);
  };

  const handleInputChange = (text) => {
    const cleanedText = text.replace(/[^0-9.]/g, ""); // Allow only numbers and decimal point
    const [integerPart, decimalPart] = cleanedText.split(".");

    if (integerPart.length > 16 && decimalPart === undefined) {
      return;
    }

    if (integerPart.length > 16 && decimalPart !== undefined) {
      return;
    }

    if (decimalPart !== undefined && decimalPart.length > 2) {
      return;
    }

    setAmount(cleanedText);
  };

  const formatAmount = (value) => {
    if (!value) {
      return "";
    }

    const [integerPart, decimalPart] = value.split(".");
    const formattedIntegerPart = integerPart
      .replace(/\D/g, "")
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    if (decimalPart === undefined) {
      return formattedIntegerPart;
    }

    if (decimalPart.length > 2) {
      return formattedIntegerPart + "." + decimalPart.substring(0, 2);
    }

    return formattedIntegerPart + "." + decimalPart;
  };

  const loadTypes = async () => {
    const response = await apiPurchaseItemType();
    if (response && response.Status === "1") {
      setItemType(response.PurchaseItemType);
    }
  };

  const SaveAdhocPurchase = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: work_order_item.WOId,
      ItemName: ItemName,
      TypeId: selectedType.TypeId,
      Amount: amount,
      Remarks: remarks,
      CurrencyType: Config.userInfo.CurrencyType,
      StatusId: "1",
    };
    ZConsole("params ", params);
    const response = await apiSaveAdhocPurchase(params);
    if (response && response.Status === "1") {
      if (imgList.length > 0) {
        submitMedia();
      } else {
        ZCommon.ShowSnack("Successfully updated !");
        props.navigation.pop();
      }
    }
    ZCommon.ShowLoading(false);
  };

  const submitMedia = async () => {
    img_count_uploaded = 0;
    post_count_uploaded = 0;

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

      ZConsole("fileTypes ", fileTypes);
      ZConsole("imageDateTime ", imageDateTime);
      ZConsole("fileUri ", fileUri);
      ZConsole("fileName ", fileName);
      // const ext2 = fileTypes.substring(fileTypes.lastIndexOf('.') + 1)
      ZConsole("ReactNativeBlobUtil");
      ZConsole("FileName ", imageDateTime);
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
            post_count_uploaded = post_count_uploaded + 1;

            ZConsole("Upload success");
            ZConsole("post_count_uploaded ", post_count_uploaded);
            ZConsole("imgList.length ", imgList.length);
            /* */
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
      DocumentTypeId: Zbox.WorkOrder,
      DocumentSource: "WOAdhocPurchase",
      DocumentSourceId: "67",
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: moment().format("yyyy-MM-DD"),
      AttachDate: moment().format("yyyy-MM-DD"),
      FileSize: "0",
      FileType: ftype,
      StatusId: "0",
      WOTaskId: "0",
    };
    ZConsole("Save Photo Data ", params);
    const response = await apisavePhotoDetails(params);
    if (response) {
      if (response.Status === "1") {
        img_count_uploaded = img_count_uploaded + 1;
        ZConsole("img_count_uploaded ", img_count_uploaded);
        ZConsole(" imgList.length ", imgList.length);

        if (img_count_uploaded === imgList.length) {
          for (let i = 0; i < imgList.length; i++) {
            is_DeleteFile(imgList[i]["uri"]);
          }

          if (post_count_uploaded === imgList.length) {
            ZConsole("Successfully updated SavePhotosInfo");
            ZCommon.ShowSnack("Successfully updated !");
            props.navigation.pop();
          }
        }
      }
    }
    ZCommon.ShowLoading(false);
  };

  const Validation = async () => {
    if (!ItemName || !checkValidString(ItemName)) {
      ZCommon.ShowSnack("Please fill Item Name !");
      return;
    }

    if (Object.keys(selectedType).length == 0) {
      ZCommon.ShowSnack("Please fill Item Type !");
      return;
    }

    if (!amount || !checkValidString(amount)) {
      ZCommon.ShowSnack("Please fill Amount !");
      return;
    }

    if (!remarks || !checkValidString(remarks)) {
      ZCommon.ShowSnack("Please fill Remarks !");
      return;
    }

    const params = {
      WorkOrderId: work_order_item.WOId,
      ItemName: ItemName,
      TypeId: selectedType.TypeId,
      Amount: amount,
      Remarks: remarks,
      CurrencyType: Config.userInfo.CurrencyType,
      StatusId: work_order_item.StatusId,
    };
    ZConsole("params ", params);

    await SaveAdhocPurchase();
  };
  useEffect(() => {
    ZConsole("work_order_item ", work_order_item);
    loadTypes();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.mainBackground }}>
      <ScrollView>
        <View
          style={{
            //  backgroundColor: colors.pagebackground,
            paddingHorizontal: 15,
          }}
        >
          <ZFormField
            mt={5}
            label={"Item Name"}
            mandatory={true}
            valueField={
              <TextInput
                style={{
                height:45,
                  borderWidth: 1,
                  borderColor: "lightgray",
                  paddingVertical: 10,
                  paddingHorizontal: 10,
                  backgroundColor: colors.textbackgroundclr,
                  color: colors.black,
                  //  marginHorizontal: 15,
                  borderRadius: 5,
                  // marginVertical: 10,
                  fontFamily: Config.font.regular,
                }}
                placeholder={"Enter Item Name"}
                placeholderTextColor={"gray"}
                onChangeText={setItemName}
                value={ItemName}
              />
            }
          />

          <ZFormField
            mt={5}
            label={"Item Type"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={styles.selectedStyle}
                style={styles.dropdown}
                search
                data={ItemType}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                labelField="TypeName"
                searchField="TypeName"
                valueField="TypeId"
                placeholder={"Select Item Type"}
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                value={selectedType}
                onChange={(item) => {
                  setSelectedType(item);
                }}
              />
            }
          />

          <ZFormField
            mt={5}
            label={`Amount (${Config.userInfo.CurrencyType})`}
            mandatory={true}
            valueField={
              <TextInput
                style={{
                   height:45,
                  borderWidth: 1,
                  borderColor: "lightgray",
                  paddingVertical: 10,
                  paddingHorizontal: 10,
                  backgroundColor: colors.textbackgroundclr,
                  color: colors.black,
                  // marginHorizontal: 15,
                  borderRadius: 5,
                  // marginVertical: 10,
                  fontFamily: Config.font.regular,
                }}
                placeholder={"Enter Amount"}
                placeholderTextColor={"gray"}
                onChangeText={handleInputChange}
                value={formatAmount(amount)}
              />
            }
          />

          <ZFldTextBox2
            style={{
              backgroundColor: colors.textbackgroundclr,
              color: colors.text1,
            }}
            label={"Remarks"}
            mandatory={true}
            onChangeText={setRemarks}
            value={remarks}
            placeholder={"Type Remarks"}
          />

          <View>
            <ZText
              style={{
                color: colors.black,
                fontSize: 16,
                fontWeight: "bold",
                marginTop: 10,
                //   opacity: IsPhoto ? 0.5 : 1,
              }}
            >
              {`Photos (${photosList?.length || 0})`}
            </ZText>
            <ZPhotos
              rawdata={photosList}
              OnPhotoPress={PhotoView}
              //  getImageList={null}
              enableClose={true}
              OnDelectPress={deleteAlert}
            />
            <TouchableOpacity
              //disabled={IsPhoto}
              onPress={() => openCamera()}
              style={{
                borderWidth: 1,
                borderStyle: "dashed",
                //opacity: IsPhoto ? 0.5 : 1,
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
                  color: colors.black,
                  fontWeight: "bold",
                }}
              >
                Add new photo
              </ZText>
              <ZText style={{ color: "gray", fontSize: 10 }}>
                Click thumbnail to view photo
              </ZText>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      <SeperatorLine style={{ marginHorizontal: -10 }} />

      <TouchableOpacity
        onPress={() => {
          Validation();
        }}
        style={{
          backgroundColor: colors.button,
          padding: 10,
          marginHorizontal: 10,
          marginVertical: 5,

          borderRadius: 5,
          elevation: 1,
          alignItems: "center",
          // marginVertical: 20,
        }}
      >
        <ZText
          style={{
            color: colors.white,
            fontSize: 15,
            fontWeight: "400",
          }}
        >
          Submit
        </ZText>
      </TouchableOpacity>
    </View>
  );
};

export default AdhocPurchase;

const styles = StyleSheet.create({
  dropdown: {
    height: 45,
    //  marginVertical: 3,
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
    fontFamily: Config.font.regular,
  },
  selectedStyle: {
    color: colors.black,
    fontFamily: Config.font.regular,
  },
});
