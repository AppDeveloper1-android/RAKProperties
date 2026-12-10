import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { FAB, Modal, Portal, Provider } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import {
  SectionTitle,
  ZAppButton,
  ZAppButton2,
  ZFormField,
  ZFldTextBox,
  SeperatorLine,
  ZFldTextBox2,
} from "@/Components/appComps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Dropdown } from "react-native-element-dropdown";
import {
  apiGetOEMs,
  apiGetBrandss,
  apiGetModels,
  apiGetAssetMasterCategory,
  apiGetAssetCategory,
  apiGetAssetSubCategory,
  apiPhotoDetails,
  apiUpdateAsset,
  apiGetReasonForAssetReplacement,
  apiTagReplacementFMD,
  apiGetAssetDetails,
  apiAssetDecommissionSave,
} from "@/Services/getDBData";

import {
  checkValidString,
  isNullOrEmpty,
  ZCommon,
  ZConsole,
} from "@/Services/zFunctions";
import moment from "moment";
import Zbox from "@/Config/Zbox";

let cityid = 1;
const sectionListww = {
  Location: 0,
  Categorization: 0,
  "Product Details": 0,
  "Asset Condition": 0,
  "Asset Info": 0,
  Photos: 0,
};

const sectionList = {
  "Asset Info": 0,
  Location: 0,
  Categorization: 0,
  "Manufacturer Details": 0,
  "Asset Condition": 0,
  // Notes: 0,
  Photos: 0,
  //  Attachment: 0,
};

let assetInfo = [],
  locationInfo = [],
  categoryInfo = [],
  productInfo = [],
  assetConditioninfo = [];

