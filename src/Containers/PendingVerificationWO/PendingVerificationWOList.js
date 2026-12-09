import React, { useEffect, useState } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { Portal, Provider, Modal } from "react-native-paper";
import { colors, Config } from "@/Config";
import Ionicons from "react-native-vector-icons/Ionicons";
import {
  apiWOListForPV,
  apiPVReOpenWorkOrder,
  apiPVCloseWorkOrder,
} from "@/Services/getDBData";
import {
  SeperatorLine,
  ZAppButton,
  ZAppButton2,
  ZFormField,
} from "@/Components/appComps";
import { isNullOrEmpty, ZCommon, ZConsole } from "@/Services/zFunctions";
import PVFrom from "./PVFrom";
import moment from "moment";
import { ZText } from "@/Components/zComps";

var ZData = {};

const searchColumns = [
  "WONo",
  "WorkorderType",
  "WorkDescription",
  "Location",
  "Status",
  "AssignedTo",
  "AssignedToName",
  "Asset",
  "AssetCode",
  "MACAddress",
  "BaseUnitCode",
  "BaseUnitName",
  "ExternalRefNo",
  "TaskSheet",
];
let WOId;

export default PendingVerificationWOList = (props) => {
  const navigation = props.navigation;
  /* Search Option */
  const [search, setSearch] = useState("");
  /* Filtered Data */
  const [filteredDataSource, setFilteredDataSource] = useState([]);
  /*  Master Data Source for the WO */
  const [masterDataSource, setMasterDataSource] = useState([]);
  /*  Master Data Source for the WO */

  const [showReopen, setShowReopen] = useState(false);
  const [reOpenRemarks, setReOpenRemarks] = useState("");

  const [showVerified, setShowVerified] = useState(false);
  const [showReopened, setShowReopened] = useState(false);

  /* WorkOrder List */
  const loadWOPVList = async () => {
    ZCommon.ShowLoading(true);
    setFilteredDataSource([]);
    setMasterDataSource([]);
    const params = {
      WorkOrderTypeId: PVFrom.WorkOrderType.id,
      PropertyId: PVFrom.Property.PropertyId,
      ClientContractId: PVFrom.Contract.ClientContractId,
      ZoneId: PVFrom.Zone.Id,
      SubZoneId: PVFrom.SubZone.SubZoneId,
      BaseUnitId: PVFrom.BaseUnit.BaseUnitId,
    };

    ZConsole("calling WorkOrder pv api");
    const response = await apiWOListForPV(params);

    if (
      response &&
      response.Status === "1" &&
      response?.WorkOrderListForPV?.length
    ) {
      var currentDate = moment().format("YYYY-MM-DD HH:mm:ss");
      const arr = response.WorkOrderListForPV;
      const arr2 = arr.map((ele) => {
        let newField;
        let parsedDate = moment(ele.ScheduledDate1, "DD MMM YYYY HH:mm:ss:SSS");
        let formattedDate = parsedDate.format("YYYY-MM-DD HH:mm:ss");
        let startDate = moment(formattedDate, "YYYY-MM-DD HH:mm:ss");
        let endDate = moment(currentDate, "YYYY-MM-DD HH:mm:ss");
        let calDate = diffYMDHMS(endDate, startDate);

        searchColumns.forEach((clm) => (newField = newField + ele[clm] + " "));
        const obj = {
          ...ele,
          isPhotoRestricted: ele.isPhotoRestricted === "False" ? false : true,
          IsCustomerSignature:
            ele.IsCustomerSignature === "False" ? false : true,
          IsTechnicianSignature:
            ele.IsTechnicianSignature === "False" ? false : true,
          IsBulkSignature: ele.IsBulkSignature === "False" ? false : true,
          IsRequesterNotAvailable:
            ele.IsRequesterNotAvailable === "False" ? false : true,
          IsSkip: ele.IsSkip === "False" ? false : true,
          scheduledDays: calDate,
          searchField: newField.toLowerCase(),
          isEnableWO: false,
          Asset: ele.Asset.trim() !== "-" ? ele.Asset : "",
          WOrderType:
            ele.WorkOrderTypeId === "1"
              ? "RM"
              : ele.WorkOrderTypeId === "2"
              ? "PPM"
              : ele.WorkOrderTypeId === "30"
              ? "SS"
              : ele.WorkOrderTypeId === "3"
              ? "RS"
              : "VO",
        };
        return obj;
      });

      ZConsole("calling WorkOrder pv api", arr2);
      setFilteredDataSource(arr2);
      setMasterDataSource(arr2);
    } else {
      ZCommon.ShowSnack("No Data Found");
    }

    ZCommon.ShowLoading(false);
  };

  /* PV ReOpen WorkOrder */
  const loadPVReOpenWorkOrder = async (Id) => {
    ZCommon.ShowLoading(true);

    const params = {
      WorkOrderId: Id,
      Notes: reOpenRemarks,
    };
    ZConsole("loadPVReOpenWorkOrder ", params);

    ZConsole("calling PV ReOpen WorkOrder api");
    const response = await apiPVReOpenWorkOrder(params);
    if (
      response &&
      response.Status === "1" &&
      response?.ReOpenWorkOrder?.length
    ) {
      ZCommon.ShowSnack("Updated Successfully !!");

      await loadWOPVList();
    }
    ZCommon.ShowLoading(false);
  };

  /* PV Close WorkOrder */
  const loadPVCloseWorkOrder = async (Id) => {
    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: Id,
    };

    ZConsole("calling PV Close WorkOrder api");
    const response = await apiPVCloseWorkOrder(params);
    if (
      response &&
      response.Status === "1" &&
      response?.CloseWorkOrder?.length
    ) {
      ZCommon.ShowSnack("Updated Successfully !!");

      await loadWOPVList();
    }
    ZCommon.ShowLoading(false);
  };

  function diffYMDHMS(date1, date2) {
    let years = date1.diff(date2, "year");
    date2.add(years, "years");

    let months = date1.diff(date2, "months");
    date2.add(months, "months");

    let days = date1.diff(date2, "days");
    date2.add(days, "days");

    let hours = date1.diff(date2, "hours");
    date2.add(hours, "hours");

    let minutes = date1.diff(date2, "minutes");
    date2.add(minutes, "minutes");

    let seconds = date1.diff(date2, "seconds");

    const values = days + "D : " + hours + "H : " + minutes + "M ";

    return values;
  }

  const renderItem = ({ item }) => {
    return <WorkOrderItemOpen witem={item} />;
  };

  const WorkOrderDetails = (status) => {
    props.navigation.navigate("PVWorkOrderDetails", {
      work_order_item: ZData,
      Status: status,
      item_from: "0",
    });
  };

  const WorkOrderItemOpen = ({ witem }) => {
    return (
      <View
        style={{
          marginBottom: 10,
          backgroundColor: colors.mainBackground,
          paddingVertical: 15,
          paddingHorizontal: 15,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 5,
          }}
        >
          <View style={{ flex: 1, flexDirection: "row" }}>
            <ZText style={{ fontSize: 14, fontWeight: "bold" }}>
              {witem.WOrderType} <ZText style={{ fontSize: 10 }}>WO# </ZText>
              <ZText style={{ fontSize: 16, fontWeight: "bold" }}>
                {witem.WONo}
              </ZText>
            </ZText>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {witem.WOrderType !== "PPM" ? (
              <>
                <ZText
                  style={{
                    fontSize: 12,
                    fontWeight: "bold",
                    color: witem.AppointmentStatusColor,
                  }}
                >
                  {witem.PriorityName}
                </ZText>
                <Ionicons
                  style={{ paddingHorizontal: 10, marginTop: 3 }}
                  name="ellipse"
                  size={5}
                  color={"gray"}
                />
              </>
            ) : null}

            <ZText
              style={{
                fontSize: 12,
                fontWeight: "bold",
                textTransform: "uppercase",
                color: witem.AppointmentStatusColor,
              }}
            >
              {witem.Status}
            </ZText>
            {/*   <TouchableOpacity

              style={{ paddingLeft: 10 }}
            >
              <Ionicons
                name={
                  'chevron-down-outline'
                }
                size={18}
                color={'gray'}
              />
            </TouchableOpacity> */}
          </View>
        </View>

        <View
          style={{
            borderWidth: 1,
            borderColor: colors.borderclr,
            marginVertical: 10,
            paddingVertical: 15,
            borderRadius: 5,
            paddingHorizontal: 15,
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
              <ZText style={{ fontSize: 13, fontWeight: "bold" }}>
                {witem.ContractName}
              </ZText>
              <ZText style={{ fontSize: 12 }}>{witem.AssetCode}</ZText>
            </View>
          </View>

          <>
            <SeperatorLine
              style={{ marginVertical: 10, marginHorizontal: -15 }}
            />

            {witem.WOrderType === "RM" ? (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: 3,
                }}
              >
                <View style={{ alignItems: "flex-start", height: "100%" }}>
                  <Ionicons
                    style={{ marginTop: 9 }}
                    name="calendar-outline"
                    size={15}
                    color={colors.text2}
                  />
                </View>

                <View style={{ flexDirection: "row", padding: 5 }}>
                  <View style={{ flex: 1.8 }}>
                    <ZText
                      style={{
                        fontSize: 13,
                        marginVertical: 3,
                        // paddingVertical: 2,
                        alignItems: "center",
                      }}
                    >
                      APT: {witem.ScheduledDate}
                    </ZText>
                    <ZText
                      style={{
                        fontSize: 13,
                        marginVertical: 3,
                        // paddingVertical: 2,

                        alignItems: "center",
                      }}
                    >
                      RRT: {witem.RRT}
                    </ZText>
                    <ZText
                      style={{
                        fontSize: 13,
                        marginVertical: 3,
                        // paddingVertical: 2,

                        alignItems: "center",
                      }}
                    >
                      JCT: {witem.JCT}
                    </ZText>
                  </View>
                  <View style={{ flex: 1.5 }}>
                    <View
                      style={{
                        marginVertical: 3,
                        // paddingVertical: 2,
                        paddingHorizontal: 5,
                        borderWidth: 0.5,
                        borderColor: "gray",
                        borderRadius: 5,
                        alignItems: "center",
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 13,
                        }}
                      >
                        {witem.scheduledDays}
                      </ZText>
                    </View>

                    <View
                      style={{
                        marginVertical: 3,
                        // paddingVertical: 2,
                        paddingHorizontal: 5,
                        borderWidth: 0.5,
                        borderColor: witem.RRTColor,
                        borderRadius: 5,
                        alignItems: "center",
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 13,
                        }}
                      >
                        {witem.RRTDuration}
                      </ZText>
                    </View>

                    <View
                      style={{
                        marginVertical: 3,
                        //paddingVertical: 2,
                        paddingHorizontal: 5,
                        borderWidth: 0.5,
                        borderColor: witem.JCTColor,
                        borderRadius: 5,
                        alignItems: "center",
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 13,
                        }}
                      >
                        {witem.JCTDuration}
                      </ZText>
                    </View>
                  </View>
                </View>
              </View>
            ) : (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: 3,
                }}
              >
                <View style={{ alignItems: "flex-start", height: "100%" }}>
                  <Ionicons
                    style={{ marginTop: 9 }}
                    name="calendar-outline"
                    size={15}
                    color={colors.text2}
                  />
                </View>

                <View style={{ flexDirection: "row", padding: 5 }}>
                  <View style={{ flex: 1.8 }}>
                    <ZText
                      style={{
                        fontSize: 13,
                        marginVertical: 3,
                        // paddingVertical: 2,
                        alignItems: "center",
                      }}
                    >
                      APT: {witem.ScheduledDate}
                    </ZText>
                    <ZText
                      style={{
                        fontSize: 13,
                        marginVertical: 3,
                        // paddingVertical: 2,

                        alignItems: "center",
                      }}
                    >
                      SCHD: {witem.ScheduledDate}
                    </ZText>
                    <ZText
                      style={{
                        fontSize: 13,
                        marginVertical: 3,
                        // paddingVertical: 2,

                        alignItems: "center",
                      }}
                    >
                      Window: {witem.JCT}
                    </ZText>
                  </View>
                  <View style={{ flex: 1.5 }}>
                    <View
                      style={{
                        marginVertical: 3,
                        // paddingVertical: 2,
                        paddingHorizontal: 5,
                        borderWidth: 0.5,
                        borderColor: "gray",
                        borderRadius: 5,
                        alignItems: "center",
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 13,
                        }}
                      >
                        {witem.scheduledDays}
                      </ZText>
                    </View>

                    <View
                      style={{
                        marginVertical: 3,
                        // paddingVertical: 2,
                        paddingHorizontal: 5,
                        borderWidth: 0.5,
                        backgroundColor: witem.ScheduledColor,
                        borderColor: witem.JCTColor,
                        borderRadius: 5,
                        alignItems: "center",
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 13,
                        }}
                      >
                        {witem.ScheduledStatus}
                      </ZText>
                    </View>

                    <View
                      style={{
                        marginVertical: 3,
                        //paddingVertical: 2,
                        paddingHorizontal: 5,
                        borderWidth: 0.5,
                        borderColor: witem.JCTColor,
                        borderRadius: 5,
                        alignItems: "center",
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 13,
                        }}
                      >
                        {witem.JCTDuration}
                      </ZText>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* location */}
            <View style={{ flexDirection: "row", paddingVertical: 10 }}>
              <Ionicons
                style={{ marginTop: 3 }}
                name="location-outline"
                size={15}
                color={colors.text2}
              />
              <ZText
                style={{
                  fontSize: 13,
                  // color: colors.text1,
                  paddingLeft: 5,
                  width: "70%",
                }}
              >
                {witem.Location}
              </ZText>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingVertical: 10,
              }}
            >
              <Ionicons
                name="file-tray-outline"
                size={15}
                color={colors.text2}
              />
              <ZText
                style={{
                  fontSize: 13,
                  //color: colors.text1,
                  paddingLeft: 5,
                }}
              >
                {/*   {!checkValidString(witem.Asset) ? 'No Asset Linked' : witem.Asset} */}

                {witem.WOrderType !== "PM"
                  ? !isNullOrEmpty(witem.Asset)
                    ? witem.Asset
                    : "No Asset Linked"
                  : witem.WorkDescription}
              </ZText>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="person-outline" size={15} color={colors.text2} />
              <ZText
                style={{
                  fontSize: 13,
                  //color: colors.text1,
                  paddingLeft: 5,
                }}
              >
                {witem.AssignedToName}
              </ZText>
            </View>

            {witem.WOrderType === "RM" ? (
              <View style={{ flexDirection: "row", paddingVertical: 10 }}>
                <View style={{}}>
                  <Ionicons
                    name="reader-outline"
                    size={15}
                    color={colors.text2}
                  />
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    paddingLeft: 5,
                  }}
                >
                  <ZText style={{ fontSize: 13 }}>
                    {!isNullOrEmpty(witem.ServiceGroupName)
                      ? witem.ServiceGroupName
                      : null}
                  </ZText>
                  <ZText style={{ fontSize: 13 }}>
                    {!isNullOrEmpty(witem.FaultCategoryName)
                      ? " / " + witem.FaultCategoryName
                      : null}
                  </ZText>
                  <ZText style={{ fontSize: 13 }}>
                    {!isNullOrEmpty(witem.FaultCode)
                      ? " / " + witem.FaultCode
                      : null}
                  </ZText>
                </View>
              </View>
            ) : null}

            <SeperatorLine
              style={{ marginVertical: 10, marginHorizontal: -15 }}
            />
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <ZAppButton2
                style={{ width: "30%" }}
                caption={"View Info"}
                onPress={() => {
                  ZData = witem;
                  WorkOrderDetails(2);
                }}
              />
              <ZAppButton
                style={{ width: "30%", marginBottom: 0 }}
                caption={"Verify"}
                onPress={() => {
                  WOId = witem.WOId;

                  setShowVerified(true);

                  // Alert.alert(
                  //   "Warning!",
                  //   "This action will close the workorder as 'Verified'. Please Confirm.",
                  //   [
                  //     {
                  //       text: "cancel",
                  //       onPress: () => ZConsole("Cancel Pressed"),
                  //       style: "cancel",
                  //     },
                  //     {
                  //       text: "Verified",
                  //       onPress: () => loadPVCloseWorkOrder(witem.WOId),
                  //     },
                  //   ]
                  // );
                }}
              />

              <ZAppButton
                style={{
                  width: "30%",
                  marginBottom: 0,
                }}
                caption={"Re-open"}
                onPress={() => {
                  WOId = witem.WOId;
                  setShowReopen(true);
                }}
              />
            </View>
          </>
        </View>
      </View>
    );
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

  const PageData = async () => {
    await loadWOPVList();
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      PageData();
    });
    return unsubscribe;
  }, [navigation]);

  return (
    <Provider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.pagebackground,
          // paddingHorizontal: 15,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            paddingVertical: 5,
            backgroundColor: "white",
          }}
        >
          <View style={{ flex: 1, paddingHorizontal: 10 }}>
            <View
              style={{
                borderWidth: 1,
                borderColor: "lightgray",
                borderRadius: 5,
                flexDirection: "row",
                alignItems: "center",
                paddingLeft: 10,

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
                placeholder={"Search any Workorder"}
              />
            </View>
          </View>
        </View>

        <FlatList
          data={masterDataSource}
          renderItem={renderItem}
          keyExtractor={(item, index) => " " + index}
        />
      </View>

      <Portal>
        <Modal style={{ justifyContent: "flex-end" }} visible={showReopen}>
          <View>
            <TouchableOpacity
              style={{
                alignItems: "flex-end",
                marginBottom: 15,
                marginRight: 15,
              }}
              onPress={() => setShowReopen(!showReopen)}
            >
              <Ionicons name="close-circle" size={25} color={"white"} />
            </TouchableOpacity>
            <View
              style={{
                backgroundColor: "white",
                paddingVertical: 20,
                paddingHorizontal: 10,
                borderTopRightRadius: 20,
                borderTopLeftRadius: 20,
              }}
            >
              <ZText
                style={{
                  fontSize: 18,
                  fontWeight: "600",
                  marginVertical: 10,
                }}
              >
                Enter the remarks for Re-open{" "}
                <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText>
              </ZText>
              <TextInput
                textAlignVertical="top"
                placeholder={"Write Remarks *"}
                placeholderTextColor={"gray"}
                multiline={true}
                numberOfLines={2}
                onChangeText={setReOpenRemarks}
                value={reOpenRemarks}
                style={{
                  marginBottom: 10,
                  marginTop: 15,
                  paddingHorizontal: 8,
                  borderWidth: 0.5,
                  borderColor: "silver",
                  borderRadius: 5,
                  color: colors.black,
                  backgroundColor: colors.textbackgroundclr,
                  height: 100,
                }}
              />
              <View
                style={{
                  height: 1,
                  backgroundColor: "lightgray",
                  marginVertical: 10,
                }}
              />
              <ZAppButton
                style={{ marginHorizontal: 15 }}
                caption={"Submit"}
                onPress={() => {
                  if (Object.keys(reOpenRemarks).length == 0) {
                    ZCommon.ShowSnack("Please enter the remarks !");
                    return;
                  }
                  setShowReopen(!showReopen);
                  setShowReopened(true);

                  // Alert.alert(
                  //   "Warning!",
                  //   "This action will Reopen the workorder and the WO will be ready for assignment. Please Confirm",
                  //   [
                  //     {
                  //       text: "cancel",
                  //       onPress: () => ZConsole("Cancel Pressed"),
                  //       style: "cancel",
                  //     },
                  //     {
                  //       text: "Reopened",
                  //       onPress: () => loadPVReOpenWorkOrder(WOId),
                  //     },
                  //   ]
                  // );
                }}
              />
            </View>
          </View>
        </Modal>

        <Modal style={{ justifyContent: "center" }} visible={showVerified}>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              paddingHorizontal: 10,
              marginVertical: 10,
              marginHorizontal: 10,
              borderRadius: 5,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                paddingVertical: 10,
              }}
            >
              <ZText
                style={{
                  fontSize: 20,
                  // fontWeight: "600",
                  fontFamily: Config.font.bold,
                }}
              >
                Info
              </ZText>

              {/*   <Ionicons
                style={{ marginLeft: 10 }}
                name="information-circle-outline"
                size={20}
                color={colors.button}
              /> */}
            </View>

            <ZText
              style={{
                fontSize: 16,
                // fontWeight: "600",
                marginVertical: 10,
              }}
            >
              This action will close the workorder as '
              <ZText
                style={{
                  fontSize: 16,
                  color: colors.button,
                }}
              >
                Verified
              </ZText>
              '. Please Confirm.
            </ZText>

            <View style={{ flexDirection: "row", paddingVertical: 10 }}>
              <ZAppButton2
                style={{ marginHorizontal: 15, flex: 1 }}
                caption={"Cancel"}
                onPress={() => {
                  setShowVerified(false);
                }}
              />
              <ZAppButton
                style={{ marginHorizontal: 15, flex: 1 }}
                caption={"Verified"}
                onPress={() => {
                  setShowVerified(false);
                  loadPVCloseWorkOrder(WOId);
                }}
              />
            </View>
          </View>
        </Modal>
        <Modal style={{ justifyContent: "center" }} visible={showReopened}>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              paddingHorizontal: 10,
              marginVertical: 10,
              borderRadius: 5,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                paddingVertical: 10,
              }}
            >
              <ZText
                style={{
                  fontSize: 20,
                  // fontWeight: "600",
                }}
              >
                Info
              </ZText>

              <Ionicons
                style={{ marginLeft: 10 }}
                name="information-circle-outline"
                size={20}
                color={colors.button}
              />
            </View>

            <ZText
              style={{
                fontSize: 16,
                // fontWeight: "600",
                marginVertical: 10,
              }}
            >
              This action will Reopen the workorder and the WO will be ready for
              assignment. Please Confirm
            </ZText>

            <View style={{ flexDirection: "row", paddingVertical: 10 }}>
              <ZAppButton2
                style={{ marginHorizontal: 15, flex: 1 }}
                caption={"Cancel"}
                onPress={() => {
                  setShowReopened(false);
                }}
              />
              <ZAppButton
                style={{ marginHorizontal: 15, flex: 1 }}
                caption={"Reopened"}
                onPress={() => {
                  setShowReopened(false);
                  loadPVReOpenWorkOrder(WOId);
                }}
              />
            </View>
          </View>
        </Modal>
      </Portal>
    </Provider>
  );
};

const styles = StyleSheet.create({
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
});
