import React, { useState, useEffect, useRef } from "react";
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
} from "react-native";
import {
  ZConsole,
  devLocation,
  ZCommon,
  openMap,
  checkValidString,
  isNullOrEmpty,
} from "@/Services/zFunctions";
import {
  ZAppButton,
  ZAppButton2,
  SeperatorLine,
  ZFormField,
  ZFldDropDown,
} from "@/Components/appComps";
import { colors, Config, EndPoints } from "@/Config";
import { apiMergeWorkOrders } from "@/Services/getDBData";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Modal, Provider, Portal, List, Card } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import moment from "moment";

export default MergeWO = (props) => {
  const { work_order_item } = props.route.params;

  const [rawList, setrawList] = useState([]);

  const renderMerge = ({ item }) => {
    return (
      <Card style={styles.cardItem}>
        <View>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View
              style={{ flex: 1, flexDirection: "row", alignItems: "center" }}
            >
              <ZText style={{ fontSize: 10 }}>WO#</ZText>
              <ZText style={{ paddingLeft: 10, fontWeight: "500" }}>
                {item.WorkOrderNo}
              </ZText>
            </View>
            <ZText
              style={{ paddingLeft: 10, color: item.AppointmentStatusColor }}
            >
              {item.Status}
            </ZText>
          </View>
          <View>
            <ZText style={{ fontSize: 14, fontWeight: "500" }}>
              {item.CustomerContract}
            </ZText>
          </View>

          <View
            style={{
              height: 1,
              backgroundColor: "lightgray",
              marginVertical: 5,
            }}
          />

          <View
            style={{
              flexDirection: "row",
              // alignItems: 'center',
              paddingVertical: 5,
            }}
          >
            <Ionicons name="business-outline" size={15} color={"gray"} />
            <ZText style={{ fontSize: 14, paddingLeft: 5, fontWeight: "500" }}>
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
            <Ionicons name="cog-outline" size={15} color={"gray"} />
            <ZText style={{ fontSize: 14, paddingLeft: 5, fontWeight: "500" }}>
              {item.AssetCode + " " + item.AssetTag}
            </ZText>
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 5,
            }}
          >
            <Ionicons name="file-tray-outline" size={15} color={colors.text2} />
            <ZText
              style={{
                fontSize: 14,
                //color: colors.text1,
                paddingLeft: 5,
              }}
            >
              {item.WorkDescription}
            </ZText>
          </View>

          <View style={{ flexDirection: "row", paddingVertical: 5 }}>
            <Ionicons name="location-outline" size={15} color={colors.text2} />
            <ZText
              style={{
                fontSize: 14,
                // color: colors.text1,
                paddingLeft: 5,
                width: "70%",
              }}
            >
              {item.AssetMasterCategoryName +
                " / " +
                item.AssetCategoryName +
                " / " +
                item.AssetSubCategoryName}
            </ZText>
          </View>

          <View style={{ flexDirection: "row" }}>
            <Ionicons name="newspaper-outline" size={15} color={colors.text2} />

            <ZText
              style={{
                fontSize: 12,
                paddingLeft: 5,
                width: "70%",
              }}
            >
              {item.PPMTaskSheetNo +
                " / " +
                item.TaskSheetName +
                " / " +
                item.FrequencyName}
            </ZText>
          </View>
        </View>
      </Card>
    );
  };

  /* Merge WorkOrders */
  const load_MergeWorkOrders = async () => {
    ZCommon.ShowLoading(true);

    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    const response = await apiMergeWorkOrders(params);
    if (response && response.Status === "1") {
      setrawList(response.MergeWorkOrders);
    }
    ZCommon.ShowLoading(false);
  };

  const pageDate = async () => {
    await load_MergeWorkOrders();
  };

  useEffect(() => {
    pageDate();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.pagebackground,
        paddingHorizontal: 10,
      }}
    >
      <FlatList
        data={rawList}
        renderItem={renderMerge}
        keyExtractor={(Item, index) => "" + index}
      />
    </View>
  );
};


const styles = StyleSheet.create({
  cardItem: {
    backgroundColor: "#ffffff",
    marginHorizontal: 3,
    paddingVertical: 10,
    marginVertical: 5,
    borderRadius: 5,
    paddingHorizontal: 10,
  },
 
});