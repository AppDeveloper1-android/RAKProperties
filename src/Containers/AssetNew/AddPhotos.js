import React, { useState } from "react";
import { View, TouchableOpacity, ScrollView, Alert } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import moment from "moment";

import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import { ZAppButton, SeperatorLine } from "@/Components/appComps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AddNewAssetForm from "./AddNewAssetForm";
import {
  apiCreateAsset,
  apisavePhotoDetails,
  apiUploadMedia,
} from "@/Services/getDBData";
import ZPhotos from "@/Components/ZPhotos";
import {
  ZConsole,
  mediaCamera,
  mediaGallery,
  ZCommon,
  is_DeleteFile,
} from "@/Services/zFunctions";

let ImageDateAndTime, TodayDate, DateAndTime, ImageFileName;

var NewAssetId = "005500";

export default AddPhotos = (props) => {
  const [imgList, setIMGList] = useState(AddNewAssetForm?.imgList);
  const [IsPhoto, setIsPhoto] = useState(false);
  const insets = useSafeAreaInsets();
  const SubmitAddNewAssetForm = async () => {
    /* 
 validation
 setup params
 call api
 if success goto details
 */

    const params = {
      AssetCode: AddNewAssetForm.AssetCode,
      AssetName: AddNewAssetForm.Assetname,
      AssetSubCategoryId: AddNewAssetForm.subcatogory.Id,
      BaseUnitId: AddNewAssetForm.baseunit.BaseUnitId,
      OEMDetailId: AddNewAssetForm.Oem.Id,
      Brand: AddNewAssetForm.Make.Id,
      Model: AddNewAssetForm.Model.Model,
      ModelId: AddNewAssetForm.Model.Id,
      SerialNo: AddNewAssetForm.SerialNumber,
      ManufacturingYear: AddNewAssetForm.Year,
      WarrantyDate: "2023-03-27",
      FunctionalStatusId: AddNewAssetForm.FunctionalStatus.ID,
      AssetConditionId: AddNewAssetForm.AssetCondition.Id,
    };
    ZConsole("submitting ");
    ZConsole("Submit Add NewAssetForm params", params);
    const response = await apiCreateAsset(params);
    if (response && response.Status === "1") {
      /*   if (response.NewAsset.Status === 'true') {
        NewAssetId = response.NewAsset.Id
      } */
      submitMedia();
    }
    //  ZConsole(JSON.stringify(response))
  };

  const submitMedia = async () => {
    if (imgList.length < 1) {
      return 0;
    }

    if (imgList.length < 1) return;
    for (let i = 0; i < imgList.length; i++) {
      const img = imgList[i];
      const imageDateTime = img["imageDateTime"] + ".png";
      const params = {
        image: img,
      };
      const response = await apiUploadMedia(params);
      if (response && response.Status === "1") {
        ZConsole("image posted");
        SavePhotoDetails(imageDateTime);
      }

      /*
      const fileUri = imgList[i]['uri']
      const imageDateTime = imgList[i]['imageDateTime'] + '.png'
      const fileName = imgList[i]['fileName']
      const fileTypes = imgList[i]['type']

      ZConsole('fileTypes ', fileTypes)
      ZConsole('imageDateTime ', imageDateTime)
      ZConsole('fileUri ', fileUri)
      ZConsole('fileName ', fileName)
      const ext2 = fileTypes.substring(fileTypes.lastIndexOf('.') + 1)

      ZConsole('ReactNativeBlobUtil')
      ZConsole('FileName ', imageDateTime)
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
            SavePhotoDetails(imageDateTime)
          }
        })
        .catch(err => {
          ZConsole('Submit Media Error', err)
        })
        */
    }
  };

  const SavePhotoDetails = async (fName) => {
    ZConsole("fName ", fName);
    const params = {
      WorkOrderId: NewAssetId,
      DocumentTypeId: "AS",
      DocumentSource: "Asset",
      DocumentSourceId: "12",
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: moment().format("yyyy-MM-DD"),
      AttachDate: moment().format("yyyy-MM-DD"),
      FileSize: "0",
      FileType: "png",
      StatusId: "0",
      WOTaskId: "0",
    };
    ZConsole("Save Photo Data ", params);

    //  //{"data":{"Error":null,"ImageDetails":{"Photo":[{"DocumentID":"228465"}]},"Message":"Success","Status":"1"}}

    const response = await apisavePhotoDetails(params);
    if (response) {
      if (response.Status === "1") {
        img_count_uploaded = img_count_uploaded + 1;
        ZConsole("img_count_uploaded ", img_count_uploaded);
        ZConsole(" imgList.length ", imgList.length);

        if (img_count_uploaded === imgList.length) {
          ZConsole("Successfully updated SavePhotosInfo");

          for (let i = 0; i < imgList.length; i++) {
            is_DeleteFile(imgList[i]["uri"]);
          }

          if (StatusID === "17") {
            ZCommon.ShowLoading(false);
            navigation.pop();
            ZCommon.ShowSnack("Please Proceed with maintenance work");
            //Work Started status
          } else if (StatusID === "6") {
            //Client Hold
            ZCommon.ShowSnack("Status Updated");
          } else if (StatusID === "7") {
            //Completed status
            FilePath();
          } else if (StatusID === "402") {
            //Out of Scope - RCQ
            QuotationCall();
          }
        }
      }
    }
  };

  const ImgVaildation = () => {
    if (imgList.length < 1) {
      ZCommon.ShowSnack("Please Take Photo !");
      return 0;
    }

    AddNewAssetForm.imgList = imgList;
    props.navigation.navigate("assetAddSubmitForm");
  };

  const Validation = () => {
    IsPhoto ? SubmitForm() : ImgVaildation();
  };

  const SubmitForm = () => {
    AddNewAssetForm.imgList = imgList;
    props.navigation.navigate("assetAddSubmitForm");
  };

  const openCamera = async () => {
    ZConsole("Opening Camera");

    const pictures = await mediaCamera();

    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];

      const dt = new Date();
      const dd = dt.getDate();
      const MM = dt.getMonth() + 1;
      const yyyy = dt.getFullYear();
      const hh = dt.getHours();
      const mm = dt.getMinutes();
      const ss = dt.getSeconds();

      ImageFileName = "Asset_" + `${dd}${MM}${yyyy}${hh}${mm}${ss}`;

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

    setIMGList(arr);
  };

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

  const PhotoView = (index) => {
    props.navigation.navigate("PhotoView", {
      Photos: imgList,
      Page: "2",
      item_index: index,
    });
  };
  const delete2 = (name) => {
    const temparr = imgList.slice();
    const index = temparr.findIndex((ele) => ele.fileName === name);
    ZConsole("File Name  " + name + " " + index);
    is_DeleteFile(imgList[index].uri);
    temparr.splice(index, 1);
    setIMGList(temparr);
    //setCount(temparr.length)
  };

  /*  strDocTypeId = 'AS'
  strDocSource = 'Asset'
  strDocSourceId = '12' */

  React.useEffect(() => {
    ZConsole(
      "AddNewAssetForm.contract.isPhotoRestricted",
      AddNewAssetForm.contract.isPhotoRestricted
    );
    AddNewAssetForm.contract.isPhotoRestricted === "False"
      ? setIsPhoto(false)
      : setIsPhoto(true);
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
        paddingHorizontal: 15,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: 15,
          marginBottom: 10,
        }}
      >
        <ZText style={{ fontSize: 14, fontWeight: "bold" }}>Add Photos</ZText>
        <ZText style={{ fontSize: 12, color: "#BBC1C3" }}>Step 6 of 6</ZText>
      </View>
      <View style={{ flexDirection: "row", marginBottom: 10 }}>
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
            borderTopLeftRadius: 5,
            borderBottomLeftRadius: 5,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
            borderTopRightRadius: 5,
            borderBottomRightRadius: 5,
          }}
        />
      </View>
      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <ScrollView>
        <View>
          <ZText
            style={{
              color: colors.black,
              fontSize: 16,
              fontWeight: "bold",
              marginTop: 10,
              opacity: IsPhoto ? 0.5 : 1,
            }}
          >
            {`Photos (${imgList?.length || 0})`}{" "}
            <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText>
          </ZText>
          <ZPhotos
            rawdata={imgList}
            //  getImageList={null}
            OnPhotoPress={PhotoView}
            enableClose={true}
            OnDelectPress={deleteAlert}
          />
          <TouchableOpacity
            disabled={IsPhoto}
            onPress={() => openCamera()}
            style={{
              borderWidth: 1,
              borderStyle: "dashed",
              borderColor: colors.button,
              paddingVertical: 20,
              marginVertical: 20,
              borderRadius: 5,
              alignItems: "center",
              opacity: IsPhoto ? 0.5 : 1,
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
      </ScrollView>
      <SeperatorLine style={{ marginHorizontal: -15, marginVertical: 10 }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZAppButton
          style={{ marginVertical: 10 }}
          caption={"Submit"}
          // onPress={() => props.navigation.navigate('AddDetails')}
          onPress={() => {
            Validation();
          }}
        />
      </View>
    </View>
  );
};
