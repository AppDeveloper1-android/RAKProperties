/**
 load details from api
 display detailsd
 go to editable section page
 come back and display edited details
 update latest info
 */

import React, { useState } from "react";
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Image,
  Linking,
  TextInput,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Modal, Provider, Portal, List } from "react-native-paper";

import moment from "moment";
import { Dropdown } from "react-native-element-dropdown";
import { ZRow, ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import {
  SectionTitle,
  ZAppButton,
  ZAppButton2,
  ZFormField,
  ZFldTextBox,
  ZFldDropDown,
} from "@/Components/appComps";
import BarcodeQrScanner from "../QRScannerVesion";
import AssetEditForm from "./assetVerifyEditForm";
import {
  apiUpdateAsset,
  apiUploadImageBlob,
  apisavePhotoDetails,
  apiAssetRMWOHistory,
  apiAssetPPMWOHistory,
  apiPhotoDetails,
  apiTagReplacement,
  apiGetAssetPhotoDetails,
} from "@/Services/getDBData";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  checkValidString,
  is_DeleteFile,
  isNullOrEmpty,
  ZCommon,
  ZConsole,
} from "@/Services/zFunctions";
import Zbox from "@/Config/Zbox";

const sectionLine = {
  "Asset Info": 0,
  Location: 0,
  Categorization: 0,
  "Product Details": 0,
  "Asset Condition": 0,
  Photos: 0,
  Attachment: 0,
};

/**
   const title = [
    { name: 'Location', onPress: null },
    {
      name: 'Categorization',
      onPress: () => props.navigation.navigate('Editcategory'),
    },
    { name: 'Product Details', onPress: null },
    { name: 'Asset Condition', onPress: null },
    { name: 'Asset Info', onPress: null },
    { name: 'Photos', onPress: null },
  ]
 */
let assetInfo = [],
  locationInfo = [],
  categoryInfo = [],
  productInfo = [],
  assetConditioninfo = [];
