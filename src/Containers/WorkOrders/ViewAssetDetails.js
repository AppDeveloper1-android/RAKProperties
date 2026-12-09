import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Image
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Modal, Provider, Portal } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import {
  SectionTitle,
  ZAppButton,
  ZFormField,
  SeperatorLine,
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
} from "@/Services/getDBData";
import { ZCommon, ZConsole } from "@/Services/zFunctions";
import moment from "moment";
import Zbox from "@/Config/Zbox";

let cityid = 1;
const sectionList = {
  Location: 0,
  Categorization: 0,
  "Product Details": 0,
  "Asset Condition": 0,
  "Asset Info": 0,
  Photos: 0,
};

export default ViewAssetDetails = (props) => {
  const { isEdit } = props.route?.params;
  const { asset_items } = props.route?.params;
  const insets = useSafeAreaInsets();
  const refScroll = React.useRef();

  const [selectTitle, setSelectTitle] = React.useState({ name: "" });
  const [showedit, setShowEdit] = React.useState(false);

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
    { title: "Area", field: asset_items.AreaName },
    { title: "Customer", field: asset_items.ClientName },
    { title: "Property", field: asset_items.PropertyName },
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
    /* { title: "Obsolete", field: "Yes" }, */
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
      BaseUnitId: Zbox.BaseId,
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
      Notes: item.Notes,
     // Obsolete: item.Obsolete,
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

  const PageDate = async () => {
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
  };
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
          <SectionTitle style={styles.sectionTitle} title={"Location"} />
          <FlatList
            onLayout={(event) =>
              (sectionList.Location = event.nativeEvent.layout.y)
            }
            l̥
            data={arrayVerification.slice(0, 5)}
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
            data={arrayVerification.slice(5, 8)}
            renderItem={renderVerify}
            keyExtractor={(Item, index) => "Categorization_item" + index}
            ItemSeparatorComponent={Seperaterline}
            contentContainerStyle={{ flexGrow: 0 }}
          />

          <SectionTitle style={styles.sectionTitle} title={"Product Details"} />
          <FlatList
            onLayout={(event) =>
              (sectionList["Product Details"] = event.nativeEvent.layout.y)
            }
            data={arrayVerification.slice(8, 13)}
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
            data={arrayVerification.slice(13, 16)}
            renderItem={renderVerify}
            keyExtractor={(Item, index) => "AssetCondition_Item" + index}
            ItemSeparatorComponent={Seperaterline}
            contentContainerStyle={{ flexGrow: 0 }}
          />
          <SectionTitle style={styles.sectionTitle} title={"Asset Info"} />
          <FlatList
            onLayout={(event) =>
              (sectionList["Asset Info"] = event.nativeEvent.layout.y)
            }
            data={arrayVerification.slice(16, 20)}
            renderItem={renderVerify}
            keyExtractor={(Item, index) => "AssetInfo_Item" + index}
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
                    selectedTextStyle={{ color: colors.black }}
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
                    selectedTextStyle={{ color: colors.black }}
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
                    selectedTextStyle={{ color: colors.black }}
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
                    selectedTextStyle={{ color: colors.black }}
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
                    selectedTextStyle={{ color: colors.black }}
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
                    selectedTextStyle={{ color: colors.black }}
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
  },
});
