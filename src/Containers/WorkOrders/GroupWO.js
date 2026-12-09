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
import { Modal, Provider, Portal, List, Card } from "react-native-paper";
import { Config, colors } from "@/Config";
import Ionicons from "react-native-vector-icons/Ionicons";
import {
  apiApplicableforGroupingWO,
  apiGroupingWorkOrder,
  apiUnGroupingWorkOrder,
  apiWorkorderSelfAssignUpdate,
} from "@/Services/getDBData";
import { SwipeListView } from "react-native-swipe-list-view";
import Icon from "react-native-vector-icons/FontAwesome";
import AntDesigns from "react-native-vector-icons/AntDesign";
import { ZText } from "@/Components/zComps";
import { FontSize } from "@/Theme/Variables";
let item_details = "";
export default GroupWO = (props) => {
  const { work_order_item } = props.route.params;

  const [rawGroup, setRawGroup] = useState([]);
  const [showUnGroup, setshowUnGroup] = useState(false);
  const [showSelfAssign, setshowSelfAssign] = useState(false);

  const renderGroup = ({ item }) => {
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

        {/*    <ZText style={{ fontSize: 10 }}>WO#</ZText>
        <ZText
          style={{
            fontSize: 18,
            color: colors.button,
            fontFamily: Config.font.bold,
          }}
        >
          {item.WorkOrderNo}
        </ZText>

        <View style={{ flexDirection: "row" }}>
          <ZText style={{ FontSize: 15 }}>
            Frequency:{" "}
            <ZText style={{ FontSize: 15, color: colors.button }}>
              {item.FrequencyName}
            </ZText>
          </ZText>
          <View style={{ marginRight: 30 }} />
          <ZText style={{ FontSize: 15 }}>
            Task Sheet:
            <ZText style={{ FontSize: 15, color: colors.button }}>
              {item.TaskSheetName}
            </ZText>
          </ZText>
        </View>
        <SeperatorLine style={{ marginVertical: 10 }} />
        <View style={{ flexDirection: "row", paddingVertical: 10 }}>
          <Ionicons
            style={{ marginTop: 3 }}
            name="location-outline"
            size={15}
            color={colors.text2}
          />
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
        </View> */}
      </Card>
    );
  };

  const renderHiddenItem = (data, rowMap) => (
    <View style={styles.rowBack}>
      <TouchableOpacity
        style={[styles.backRightBtn, { right: 0 }]}
        onPress={() => {
          item_details = data.item;
          setshowUnGroup(true);
        }}
      >
        <Icon name="object-ungroup" size={30} color={colors.button} />
        <ZText style={{ fontSize: 11 }}>ungroup</ZText>
      </TouchableOpacity>
    </View>
  );

  const loadApplicableforGroupingWO = async () => {
    ZCommon.ShowLoading(true);

    const params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: "1",
    };

    const response = await apiApplicableforGroupingWO(params);
    ZConsole("apiApplicableforGroupingWO ", response);
    if (response && response.Status === "1") {
      setRawGroup(response.GroupingWOList);
    }
    ZCommon.ShowLoading(false);
  };

  const reloadApplicableforGroupingWO = async () => {
    ZCommon.ShowLoading(true);
    setRawGroup([]);
    item_details = "";
    const params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: "1",
    };

    const response = await apiApplicableforGroupingWO(params);
    ZConsole("apiApplicableforGroupingWO ", response);
    if (response && response.Status === "1") {
      setRawGroup(response.GroupingWOList);
    }
    ZCommon.ShowLoading(false);
  };
  const loadUnGroupingWorkOrder = async () => {
    ZCommon.ShowLoading(true);

    const params = {
      WorkOrderId: work_order_item.WOId,
      WorkOrderIdList: item_details.WorkOrderId,
    };

    const response = await apiUnGroupingWorkOrder(params);

    if (response && response.Status === "1") {
      setshowSelfAssign(true);
    }
    ZCommon.ShowLoading(false);
  };

  const LoadWorkorderSelfAssignUpdate = async () => {
    ZCommon.ShowLoading(true);

    const params = {
      workorderNo: item_details.WorkOrderNo,
      AppVersion: Config.AppVersion,
      Latitude: Config.latitude,
      Longitude: Config.longitude,
    };
    ZConsole("workorderself", params);
    const response = await apiWorkorderSelfAssignUpdate(params);
    if (response && response?.WorkorderselfAssign?.Status === "true") {
      ZCommon.ShowSnack("Successfully Workorder self assign!");
      await reloadApplicableforGroupingWO();
    }
    ZCommon.ShowLoading(false);
  };

  const loadGroupingWorkOrder = async () => {
    ZCommon.ShowLoading(true);

    const params = {
      WorkOrderId: work_order_item.WOId,
      WorkOrderIdList: item_details.WorkOrderId,
    };

    const response = await apiGroupingWorkOrder(params);

    if (response && response.Status === "1") {
      ZCommon.ShowSnack("Successfully Workorder self assign!");
      await reloadApplicableforGroupingWO();
    }
    ZCommon.ShowLoading(false);
  };

  const pageData = async () => {
    await loadApplicableforGroupingWO();
  };

  useEffect(() => {
    pageData();
  }, []);

  return (
    <Provider>
      <View
        style={{
          flex: 1,
          paddingHorizontal: 10,
          // backgroundColor: colors.pagebackground,
        }}
      >
        <SwipeListView
          data={rawGroup}
          renderItem={renderGroup}
          renderHiddenItem={renderHiddenItem}
          rightOpenValue={-75}
          keyExtractor={(item) => item.EmployeeId}
        />
      </View>
      <Portal>
        <Modal style={{ justifyContent: "center" }} visible={showUnGroup}>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              paddingHorizontal: 10,
              borderRadius: 10,
              marginHorizontal: 20,
            }}
          >
            <ZText style={{ fontSize: 16 }}>
              Do you want to ungroup this work order?
            </ZText>

            <ZText
              style={{
                fontSize: 14,
                //  fontWeight: 'bold',
                color: colors.button,
                marginVertical: 15,
                textAlign: "center",
              }}
            >
              {item_details.WorkOrderNo}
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
                  setshowUnGroup(false);
                }}
              />
              <ZAppButton
                style={{ marginHorizontal: 15, paddingHorizontal: 15 }}
                caption={"Yes"}
                onPress={() => {
                  setshowUnGroup(false);

                  loadUnGroupingWorkOrder();
                }}
              />
            </View>
          </View>
        </Modal>

        <Modal style={{ justifyContent: "center" }} visible={showSelfAssign}>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              paddingHorizontal: 10,
              borderRadius: 10,
              marginHorizontal: 20,
            }}
          >
            <ZText style={{ fontSize: 16 }}>
              Do you want to self-assign this work order?
            </ZText>

            <ZText
              style={{
                fontSize: 14,
                //  fontWeight: 'bold',
                color: colors.button,
                marginVertical: 15,
                textAlign: "center",
              }}
            >
              {item_details.WorkOrderNo}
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
                  setshowSelfAssign(false);
                  reloadApplicableforGroupingWO();
                }}
              />
              <ZAppButton
                style={{ marginHorizontal: 15, paddingHorizontal: 15 }}
                caption={"Yes"}
                onPress={() => {
                  setshowSelfAssign(false);
                  //loadGroupingWorkOrder();
                  LoadWorkorderSelfAssignUpdate();
                }}
              />
            </View>
          </View>
        </Modal>
      </Portal>
    </Provider>
  );
};
/*   paddingHorizontal: 10,
          paddingVertical: 10,
          backgroundColor: "#FFF",
          borderBottomColor: "#ccc",
          borderBottomWidth: 1, */
const styles = StyleSheet.create({
  cardItem: {
    backgroundColor: "#ffffff",
    marginHorizontal: 3,
    paddingVertical: 10,
    marginVertical: 5,
    borderRadius: 5,
    paddingHorizontal: 10,
  },
  rowBack: {
    alignItems: "center",
    backgroundColor: "#DDD",
    marginHorizontal: 3,
    marginVertical: 5,
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingLeft: 15,
    borderRadius: 5,
  },
  backRightBtn: {
    alignItems: "center",
    bottom: 0,
    justifyContent: "center",
    position: "absolute",
    top: 0,
    width: 75,
  },
  backRightBtnRight: {
    backgroundColor: colors.button,
    right: 0,
  },
  backTextWhite: {
    color: "#FFF",
    alignContent: "center",
  },
});
