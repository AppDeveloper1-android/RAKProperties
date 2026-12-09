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
  apiWorkOrderByCCID,
  apiTransferTechnician,
  apiWOAddMemberClient,
  apiWOAddMemberContract,
  apiFilter,
  apiUpdateWOTechnician,
} from "@/Services/getDBData";
import {
  SeperatorLine,
  ZAppButton,
  ZAppButton2,
  ZFormField,
} from "@/Components/appComps";
import { isNullOrEmpty, ZCommon, ZConsole } from "@/Services/zFunctions";

import moment from "moment";
import { ZText } from "@/Components/zComps";

var ZData = {};
var ZDataTransfer = {};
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
let filterBy = "0";
export default PendingDispatch = (props) => {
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
  const [showAssign, setShowAssign] = useState(false);
  const [transferTechList, settransferTechList] = useState([]);

  const [selectedTransfer, setselectedTransfer] = useState("");

  const [customer, setCustomer] = useState([]);
  const [selectCustomer, setSelectCustomer] = useState({});
  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState({});

  const [filter, setFilter] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState({
    Id: "2",
    Name: "By Contract",
  });

  const AssignWorkOrder = async (WOItems) => {
    ZDataTransfer = WOItems;
    await loadTransferTechnician(WOItems.WOId);
  };

  // Transfer Technician List Call
  const loadTransferTechnician = async (id) => {
    ZCommon.ShowLoading(true);
    ZConsole("calling Transfer Technician api");
    const params = {
      AppointmentDateTime: moment().format("yyyy-MM-DD hh:mm:ss"),
      AssignedTechnicianId: Config.userInfo.StaffId,
      WorkOrderId: id,
    };
    ZConsole("Transfer Technician Data ", params);

    const response = await apiTransferTechnician(params);
    ZConsole("Transfer Technician List response ", response);
    if (
      response &&
      response.Status === "1" &&
      response?.TechnicianList?.length
    ) {
      var arr = response?.TechnicianList;

      settransferTechList(arr);

      setShowAssign(true);
    }
    ZCommon.ShowLoading(false);
  };

  //Updated Transfer Technician List Call
  const updateWOAssignTechnician = async () => {
    ZCommon.ShowLoading(true);

    const params = {
      AppointmentDateTime: moment().format("yyyy-MM-DD hh:mm:ss"),
      TechnicianId: selectedTransfer.Id,
      WorkOrderId: ZDataTransfer.WOId,
     
    };
    ZConsole("Updated Transfer Technician Data ", params);

    const response = await apiUpdateWOTechnician(params);
    ZConsole("Updated Transfer Technician List response ", response);
    if (response && response.Status === "1") {
      ZCommon.ShowSnack("Workorder Transfered Successfully..!");
      setselectedTransfer({});
      await loadWOPDList();
    }

    ZCommon.ShowLoading(false);
  };

  /* WorkOrder List */
  const loadWOPDList = async () => {
    ZCommon.ShowLoading(true);
    setFilteredDataSource([]);
    setMasterDataSource([]);
    const params = {
      ClientContractId: filterBy,
    };

    ZConsole("calling Pending Dispatch api");
    const response = await apiWorkOrderByCCID(params);

    if (
      response &&
      response.Status === "1" &&
      response?.PendingAllWorkOrders?.length
    ) {
      var currentDate = moment().format("YYYY-MM-DD HH:mm:ss");
      const arr = response.PendingAllWorkOrders[0]?.PendingWorkOrders;
      if (arr) {
        const arr2 = arr.map((ele) => {
          let newField;
          let parsedDate = moment(
            ele.ScheduledDate1,
            "DD MMM YYYY HH:mm:ss:SSS"
          );
          let formattedDate = parsedDate.format("YYYY-MM-DD HH:mm:ss");
          let startDate = moment(formattedDate, "YYYY-MM-DD HH:mm:ss");
          let endDate = moment(currentDate, "YYYY-MM-DD HH:mm:ss");
          let calDate = diffYMDHMS(endDate, startDate);

          searchColumns.forEach(
            (clm) => (newField = newField + ele[clm] + " ")
          );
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
      }
    } else {
      ZCommon.ShowSnack("No Data Found");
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
    props.navigation.navigate("PendingDispatchDetails", {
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
                style={{ width: "45%" }}
                caption={"View Info"}
                onPress={() => {
                  ZData = witem;
                  WorkOrderDetails(2);
                }}
              />

              <ZAppButton
                style={{
                  width: "45%",
                  marginBottom: 0,
                }}
                caption={"Assign"}
                onPress={() => {
                  AssignWorkOrder(witem);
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

  /* const PageData = async () => {
    await loadWOPDList();
  };
 */
  const loadClient = async () => {
    setCustomer([]);
    const response = await apiWOAddMemberClient();

    if (response && response.Message === "Success") {
      if (response.ClientLists[0]?.ClientList?.length) {
        var arr = [];
        arr = response.ClientLists[0].ClientList;
        setCustomer(arr);
      }
    }
  };

  const loadContract = async (Id) => {
    setContract([]);
    const params = {
      ClientId: Id,
    };
    ZConsole("loadContract ", params);
    const response = await apiWOAddMemberContract(params);
    if (response && response.Message === "Success") {
      if (response.ClientContractLists[0]?.ClientContractList?.length) {
        var arr = [];
        arr = response.ClientContractLists[0].ClientContractList;
        setContract(arr);
      }
    }
  };

  const loadFilter = async () => {
    setFilter([]);
    const response = await apiFilter();
    if (response && response.Message === "Success") {
      if (response.WOFilterList?.length) {
        setFilter(response.WOFilterList);
      }
    }
  };

  const PageDateinitial = async () => {
    await loadFilter();
    await loadClient();
  };

  /*   useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      PageData();
    });
    return unsubscribe;
  }, [navigation]); */

  useEffect(() => {
    PageDateinitial();
  }, []);

  return (
    <Provider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.pagebackground,
          // paddingHorizontal: 15,
        }}
      >
        <View style={{ backgroundColor: "white", paddingHorizontal: 10 }}>
          <ZFormField
            mt={5}
            label={"Filter By"}
            mandatory={true}
            valueField={
              <Dropdown
                disable={true}
                selectedTextStyle={styles.selectedStyle}
                style={styles.dropdown}
                // search
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={styles.itemTextStyle}
                inputSearchStyle={styles.inputSearchStyle}
                searchPlaceholder="Search..."
                labelField="Name"
                searchField="Name"
                valueField="Id"
                placeholder={"Select Filter By"}
                data={filter}
                value={selectedFilter}
                onChange={(item) => {}}
              />
            }
          />

          <ZFormField
            mt={5}
            label={"Client"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={styles.selectedStyle}
                style={styles.dropdown}
                search
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={styles.itemTextStyle}
                inputSearchStyle={styles.inputSearchStyle}
                searchPlaceholder="Search..."
                labelField="ClientName"
                searchField="ClientName"
                valueField="Id"
                placeholder={"Select Client"}
                data={customer}
                value={selectCustomer.Id}
                onChange={(item) => {
                  setSelectCustomer(item);
                  setSelectContract({});
                  ZConsole("Select Client ", item);
                  loadContract(item.Id);
                }}
              />
            }
          />

          <ZFormField
            mt={5}
            label={"Client Contract"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={styles.selectedStyle}
                style={styles.dropdown}
                search
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={styles.itemTextStyle}
                inputSearchStyle={styles.inputSearchStyle}
                searchPlaceholder="Search..."
                labelField="ContractName"
                searchField="ContractName"
                valueField="Id"
                placeholder={"Select Client Contract"}
                data={contract}
                value={selectContract}
                onChange={(item) => {
                  setSelectContract(item);
                  filterBy = item.Id;
                  setTimeout(() => {
                    loadWOPDList();
                  }, 500);
                }}
              />
            }
          />
        </View>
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
        <SeperatorLine />
        <FlatList
          data={masterDataSource}
          renderItem={renderItem}
          keyExtractor={(item, index) => " " + index}
        />
      </View>

      <Portal>
        <Modal style={{ justifyContent: "center" }} visible={showAssign}>
          <View>
            <View
              style={{
                backgroundColor: "white",
                // justifyContent: 'center',
                //alignItems: 'center',
                paddingVertical: 15,
                paddingHorizontal: 20,
                borderRadius: 5,
                marginHorizontal: 20,
              }}
            >
              <ZText
                style={{
                  fontSize: 18,
                  paddingVertical: 10,
                }}
              >
                WO# {ZDataTransfer.WONo}
              </ZText>

              <ZFormField
                mt={5}
                label={"Assign To"}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={{ color: colors.black }}
                    style={styles.dropdown}
                    search={true}
                    inputSearchStyle={styles.inputSearchStyle}
                    data={transferTechList}
                    dropdownPosition="top"
                    labelField="StaffName"
                    searchField="StaffName"
                    valueField="Id"
                    placeholder={"Assign To"}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={styles.itemTextStyle}
                    searchPlaceholder="Search..."
                    value={selectedTransfer}
                    onChange={(item) => {
                      ZConsole("Selected Item ", item);
                      setselectedTransfer(item);
                    }}
                  />
                }
              />

              <View
                style={{
                  marginVertical: 20,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <ZAppButton2
                  style={{ width: "45%" }}
                  caption={"Cancel"}
                  onPress={() => setShowAssign(!showAssign)}
                />
                <ZAppButton
                  style={{ width: "45%" }}
                  caption={"Submit"}
                  onPress={() => {
                    if (Object.keys(selectedTransfer).length == 0) {
                      ZCommon.ShowSnack("Please select the Assign To !");
                      return;
                    }
                    setShowAssign(!showAssign);
                    updateWOAssignTechnician();
                  }}
                />
              </View>
            </View>
          </View>
        </Modal>
      </Portal>
    </Provider>
  );
};

const styles = StyleSheet.create({
  dropdown: {
    height: 40,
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
    fontSize: 12,
    paddingLeft: 10,
    fontFamily: Config.font.regular,
  },
  selectedStyle: {
    color: colors.black,
    fontFamily: Config.font.regular,
    paddingLeft: 10,
    fontSize: 12,
  },
  itemTextStyle: {
    color: colors.black,
    //  paddingLeft: 10,
    fontFamily: Config.font.regular,
    fontSize: 12,
  },
  inputSearchStyle: {
    color: colors.text1,
    fontFamily: Config.font.regular,
    fontSize: 12,
  },
});
