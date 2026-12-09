import React, { useState, useEffect } from "react";
import {
  View,
  FlatList,
  TouchableOpacity,
  TextInput,
  Image,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText } from "@/Components/zComps";
import { SeperatorLine, ZAppButton, ZAppButton2 } from "@/Components/appComps";
import {
  apiRejectionAssetAction,
  apiReviewApproval,
} from "@/Services/getDBData";
import { ZCommon, ZConsole } from "@/Services/zFunctions";
import { Config, colors } from "@/Config";
import { useSafeAreaInsets } from "react-native-safe-area-context";
const searchColumns = [
  "AssetBarCode",
  "AssetCode",
  "AssetName",
  "ClientName",
  "ContractName",
  "PropertyName",
  "ZoneGroupName",
  "ZoneName",
  "SubZoneName",
  "BaseUnitName",
  "AssetCategoryName",
  "AssetSubCategoryName",
  "AssetMasterCategoryName",
];
let isEdit = "";
export default AssetReviewApproval = (props) => {
  const { navigation } = props;
  /* Search Option */
  const [search, setSearch] = useState("");

  const [filteredDataSource, setFilteredDataSource] = useState([]);
  const [masterDataSource, setMasterDataSource] = useState([]);
  const insets = useSafeAreaInsets();
  const renderHistory = ({ item }) => {
    return (
      <View
        style={{
          marginVertical: 5,
          paddingHorizontal: 15,
          backgroundColor: "white",
          paddingVertical: 20,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          {/*  <Ionicons
            style={{ paddingHorizontal: 20 }}
            name="ellipse"
            size={10}
            color={"gray"}
          /> */}
          <ZText
            style={{
              //color: colors.black,
              fontSize: 16,
              fontWeight: "500",
            }}
          >
            {item.AssetName}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginVertical: 10,
          }}
        >
          <ZText
            style={{
              // color: colors.black,
              fontSize: 16,
              fontWeight: "500",
            }}
          >
            {item.AssetCode}
          </ZText>
          <ZText
            style={{
              //color: colors.black,
              marginLeft: 20,
              fontSize: 10,
              backgroundColor: item.id === "1" ? "#E8F5E9" : "#EFEBE9",
              color: item.id === "1" ? "#6CB56F" : "#6D4C41",
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 20,
            }}
          >
            {item.FunctionalStatusName}
          </ZText>
          <ZText
            style={{
              color: item.id === "1" ? "#4527A0" : "#0277BD",
              fontSize: 10,
              paddingLeft: 20,
            }}
          >
            {item.AssetConditionName}
          </ZText>
        </View>
        <SeperatorLine />

        <View style={{ flexDirection: "row-reverse", paddingVertical: 10 }}>
          <ZText
            style={{
              fontWeight: Config.font.bold,
              fontSize: 16,
            }}
          >
            Type:{" "}
            <ZText
              style={{
                // fontWeight: "500",
                fontSize: 16,
                color: colors.button,
              }}
            >
              {item.ActionType}
            </ZText>
          </ZText>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 15,
          }}
        >
          <Image
            style={{
              resizeMode: "contain",
              width: 40,
              height: 40,
              tintColor: colors.text2,
            }}
            source={require("@/Assets/Images/rejected.png")}
          />

          <View
            style={{
              paddingLeft: 10,
              // width: "85%",
            }}
          >
            <ZText
              style={{
                fontWeight: "500",
                fontSize: 13,
              }}
            >
              {item.RejectedBy} {item.RejectedOn}
            </ZText>
            <ZText
              style={{
                fontWeight: "500",
                fontSize: 13,
              }}
            >
              Reason - {item.RejectedReason}
            </ZText>
            <ZText
              style={{
                fontWeight: "500",
                fontSize: 13,
              }}
            >
              Remarks - {item.RejectedRemarks}
            </ZText>
          </View>
        </View>
        <SeperatorLine />
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginVertical: 15,
          }}
        >
          <Ionicons name="map-outline" size={20} color={colors.text2} />
          <ZText
            style={{
              // color: colors.black,
              paddingLeft: 10,
              fontWeight: "500",
              fontSize: 13,
              width: "85%",
            }}
          >
            {item.AssetMasterCategoryName +
              " / " +
              item.AssetCategoryName +
              " / " +
              item.AssetSubCategoryName}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: "row",
          }}
        >
          <Ionicons name="location-outline" size={20} color={colors.text2} />
          <ZText
            style={{
              // color: colors.black,
              paddingLeft: 10,
              fontWeight: "500",
              width: "85%",
              fontSize: 13,
            }}
          >
            {item.AreaName +
              ", " +
              item.PropertyName +
              ", " +
              item.PropertyName +
              ", " +
              item.ZoneName +
              ", " +
              item.SubZoneName +
              ", " +
              item.BaseUnitName}
          </ZText>
        </View>
        <View
          style={{
            height: 1,
            backgroundColor: "lightgray",
            marginVertical: 10,
          }}
        />
        <View style={{ paddingBottom: insets.bottom }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 10,
              marginHorizontal: 10,
            }}
          >
            {item.AssetTypeId === "1" ? (
              <ZAppButton
                style={{ width: "100%" }}
                caption={"Modify & Resubmit"}
                onPress={() => toNavigationAsset(item)}
              />
            ) : (
              <ZAppButton
                style={{ width: "100%" }}
                caption={"Acknowledged"}
                onPress={() => {
                  RejectionAssetAction(item.Id);
                }}
              />
            )}
          </View>
        </View>
      </View>
    );
  };

  const RejectionAssetAction = async (id) => {
    ZCommon.LoadingStatus(true);
    const params = {
      AssetId: id,
      ActionTypeId: "0",
    };
    const response = await apiRejectionAssetAction(params);
    if (response && response.Status === "1") {
      ZCommon.ShowSnack(response.Message);
      loadAssetHistory();
    } else {
      ZCommon.ShowSnack(response.Message);
    }
    ZCommon.LoadingStatus(false);
  };

  const searchInList = (txt) => {
    setSearch(txt);

    if (txt.trim().length < 1) {
      setMasterDataSource(filteredDataSource);
      return;
    }

    txt = txt.toLowerCase();

    const arr = filteredDataSource.filter((ele) =>
      ele.searchField.includes(txt)
    );
    setMasterDataSource(arr);
  };

  const loadAssetHistory = async () => {
    ZCommon.ShowLoading(true);
    ZConsole("calling asset History");
    const response = await apiReviewApproval();
    if (response && response.Assets_Review_Approval?.Asset?.length) {
      //  setAssetList(response.Assets_Review_Approval.Asset);

      const arr = response.Assets_Review_Approval.Asset;

      const arr2 = arr.map((ele) => {
        let newField;

        searchColumns.forEach((clm) => (newField = newField + ele[clm] + " "));
        const obj = {
          ...ele,
          searchField: newField.toLowerCase(),
        };
        return obj;
      });

      setFilteredDataSource(arr2);
      setMasterDataSource(arr2);
    }
    ZCommon.ShowLoading(false);
  };

  const toNavigationAsset = async (item) => {
    ZConsole("Asset Details ", item);

    //Asset Create / Edit and Updated
    if (item.ActionTypeId === "1" || item.ActionTypeId === "5") {
      props.navigation.navigate("Assetverification", {
        // screen: "assetVerifySubmitFormReviewFMD",
        screen: "FMDRejection",
        params: {
          assetItem: item,
          isEdit: "1",
          tagReplacement: true,
        },
      });
    } else if (item.ActionTypeId === "2") {
      //Asset Transfer Request

      props.navigation.navigate("Assetverification", {
        screen: "FMDRejection",
        params: {
          assetItem: item,
          isEdit: "2",
          tagReplacement: true,
        },
      });
    } else if (item.ActionTypeId === "3") {
      //Asset Disposal

      props.navigation.navigate("Assetverification", {
        screen: "FMDRejection",
        params: {
          assetItem: item,
          isEdit: "3",
          tagReplacement: true,
        },
      });
    } else if (item.ActionTypeId === "4") {
      //Asset Replacement

      props.navigation.navigate("Assetverification", {
        screen: "FMDRejection",
        params: {
          assetItem: item,
          isEdit: "4",
          tagReplacement: true,
        },
      });
    } else if (item.ActionTypeId === "5") {
      //Asset Tag Replacement

      props.navigation.navigate("Assetverification", {
        screen: "FMDRejection",
        params: {
          assetItem: item,
          isEdit: "5",
          tagReplacement: true,
        },
      });
    }
  };

  React.useEffect(() => {
    const willFocusSubscription = navigation.addListener("focus", () => {
      loadAssetHistory();
    });
    return willFocusSubscription;
  }, [navigation]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
      <View
        style={{
          paddingHorizontal: 10,
          paddingVertical: 5,
          paddingHorizontal: 10,
        }}
      >
        <View
          style={{
            borderWidth: 1,
            borderColor: "lightgray",
            borderRadius: 5,
            flexDirection: "row",
            alignItems: "center",
            paddingLeft: 10,
            // marginTop: 15,
            //  marginBottom: 10,
            backgroundColor: colors.textbackgroundclr,
          }}
        >
          <Ionicons name="search-outline" size={20} color={colors.button} />

          <TextInput
            style={{
              marginLeft: 5,
              paddingVertical: 5,
              color: colors.black,
              fontFamily: Config.font.regular,
            }}
            value={search}
            onChangeText={searchInList}
            placeholderTextColor={"grey"}
            placeholder={"Search"}
          />
        </View>
      </View>
      <FlatList
        data={masterDataSource}
        renderItem={renderHistory}
        keyExtractor={(item, index) => "" + index}
      />
    </View>
  );
};