export default ViewAssetDetailsBaseUnit = (props) => {
  const { isEdit } = props.route?.params;
  const { asset_items } = props.route?.params;
  const { navigation } = props;
  const refScroll = React.useRef();
  const [open, setOpen] = React.useState(false);
  const [selectTitle, setSelectTitle] = React.useState({ name: "" });
  const [showedit, setShowEdit] = React.useState(false);
  const insets = useSafeAreaInsets();
  /* Asset Tag Replacement  */

  const [showScanLocation, setShowScanLocation] = useState(false);

  const [assetCode, setAssetCode] = useState("");
  const [assetColor, setAssetColor] = useState("lightgray");
  const [enableVerify, setEnableverify] = useState(false);

  const [enableSubmitForm, setEnableSubmitForm] = useState(false);

  const [remark, setRemark] = useState("");
  const [selectReason, setSelectReason] = useState({});
  const [reason, setReason] = useState([]);

  const [locationList, setLocationList] = useState([]);
  const [showDispose, setShowDispose] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [addNotes, setAddNotes] = useState("");
  const [scrap, setScrap] = useState("");

  const [rawPhotos, setrawPhotos] = useState([]);
  const title = [
    { name: "Location", onPress: null },
    {
      name: "Categorization",
      onPress: () => props.navigation.navigate("Editcategory"),
    },
    { name: "Product Details", onPress: null },
    { name: "Asset Condition", onPress: null },
    { name: "Asset Info", onPress: null },
    { name: "Photos", onPress: null },
  ];

  const arrayVerification = [
    { title: "Area", field: asset_items.AssetMasterCategoryName },
    /*  { title: 'Property', field: asset_items.PropertyName }, */
    { title: "Zone", field: asset_items.ZoneName },
    { title: "Sub Zone", field: asset_items.SubZoneName },
    { title: "Base Unit", field: asset_items.BaseUnitName },
    { title: "Master Category", field: asset_items.AssetMasterCategoryName },
    { title: "Category", field: asset_items.AssetCategoryName },
    { title: "Sub Category", field: asset_items.AssetSubCategoryName },
    { title: "OEM", field: asset_items.OEM },
    { title: "Make", field: asset_items.make },
    { title: "Model", field: asset_items.Model },
    { title: "Serial Number", field: asset_items.SerialNo },
    { title: "MFG Year", field: asset_items.ManufacturingYear },
    { title: "Functional Status", field: asset_items.FunctionalStatusName },
    { title: "Asset Condition", field: asset_items.AssetConditionName },
    /*   { title: "Obsolete", field: "Yes" }, */
    { title: "Asset Code", field: asset_items.AssetCode },
    { title: "Asset Tag", field: asset_items.AssetBarCode },
    { title: "Asset Name", field: asset_items.AssetName },
    { title: "Notes", field: asset_items.Notes },
  ];

  /*  */

  const [showEditAsset, setshowEditAsset] = useState(false);
  const [oemList, setOemList] = useState([]);
  const [selectOemList, setSelectOemList] = useState(null);
  const [makeList, setMakeList] = useState([]);
  const [selectMake, setSelectMake] = useState(null);
  const [modelList, setModelList] = useState([]);
  const [selectModel, setSelectModel] = useState(null);
  const [completeRemarks, setCompleteRemarks] = useState("");

  const [masterCategory, setMasterCategory] = useState([]);
  const [selectMasterCategory, setSelectMasterCategory] = useState(null);
  const [assetCategory, setAssetCategory] = useState([]);
  const [selectAssetCategory, setSelectAssetCategory] = useState(null);
  const [assetSubCategory, setAssetSubCategory] = useState([]);
  const [selectAssetSubCategory, setSelectAssetSubCategory] = useState(null);

  const LoadOemList = async () => {
    setOemList([]);
    const params = {};
    const response = await apiGetOEMs(params);
    if (
      response &&
      response.Message === "Success" &&
      response.OEMs[0].OEM?.length
    ) {
      const arr = response.OEMs[0].OEM;
      ZConsole("load", arr);
      setOemList(arr);
    }
  };

  const LoadMakeList = async (id) => {
    const params = {
      OEM: id,
    };
    ZConsole("param", params);
    const response = await apiGetBrandss(params);
    if (
      response &&
      response.Message === "Success" &&
      response.Brands[0].BrandList?.length
    ) {
      const arr = response.Brands[0].BrandList;
      ZConsole("load", arr);
      setMakeList(arr);
    } else {
      ZCommon.ShowSnack("No Data for Make");
    }
  };

  const LoadModelList = async (id) => {
    const params = {
      Brand: id,
    };
    ZConsole("param", params);
    const response = await apiGetModels(params);
    if (response && response.Models[0]?.Model?.length) {
      const arr = response.Models[0].Model;
      ZConsole("load", arr);
      setModelList(arr);
    } else {
      ZCommon.ShowSnack("No Data for Model");
    }
  };

  const LoadMasterCategory = async () => {
    setMasterCategory([]);
    const params = {
      CityId: cityid,
    };
    const response = await apiGetAssetMasterCategory(params);
    if (
      response &&
      response.Message === "Success" &&
      response.AssetMCs[0]?.AssetMC?.length
    ) {
      const arr = response.AssetMCs[0].AssetMC;
      ZConsole("load", arr);
      setMasterCategory(arr);
    }
  };

  const LoadAssetCategory = async (id) => {
    const params = {
      AssetMasterCategoryId: id,
    };
    const response = await apiGetAssetCategory(params);
    if (
      response &&
      response.Message === "Success" &&
      response.AssetCategories[0]?.AssetCategory?.length
    ) {
      const arr = response.AssetCategories[0].AssetCategory;
      ZConsole("load", arr);
      setAssetCategory(arr);
    }
  };

  const LoadAssetSubCategory = async (id) => {
    const params = {
      AssetCategoryID: id,
    };
    const response = await apiGetAssetSubCategory(params);
    if (
      response &&
      response.Message === "Success" &&
      response.AssetSubCategories[0]?.AssetSubCategory?.length
    ) {
      const arr = response.AssetSubCategories[0].AssetSubCategory;
      ZConsole("load", arr);
      setAssetSubCategory(arr);
    }
  };

  const validation = async (item) => {
    ZConsole("Asset Item ");

    if (selectMasterCategory.length === 0) {
      ZCommon.ShowSnack("Please select the appropriate Asset Master Category");
      return;
    }

    if (selectAssetCategory.length === 0) {
      ZCommon.ShowSnack("Please select the appropriate Asset Category");
      return;
    }
    if (selectAssetSubCategory.length === 0) {
      ZCommon.ShowSnack("Please select the appropriate Asset Sub Category");
      return;
    }

    const params = {
      Id: item.Id,
      AssetCode: item.AssetCode,
      AssetName: item.AssetName,
      AssetSubCategoryId: selectAssetSubCategory.Id,
      BaseUnitId: item.BaseUnitId,
      BrandId: selectMake ? selectMake.Id : "0",
      ModelId: selectModel ? selectModel.Id : "0",
      OEMId: selectOemList ? selectOemList.Id : "0",
      Brand: selectMake ? selectMake.Id : "0",
      Model: selectModel ? selectModel.Model : "",
      OEMDetailId: selectOemList ? selectOemList.Id : "0",
      SerialNo: "",
      IsHired: "false",
      WarrentyEndDate: moment().format("yyyy-MM-DD"),
      AssetBarCode: item.AssetCode,
      ThirdPartyAssetCode: item.ThirdPartyAssetCode,
      AssetCrticality: "false",
      ManufacturingYear: "",
      IsEssentialServiceAsset: "false",
      FunctionalStatusId: item.FunctionalStatusId,
      AssetConditionId: item.AssetConditionId,
      Notes: !isNullOrEmpty(item.Notes)
        ? item.Notes.replace(/\n/g, " ")
        : item.Notes,
      //Obsolete: item.Obsolete,
      Obsolete: "false",
    };
    ZCommon.ShowLoading(true);
    ZConsole("Updated Asset ", params);

    const response = await apiUpdateAsset(params);
    /* {
  "AssetUpdate": {
    "Status": "true"
  },
  "Error": null,
  "Message": "Success",
  "Status": "1"
} */
    ZConsole("Updated Asset response ", response);
    if (response && response?.AssetUpdate?.Status === "true") {
      setSelectOemList("");
      setSelectMake("");
      setSelectModel("");
      setSelectMasterCategory("");
      setSelectAssetCategory("");
      setSelectAssetSubCategory("");
      ZCommon.ShowSnack("Asset details updated successfully");
      setshowEditAsset(false);
      props.navigation.pop();
    }

    ZCommon.ShowLoading(false);
  };

  const renderTitle = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          refScroll.current.scrollTo({
            x: 0,
            y: sectionList[item] - 20,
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

  const Seperaterline = () => {
    return (
      <View
        style={{
          height: 1,
          backgroundColor: "lightgray",
          marginTop: 10,
          marginHorizontal: -15,
        }}
      />
    );
  };

  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={item.onPress}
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
              //  color: colors.text1
            }
          }
        >
          {item.name}
        </ZText>
        <Ionicons name="chevron-forward-outline" size={20} color={"gray"} />
      </TouchableOpacity>
    );
  };

  const Photos = () => {
    return (
      <View style={{ padding: 10 }}>
        <ZText
          style={{
            marginLeft: 10,
            // color: colors.black,
            fontWeight: "600",
            fontSize: 16,
          }}
        >
          Photos (6)
        </ZText>

        <View
          style={{
            flexDirection: "row",
            marginVertical: 10,
            marginHorizontal: 10,
            flexWrap: "wrap",
          }}
        >
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
            }}
            source={require("@/Assets/Images/photo3.png")}
          />
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
              marginHorizontal: 15,
            }}
            source={require("@/Assets/Images/photo3.png")}
          />
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
            }}
            source={require("@/Assets/Images/photo3.png")}
          />
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
              marginHorizontal: 15,
            }}
            source={require("@/Assets/Images/photo3.png")}
          />
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
              marginVertical: 10,
            }}
            source={require("@/Assets/Images/photo3.png")}
          />
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
              marginHorizontal: 15,
              marginVertical: 10,
            }}
            source={require("@/Assets/Images/photo3.png")}
          />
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

  /* Asset Image */
  const loadWOPhoto = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: asset_items.Id,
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
      }
    }

    ZCommon.ShowLoading(false);
  };

  /*  */
  const loadReplacementReason = async (Id) => {
    const params = {};
    const response = await apiGetReasonForAssetReplacement(params);
    ZConsole("res1", response);

    if (response && response?.ReasonForAssetReplacement?.length) {
      setReason(response.ReasonForAssetReplacement);
    }
  };

  const RequestValidationLocation = async () => {
    if (!checkValidString(assetCode)) {
      ZCommon.ShowSnack("Please fill New Asset Tag Code !");
      return;
    }
    if (!selectReason.Id) {
      ZCommon.ShowSnack("Please select Reason !");
      return;
    }

    if (!remark) {
      ZCommon.ShowSnack("Please enter Remark !");
      return;
    }

    setShowScanLocation(false);
    callTagReplacement();
  };

  const callTagReplacement = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: assetCode,
      AssetId: asset_items.Id,
      ReasonId: selectReason.Id,
      Remarks: remark,
    };

    ZConsole("Asset Updated", params);

    const response = await apiTagReplacementFMD(params);
    ZConsole("Asset Updated response", JSON.stringify(response));
    if (response.Status === "1") {
      //response.AssetTagReplacement[0].AssetId
      updateObject(response.Message);
    } else {
      ZCommon.ShowSnack(response.Message);
    }

    ZCommon.ShowLoading(false);
  };

  const updateObject = (msg) => {
    const newData = [...arrayVerification];
    const index = newData.findIndex((item) => item.title === "Asset Tag");
    if (index !== -1) {
      newData[index] = { ...newData[index], field: assetCode };

      ZConsole("Updated Asset ", newData);

      props.navigation.pop();
      //   setArrayVerification(newData);
    }
    props.navigation.pop();
    ZCommon.ShowSnack(msg);
  };

  const DisposeValidation = () => {
    if (!selectReason.Id) {
      ZCommon.ShowSnack("Please select Reason !");
      return;
    } else if (!remark) {
      ZCommon.ShowSnack("Please enter Remark !");
      return;
    } /* else if (!scrap) {
        ZCommon.ShowSnack("Please enter salvage/scrap value !");
        return;
      } */

    AssetdisposeSubmit();
  };

  const handleRemarks = (text) => {
    const filtered = text.replace(Config.IsTextInputRegex, "");
    setRemark(filtered);
  };

  const AssetdisposeSubmit = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      Id: 0,
      AssetId: asset_items.Id,
      Notes: remark,
      ReasonId: selectReason.Id,
      salvageValue: scrap,
      StatusId: 3,
      AuditTrialId: 0,
      ExistingAssetId: "0",
      NextApproverId: "0",
    };
    const response = await apiAssetDecommissionSave(params);
    ZConsole("res1", response);

    if (response && response.Status === "1") {
      setShowDispose(false);
      props.navigation.pop();
      ZCommon.ShowSnack("Disposal request submitted");
    } else {
      setRemark("");
      setScrap("");
      setSelectReason({});
      ZCommon.ShowSnack("Invalid asset. Unable to dispose the Asset.");
    }

    ZCommon.ShowLoading(false);
  };

  /* ---- */
  const PageDate = async () => {
    assetInfo = [
      { title: "Asset Code", field: asset_items.AssetCode },
      { title: "Asset Tag", field: asset_items.AssetBarCode },
      { title: "Asset Name", field: asset_items.AssetName },
    ];

    locationInfo = [
      { title: "Client", field: asset_items.ClientName },
      {
        title: "Client Contract / Facility",
        field: asset_items.ContractName,
      },
      {
        title: "Asset Placement Level",
        field: asset_items.LocationTypeDescription,
      },
      { title: "Property", field: asset_items.PropertyName },
     // { title: "Zone Group", field: asset_items.ZoneGroupName },
      { title: "Zone", field: asset_items.ZoneName },
      { title: "Subzone", field: asset_items.SubZoneName },
      { title: "Baseunit", field: asset_items.BaseUnitName },
      { title: "Subunit", field: asset_items.SubBaseUnitName },
    ];
    let all_arr = [];

    let level = asset_items.LocationTypeId;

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
    }

    setLocationList(all_arr);

    categoryInfo = [
      {
        title: "Asset Class",
        field: asset_items.AssetClassName,
      },
      {
        title: "Master Category",
        field: asset_items.AssetMasterCategoryName,
      },
      { title: "Category", field: asset_items.AssetCategoryName },
      {
        title: "Sub Category",
        field: asset_items.AssetSubCategoryName,
      },
      {
        title: "Capacity",
        field: asset_items?.Capacity + " " + asset_items?.CapacityUnit,
      },
    ];

    productInfo = [
      { title: "OEM", field: asset_items.OEM },
      { title: "Make", field: asset_items.make },
      { title: "Model", field: asset_items.Model },
      { title: "Serial Number", field: asset_items?.SerialNo },
      { title: "Year of Manufacturing", field: asset_items.Year },
      { title: "Warranty Till", field: asset_items.WarrantyTill },
    ];
    assetConditioninfo = [
      {
        title: "Functional Status",
        field: asset_items.FuncionalStatusName,
      },
      {
        title: "Asset Condition",
        field: asset_items.AssetConditionName,
      },
      /*  { title: "Obsolete", field: asset_items.Obsolete }, */
      { title: "Notes", field: asset_items.Notes },
    ];

    if (asset_items.OEM) {
      setSelectOemList({
        ContactPerson: "",
        Email: "",
        Id: asset_items.OEMDetailId,
        Mobile: "",
        Name: asset_items.OEM,
        OfficeTel: "",
      });

      setMakeList([
        {
          BrandName: asset_items.make,
          Id: asset_items.Brand,
        },
      ]);
      setSelectMake({
        BrandName: asset_items.make,
        Id: asset_items.Brand,
      });

      setModelList([
        {
          BrandsId: asset_items.Brand,
          Id: asset_items.ModelId,
          Model: asset_items.Model,
          OEMId: asset_items.OEMDetailId,
        },
      ]);
      setSelectModel({
        BrandsId: asset_items.Brand,
        Id: asset_items.ModelId,
        Model: asset_items.Model,
        OEMId: asset_items.OEMDetailId,
      });
    }

    setSelectMasterCategory({
      AssetMasterCategoryName: asset_items.AssetMasterCategoryName,
      Id: asset_items.AssetMasterCategoryid,
    });

    setAssetCategory([
      {
        AssetCategoryName: asset_items.AssetCategoryName,
        Id: asset_items.AssetCategoryid,
      },
    ]);
    setSelectAssetCategory({
      AssetCategoryName: asset_items.AssetCategoryName,
      Id: asset_items.AssetCategoryid,
    });

    setAssetSubCategory([
      {
        AssetSubCategoryName: asset_items.AssetSubCategoryName,
        Id: asset_items.AssetSubCategoryid,
      },
    ]);

    setSelectAssetSubCategory({
      AssetSubCategoryName: asset_items.AssetSubCategoryName,
      Id: asset_items.AssetSubCategoryid,
    });

    await loadWOPhoto();
    await LoadOemList();
    await LoadMasterCategory();
    await loadReplacementReason();
  };

  const CheckAssetCode = async (code) => {
    const params = {
      AssetCode: code,
      TypeId: "1",
    };

    const response = await apiGetAssetDetails(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      //  assetBorderColor = "red";
      setAssetColor("red");
      setEnableverify(false);
    } else {
      setEnableverify(true);
      setAssetColor("green");
    }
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

    setScrap(cleanedText);
  };

  React.useEffect(() => {
    if (assetCode.length >= Config.DuplicateAssetVerifyLength) {
      const timeoutId = setTimeout(() => {
        CheckAssetCode(assetCode.trim());
      }, 500); // Adding a debounce of 500ms

      return () => clearTimeout(timeoutId);
    } else {
      setEnableverify(false);
      setAssetColor("lightgray");
    }
  }, [assetCode]);
  useEffect(() => {
    PageDate();
  }, []);

  return (
    <Provider>
      <View style={{ flex: 1, backgroundColor: colors.white }}>
        <FlatList
          data={Object.keys(sectionList)}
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
          <SectionTitle style={styles.sectionTitle} title={"Asset Info"} />
          <FlatList
            onLayout={(event) =>
              (sectionList["Asset Info"] = event.nativeEvent.layout.y)
            }
            data={assetInfo}
            renderItem={renderVerify}
            keyExtractor={(Item, index) => "AssetInfo_Item" + index}
            ItemSeparatorComponent={Seperaterline}
            contentContainerStyle={{ flexGrow: 0 }}
          />

          <SectionTitle style={styles.sectionTitle} title={"Location"} />
          <FlatList
            onLayout={(event) =>
              (sectionList.Location = event.nativeEvent.layout.y)
            }
            l̥
            data={locationList}
            renderItem={renderVerify}
            keyExtractor={(Item, index) => "Location_Item" + index}
            ItemSeparatorComponent={Seperaterline}
            contentContainerStyle={{ flexGrow: 0 }}
          />

          <SectionTitle style={styles.sectionTitle} title={"Categorization"} />
          <FlatList
            onLayout={(event) =>
              (sectionList.Categorization = event.nativeEvent.layout.y)
            }
            data={categoryInfo}
            renderItem={renderVerify}
            keyExtractor={(Item, index) => "Categorization_item" + index}
            ItemSeparatorComponent={Seperaterline}
            contentContainerStyle={{ flexGrow: 0 }}
          />

          <SectionTitle
            style={styles.sectionTitle}
            title={"Manufacturer Details"}
          />
          <FlatList
            onLayout={(event) =>
              (sectionList["Manufacturer Details"] = event.nativeEvent.layout.y)
            }
            data={productInfo}
            renderItem={renderVerify}
            keyExtractor={(Item, index) => "ProductDetails_Item" + index}
            ItemSeparatorComponent={Seperaterline}
            contentContainerStyle={{ flexGrow: 0 }}
          />
          <SectionTitle style={styles.sectionTitle} title={"Asset Condition"} />
          <FlatList
            onLayout={(event) =>
              (sectionList["Asset Condition"] = event.nativeEvent.layout.y)
            }
            data={assetConditioninfo}
            renderItem={renderVerify}
            keyExtractor={(Item, index) => "AssetCondition_Item" + index}
            ItemSeparatorComponent={Seperaterline}
            contentContainerStyle={{ flexGrow: 0 }}
          />

          {/*  <Photos /> */}

          <View style={{ paddingHorizontal: 5, paddingVertical: 10 }}>
            <ZText
              style={{
                marginLeft: 10,
                fontWeight: "600",
                fontSize: 16,
              }}
            >
              {`Photos (${rawPhotos?.length || 0})`}
            </ZText>
            <FlatList
              onLayout={(event) =>
                (sectionList["Photos"] = event.nativeEvent.layout.y)
              }
              data={rawPhotos}
              renderItem={renderImageItem}
              numColumns={5}
              keyExtractor={(item) => item.DocumentFileName}
            />
          </View>
        </ScrollView>

        {Config.CompanyType === "FMD" ? (
          <FAB.Group
            open={open}
            icon={open ? "close" : "plus"}
            actions={[
              {
                icon: "find-replace",
                label: "Tag Replacement",
                color: colors.button,
                onPress: () => setShowScanLocation(true),
              },
              {
                icon: "vector-difference-ab",
                label: "Replacement",
                color: colors.button,
                onPress: () => {
                  props.navigation.navigate("assetReplacement", {
                    assetItem: asset_items,
                  });
                },
              },
              {
                icon: "arrow-right-circle-outline",
                label: "Transfer",
                color: colors.button,
                onPress: () => {
                  props.navigation.navigate("location", {
                    assetItem: asset_items,
                    isForm: 2,
                  });
                },
              },
              {
                icon: "arrow-top-right-bold-box-outline",
                label: "Disposal",
                color: colors.button,
                onPress: () => {
                  setRemark(""),
                    setScrap(""),
                    setSelectReason({}),
                    setShowDispose(!showDispose);
                },
              },
              {
                icon: "square-edit-outline",
                label: "Edit Asset",
                color: colors.button,
                onPress: () => {
                  setshowEditAsset(true);
                },
              },
            ]}
            onStateChange={({ open }) => setOpen(open)}
            style={{
              // This styles the entire FAB group container
              position: "absolute",
              //right: 20,
              //  bottom: 20,
            }}
            color="#fff"
            fabStyle={{
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: colors.button,
              justifyContent: "center",
              alignItems: "center",
            }}
            onPress={() => {
              if (open) {
                // Do something if main FAB is pressed while actions are open
                ZConsole("FAB pressed while actions open");
              }
            }}
          />
        ) : null}

        {Config.CompanyType === "FMC" ? (
          <View style={{ backgroundColor: colors.white }}>
            <SeperatorLine style={{ marginVertical: 10 }} />
            <View style={{ paddingBottom: insets.bottom }}>
              <ZAppButton
                style={{ marginHorizontal: 10 }}
                caption={"Edit Asset"}
                onPress={() => {
                  setshowEditAsset(true);
                }}
              />
            </View>
          </View>
        ) : null}
      </View>
      <Portal>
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
              data={title}
              renderItem={renderItem}
              keyExtractor={(Item, index) => "EditPopup_Item" + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
        </Modal>

        <Modal style={{ justifyContent: "flex-end" }} visible={showEditAsset}>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              paddingHorizontal: 15,
              //  borderTopLeftRadius: 20,
              // borderTopRightRadius: 20,
            }}
          >
            <View style={{ flexDirection: "row" }}>
              <ZText
                style={{
                  //  marginTop: 10,
                  fontWeight: "bold",
                  fontSize: 20,
                  flex: 1,
                }}
              >
                Edit Asset
              </ZText>

              <TouchableOpacity
                style={{
                  alignItems: "flex-end",
                  //  marginBottom: 15,
                  //  marginRight: 15,
                }}
                onPress={() => {
                  setshowEditAsset(!showEditAsset);
                }}
              >
                <Ionicons name="close-circle" size={25} color={colors.button} />
              </TouchableOpacity>
            </View>

            <ScrollView
              contentContainerStyle={{
                flexGrow: 1,
                paddingBottom: 10,
                paddingTop: 10,
              }}
              style={{
                //  height: '80%',
                overflow: "hidden",
                //flexGrow: 1,
                //  backgroundColor: colors.pagebackground,
                //  marginBottom: 10,
                // paddingBottom:10
              }}
            >
              <ZFormField
                mt={5}
                label={"Master Category"}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    //search={masterCategory.length > 5}
                    search={true}
                    data={masterCategory}
                    dropdownPosition="top"
                    labelField="AssetMasterCategoryName"
                    searchField="AssetMasterCategoryName"
                    valueField="Id"
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    placeholder={"Master Category"}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    value={selectMasterCategory}
                    onChange={(item) => {
                      LoadAssetCategory(item.Id);
                      //AddNewAssetForm.mastercategory = item
                      setSelectMasterCategory(item);
                    }}
                  />
                }
              />

              <ZFormField
                mt={5}
                label={"Asset Category"}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    //search={assetCategory.length > 5}
                    search={true}
                    data={assetCategory}
                    dropdownPosition="top"
                    labelField="AssetCategoryName"
                    searchField="AssetCategoryName"
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    valueField="Id"
                    placeholder={"Category"}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    value={selectAssetCategory}
                    onChange={(item) => {
                      LoadAssetSubCategory(item.Id);
                      //AddNewAssetForm.category = item
                      setSelectAssetCategory(item);
                    }}
                  />
                }
              />

              <ZFormField
                mt={5}
                mb={5}
                label={"Sub Category"}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    //  search={assetSubCategory.length > 5}
                    search={true}
                    dropdownPosition="top"
                    data={assetSubCategory}
                    labelField="AssetSubCategoryName"
                    searchField="AssetSubCategoryName"
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    valueField="Id"
                    placeholder={"Sub Category"}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    value={selectAssetSubCategory}
                    onChange={(item) => {
                      //  AddNewAssetForm.subcatogory = item
                      setSelectAssetSubCategory(item);
                    }}
                  />
                }
              />

              <ZFormField
                mt={5}
                label={"OEM"}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    //   search={oemList.length > 5}
                    search={true}
                    data={oemList}
                    labelField="Name"
                    searchField="Name"
                    valueField="Id"
                    placeholder="OEM"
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
                    value={selectOemList}
                    onChange={(item) => {
                      LoadMakeList(item.Id);
                      // AddNewAssetForm.Oem = item
                      setSelectOemList(item);
                    }}
                  />
                }
              />

              <ZFormField
                mt={5}
                label={"Make"}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    ///  search={makeList.length > 5}
                    search={true}
                    data={makeList}
                    labelField="BrandName"
                    searchField="BrandName"
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    valueField="Id"
                    placeholder={"Make"}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    value={selectMake}
                    onChange={(item) => {
                      LoadModelList(item.Id);
                      // AddNewAssetForm.Make = item
                      setSelectMake(item);
                    }}
                  />
                }
              />

              <ZFormField
                mt={5}
                label={"Model"}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    ///  search={modelList.length > 5}
                    search={true}
                    data={modelList}
                    labelField="Model"
                    searchField="Model"
                    valueField="Id"
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    placeholder={"Model"}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    value={selectModel}
                    onChange={(item) => {
                      // AddNewAssetForm.Model = item
                      setSelectModel(item);
                    }}
                  />
                }
              />

              {/*      <TextInput
                  textAlignVertical="top"
                  placeholder={'Write Remarks'}
                  multiline={true}
                  numberOfLines={2}
                  onChangeText={setCompleteRemarks}
                  value={completeRemarks}
                  style={{
                    marginBottom: 20,
                    marginTop: 5,
                    paddingHorizontal: 8,
                    borderWidth: 0.5,
                    borderColor: 'silver',
                    borderRadius: 5,
                    color: colors.black,
                    backgroundColor: colors.textbackgroundclr,
                    height: 80,
                    fontFamily: Config.font.regular,
                  }}
                /> */}
            </ScrollView>
            <ZAppButton
              caption={"Submit"}
              onPress={() => {
                validation(asset_items);
              }}
            />
          </View>
        </Modal>

        {/* Asset Tag Replacement */}
        <Modal
          style={{ justifyContent: "flex-end" }}
          visible={showScanLocation}
        >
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
              <ZText style={{ fontSize: 18, fontWeight: "600", marginTop: 5 }}>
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
                New Asset Tag Code{" "}
                <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText>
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
            <View
              style={{
                flexDirection: "row",
                marginHorizontal: 15,
                marginTop: 5,
              }}
            >
              <View style={{ flex: 1 }}>
                <TextInput
                  style={{
                    height: 45,
                    paddingHorizontal: 8,
                    borderWidth: 0.5,
                    borderColor: "silver",
                    borderRadius: 5,
                    borderColor: assetColor,
                    color: colors.black,
                    backgroundColor: colors.mainBackground,
                    //elevation: 0,
                    fontFamily: Config.font.regular,
                  }}
                  placeholder={"Enter Code"}
                  placeholderTextColor={"gray"}
                  onChangeText={setAssetCode}
                  value={assetCode}
                />
              </View>
              <View
                style={{
                  justifyContent: "center",
                  marginLeft: 10,
                }}
              >
                <TouchableOpacity
                  disabled={true}
                  style={{
                    padding: 5,
                    borderWidth: 1,
                    borderColor: colors.borderclr,
                    backgroundColor:
                      assetColor === "lightgray" ? colors.bgColor : assetColor,
                    borderRadius: 5,
                    height: 45,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons
                    name={
                      assetColor === "green"
                        ? "checkmark-outline"
                        : "close-outline"
                    }
                    size={30}
                    color={colors.white}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={{ marginHorizontal: 15 }}>
              <ZFormField
                mt={5}
                label={"Reason"}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={styles.selectedStyle}
                    style={styles.dropdown}
                    search
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    labelField="Reason"
                    searchField="Reason"
                    valueField="Id"
                    placeholder={"Select Reason"}
                    data={reason}
                    value={selectReason}
                    onChange={(item) => {
                      setSelectReason(item);
                    }}
                  />
                }
              />

              <ZFldTextBox2
                mt={5}
                label={"Remarks"}
                mandatory={true}
                onChangeText={handleRemarks}
                value={remark}
                placeholder={"Enter Remarks"}
                style={{
                  backgroundColor: colors.textbackgroundclr,
                  color: colors.text1,
                }}
              />
            </View>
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
                  setShowScanLocation(false),
                    setAssetCode(""),
                    setSelectReason({}),
                    setRemark("");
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

        {/* Asset Disposal */}
        <Modal style={{ justifyContent: "flex-end" }} visible={showDispose}>
          <TouchableOpacity
            style={{
              alignItems: "flex-end",
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setShowDispose(!showDispose)}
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
              <ZText
                style={{
                  fontSize: 18,
                  fontWeight: "600",
                  marginTop: 5,
                  paddingHorizontal: 10,
                }}
              >
                Disposal Reasons
              </ZText>
            </View>

            <View style={{ marginHorizontal: 15 }}>
              <ZText
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                }}
              >
                Reason{" "}
                <ZText
                  style={{
                    fontSize: 16,
                    fontWeight: "bold",
                    color: "red",
                  }}
                >
                  *
                </ZText>
              </ZText>
              <Dropdown
                style={styles.dropdown}
                itemTextStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                search
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                selectedTextStyle={styles.selectedStyle}
                data={reason}
                labelField="Reason"
                valueField="Id"
                placeholder="Select Reason"
                placeholderStyle={styles.placeholderStyles}
                searchPlaceholder="Search..."
                value={selectReason}
                onChange={(item) => {
                  setSelectReason(item);
                }}
              />
            </View>
            <View style={{ marginHorizontal: 15 }}>
              <ZFldTextBox2
                mt={10}
                label={"Remarks"}
                mandatory={true}
                onChangeText={handleRemarks}
                value={remark}
                placeholder={"Enter Remarks"}
                style={{ backgroundColor: colors.textbackgroundclr }}
              />
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginHorizontal: 15,
                marginTop: 10,
              }}
            >
              <ZText
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                }}
              >
                Salvage/ Scrap Value{" "}
                <ZText
                  style={{
                    color: colors.black + "df",
                    fontSize: 11,
                  }}
                >
                  (Expected)
                </ZText>
              </ZText>
              <ZText
                style={{
                  marginLeft: 15,
                  color: colors.button,
                  fontSize: 12,
                }}
              >
                AED
              </ZText>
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
              keyboardType="numeric"
              placeholder={"Enter Salvage/ Scrap Value"}
              placeholderTextColor={"gray"}
              onChangeText={handleInputChange}
              value={scrap}
            />

            <View
              style={{
                height: 1,
                backgroundColor: "lightgray",
                marginVertical: 5,
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            />

            <ZAppButton
              // style={{ width: "45%" }}
              caption={"Submit"}
              onPress={() => DisposeValidation()}
            />
          </View>
        </Modal>
      </Portal>
    </Provider>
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
    marginLeft: 15,
    marginVertical: 15,
    marginTop: 15,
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
    fontFamily: Config.font.regular,
  },
  selectedStyle: {
    color: colors.black,
    fontFamily: Config.font.regular,
  },
  fab: {
    backgroundColor: "#6200ee",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    bottom: 30,
    right: 30,
    elevation: 5,
  },
  fabIcon: {
    color: "#fff",
    fontSize: 30,
  },
});
