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
import { SectionTitle } from "@/Components/appComps";

import { ZCommon, ZConsole } from "@/Services/zFunctions";
import { apiPhotoDetails } from "@/Services/getDBData";

const sectionList = {
  "Asset Info": 0,
  Location: 0,
  Categorization: 0,
  "Manufacturer Details": 0,
  "Asset Condition": 0,
  Photos: 0,
};

export default AssetVerificationFMD = (props) => {
  const { isEdit } = props.route?.params;
  const { asset_items } = props.route?.params;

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
    { name: "Manufacturer Details", onPress: null },
    { name: "Asset Condition", onPress: null },
    { name: "Asset Info", onPress: null },
    { name: "Photos", onPress: null },
  ];

  const arrayVerification = [
    { title: "Area", field: asset_items.AreaName },
    { title: "Customer", field: asset_items.ClientName },
    { title: "Property", field: asset_items.PropertyName },
   // { title: "Zone Group", field: asset_items.ZoneName },
    { title: "Zone", field: asset_items.ZoneName },
    { title: "Sub Zone", field: asset_items.SubZoneName },
    { title: "Base Unit", field: asset_items.BaseUnitName },
    { title: "Sub Unit", field: asset_items.ZoneName },
    { title: "Master Category", field: asset_items.AssetMasterCategoryName },
    { title: "Category", field: asset_items.AssetCategoryName },
    { title: "Sub Category", field: asset_items.AssetSubCategoryName },
    { title: "OEM", field: asset_items.OEMName },
    { title: "Make", field: asset_items.BrandName },
    { title: "Model", field: asset_items.Model },
    { title: "Serial Number", field: asset_items.SerialNo },
    { title: "MFG Year", field: asset_items.ManufacturingYear },
    { title: "Functional Status", field: asset_items.FunctionalStatusName },
    { title: "Asset Condition", field: asset_items.AssetConditionName },
   /*  { title: "Obsolete", field: "Yes" }, */
    { title: "Asset Code", field: asset_items.AssetCode },
    { title: "Asset Tag", field: asset_items.AssetBarCode },
    { title: "Asset Name", field: asset_items.AssetName },
    { title: "Capacity", field: asset_items.Capacity },
    { title: "Capacity Unit", field: asset_items.CapacityUnit },
    { title: "Notes", field: asset_items.Notes },
  ];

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
      <View style={{ paddingHorizontal: 15, marginTop: 10 }}>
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
    await loadWOPhoto();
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
          <SectionTitle style={styles.sectionTitle} title={"Asset Info"} />
          <FlatList
            onLayout={(event) =>
              (sectionList["Asset Info"] = event.nativeEvent.layout.y)
            }
            data={arrayVerification.slice(18, 24)}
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
            data={arrayVerification.slice(0, 8)}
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
            data={arrayVerification.slice(8, 11)}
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
            data={arrayVerification.slice(11, 16)}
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
            data={arrayVerification.slice(16, 18)}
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
    marginTop: 30,
  },
});