var imgList = [];
var img_count_uploaded = 0;
export default AssetVerifySubmitForm = (props) => {
  const { isEdit, assetItem, tagReplacement } = props.route?.params;
  ZConsole("IsEdit1", isEdit);
  const { navigation } = props;
  const [selectTitle, setSelectTitle] = useState("Asset Info");
  const [showedit, setShowEdit] = useState(false);
  const [loadedPageData, setLoadedPageData] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [arrayVerification, setArrayVerification] = useState([]);
  const insets = useSafeAreaInsets();
  const [tapReplace, settapReplace] = useState(tagReplacement);

  const refScroll = React.useRef();

  const [rmExpanded, setRmExpanded] = useState(false);
  const [ppmExpanded, setPpmExpanded] = useState(false);

  const [rawPhotos, setrawPhotos] = useState([]);
  const [listRmHistory, setlistRmHistory] = useState([]);
  const [listPpmHistory, setlistPpmHistory] = useState([]);
  const [rawData, setrawData] = useState([]);
  const [showScanLocation, setShowScanLocation] = useState(false);
  const [attachement, setAttachement] = useState([]);

  const [locationList, setLocationList] = useState([]);

  /* Scanner  */
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();

  const [showTagReplace, setshowTagReplace] = useState(false);
  const [remark, setRemark] = useState("");
  const [selectReason, setSelectReason] = useState({});
  const [reason, setReason] = useState([]);

  const Rm_handlePress = () => {
    setRmExpanded(!rmExpanded);
    setPpmExpanded(false);
  };
  const Ppm_handlePress = () => {
    setPpmExpanded(!ppmExpanded);
    setRmExpanded(false);
  };

  ZConsole("isEdit ", isEdit);
  ZConsole("assetItem", assetItem);

  const SubmitAddNewAssetForm = async () => {
    /* 
 validation
 setup params
 call api
 if success goto details
 */

    imgList = AssetEditForm.imgList;

    ZCommon.ShowLoading(true);
    const params = {
      Id: assetItem.Id,
      AssetCode: AssetEditForm.AssetCode,
      AssetName: AssetEditForm.Assetname,
      AssetSubCategoryId: AssetEditForm.subcatogory.Id,
      BaseUnitId: AssetEditForm.baseunit.BaseUnitId,
      OEMId: AssetEditForm.Oem.Id,
      OEMDetailId: AssetEditForm.Oem.Id,
      Brand: AssetEditForm.Make.Id,
      BrandId: AssetEditForm.Make.Id,
      ModelId: AssetEditForm.Model.Id,
      Model: AssetEditForm.Model.Id,
      SerialNo: AssetEditForm.SerialNumber,
      IsHired: "false",
      WarrentyEndDate: moment().format("yyyy-MM-DD"),
      AssetBarCode: AssetEditForm.AssetCode,
      ThirdPartyAssetCode: assetItem.ThirdPartyAssetCode,
      AssetCrticality: "false",
      ManufacturingYear: AssetEditForm.Year,
      IsEssentialServiceAsset: "false",
      ClientContractId: AssetEditForm.contract.Id,
      FunctionalStatusId: AssetEditForm.FunctionalStatus.ID,
      AssetConditionId: AssetEditForm.AssetCondition.Id,
      Notes: !isNullOrEmpty(AssetEditForm.Notes)
        ? AssetEditForm.Notes.replace(/\n/g, " ")
        : AssetEditForm.Notes,
      Obsolete: AssetEditForm.Obsolete.name === "Yes" ? "True" : "False",
    };
    ZConsole("submitting ");
    ZConsole("Submit Add NewAssetForm params", params);
    const response = await apiUpdateAsset(params);
    if (response && response?.AssetUpdate?.Status === "true") {
      if (imgList.length < 1) {
        ZCommon.ShowLoading(false);
        ZCommon.ShowSnack("Asset updated successfully.");
        props.navigation.pop();
      } else {
        submitMedia();
      }
    } else {
      ZCommon.ShowLoading(false);
      ZCommon.ShowSnack(response.Message);
    }
  };

  const submitMedia = async () => {
    img_count_uploaded = 0;
    if (imgList.length < 1) {
      return 0;
    }

    if (imgList.length < 1) return;
    for (let i = 0; i < imgList.length; i++) {
      const img = imgList[i];
      const imageDateTime = img["imageDateTime"] + ".png";

      ZConsole("Image Upload ", img);
      ZConsole("Image Upload URI ", img.uri);

      const response = await apiUploadImageBlob(imageDateTime, img.uri);
      if (response) {
        SavePhotoDetails(imageDateTime);
      }
    }
  };

  const SavePhotoDetails = async (fName) => {
    ZConsole("fName ", fName);
    const params = {
      WorkOrderId: assetItem.Id,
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
          for (let i = 0; i < imgList.length; i++) {
            is_DeleteFile(imgList[i]["uri"]);
          }
          ZCommon.ShowSnack("Asset updated successfully.");
          props.navigation.pop();
        }
      }
    }

    ZCommon.ShowLoading(false);
  };

  const renderTitle = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          refScroll.current.scrollTo({
            x: 0,
            y: sectionLine[item] - 20,
            animated: true,
          });
          setSelectTitle(item);
        }}
        style={{ marginHorizontal: 10 }}
      >
        <ZText
          style={{
            color: selectTitle === item ? colors.black : "silver",
            fontSize: 16,
            fontWeight: "600",
            textAlign: "center",
          }}
        >
          {item}
        </ZText>
        <View
          style={{
            height: 2,
            backgroundColor:
              selectTitle === item ? colors.black : "transparent",
            borderRadius: 5,
            marginTop: 10,
            width: "70%",
            alignSelf: "center",
          }}
        />
      </TouchableOpacity>
    );
  };

  const renderVerify = ({ item }) => {
    return (
      <View style={{ marginTop: 10, paddingHorizontal: 15 }}>
        <ZText style={{ color: "#707070", fontSize: 13, fontWeight: "500" }}>
          {item.title}
        </ZText>
        <ZText
          bold
          style={{
            fontSize: 13,
            marginTop: 5,
            color: "#202020",
          }}
        >
          {item.field}
        </ZText>
      </View>
    );
  };

  const Seperaterline = () => {
    return (
      <View
        style={{
          height: 1,
          backgroundColor: "lightgray",
          marginVertical: 10,
          marginHorizontal: -15,
        }}
      />
    );
  };

  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={null}
        style={{
          paddingHorizontal: 10,
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: 5,
          justifyContent: "space-between",
        }}
      >
        <ZText
          style={
            {
              // color: colors.text1
            }
          }
        >
          {item}
        </ZText>
        <Ionicons name="chevron-forward-outline" size={20} color={"gray"} />
      </TouchableOpacity>
    );
  };

  const RenderPhoto = ({ uri }) => (
    <Image
      style={{
        width: Config.devWidth * 0.18,
        height: Config.devHeight * 0.1,
        borderRadius: 5,
        marginRight: 10,
      }}
      source={{ uri: uri }}
    />
  );

  const Photos = () => {
    return (
      <View
        onLayout={(e) => (sectionLine.Photos = e.nativeEvent.layout.y)}
        style={{ padding: 5 }}
      >
        <View
          style={{
            flexDirection: "row",
            marginVertical: 10,
            flexWrap: "wrap",
          }}
        >
          {AssetEditForm.imgList.map((img, indx) => (
            <RenderPhoto uri={img.uri} key={"img_" + indx} />
          ))}
        </View>
      </View>
    );
  };

  const renderImageItem = ({ item, index }) => {
    return (
      <TouchableOpacity
        style={{ padding: 5 }}
        onPress={() =>
          props.navigation.navigate("PhotoView", {
            Photos: rawPhotos,
            Page: "1",
            item_index: index,
          })
        }
      >
        {!item.photoBase64String && !item.Uri ? (
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
            }}
            source={require("@/Assets/Images/thumbnail.jpg")}
          />
        ) : (
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
            }}
            source={{
              uri:
                item.IsExit === 1
                  ? "data:image/jpeg;base64," + item.photoBase64String
                  : item.Uri,
            }}
          />
        )}
      </TouchableOpacity>
    );
  };

  const SectionHead = ({ title, onPress }) => {
    return (
      <ZRow space style={styles.sectionHead}>
        <SectionTitle style={styles.sectionTitle} title={title} />
        {isEdit === "1" ? (
          <TouchableOpacity style={{ padding: 5 }} onPress={onPress}>
            <ZText color={colors.button}>
              {title === "Photos" ? "Add" : "Edit"}
            </ZText>
          </TouchableOpacity>
        ) : null}
      </ZRow>
    );
  };

  const SectionHeadJust = ({ title, onPress }) => {
    return (
      <ZRow space style={[styles.sectionHead, { marginBottom: 10 }]}>
        <SectionTitle style={styles.sectionTitle} title={title} />
      </ZRow>
    );
  };

  const loadPageData = () => {
    for (const kee in AssetEditForm) {
      AssetEditForm[kee] = null;
    }
    AssetEditForm.imgList = [];

    // location info

    AssetEditForm.customer = {
      ClientName: assetItem.ClientName,
      Id: assetItem.ClientId,
    };
    AssetEditForm.community = {
      AreaGroupName: assetItem.AreaName,
      id: assetItem.AreaId,
    };
    AssetEditForm.building = {
      PropertyName: assetItem.PropertyName,
      Id: assetItem.PropertyId,
    };
    AssetEditForm.zone = {
      ZoneName: assetItem.ZoneName,
      Id: assetItem.ZoneId,
    };
    AssetEditForm.zonegroup = {
      ZoneGroupId: assetItem.ZoneGroupId,
      ZoneGroupName: assetItem.ZoneGroupName,
    };
    AssetEditForm.subzone = {
      SubZoneName: assetItem.SubZoneName,
      SubZoneId: assetItem.SubZoneId,
    };
    AssetEditForm.baseunit = {
      BaseUnitName: assetItem.BaseUnitName,
      BaseUnitId: assetItem.BaseUnitId,
    };

    AssetEditForm.subunit = {
      SubBaseUnitName: assetItem.SubBaseUnitName,
      SubBaseUnitId: assetItem.SubBaseUnitId,
    };

    AssetEditForm.ReportingLevel = {
      ActiveFlag: "True",
      DefaultSelected: "True",
      Id: assetItem.LocationTypeId,
      LocationType: assetItem.LocationType,
      LocationTypeDescription: assetItem.LocationTypeDescription,
    };
    // category info

    AssetEditForm.contract = {
      Id: assetItem.ClientContractId,
      isPhotoRestricted: assetItem.isPhotoRestricted,
      ContractName: assetItem.ContractName,
      ContractCode: assetItem.ContractCode,
      ContractEndDate: assetItem.ContractEndDate,
    };

    AssetEditForm.AssetClass = {
      AssetClassName: assetItem.AssetClassName,
      ID: assetItem.AssetClassId,
    };

    AssetEditForm.mastercategory = {
      AssetMasterCategoryName: assetItem.AssetMasterCategoryName,
      Id: assetItem.AssetMasterCategoryId,
    };

    AssetEditForm.category = {
      AssetCategoryName: assetItem.AssetCategoryName,
      Id: assetItem.AssetCategoryId,
    };

    AssetEditForm.subcatogory = {
      AssetSubCategoryName: assetItem.AssetSubCategoryName,
      Id: assetItem.AssetSubCategoryId,
    };

    // Manufacturer Details
    AssetEditForm.Oem = {
      Name: assetItem.OEMName,
      Id: assetItem.OEMId,
    };
    AssetEditForm.Make = {
      BrandName: assetItem.BrandName,
      Id: assetItem.BrandId,
    };
    AssetEditForm.Model = {
      Model: assetItem.Model,
      Id: assetItem.ModelId,
    };
    AssetEditForm.SerialNumber = assetItem.SerialNo;
    AssetEditForm.Year = assetItem.ManufacturingYear;

    // Asset COndition
    AssetEditForm.FunctionalStatus = {
      NAME: assetItem.AssetFuncionalStatusName,
      Id: assetItem.FunctionalStatusId,
    };
    AssetEditForm.AssetCondition = {
      AssetConditionName: assetItem.AssetConditionName,
      Id: assetItem.AssetConditionId,
    };
    AssetEditForm.Obsolete = { name: "Yes" };

    // Asset Info
    AssetEditForm.AssetCode = assetItem.AssetCode;
    AssetEditForm.AssetBarCode = assetItem.AssetBarCode;
    AssetEditForm.Assetname = assetItem.AssetName;
    AssetEditForm.Capacity = assetItem.Capacity;
    AssetEditForm.CapacityUnit = assetItem.CapacityUnit;
    AssetEditForm.Notes = assetItem.Notes;

    if (assetItem.WarrantyTill !== "1/1/1900 12:00:00 AM") {
      if (!checkValidString(assetItem.WarrantyTill)) {
        AssetEditForm.WarrantyTill = "-";
      } else {
        AssetEditForm.WarrantyTill = moment(
          assetItem.WarrantyTill,
          "MM/DD/YYYY h:mm:ss A"
        ).format("DD-MMM-YYYY");
      }
    }

    const arr = [
      /* { title: 'Master Community', field: AssetEditForm.community.AreaName },
      { title: 'Sub Community', field: AssetEditForm.building.PropertyName }, */
      { title: "Area", field: AssetEditForm.community.AreaGroupName },
      { title: "Customer", field: AssetEditForm.customer.ClientName },
      { title: "Property", field: AssetEditForm.building.PropertyName },
      { title: "Zone", field: AssetEditForm.zone.ZoneName },
      { title: "Subzone", field: AssetEditForm.subzone.SubZoneName },
      { title: "Baseunit", field: AssetEditForm.baseunit.BaseUnitName },
      {
        title: "Master Category",
        field: AssetEditForm.mastercategory.AssetMasterCategoryName,
      },
      { title: "Category", field: AssetEditForm.category.AssetCategoryName },
      {
        title: "Sub Category",
        field: AssetEditForm.subcatogory.AssetSubCategoryName,
      },
      { title: "OEM", field: AssetEditForm.Oem.Name },
      { title: "Make", field: AssetEditForm.Make.BrandName },
      { title: "Model", field: AssetEditForm.Model.Model },
      { title: "Serial Number", field: AssetEditForm.SerialNumber },
      { title: "MFG Year", field: AssetEditForm.Year },
      {
        title: "Functional Status",
        field: AssetEditForm.FunctionalStatus.NAME,
      },
      {
        title: "Asset Condition",
        field: AssetEditForm.AssetCondition.AssetConditionName,
      },
      /*  { title: "Obsolete", field: AssetEditForm.Obsolete.name }, */
      { title: "Asset Code", field: AssetEditForm.AssetCode },
      { title: "Asset Tag", field: AssetEditForm.AssetBarCode },
      { title: "Asset Name", field: AssetEditForm.Assetname },
      { title: "Notes", field: AssetEditForm.Notes },
    ];

    assetInfo = [
      { title: "Asset Code", field: AssetEditForm.AssetCode },
      { title: "Asset Tag", field: AssetEditForm.AssetBarCode },
      { title: "Asset Name", field: AssetEditForm.Assetname },
      /*   { title: "Ownership", field: AssetEditForm.OwnerShip.OwnType },
        {
          title: "Criticality",
          field: AssetEditForm.Criticality.AssetCriticality,
        }, */
    ];
    locationInfo = [
      { title: "Client", field: AssetEditForm.customer.ClientName },
      {
        title: "Client Contract / Facility",
        field: AssetEditForm.contract.ContractName,
      },
      {
        title: "Asset Placement Level",
        field: AssetEditForm.ReportingLevel.LocationTypeDescription,
      },
      { title: "Property", field: AssetEditForm.building.PropertyName },
   //   { title: "Zone Group", field: AssetEditForm.zonegroup.ZoneGroupName },
      { title: "Zone", field: AssetEditForm.zone.ZoneName },
      { title: "Subzone", field: AssetEditForm.subzone.SubZoneName },
      { title: "Baseunit", field: AssetEditForm.baseunit.BaseUnitName },
      { title: "Subunit", field: AssetEditForm.subunit.SubBaseUnitName },
    ];

    let all_arr = [];

    let level = assetItem.LocationTypeId;

    if (level === "1") {
      all_arr = locationInfo.slice(0, -5);
    } else if (level === "2") {
      all_arr = locationInfo.slice(0, -4);
    } else if (level === "3") {
      all_arr = locationInfo.slice(0, -3);
    } else if (level === "4") {
      all_arr = locationInfo.slice(0, -2);
    } else if (level === "5") {
      all_arr = locationInfo.slice(0, -1);

      if (!isNullOrEmpty(AssetEditForm.subunit.SubBaseUnitId)) {
        all_arr = locationInfo;
      } else {
        all_arr = locationInfo.slice(0, -1);
      }
    }

    setLocationList(all_arr);

    categoryInfo = [
      {
        title: "Asset Class",
        field: AssetEditForm.AssetClass.AssetClassName,
      },
      {
        title: "Master Category",
        field: AssetEditForm.mastercategory.AssetMasterCategoryName,
      },
      { title: "Category", field: AssetEditForm.category.AssetCategoryName },
      {
        title: "Sub Category",
        field: AssetEditForm.subcatogory.AssetSubCategoryName,
      },
      {
        title: "Capacity",
        field: AssetEditForm.Capacity + " " + AssetEditForm.CapacityUnit,
      },
    ];

    productInfo = [
      { title: "OEM", field: AssetEditForm.Oem.Name },
      { title: "Make", field: AssetEditForm.Make.BrandName },
      { title: "Model", field: AssetEditForm.Model.Model },
      { title: "Serial Number", field: AssetEditForm.SerialNumber },
      { title: "Year of Manufacturing", field: AssetEditForm.Year },
      { title: "Warranty Till", field: AssetEditForm.WarrantyTill },
    ];
    assetConditioninfo = [
      {
        title: "Functional Status",
        field: AssetEditForm.FunctionalStatus.NAME,
      },
      {
        title: "Asset Condition",
        field: AssetEditForm.AssetCondition.AssetConditionName,
      },
      /*  { title: "Obsolete", field: AssetEditForm.Obsolete.name }, */
      /*  { title: "Notes", field: AssetEditForm.Notes }, */
    ];

    setArrayVerification(arr);
    setLoadedPageData(true);

    isEdit === "2" ? callAssetRMHistory() : null;

    loadWOPhoto();
    callAttachment();
  };

  const callAssetRMHistory = async () => {
    setlistRmHistory([]);
    setlistPpmHistory([]);
    const params = {
      AssetId: assetItem.Id,
    };

    ZConsole("load Asset RM History", params);
    const response = await apiAssetRMWOHistory(params);
    ZConsole("Asset RM History response", JSON.stringify(response));
    if (response && response.WorkOrders[0]?.WorkOrderHistory?.length) {
      setlistRmHistory(response.WorkOrders[0].WorkOrderHistory);
    }

    await callAssetPPMHistory();
  };

  const callAssetPPMHistory = async () => {
    const params = {
      AssetId: assetItem.Id,
    };

    ZConsole("load Asset PPM History", params);
    const response = await apiAssetPPMWOHistory(params);
    ZConsole("Asset PPM History response", JSON.stringify(response));
    if (response && response.WorkOrders[0]?.PPMWorkOrderHistory?.length) {
      setlistPpmHistory(response.WorkOrders[0]?.PPMWorkOrderHistory);
    }
  };

  const callTagReplacement = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: result,
      AssetId: assetItem.Id,
    };

    ZConsole("Asset Updated", params);
    const response = await apiTagReplacement(params);
    ZConsole("Asset Updated response", JSON.stringify(response));
    if (response.Status === "1") {
      //response.AssetTagReplacement[0].AssetId
      updateObject(response.Message);
    } else {
      ZCommon.ShowSnack(response.Message);
    }

    ZCommon.ShowLoading(false);
  };

  const callAttachment = async () => {
    const params = {
      AssetId: assetItem.Id,
    };

    ZConsole("load", params);
    const response = await apiGetAssetPhotoDetails(params);
    ZConsole("Asset Photo response", JSON.stringify(response));

    let arrWebView = [];
    let arrAttchement = [];
    let arrfilter = [];
    if (response && response.Status === "1") {
      if (response?.AssetPhotos[0]?.WebViewer?.length) {
        const masterDataLinks = response?.AssetPhotos[0]?.WebViewer;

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
        // setAttachementPDF(arr2)
      }

      if (response?.AssetPhotos[0]?.AssetPhoto?.length) {
        var masterData = response?.AssetPhotos[0]?.AssetPhoto;

        const arr = [...masterData]; // api data
        arrAttchement = arr.map((ele) => {
          const obj = {
            ...ele,
            fromAttchements: "Attchement",
          };
          return obj;
        });

        ZConsole("arr Attchement ", arrAttchement);

        arrfilter = arrAttchement.filter((item) => item.FileType !== "png");

        const newarr = [...arrWebView, ...arrfilter];

        ZConsole("New List Attchement ", newarr);
        // setAttachement()
        setrawData(newarr);
      }
    }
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

  const CheckingFileType = (ele) => {
    props.navigation.navigate("assetAttachmentViewer", {
      document: ele,
    });
  };
  const OpenWEB = (url) => {
    Linking.openURL(url);
  };

  const renderAttachment = ({ item }) => {
    return (
      <View
        style={{
          marginVertical: 5,
          backgroundColor: "white",
          borderRadius: 5,
          borderWidth: 1,
          borderColor: colors.borderclr,
        }}
      >
        <TouchableOpacity
          onPress={() => {
            //CheckingFileType(item)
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
                {moment(item.AttachDate, "YYYY-MM-DD hh:mm:ss A").format(
                  "DD MMM YYYY HH:mm A"
                )}
              </ZText>
            </View>

            {/*   {item.fromAttchements === 'Attchement' ? */}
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
                    name={"eye-outline"}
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
                      //  width: '70%',
                    }}
                  >
                    {/*  {item.DocumentDestination} */}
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

  const renderItemRM = ({ item }) => {
    return (
      <View
        style={{
          paddingHorizontal: 15,
          paddingVertical: 10,
          marginVertical: 5,
          borderWidth: 1,
          borderColor: colors.borderclr,
          backgroundColor: "white",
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
            <ZText style={{ fontSize: 14, fontWeight: "500" }}>
              {item.CustomerContract}
            </ZText>
            <ZText style={{ fontSize: 12, paddingVertical: 5 }}>
              {item.AssignedToMobile}
            </ZText>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <ZText style={{ fontSize: 10 }}>WO#</ZText>
            <ZText style={{ paddingLeft: 10, fontWeight: "500" }}>
              {item.WONo}
            </ZText>
          </View>
        </View>
        <View
          style={{ height: 1, backgroundColor: "lightgray", marginVertical: 5 }}
        />
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 5,
          }}
        >
          <Ionicons name="map-outline" size={13} color={"gray"} />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: "500" }}>
            {item.ScheduledDate}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: "row",
            // alignItems: 'center',
            paddingVertical: 5,
          }}
        >
          <Ionicons
            style={{ marginTop: 5 }}
            name="location-outline"
            size={14}
            color={"gray"}
          />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: "500" }}>
            {item.Location}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 5,
          }}
        >
          <Ionicons name="map-outline" size={13} color={"gray"} />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: "500" }}>
            {item.FaultDescription}
          </ZText>
        </View>
        <TouchableOpacity
          onPress={() => {
            (Zbox.WorkOrder = "RM"),
              props.navigation.navigate("RMHistoryDetails", {
                work_order_item: item,
              });
          }}
          style={{
            marginHorizontal: 15,
            paddingVertical: 10,
            borderRadius: 8,
            borderColor: colors.button,
            borderWidth: 1,
            alignItems: "center",
            marginVertical: 10,
          }}
        >
          <ZText>View Info</ZText>
        </TouchableOpacity>
      </View>
    );
  };

  const renderItemPPM = ({ item }) => {
    return (
      <View
        style={{
          paddingHorizontal: 15,
          paddingVertical: 10,
          marginVertical: 5,
          borderWidth: 1,
          borderColor: colors.borderclr,
          backgroundColor: "white",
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
            <ZText style={{ fontSize: 14, fontWeight: "500" }}>
              {item.CustomerContract}
            </ZText>
            <ZText style={{ fontSize: 12, paddingVertical: 5 }}>
              {item.AssignedToMobile}
            </ZText>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <ZText style={{ fontSize: 10 }}>WO#</ZText>
            <ZText style={{ paddingLeft: 10, fontWeight: "500" }}>
              {item.WONo}
            </ZText>
          </View>
        </View>
        <View
          style={{ height: 1, backgroundColor: "lightgray", marginVertical: 5 }}
        />
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 5,
          }}
        >
          <Ionicons name="map-outline" size={13} color={"gray"} />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: "500" }}>
            {item.ScheduledDate}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: "row",
            // alignItems: 'center',
            paddingVertical: 5,
          }}
        >
          <Ionicons
            style={{ marginTop: 5 }}
            name="location-outline"
            size={14}
            color={"gray"}
          />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: "500" }}>
            {item.Location}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 5,
          }}
        >
          <Ionicons name="map-outline" size={13} color={"gray"} />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: "500" }}>
            {item.FaultDescription}
          </ZText>
        </View>
        <TouchableOpacity
          onPress={() => {
            (Zbox.WorkOrder = "PPM"),
              props.navigation.navigate("WOHistoryDetails", {
                work_order_item: item,
              });
          }}
          style={{
            marginHorizontal: 15,
            paddingVertical: 10,
            borderRadius: 8,
            borderColor: colors.button,
            borderWidth: 1,
            alignItems: "center",
            marginVertical: 10,
          }}
        >
          <ZText>View Info</ZText>
        </TouchableOpacity>
      </View>
    );
  };

  /* Work Order Image */
  const loadWOPhoto = async () => {
    //  setLoadingnew(true)
    //ZCommon.ShowLoading(true)
    const params = {
      WorkOrderId: assetItem.Id,
      PhotoSource: "AS",
    };
    ZConsole("calling WO Photo api");
    const response = await apiPhotoDetails(params);
    if (response && response.Status === "1" && response.Photos[0]?.Photo) {
      var arr = response.Photos[0]?.Photo;
      if (arr) {
        let i = 0;
        arr = arr.map((ele) => {
          i += 1;
          return { ...ele, IsExit: 1, Uri: "", Id: i };
        });

        setrawPhotos(arr);
        //  AssetEditForm.imgList = arr
      }
    }

    ZConsole("calling WO Photo response ", rawPhotos.length);
  };

  const updateObject = (msg) => {
    const newData = [...arrayVerification];
    const index = newData.findIndex((item) => item.title === "Asset Tag");
    if (index !== -1) {
      newData[index] = { ...newData[index], field: result };
      setArrayVerification(newData);
    }

    ZCommon.ShowSnack(msg);
  };

  const OpenScan = () => {
    setScan(true);
    setResult();
  };

  const onSuccess = code => {
    setResult(code);
    setScan(false);

    ZConsole("Asset Code ", code);

    /*  setTimeout(() => {
     //  setshowTagReplace(true)
     
     }, 2000); */

    //return
  };

  const RequestValidationLocation = async () => {
    setShowScanLocation(false);
    callTagReplacement();
  };

  React.useEffect(() => {
    const willFocusSubscription = navigation.addListener("focus", () => {
      ZConsole("refreshing page asset verification submit form");

      const arr = [
        /*  { title: 'Master Community', field: AssetEditForm.community.AreaName },
         { title: 'Sub Community', field: AssetEditForm.building.PropertyName }, */
        { title: "Area", field: AssetEditForm.community.AreaGroupName },
        { title: "Customer", field: AssetEditForm.customer.ClientName },
        { title: "Property", field: AssetEditForm.building.PropertyName },
        { title: "Zone", field: AssetEditForm.zone.ZoneName },
        { title: "Subzone", field: AssetEditForm.subzone.SubZoneName },
        { title: "Baseunit", field: AssetEditForm.baseunit.BaseUnitName },

        {
          title: "Master Category",
          field: AssetEditForm.mastercategory.AssetMasterCategoryName,
        },
        { title: "Category", field: AssetEditForm.category.AssetCategoryName },
        {
          title: "Sub Category",
          field: AssetEditForm.subcatogory.AssetSubCategoryName,
        },

        { title: "OEM", field: AssetEditForm.Oem.Name },
        { title: "Make", field: AssetEditForm.Make.BrandName },
        { title: "Model", field: AssetEditForm.Model.Model },
        { title: "Serial Number", field: AssetEditForm.SerialNumber },
        { title: "MFG Year", field: AssetEditForm.Year },

        {
          title: "Functional Status",
          field: AssetEditForm.FunctionalStatus.NAME,
        },
        {
          title: "Asset Condition",
          field: AssetEditForm.AssetCondition.AssetConditionName,
        },
        /*   { title: "Obsolete", field: AssetEditForm.Obsolete.name }, */

        { title: "Asset Code", field: AssetEditForm.AssetCode },
        { title: "Asset Tag", field: AssetEditForm.AssetBarCode },
        { title: "Asset Name", field: AssetEditForm.Assetname },
        { title: "Notes", field: AssetEditForm.Notes },
      ];

      ZConsole("New Photo Array ", AssetEditForm.imgList.length);

      assetInfo = [
        { title: "Asset Code", field: AssetEditForm.AssetCode },
        { title: "Asset Tag", field: AssetEditForm.AssetBarCode },
        { title: "Asset Name", field: AssetEditForm.Assetname },
      ];

      locationInfo = [
        { title: "Area", field: AssetEditForm.community.AreaGroupName },
        { title: "Customer", field: AssetEditForm.customer.ClientName },
        { title: "Property", field: AssetEditForm.building.PropertyName },
        { title: "Zone", field: AssetEditForm.zone.ZoneName },
        { title: "Subzone", field: AssetEditForm.subzone.SubZoneName },
        { title: "Baseunit", field: AssetEditForm.baseunit.BaseUnitName },
      ];

      categoryInfo = [
        {
          title: "Master Category",
          field: AssetEditForm.mastercategory.AssetMasterCategoryName,
        },
        { title: "Category", field: AssetEditForm.category.AssetCategoryName },
        {
          title: "Sub Category",
          field: AssetEditForm.subcatogory.AssetSubCategoryName,
        },
      ];

      productInfo = [
        { title: "OEM", field: AssetEditForm.Oem.Name },
        { title: "Make", field: AssetEditForm.Make.BrandName },
        { title: "Model", field: AssetEditForm.Model.Model },
        { title: "Serial Number", field: AssetEditForm.SerialNumber },
        { title: "MFG Year", field: AssetEditForm.Year },
      ];

      assetConditioninfo = [
        {
          title: "Functional Status",
          field: AssetEditForm.FunctionalStatus.NAME,
        },
        {
          title: "Asset Condition",
          field: AssetEditForm.AssetCondition.AssetConditionName,
        },
        /*  { title: "Obsolete", field: AssetEditForm.Obsolete.name }, */
      ];

      setArrayVerification(arr);
      setRefresh(!refresh);
    });
    return willFocusSubscription;
  }, [navigation]);

  React.useEffect(() => {
    loadPageData();
  }, []);

  if (!loadedPageData) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "white",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ZText color2="t2">Loading Details . . .</ZText>
      </View>
    );
  }

  return (
    <Provider>
      {!scan && (
        <View style={{ flex: 1, backgroundColor: "white" }}>
          <FlatList
            data={Object.keys(sectionLine)}
            renderItem={renderTitle}
            keyExtractor={(Item, index) => "section_line_" + index}
            horizontal={true}
            contentContainerStyle={{ paddingVertical: 10 }}
          />
          <ScrollView
            keyboardShouldPersistTaps={"handled"}
            ref={refScroll}
            style={styles.container}
          >
            {/*   <SectionHead
              onPress={() => {
                props.navigation.navigate('assetVerifyLocation')
              }}
              title={'Location'}
            /> */}
            {/*  <SectionHead
              onPress={() => {
                props.navigation.navigate("assetVerifyAssetInfo");
              }}
              title={"Asset Info"}
            /> */}
            <SectionHeadJust title={`Asset Info`} />
            <FlatList
              onLayout={(e) =>
                (sectionLine["Asset Info"] = e.nativeEvent.layout.y)
              }
              data={assetInfo}
              renderItem={renderVerify}
              keyExtractor={(Item, index) => "AssetInfo_Item" + index}
              ItemSeparatorComponent={Seperaterline}
            />

            <SectionHeadJust title={`Location`} />

            <FlatList
              onLayout={(e) => (sectionLine.Location = e.nativeEvent.layout.y)}
              data={locationList}
              renderItem={renderVerify}
              keyExtractor={(Item, index) => "Location_Item" + index}
              ItemSeparatorComponent={Seperaterline}
            />

            <SectionHead
              onPress={() => {
                props.navigation.navigate("assetVerifyCategory");
              }}
              title={"Categorization"}
            />

            <FlatList
              onLayout={(e) =>
                (sectionLine.Categorization = e.nativeEvent.layout.y)
              }
              data={categoryInfo}
              renderItem={renderVerify}
              keyExtractor={(Item, index) => "Categorization_item" + index}
              ItemSeparatorComponent={Seperaterline}
            />

            <SectionHead
              onPress={() => {
                props.navigation.navigate("assetVerifyProductDetails");
              }}
              title={"Product Details"}
            />
            <FlatList
              onLayout={(e) =>
                (sectionLine["Product Details"] = e.nativeEvent.layout.y)
              }
              data={productInfo}
              renderItem={renderVerify}
              keyExtractor={(Item, index) => "ProductDetails_Item" + index}
              ItemSeparatorComponent={Seperaterline}
            />

            <SectionHead
              onPress={() => {
                props.navigation.navigate("assetVerifyAssetCondition");
              }}
              title={"Asset Condition"}
            />
            <FlatList
              onLayout={(e) =>
                (sectionLine["Asset Condition"] = e.nativeEvent.layout.y)
              }
              data={assetConditioninfo}
              renderItem={renderVerify}
              keyExtractor={(Item, index) => "AssetCondition_Item" + index}
              ItemSeparatorComponent={Seperaterline}
            />
            <Seperaterline />
            <View
              style={{
                paddingHorizontal: 15,
                // marginTop: 10,
                flexDirection: "row",
              }}
            >
              <View style={{ flex: 1 }}>
                <ZText
                  style={{ color: "#707070", fontSize: 13, fontWeight: "500" }}
                >
                  Notes
                </ZText>
                <ZText
                  bold
                  style={{
                    fontSize: 13,
                    marginTop: 5,
                    color: "#202020",
                  }}
                >
                  {AssetEditForm.Notes}
                </ZText>
              </View>

              <View>
                <TouchableOpacity
                  style={{}}
                  onPress={() => {
                    props.navigation.navigate("assetVerifyAssetInfo");
                  }}
                >
                  <ZText color={colors.button}>Edit</ZText>
                </TouchableOpacity>
              </View>
            </View>
            <SectionHead
              onPress={() => {
                props.navigation.navigate("assetVerifyPhotos");
              }}
              title={`Photos`}
            />

            <FlatList
              onLayout={(e) => (sectionLine.Photos = e.nativeEvent.layout.y)}
              data={rawPhotos}
              renderItem={renderImageItem}
              numColumns={5}
              keyExtractor={(item) => item.DocumentFileName}
            />

            {AssetEditForm.imgList.length > 0 ? (
              <>
                <SectionHeadJust title={`Newly Added Photos`} />
                <Photos />
              </>
            ) : null}

            {/*   <SectionHeadJust
              title={`Attachement`}
            /> */}
            <View
              onLayout={(e) =>
                (sectionLine.Attachment = e.nativeEvent.layout.y)
              }
            >
              <List.AccordionGroup>
                <List.Accordion
                  title={`Attachment (${rawData?.length || 0})`}
                  titleStyle={
                    rmExpanded ? styles.selectedTitle : styles.normalTitle
                  }
                  style={styles.accordion}
                  id={"1"}
                >
                  <FlatList
                    data={rawData}
                    renderItem={renderAttachment}
                    keyExtractor={(item, index) => "" + index}
                    style={{ paddingHorizontal: 10 }}
                  />
                </List.Accordion>
              </List.AccordionGroup>
            </View>

            {isEdit === "2" ? (
              <>
                <SectionHeadJust title={`Workorders History`} />

                <List.AccordionGroup title={"Workorders"}>
                  <List.Accordion
                    title={`RM History (${listRmHistory?.length || 0})`}
                    titleStyle={
                      rmExpanded ? styles.selectedTitle : styles.normalTitle
                    }
                    style={styles.accordion}
                    id={"1"}
                  >
                    <FlatList
                      data={listRmHistory}
                      renderItem={renderItemRM}
                      keyExtractor={(item, index) => "" + index}
                      style={{ paddingHorizontal: 10 }}
                    />
                  </List.Accordion>

                  <List.Accordion
                    title={`PPM History (${listPpmHistory?.length || 0})`}
                    titleStyle={
                      ppmExpanded ? styles.selectedTitle : styles.normalTitle
                    }
                    style={styles.accordion}
                    id={"2"}
                  >
                    <FlatList
                      data={listPpmHistory}
                      renderItem={renderItemPPM}
                      keyExtractor={(item, index) => "" + index}
                      style={{ paddingHorizontal: 5 }}
                    />
                  </List.Accordion>
                </List.AccordionGroup>
              </>
            ) : null}
          </ScrollView>
          <View style={{ paddingBottom: insets.bottom }}>
            {isEdit === "1" ? (
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                {tapReplace ? (
                  <TouchableOpacity
                    onPress={() => setShowScanLocation(true)}
                    style={{
                      alignItems: "center",
                      borderColor: colors.button,
                      borderWidth: 2,
                      flex: 1,
                      paddingHorizontal: 20,
                      paddingVertical: 8,
                      // marginVertical: 10,
                    }}
                  >
                    <ZText style={{ color: colors.button }}>
                      Tag Replacement
                    </ZText>
                  </TouchableOpacity>
                ) : null}

                <TouchableOpacity
                  onPress={() => SubmitAddNewAssetForm()}
                  style={{
                    alignItems: "center",
                    backgroundColor: colors.button,
                    flex: 1,
                    paddingHorizontal: 20,
                    paddingVertical: 10,
                    // marginVertical: 10,
                  }}
                >
                  <ZText style={{ color: "white" }}>Submit Form</ZText>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
          {/*   <TouchableOpacity
            onPress={() => SubmitAddNewAssetForm()}
            style={{
              //  flexDirection: 'row',
              alignItems: 'center',
              //  backgroundColor: isEdit ? 'white' : colors.button,
              backgroundColor: colors.button,
              // alignSelf: 'center',
              // borderRadius: 30,
              paddingHorizontal: 20,
              paddingVertical: 10,
              marginVertical: 10,
            }}
          >
           
            <ZText style={{ color: 'white', paddingLeft: 10 }}>
              Submit Form
            </ZText>
          </TouchableOpacity> */}

          <Portal>
            {/* Scan Location Option */}

            <Modal
              style={{ justifyContent: "flex-end" }}
              visible={showScanLocation}
            >
              <TouchableOpacity
                style={{
                  alignItems: "flex-end",
                  marginBottom: 15,
                  marginRight: 15,
                }}
                onPress={() => setShowScanLocation(!showScanLocation)}
              >
                <Ionicons name="close-circle" size={25} color={"white"} />
              </TouchableOpacity>
              <View
                style={{
                  backgroundColor: "white",
                  paddingVertical: 20,
                  paddingHorizontal: 5,
                  borderTopRightRadius: 20,
                  borderTopLeftRadius: 20,
                }}
              >
                <View
                  style={{
                    marginVertical: 10,
                    justifyContent: "center",
                    alignItems: "center",
                    paddingBottom: 10,
                  }}
                >
                  {/*   <Image
        //source={fromScan === 'Asset Code' ? icAssetVerification : icBaseVerification}
        source={icBaseVerification}
        style={{
          width: 50, height: 50,
          tintColor: colors.iconcolor
        }} /> */}

                  <ZText
                    style={{ fontSize: 18, fontWeight: "600", marginTop: 5 }}
                  >
                    Please enter a new QR / Barcode to replace the Asset Tag
                  </ZText>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingHorizontal: 15,
                  }}
                >
                  <ZText style={{ fontSize: 16, fontWeight: "600" }}>
                    Asset Tag Code
                  </ZText>
                  <TouchableOpacity
                    onPress={() => {
                      OpenScan();
                    }}
                    style={{ flexDirection: "row", alignItems: "center" }}
                  >
                    <Ionicons
                      name="barcode-outline"
                      size={25}
                      color={colors.button}
                    />
                    <ZText style={{ color: colors.button, paddingLeft: 5 }}>
                      Direct Scan
                    </ZText>
                  </TouchableOpacity>
                </View>
                <TextInput
                  style={{
                    borderWidth: 1,
                    borderColor: "lightgray",
                    paddingVertical: 10,
                    paddingHorizontal: 10,
                    backgroundColor: colors.textbackgroundclr,
                    color: colors.black,
                    marginHorizontal: 15,
                    borderRadius: 5,
                    marginVertical: 10,
                    fontFamily: Config.font.regular,
                  }}
                  placeholder={"Enter Code"}
                  placeholderTextColor={"gray"}
                  onChangeText={setResult}
                  value={result}
                />
                {/*   {isEdit === "3" ? (
                  <View style={{marginHorizontal:10}}>
                    <ZFormField
                      label={"Reason"}
                      mandatory={true}
                      mt={Config.formField.mt}
                      valueField={
                        <Dropdown
                          disable={true}
                          selectedTextStyle={{
                            color: colors.black,
                            fontFamily: Config.font.regular,
                          }}
                          style={styles.dropdown}
                          search
                          inputSearchStyle={{
                            color: colors.text1,
                            fontFamily: Config.font.regular,
                          }}
                          placeholderStyle={styles.placeholderStyles}
                          itemTextStyle={{
                            color: colors.black,
                            fontFamily: Config.font.regular,
                          }}
                          searchPlaceholder="Search..."
                          labelField="ac"
                          searchField="cz"
                          valueField="cc"
                          placeholder={"Reason"}
                          data={reason}
                          value={selectReason}
                          onChange={(item) => {
                            setSelectReason(item);
                          }}
                        />
                      }
                    /> 
                   
                    <ZFldTextBox
                      mt={5}
                      label={"Remark"}
                      mandatory={true}
                      onChangeText={setRemark}
                      placeholder={"Remark"}
                      value={remark}
                      style={{
                        backgroundColor: colors.textbackgroundclr,
                        color: colors.text1,
                      }}
                    />
                  </View>
                ) : null} */}
                <View
                  style={{
                    height: 1,
                    backgroundColor: "lightgray",
                    marginVertical: 5,
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                />

                <View
                  style={{
                    flexDirection: "row",
                    //alignItems: 'center',
                    justifyContent: "space-between",
                    paddingVertical: 10,
                    marginHorizontal: 10,
                  }}
                >
                  <ZAppButton2
                    style={{ width: "45%" }}
                    caption={"Cancel"}
                    onPress={() => {
                      setShowScanLocation(false), setResult();
                    }}
                  />

                  <ZAppButton
                    style={{ width: "45%" }}
                    caption={"Submit"}
                    onPress={() => RequestValidationLocation()}
                  />
                </View>
              </View>
            </Modal>

            <Modal style={{ justifyContent: "flex-end" }} visible={showedit}>
              <TouchableOpacity
                style={{
                  alignItems: "flex-end",
                  marginBottom: 15,
                  marginRight: 15,
                }}
                onPress={() => setShowEdit(!showedit)}
              >
                <Ionicons name="close-circle" size={25} color={"white"} />
              </TouchableOpacity>
              <View
                style={{
                  backgroundColor: "white",
                  paddingVertical: 20,
                  paddingHorizontal: 15,
                  borderTopLeftRadius: 20,
                  borderTopRightRadius: 20,
                  // marginHorizontal: 20,
                  //  alignItems:'center'
                }}
              >
                <ZText style={{ fontSize: 18, fontWeight: "bold" }}>
                  Edit Details
                </ZText>
                <FlatList
                  data={Object.keys(sectionLine)}
                  renderItem={renderItem}
                  keyExtractor={(Item, index) => "EditPopup_Item" + index}
                  ItemSeparatorComponent={Seperaterline}
                />
              </View>
            </Modal>

            {/* Asset Tag Replacement */}
            <Modal
              style={{ justifyContent: "flex-end" }}
              visible={showTagReplace}
            >
              <TouchableOpacity
                style={{
                  alignItems: "flex-end",
                  marginBottom: 15,
                  marginRight: 15,
                }}
                onPress={() => setshowTagReplace(!showTagReplace)}
              >
                <Ionicons name="close-circle" size={25} color={"white"} />
              </TouchableOpacity>
              <View
                style={{
                  backgroundColor: "white",
                  paddingVertical: 20,
                  paddingHorizontal: 15,
                  borderTopLeftRadius: 20,
                  borderTopRightRadius: 20,
                  // marginHorizontal: 20,
                  //  alignItems:'center'
                }}
              >
                <ZText style={{ fontSize: 20 }}>
                  Do you want to replace with new Asset Tag ?
                </ZText>

                <ZText
                  style={{
                    fontSize: 18,
                    //  fontWeight: 'bold',
                    marginVertical: 10,
                  }}
                >
                  {result}
                </ZText>

                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "center",
                    marginVertical: 10,
                  }}
                >
                  <ZAppButton
                    style={{ marginHorizontal: 15, paddingHorizontal: 15 }}
                    caption={"No"}
                    onPress={() => {
                      setshowTagReplace(!showTagReplace), setResult();
                    }}
                  />
                  <ZAppButton
                    style={{ marginHorizontal: 15, paddingHorizontal: 15 }}
                    caption={"Yes"}
                    onPress={() => {
                      // updateObject()
                      setshowTagReplace(false);
                      callTagReplacement();
                    }}
                  />
                </View>
              </View>
            </Modal>
          </Portal>
        </View>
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
  container: {
    flexGrow: 1,
    backgroundColor: colors.mainBackground,
    //paddingHorizontal: 15,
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
  dropdown: {
    // marginVertical: 3,
    height: 45,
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
});
