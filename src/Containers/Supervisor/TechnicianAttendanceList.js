import React, { useEffect, useState } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  Switch,
} from "react-native";
import {
  checkValidString,
  isNullOrEmpty,
  ZCommon,
  ZConsole,
} from "@/Services/zFunctions";
import {
  apiAttendanceDetailsByStaffId,
  apiDaySubmit,
  apiInfoForStaffAttendance,
  apiRemoveStaffAttendance,
  apiSaveStaffAttendance,
  apiStaffAttendanceActionONType,
  apiStaffAttendanceDetails,
  apiStaffAttendanceReason,
  apiStaffAttendanceType,
} from "@/Services/getDBData";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Dropdown } from "react-native-element-dropdown";
import { Portal, Provider, Modal, Card } from "react-native-paper";
import { colors, Config } from "@/Config";
import Ionicons from "react-native-vector-icons/Ionicons";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import moment from "moment";
import { ZText } from "@/Components/zComps";
import {
  SectionTitle,
  SeperatorLine,
  ZAppButton,
  ZAppButton2,
  ZFormField,
  ZFldTextBox,
  ZFldTextBox2,
} from "@/Components/appComps";
import { color } from "react-native-elements/dist/helpers";
let Total = 0;
let staff_names = "";

let tech_details = "";

const PendingIcon = require("@/Assets/Images/icon_pending.png");
const EmptyIcon = require("@/Assets/Images/icon_empty.png");
const NewIcon = require("@/Assets/Images/new_info.png");
let system_enty_count, modified_count, deleted_count, in_complete_count;

let item_details = "";
let info_details = "";

export default TechnicianAttendanceList = (props) => {
  const { navigation } = props;
  const { attendanceDate, ClientContractId } = props.route.params;
  const insets = useSafeAreaInsets();
  const [showReview, setShowReview] = useState(false);

  const today = new Date();
  today.setHours(0, 0, 0, 0); // Remove time part for consistent comparison

  const [date, setDate] = useState(new Date());
  const [show, setShow] = useState(false);
  const [mode, setMode] = useState("date"); // or 'time'

  const [remark, setRemark] = useState("");
  const [selectReason, setSelectReason] = useState({});
  const [reason, setReason] = useState([]);

  const [valueDate, setValueDate] = useState("Pick Date");
  const [valueTime, setValueTime] = useState("Pick Time");

  const [actionType, setActionType] = useState([]);
  const [selectActionType, setselectActionType] = useState({});

  const [actionOn, setActionOn] = useState([]);
  const [selectActionOn, setselectActionOn] = useState({});

  const [staffList, setStaffList] = useState([]);
  const [staffListShow, setStaffListShow] = useState([]);
  const [filterDates, setFilterDates] = useState([]);

  const [isPendingOnly, setIsPendingOnly] = useState(false);

  /* Filter System Entry, Modified, and Deleted */

  const [isSystemEntry, setisSystemEntry] = useState(true);
  const [isModified, setisModified] = useState(true);
  const [isDeleted, setisDeleted] = useState(true);

  const [isSystemEntryShow, setisSystemEntryShow] = useState(true);
  const [isModifiedShow, setisModifiedShow] = useState(true);
  const [isDeletedShow, setisDeletedShow] = useState(true);

  const [countSystem, setcountSystem] = useState(0);
  const [countModified, setcountModified] = useState(0);
  const [countDeleted, setcountDeleted] = useState(0);
  const [countInComplete, setcountInComplete] = useState(0);
  const [countTotal, setcountTotal] = useState(0);
  const [countTotalIncomplete, setcountTotalIncomplete] = useState(0);

  const [showBreak, setShowBreak] = useState(false);
  const [showPunchIn, setShowPunchIn] = useState(false);
  const [showPunchOut, setShowPunchOut] = useState(false);

  const [showRemove, setShowRemove] = useState(false);
  const [showRemoveFrom, setShowRemoveFrom] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const onChange = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShow(Platform.OS === "ios"); // keep picker open on iOS
    setDate(currentDate);

    /*  if (mode === "date") {
      setValueDate(
        date.toLocaleString([], {
          year: "numeric",
          month: "short",
          day: "2-digit",
        })
      );
    } else {
      setValueTime(
        date.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      );
    } */
  };

  const toggleSwitch = async () => {
    try {
      ZCommon.ShowLoading(true);
      var farr = [];

      ZConsole("isPendingOnly ", " " + isPendingOnly);
      if (isPendingOnly) {
        farr = [...staffList];

        setStaffList(farr);
      } else {
        farr = staffList.filter(
          (item) => item["DataIncompleteWarning"] === "True"
        );

        setStaffListShow(farr);
      }

      setIsPendingOnly((isPendingOnly) => !isPendingOnly);
      setFilterDates(farr);
      ZCommon.ShowLoading(false);
    } catch (error) {}
  };

  const showMode = (currentMode) => {
    setShow(true);
    setMode(currentMode);
  };

  const [breaks, setBreaks] = useState([
    {
      id: 1,
      label: "Break Start",
      value: "05-May-2025 2:21 PM",
    },
    {
      id: 2,
      label: "Break End",
      value: "05-May-2025 3:21 PM",
    },
    {
      id: 3,
      label: "Break Start",
      value: "05-May-2025 3:40 PM",
    },
    {
      id: 4,
      label: "Break End",
      value: "05-May-2025 4:21 PM",
    },
  ]);

  const renderBreakViewItem = ({ item }) => {
    return (
      <View
        style={{
          flexDirection: "row",
          marginLeft: 15,
          //  justifyContent: "space-between",
          // paddingVertical: 5,
        }}
      >
        <ZText
          style={{
            fontSize: 12,
            // color: 'gray'
          }}
        >
          {item.label}
        </ZText>

        <ZText
          style={{
            fontSize: 12,
            marginLeft: 5,
            // color: 'gray'
          }}
        >
          {item.value}
        </ZText>
      </View>
    );
  };
  const ValidationRemove = async () => {
    if (Object.keys(selectReason).length == 0) {
      ZCommon.ShowSnack("Please select Reason !");
      return;
    }

    if (!remark || !checkValidString(remark)) {
      ZCommon.ShowSnack("Please fill Remarks !");
      return;
    }

    const params_staff = {
      ActionTypeId: "5",
      ReasonId: selectReason.ReasonId,
      Remarks: remark,
      StaffAttendanceId: item_details.StaffAttendanceId,
    };

    ZConsole("Params ", params_staff);

    setShowRemoveFrom(false);
    setShowRemove(true);
  };

  const RemoveEntery = async () => {
    ZCommon.ShowLoading(true);

    const params_staff = {
      ActionTypeId: "5",
      ReasonId: selectReason.ReasonId,
      Remarks: remark,
      StaffAttendanceId: item_details.StaffAttendanceId,
    };

    ZConsole("Params ", params_staff);

    const response = await apiRemoveStaffAttendance(params_staff);

    if (response && response.Message === "Success") {
      ZCommon.ShowSnack("Succssfully Updated");
      await ReloadStaffList();
    }

    ZCommon.ShowLoading(false);
  };

  const InfoEntery = async (id) => {
    info_details = "";
    ZCommon.ShowLoading(true);

    const params_staff = {
      ActionTypeId: id,
      StaffAttendanceId: item_details.StaffAttendanceId,
    };

    ZConsole("Params ", params_staff);

    const response = await apiInfoForStaffAttendance(params_staff);

    if (response && response.Message === "Success") {
      info_details = response.InfoForStaffAttendance[0];

      setShowInfo(true);
    }

    ZCommon.ShowLoading(false);
  };

  const SaveStaff = async () => {
    ZCommon.ShowLoading(true);
    var set_count = 0;
    for (let i = 0; i < staffList.length; i++) {
      if (staffList[i].DeleteFlag === "True") {
        set_count = set_count + 1;

        const params_staff = {
          StaffAttendanceDetailsId: staffList[i].StaffAttendanceDetailId,
          ActionTypeId: selectActionType.ActionTypeId,
          ReasonId: selectReason.ReasonId,
          Remarks: remark,
          ActionOnId:
            selectActionType.ActionTypeId === "5"
              ? selectActionOn.ActionONId
              : "0",
          ChangeDate:
            selectActionType.ActionTypeId !== "5"
              ? moment(valueDate, "DD-MMM-YYYY").format("YYYY-MM-DD")
              : "0",
          ChangeTime:
            selectActionType.ActionTypeId !== "5"
              ? moment(valueTime, "h:mm A").format("HH:mm")
              : "0",
          StaffId: staffList[i].StaffId,
          StaffAttendanceId: staffList[i].StaffAttendanceId,
        };

        ZConsole("Params ", params_staff);

        const response = await apiSaveStaffAttendance(params_staff);

        if (response && response.Message === "Success") {
          ZConsole("Total ", Total);
          ZConsole("set_count ", set_count);
          if (Total === set_count) {
            ZCommon.ShowSnack("Succssfully Updated");
            //  await clearData();
            await ReloadStaffList();
          }
        }
      }
    }
    ZCommon.ShowLoading(false);
  };

  const clearData = async () => {
    setselectActionType("");
    setselectActionOn("");

    setValueDate("Pick Date");
    setValueTime("Pick Time");
    setSelectReason("");
    setRemark("");
    setShowReview(!showReview);
  };

  const updateStaff = (Id, updatedObject) => {
    const updateArray = staffList.map((item) => {
      if (item.StaffAttendanceId === Id) {
        return { ...item, ...updatedObject };
      }
      return item;
    });

    setStaffList(updateArray);
  };

  const technicianRenderItem = ({ item, index }) => {
    return (
      <View style={styles.card}>
        {/* Left Content */}
        <View key={index} style={styles.content}>
          {item.DataIncompleteWarning === "True" ? (
            <View style={{ flexDirection: "row", marginVertical: 5 }}>
              <Ionicons
                style={{ marginRight: 5 }}
                name={"warning-outline"}
                size={16}
                color={colors.red}
              />
              <ZText
                style={{
                  fontSize: 16,
                  color: colors.red,
                  fontFamily: Config.font.bold,
                }}
              >
                {item.StaffName}
              </ZText>
            </View>
          ) : (
            <ZText
              style={{
                fontSize: 16,
                fontFamily: Config.font.bold,
                marginVertical: 5,
              }}
            >
              {item.StaffName}
            </ZText>
          )}
          <ZText
            color2="t2"
            style={{
              fontSize: 14,
            }}
          >
            {item.DesignationName + " - [" + item.StaffCode + "]"}
          </ZText>

          <View style={{ flexDirection: "row" }}>
            <View style={{ flex: 1 }}>
              <ZText
                style={{
                  fontSize: 12,
                  // color: 'gray'
                  marginVertical: 5,
                }}
              >
                Shift{" "}
                <ZText
                  style={{
                    fontSize: 12,
                    color: colors.button,
                    marginLeft: 5,
                  }}
                >
                  {item.IsNightShit === "True"
                    ? item.ShiftName +
                      " [" +
                      moment(item.TimeIn, "HH:mm:ss").format("hh:mm A") +
                      " - " +
                      moment(item.TimeOut, "HH:mm:ss").format("hh:mm A") +
                      "] "
                    : item.IsLeaveType === "True"
                    ? item.ShiftName
                    : item.ShiftName +
                      " [" +
                      moment(item.TimeIn, "HH:mm:ss").format("hh:mm A") +
                      " - " +
                      moment(item.TimeOut, "HH:mm:ss").format("hh:mm A") +
                      "] "}
                </ZText>
              </ZText>
              {item.IsNightShit === "True" ? (
                <Ionicons
                  style={{ marginLeft: 10, marginTop: 5 }}
                  name={"eye"}
                  size={18}
                  color={colors.red}
                />
              ) : item.IsLeaveType === "True" ? (
                <ZText
                  style={{
                    fontSize: 12,
                    color: colors.button,
                    marginLeft: 10,
                    marginTop: 5,
                  }}
                >
                  Non-Duty Shifts
                </ZText>
              ) : null}
            </View>
            <View>
              {item.StatusId !== "3" ? (
                <TouchableOpacity
                  onPress={() => {
                    item_details = item;
                    setShowRemoveFrom(true);
                  }}
                >
                  <Ionicons
                    style={{ marginLeft: 10, marginTop: 5 }}
                    name={"trash-outline"}
                    size={18}
                    color={colors.red}
                  />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          <View style={styles.separator} />

          <View style={styles.row_}>
            <Icon name="clock-outline" size={18} color={colors.black} />

            <View
              style={{
                flexDirection: "row",
                marginLeft: 6,
              }}
            >
              <ZText
                style={{
                  fontSize: 11,
                  // color: 'gray'
                }}
              >
                Punch In -{" "}
              </ZText>

              <ZText
                style={[
                  styles.txtPunchs,
                  {
                    color:
                      item.PunchInFlag === "True" ? colors.red : colors.black,
                  },
                  item.StatusId === "3"
                    ? {
                        textDecorationLine: "line-through",
                        textDecorationStyle: "solid",
                        color: colors.red,
                      }
                    : null,
                ]}
              >
                {moment(item.PunchIn, "M/D/YYYY h:mm:ss A").format(
                  "MMM DD YYYY hh:mm A"
                )}
              </ZText>

              {item.PunchInFlag === "True" ? (
                <TouchableOpacity
                  key={index}
                  onPress={() => {
                    item_details = item;
                    //  setShowPunchIn(!showPunchIn);
                    InfoEntery("3");
                  }}
                >
                  <Ionicons
                    style={{ marginLeft: 10 }}
                    name={"information-circle-outline"}
                    size={15}
                    color={colors.red}
                  />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          {item.PunchInFlag === "True" && showPunchIn ? (
            <View style={styles.row_}>
              <View
                style={{
                  flexDirection: "row",
                  marginLeft: 6,
                }}
              >
                <ZText
                  style={{
                    fontSize: 11,
                    // color: 'gray'
                  }}
                >
                  Punch In -{" "}
                </ZText>

                <ZText
                  style={[
                    styles.txtPunchs,
                    {
                      color: colors.red,
                    },
                  ]}
                >
                  {moment(item.OriginalPunchIn, "M/D/YYYY h:mm:ss A").format(
                    "MMM DD YYYY hh:mm A"
                  )}
                </ZText>
              </View>
            </View>
          ) : null}

          {item.BreakDetails?.length ? (
            <View style={styles.row_}>
              <Ionicons name="repeat-outline" size={18} color={colors.black} />
              <ZText style={styles.info}>Breaks:</ZText>
            </View>
          ) : null}

          {item.BreakDetails?.length
            ? item.BreakDetails.map((breakItem, index) => (
                <View key={index}>
                  <View style={styles.breaks}>
                    <ZText
                      style={{
                        fontSize: 11,
                      }}
                    >
                      • {breakItem.ActionType} -{" "}
                    </ZText>
                    <ZText
                      style={[
                        styles.txtPunchs,
                        {
                          color:
                            breakItem.BreakFlag === "True"
                              ? colors.red
                              : colors.black,
                        },
                        item.StatusId === "3"
                          ? {
                              textDecorationLine: "line-through",
                              textDecorationStyle: "solid",
                              color: colors.red,
                            }
                          : null,
                      ]}
                    >
                      {moment(
                        breakItem.ModifiedValue,
                        "M/D/YYYY h:mm:ss A"
                      ).format("MMM DD YYYY hh:mm A")}
                    </ZText>
                    {/* {moment(
                        breakItem.ModifiedValue,
                        "M/D/YYYY h:mm:ss A"
                      ).format("MMM DD YYYY hh:mm A") +
                        ` (${breakItem.TimeDifference})`} */}
                    {breakItem.BreakFlag === "True" ? (
                      <TouchableOpacity
                        key={index}
                        onPress={() => {
                          //  ZConsole("index ", breakItem.Id);
                          //  setShowBreak(!showBreak);

                          info_details = breakItem;

                          setShowInfo(true);
                        }}
                      >
                        <Ionicons
                          style={{ marginLeft: 10 }}
                          name={"information-circle-outline"}
                          size={15}
                          color={colors.red}
                        />
                      </TouchableOpacity>
                    ) : null}

                    {breakItem.ActionTypeId === "1" ? (
                      breakItem.NewBreakEndAllowed === "True" ? (
                        <Image
                          source={NewIcon}
                          style={{
                            marginLeft: 10,
                            width: 15,
                            height: 15,
                          }}
                        />
                      ) : null
                    ) : null}

                    {breakItem.ActionTypeId === "2" ? (
                      breakItem.NewBreakStartAllowed === "True" ? (
                        <Image
                          source={NewIcon}
                          style={{
                            marginLeft: 10,
                            width: 15,
                            height: 15,
                          }}
                        />
                      ) : null
                    ) : null}
                  </View>
                  {showBreak ? (
                    <View style={styles.breaks}>
                      <ZText
                        style={{
                          fontSize: 11,
                          color: colors.red,
                        }}
                      >
                        * {breakItem.ActionType} -{" "}
                      </ZText>
                      <ZText
                        style={{
                          fontSize: 11,
                          color: colors.red,
                        }}
                      >
                        {moment(
                          breakItem.ActualBreakTime,
                          "M/D/YYYY h:mm:ss A"
                        ).format("MMM DD YYYY hh:mm A")}
                      </ZText>
                    </View>
                  ) : null}
                </View>
              ))
            : null}

          <View style={styles.row_}>
            <Icon name="flag-checkered" size={18} color={colors.black} />

            <View
              style={{
                flexDirection: "row",
                marginLeft: 6,
              }}
            >
              <ZText
                style={{
                  fontSize: 11,
                  // color: 'gray'
                }}
              >
                Punch Out -{" "}
              </ZText>

              <ZText
                style={[
                  styles.txtPunchs,
                  {
                    color:
                      item.PunchOutFlag === "True" ? colors.red : colors.black,
                  },
                  item.StatusId === "3"
                    ? {
                        textDecorationLine: "line-through",
                        textDecorationStyle: "solid",
                        color: colors.red,
                      }
                    : null,
                ]}
              >
                {moment(item.PunchOut, "M/D/YYYY h:mm:ss A").format(
                  "MMM DD YYYY hh:mm A"
                )}
              </ZText>

              {item.PunchOutFlag === "True" ? (
                <TouchableOpacity
                  key={index}
                  onPress={() => {
                    item_details = item;
                    // setShowPunchOut(!showPunchOut);
                    InfoEntery("4");
                  }}
                >
                  <Ionicons
                    style={{ marginLeft: 10 }}
                    name={"information-circle-outline"}
                    size={15}
                    color={colors.red}
                  />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
          {item.PunchOutFlag === "True" && showPunchOut ? (
            <View style={styles.row_}>
              <View
                style={{
                  flexDirection: "row",
                  marginLeft: 6,
                }}
              >
                <ZText
                  style={{
                    fontSize: 11,
                    // color: 'gray'
                  }}
                >
                  Punch Out -{" "}
                </ZText>

                <ZText
                  style={[
                    styles.txtPunchs,
                    {
                      color: colors.red,
                    },
                  ]}
                >
                  {moment(item.OriginalPunchOut, "M/D/YYYY h:mm:ss A").format(
                    "MMM DD YYYY hh:mm A"
                  )}
                </ZText>
              </View>
            </View>
          ) : null}

          <View style={styles.summaryRow}>
            <ZText style={{ fontSize: 10 }}>
              Total Logged: {item.TotalLoggedTime}
            </ZText>
            <ZText style={{ fontSize: 10 }}>
              Total Break: {item.TotalBreak}
            </ZText>
          </View>
        </View>

        {/* Right Vertical Bar */}
        <TouchableOpacity
          disabled={item.StatusId !== "3" ? false : true}
          style={styles.statusColumn}
          onPress={() => {
            props.navigation.navigate("PunchsAmendment", {
              tech_details: item,
            });
          }}
        >
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name={"radio-button-on-sharp"}
              size={20}
              color={
                item.StatusId === "4"
                  ? "green"
                  : item.StatusId === "3"
                  ? "red"
                  : colors.text2
              }
            />
          </View>
          <View
            style={{
              flex: 1.5,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={[
                styles.statusLabel,
                {
                  color:
                    item.StatusId === "4"
                      ? "green"
                      : item.StatusId === "3"
                      ? "red"
                      : colors.text2,
                },
              ]}
            >
              {item.StatusName}
            </Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              flex: 2,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={styles.statusLabel}>
              Total Work {item.TotalWorkTime}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };
  const loadStaffList = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AttendanceDate: attendanceDate,
      ClientContractId: ClientContractId,
    };
    const response = await apiStaffAttendanceDetails(params);
    if (response && response.Message === "Success") {
      if (response.StaffAttendanceDetails?.length) {
        var arrStaff = response?.StaffAttendanceDetails;
        if (arrStaff) {
          /*   arrStaff = arrStaff.map((ele) => {
            return { ...ele, DeleteFlag: "false" };
          });
 */
          setStaffList(arrStaff);
          setFilterDates(arrStaff);

          system_enty_count = arrStaff.filter(
            (item) => item["StatusId"] === "1" || item["StatusId"] === "2"
          );

          setcountSystem(system_enty_count?.length);
          modified_count = arrStaff.filter((item) => item["StatusId"] === "4");

          setcountModified(modified_count?.length);

          deleted_count = arrStaff.filter((item) => item["StatusId"] === "3");
          setcountDeleted(deleted_count?.length);

          in_complete_count = arrStaff.filter(
            (item) => item["DataIncompleteWarning"] === "False"
          );

          setcountInComplete(in_complete_count?.length);

          var tot =
            Number(system_enty_count.length) +
            Number(modified_count.length) +
            Number(deleted_count.length);

          var tot_ic = Number(tot) - Number(in_complete_count.length);
          setcountTotalIncomplete(tot_ic);
          setcountTotal(Number(tot));
        }
      }
    }
    ZCommon.ShowLoading(false);
  };

  const ReloadStaffList = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AttendanceDate: attendanceDate,
      ClientContractId: ClientContractId,
    };
    const response = await apiStaffAttendanceDetails(params);
    if (response && response.Message === "Success") {
      if (response.StaffAttendanceDetails?.length) {
        var arrStaff = response?.StaffAttendanceDetails;
        if (arrStaff) {
          /*   arrStaff = arrStaff.map((ele) => {
            return { ...ele, DeleteFlag: "false" };
          }); */

          setStaffList(arrStaff);
          setFilterDates(arrStaff);
        }
      }
    }
    ZCommon.ShowLoading(false);
  };

  const loadActionType = async () => {
    setActionType([]);
    setselectActionType("");
    const params = {};
    const response = await apiStaffAttendanceType(params);
    if (response && response.Message === "Success") {
      if (response.AttendanceActionType?.length) {
        setActionType(response.AttendanceActionType);
      }
    }
  };

  const loadActionReason = async () => {
    setReason([]);
    setSelectReason("");
    const params = {
      ActionTypeId: "5",
    };
    const response = await apiStaffAttendanceReason(params);
    if (response && response.Message === "Success") {
      if (response.StaffAttendanceReason?.length) {
        setReason(response.StaffAttendanceReason);
      }
    }
  };

  const loadActionOn = async (id) => {
    setActionOn([]);
    setselectActionOn("");
    const params = {
      ActionTypeId: id,
    };
    const response = await apiStaffAttendanceActionONType(params);
    if (response && response.Message === "Success") {
      if (response.AttendanceActionONType?.length) {
        setActionOn(response.AttendanceActionONType);
      }
    }
  };

  const Validation = async (isFrom) => {
    var check = false;

    /*  for (let i = 0; i < addMemberList.length; i++) {
      if (addMemberList[i]["DataIncompleteWarning"] === "True") {
        check = true;
        break;
      }
    } */
    // if (check) {

    let update_count = 0;

    const tot = staffList.filter(
      (ele) => ele.DataIncompleteWarning === "False"
    );

    ZConsole("Total Length ", tot.length);
    ZCommon.ShowLoading(true);

    for (let i = 0; i < staffList.length; i++) {
      if (staffList[i]["DataIncompleteWarning"] === "False") {
        ZConsole("staffList", staffList[i]);

        const params = {
          AttendanceDate: attendanceDate,
          ClientContractId: ClientContractId,
          StaffAttendanceId: staffList[i].StaffAttendanceId,
        };
        ZConsole("params ", params);
        const response = await apiDaySubmit(params);
        if (response && response.Message === "Success") {
          update_count = update_count + 1;
        }
      }
    }

    ZCommon.ShowLoading(false);
    if (update_count === tot.length) {
      ZCommon.ShowSnack("Succssfully Updated");
      props.navigation.pop();
    }
  };

  const saveDaySubmit = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AttendanceDate: attendanceDate,
      ClientContractId: ClientContractId,
      StaffAttendanceId: "",
    };
    const response = await apiDaySubmit(params);
    if (response && response.Message === "Success") {
      ZCommon.ShowSnack("Succssfully Updated");
      props.navigation.pop();
    }
    ZCommon.ShowLoading(false);
  };

  const pageData = async () => {
    await loadStaffList();
    //   await loadActionType();
    await loadActionReason();
    // await loadStaffDetails();
  };

  const updateHistoryList = () => {
    var farr = [];

    if (isSystemEntry && isModified && isDeleted) {
      farr = [...staffList];
    } else if (!isSystemEntry && !isModified && !isDeleted) {
      farr = [];
    } else {
      if (isSystemEntry) {
        farr = staffList.filter(
          (item) => item["StatusId"] === "1" || item["StatusId"] === "2"
        );
      }
      if (isModified) {
        farr = farr.concat(
          staffList.filter((item) => item["StatusId"] === "4")
        );
      }
      if (isDeleted) {
        farr = farr.concat(
          staffList.filter((item) => item["StatusId"] === "3")
        );
      }
    }

    setFilterDates(farr);
  };

  const updateHistoryListShow = () => {
    var farr = [];

    if (isSystemEntryShow && isModifiedShow && isDeletedShow) {
      farr = [...staffListShow];
    } else if (!isSystemEntryShow && !isModifiedShow && !isDeletedShow) {
      farr = [];
    } else {
      if (isSystemEntryShow) {
        farr = staffListShow.filter(
          (item) => item["StatusId"] === "1" || item["StatusId"] === "2"
        );
      }
      if (isModifiedShow) {
        farr = farr.concat(
          staffListShow.filter((item) => item["StatusId"] === "4")
        );
      }
      if (isDeletedShow) {
        farr = farr.concat(
          staffListShow.filter((item) => item["StatusId"] === "3")
        );
      }
    }

    setFilterDates(farr);
  };
  const InfoRow = (props) => {
    return (
      <View style={{ flexDirection: "row" }}>
        <ZText style={{ flex: 0.4, fontSize: 12 }}>{props.label}</ZText>
        <ZText style={{ flex: 1, fontSize: 12 }}>{props.value}</ZText>
      </View>
    );
  };
  const InfoRowitaly = (props) => {
    return (
      <View style={{ flexDirection: "row" }}>
        <ZText
          style={{ flex: 0.4, fontFamily: Config.font.italic, fontSize: 12 }}
        >
          {props.label}
        </ZText>
        <ZText
          style={{ flex: 1, fontFamily: Config.font.italic, fontSize: 12 }}
        >
          {props.value}
        </ZText>
      </View>
    );
  };

  React.useEffect(() => {
    updateHistoryList();
  }, [isSystemEntry, isModified, isDeleted]);

  React.useEffect(() => {
    updateHistoryListShow();
  }, [isSystemEntryShow, isModifiedShow, isDeletedShow]);

  React.useEffect(() => {
    const willFocusSubscription = navigation.addListener("focus", () => {
      ZConsole("attendanceDate ", attendanceDate);
      ZConsole("ClientContractId ", ClientContractId);
      pageData();
    });
    return willFocusSubscription;
  }, [navigation]);

  /*   React.useEffect(() => {
    //  setShowReview(true);
    ZConsole("attendanceDate ", attendanceDate);
    ZConsole("ClientContractId ", ClientContractId);
    pageData();
  }, []); */

  return (
    <Provider>
      <View style={styles.container}>
        <Card style={styles.cardItemTable}>
          {/* Table */}
          <View>
            <View style={styles.row}>
              <ZText style={styles.cell}>{countSystem}</ZText>
              <ZText style={styles.cell}>{countModified}</ZText>
              <ZText style={styles.cell}>{countDeleted}</ZText>
              <ZText style={styles.cell}>
                {countTotalIncomplete} / {countTotal}
              </ZText>
            </View>

            <View style={styles.row}>
              <ZText style={styles.cell}>Original</ZText>
              <ZText style={styles.cell}>Modified</ZText>
              <ZText style={styles.cell}>Removed</ZText>
              <ZText
                style={[
                  styles.cell,
                  {
                    fontFamily: Config.font.bold,
                    color: colors.red,
                    textTransform: "uppercase",
                    paddingTop: 5,
                  },
                ]}
              >
                InComplete
              </ZText>
            </View>
          </View>

          {/* Toggle Row */}
          <View style={styles.toggleRow}>
            <ZText style={styles.toggleText}>Show Incomplete Only</ZText>
            <Switch
              style={{
                transform: [{ scaleX: 0.7 }, { scaleY: 0.7 }],
              }}
              value={isPendingOnly}
              onValueChange={toggleSwitch}
            />
          </View>
        </Card>

        <FlatList
          data={filterDates}
          renderItem={technicianRenderItem}
          keyExtractor={(item, index) => " " + index}
        />

        {staffList?.length ? (
          <>
            <SeperatorLine style={{ marginHorizontal: -10 }} />

            {isPendingOnly ? (
              <View style={styles.bottomStyle}>
                <TouchableOpacity
                  style={styles.bottomContent}
                  onPress={() => {
                    setisSystemEntryShow(!isSystemEntryShow);
                  }}
                >
                  <Image
                    style={{ width: 15, height: 15, tintColor: colors.text2 }}
                    source={isSystemEntryShow ? PendingIcon : EmptyIcon}
                    resizeMode={"cover"}
                  />
                  <ZText style={([styles.titleStyle], { marginLeft: 5 })}>
                    Original
                  </ZText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.bottomContent, { marginHorizontal: 10 }]}
                  onPress={() => {
                    setisModifiedShow(!isModifiedShow);
                  }}
                >
                  <Image
                    style={{ width: 15, height: 15, tintColor: "green" }}
                    source={isModifiedShow ? PendingIcon : EmptyIcon}
                    resizeMode={"cover"}
                  />
                  <ZText style={([styles.titleStyle], { marginLeft: 5 })}>
                    Modified
                  </ZText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.bottomContent}
                  onPress={() => {
                    setisDeletedShow(!isDeletedShow);
                  }}
                >
                  <Image
                    style={{ width: 15, height: 15, tintColor: "red" }}
                    source={isDeletedShow ? PendingIcon : EmptyIcon}
                    resizeMode={"cover"}
                  />

                  <ZText style={([styles.titleStyle], { marginLeft: 5 })}>
                    Removed
                  </ZText>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.bottomStyle}>
                <TouchableOpacity
                  style={styles.bottomContent}
                  onPress={() => {
                    setisSystemEntry(!isSystemEntry);
                  }}
                >
                  <Image
                    style={{ width: 15, height: 15, tintColor: colors.text2 }}
                    source={isSystemEntry ? PendingIcon : EmptyIcon}
                    resizeMode={"cover"}
                  />
                  <ZText style={([styles.titleStyle], { marginLeft: 5 })}>
                    Original
                  </ZText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.bottomContent, { marginHorizontal: 10 }]}
                  onPress={() => {
                    setisModified(!isModified);
                  }}
                >
                  <Image
                    style={{ width: 15, height: 15, tintColor: "green" }}
                    source={isModified ? PendingIcon : EmptyIcon}
                    resizeMode={"cover"}
                  />
                  <ZText style={([styles.titleStyle], { marginLeft: 5 })}>
                    Modified
                  </ZText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.bottomContent}
                  onPress={() => {
                    setisDeleted(!isDeleted);
                  }}
                >
                  <Image
                    style={{ width: 15, height: 15, tintColor: "red" }}
                    source={isDeleted ? PendingIcon : EmptyIcon}
                    resizeMode={"cover"}
                  />

                  <ZText style={([styles.titleStyle], { marginLeft: 5 })}>
                    Removed
                  </ZText>
                </TouchableOpacity>
              </View>
            )}

            <View style={{ paddingBottom: insets.bottom }}>
              <View
                style={{
                  flexDirection: "row",
                  marginVertical: 10,
                  marginHorizontal: 10,
                }}
              >
                <ZAppButton
                  style={{ flex: 1 }}
                  caption={"Day Submit"}
                  onPress={() => {
                    setShowReview(!showReview);
                  }}
                />
                {/*  <View style={{ width: 10 }} />
              <ZAppButton2
                style={{ flex: 1 }}
                caption={"Delete"}
                onPress={() => {
                  const staff_result = staffList
                    .filter((emp) => emp.DeleteFlag === "true")
                    .map((emp) => emp.StaffName)
                    .join(", " + "\n");

                  staff_names = staff_result;
                  ZConsole("staff_result ", staff_result);
                  Validation(2);
                }}
              /> */}
              </View>
            </View>
          </>
        ) : null}
      </View>

      <Portal>
        {/* Warning for the Day Submit */}
        <Modal style={{ justifyContent: "center" }} visible={showReview}>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              paddingHorizontal: 5,
              marginHorizontal: 20,
              marginVertical: 10,
              borderRadius: 10,
            }}
          >
            <View
              style={{
                paddingHorizontal: 10,
                // justifyContent: "center",
                //   alignItems: "center",
              }}
            >
              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Ionicons
                  style={{ marginVertical: 5 }}
                  name="information-circle-outline"
                  size={30}
                  color={colors.button}
                />

                <ZText style={{ fontSize: 12, marginVertical: 10 }}>
                  This action will submit these punch data for the date{" "}
                  {moment(attendanceDate, "M/D/YYYY h:mm:ss A").format(
                    "dddd, DD MMMM YYYY"
                  )}
                  . No further changes will be allowed for this date. The
                  summary of the technician count being submitted is as follows:
                </ZText>
              </View>
              <View
                style={{
                  // flex:1,
                  //backgroundColor: "green",
                  justifyContent: "center",
                  alignItems: "flex-start",
                  paddingHorizontal: 10,
                }}
              >
                <View style={styles.row}>
                  <ZText style={styles.cell}>{countSystem}</ZText>
                  <ZText style={styles.cell}>{countModified}</ZText>
                  <ZText style={styles.cell}>{countDeleted}</ZText>
                </View>

                <View style={styles.row}>
                  <ZText style={styles.cell}>Original</ZText>
                  <ZText style={styles.cell}>Modified</ZText>
                  <ZText style={styles.cell}>Removed</ZText>
                </View>
                {/*     <ZText style={{ fontSize: 10 }}>
                  {`Original (${system_enty_count?.length || 0})`}
                </ZText>
                <ZText style={{ fontSize: 10 }}>{`Modified (${
                  modified_count?.length || 0
                })`}</ZText>
                <ZText style={{ fontSize: 10 }}>{`Removed (${
                  deleted_count?.length || 0
                })`}</ZText>
                <ZText style={{ fontSize: 10 }}>{`In Complete (${
                  in_complete_count?.length || 0
                })`}</ZText> */}
              </View>

              <ZText style={{ fontSize: 12, marginVertical: 10 }}>
                The following Technicians have 'INCOMPLETE' Punch data, which
                will be excluded from this submission and if not updated
                manually prior to the target update date, the system will be
                auto process the same based on the company policy.
              </ZText>

              <View style={{ flexDirection: "row" }}>
                <View style={{ flex: 1 }}></View>
                <View style={{ flex: 1 }}>
                  <View style={styles.row}>
                    <ZText style={styles.cell}>{countTotalIncomplete}</ZText>
                  </View>

                  <View style={styles.row}>
                    <ZText
                      style={[
                        styles.cell,
                        {
                          fontFamily: Config.font.bold,
                          color: colors.red,
                          textTransform: "uppercase",
                          paddingTop: 5,
                        },
                      ]}
                    >
                      InComplete
                    </ZText>
                  </View>
                </View>
                <View style={{ flex: 1 }}></View>
              </View>

              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <ZText
                  style={{
                    marginVertical: 10,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  Do you want to continue?
                </ZText>
              </View>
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

            <View style={{ flexDirection: "row" }}>
              <ZAppButton2
                style={{ marginRight: 5, flex: 1 }}
                caption={"Cancel"}
                onPress={() => {
                  setShowReview(!showReview);
                }}
              />

              <ZAppButton
                style={{ flex: 1 }}
                caption={"Submit"}
                onPress={() => {
                  Validation(1);
                }}
              />
            </View>
          </View>
        </Modal>
        {/* Delete Warning */}
        <Modal style={{ justifyContent: "center" }} visible={showRemove}>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              paddingHorizontal: 5,
              marginHorizontal: 20,
              marginVertical: 10,
              borderRadius: 10,
            }}
          >
            <View
              style={{
                paddingHorizontal: 10,
              }}
            >
              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Ionicons
                  style={{ marginVertical: 5 }}
                  name="information-circle-outline"
                  size={30}
                  color={colors.button}
                />

                <ZText style={{ fontSize: 16, marginVertical: 10 }}>
                  This action will delete all the entries.
                </ZText>
              </View>

              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <ZText
                  style={{
                    marginVertical: 10,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  Do you want to continue?
                </ZText>
              </View>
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

            <View style={{ flexDirection: "row" }}>
              <ZAppButton2
                style={{ marginRight: 5, flex: 1 }}
                caption={"No"}
                onPress={() => {
                  setSelectReason("");
                  setRemark("");
                  setShowRemove(!showRemove);
                }}
              />

              <ZAppButton
                style={{ flex: 1 }}
                caption={"Yes"}
                onPress={() => {
                  setShowRemove(!showRemove);
                  RemoveEntery();
                }}
              />
            </View>
          </View>
        </Modal>
        {/* Delete Details */}
        <Modal style={{ justifyContent: "center" }} visible={showRemoveFrom}>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              paddingHorizontal: 5,
              marginHorizontal: 20,
              marginVertical: 10,
              borderRadius: 10,
            }}
          >
            <View
              style={{
                paddingHorizontal: 10,
              }}
            >
              <View
                style={{
                  borderColor: colors.gray,
                  borderWidth: 1,
                  borderRadius: 5,
                  paddingHorizontal: 10,
                  paddingVertical: 10,
                }}
              >
                <ZText
                  style={{
                    fontSize: 16,
                    fontFamily: Config.font.bold,
                    color: colors.button,
                  }}
                >
                  {item_details.StaffName +
                    " - [" +
                    item_details.StaffCode +
                    "] - " +
                    item_details.DesignationName +
                    " - "}

                  <ZText
                    style={{
                      fontSize: 16,
                      fontFamily: Config.font.bold,
                      color: colors.button,
                    }}
                  >
                    {item_details.IsNightShit === "True"
                      ? item_details.ShiftName +
                        " [" +
                        moment(item_details.TimeIn, "HH:mm:ss").format(
                          "hh:mm A"
                        ) +
                        " - " +
                        moment(item_details.TimeOut, "HH:mm:ss").format(
                          "hh:mm A"
                        ) +
                        "] "
                      : item_details.IsLeaveType === "True"
                      ? item_details.ShiftName
                      : item_details.ShiftName +
                        " [" +
                        moment(item_details.TimeIn, "HH:mm:ss").format(
                          "hh:mm A"
                        ) +
                        " - " +
                        moment(item_details.TimeOut, "HH:mm:ss").format(
                          "hh:mm A"
                        ) +
                        "] "}
                  </ZText>
                </ZText>
              </View>
              <ZFormField
                label={"Reason"}
                mandatory={true}
                mt={5}
                valueField={
                  <Dropdown
                    style={styles.dropdown}
                    itemTextStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    //search
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    selectedTextStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    data={reason}
                    labelField="Reason"
                    valueField="ReasonId"
                    placeholder="Select Reason"
                    placeholderStyle={styles.placeholderStyles}
                    searchPlaceholder="Search..."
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
                onChangeText={setRemark}
                value={remark}
                placeholder={"Enter Remarks"}
                style={{ backgroundColor: colors.textbackgroundclr }}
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

            <View style={{ flexDirection: "row" }}>
              <ZAppButton2
                style={{ marginRight: 5, flex: 1 }}
                caption={"Cancel"}
                onPress={() => {
                  setSelectReason("");
                  setRemark("");
                  setShowRemoveFrom(!showRemoveFrom);
                }}
              />

              <ZAppButton
                style={{ flex: 1 }}
                caption={"Submit"}
                onPress={() => {
                  ValidationRemove();
                }}
              />
            </View>
          </View>
        </Modal>
        {/* Info Details */}
        <Modal style={{ justifyContent: "center" }} visible={showInfo}>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 5,
              paddingHorizontal: 5,
              marginHorizontal: 35,
              marginVertical: 5,
              borderRadius: 10,
            }}
          >
            <View
              style={{
                paddingHorizontal: 10,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "center",
                  alignItems: "center",
                  marginVertical: 10,
                }}
              >
                <Ionicons
                  style={{ marginVertical: 5 }}
                  name="information-circle-outline"
                  size={15}
                  color={colors.button}
                />

                <ZText style={{ fontSize: 15, marginLeft: 10 }}>Info</ZText>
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
                  paddingHorizontal: 10,
                  // justifyContent: "center",
                  //  alignItems: "center",
                  marginLeft: 35,
                  //  marginHorizontal: 10,
                  //flexDirection: "row",
                }}
              >
                <ZText style={{ color: colors.red, fontSize: 18 }}>
                  {"Action for " + info_details.ActionType}
                </ZText>

                {info_details.ActionTypeId === "1" ||
                info_details.ActionTypeId === "2" ? (
                  <ZText style={{ fontSize: 14 }}>
                    {"Original: " +
                      moment(
                        info_details.ActualBreakTime,
                        "M/D/YYYY h:mm:ss A"
                      ).format("MMM DD YYYY hh:mm A")}
                  </ZText>
                ) : (
                  <ZText style={{ fontSize: 14 }}>
                    {"Original: " +
                      moment(
                        info_details.OriginalValue,
                        "M/D/YYYY h:mm:ss A"
                      ).format("MMM DD YYYY hh:mm A")}
                  </ZText>
                )}

                <ZText style={{ fontSize: 14 }}>
                  {"Modified: " +
                    moment(
                      info_details.ModifiedValue,
                      "M/D/YYYY h:mm:ss A"
                    ).format("MMM DD YYYY hh:mm A")}
                </ZText>

                <View style={{ flexDirection: "row" }}>
                  <ZText style={{ flex: 2 }}> </ZText>
                  <ZText
                    style={{
                      flex: 1,
                      fontSize: 12,
                      color:
                        info_details.IsColorFlag === "False"
                          ? colors.red
                          : colors.green,
                    }}
                  >
                    {"(" + info_details.TimeDifference + ")"}
                  </ZText>
                </View>

                {/*  <InfoRowitaly
                  label={"Modified by"}
                  value={info_details.UpdatedBy}
                />
                <InfoRowitaly
                  label={"Modified on"}
                  value={
                    !isNullOrEmpty(info_details.UpdatedOn)
                      ? moment(
                          info_details.UpdatedOn,
                          "M/D/YYYY h:mm:ss A"
                        ).format("MMM DD YYYY hh:mm A")
                      : ""
                  }
                /> */}
              </View>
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
                paddingHorizontal: 10,
              }}
            >
              <ZText style={{ fontSize: 14 }}>{"Last Modified by: "}</ZText>
              <View style={{ flexDirection: "row" }}>
                <ZText style={{ fontSize: 14 }}>{info_details.UpdatedBy}</ZText>
                <ZText style={{ marginLeft: 5, fontSize: 14 }}>
                  {!isNullOrEmpty(info_details?.UpdatedOn)
                    ? moment(
                        info_details?.UpdatedOn,
                        "M/D/YYYY h:mm:ss A"
                      ).format("MMM DD YYYY hh:mm A")
                    : ""}
                </ZText>
              </View>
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
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <ZAppButton
                style={{ width: "45%" }}
                caption={"Ok"}
                onPress={() => {
                  setShowInfo(!showInfo);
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
  container: {
    flex: 1,
    backgroundColor: colors.pagebackground,
  },
  text: {
    fontSize: 24,
    color: "#333",
  },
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
    fontSize: 13,
    fontFamily: Config.font.regular,
  },
  selectedStyle: {
    color: colors.black,
    fontFamily: Config.font.regular,
  },
  cardItem: {
    backgroundColor: "#ffffff",
    marginHorizontal: 10,
    paddingVertical: 10,
    marginVertical: 5,
    borderRadius: 5,
    paddingHorizontal: 5,
  },
  cardItemTable: {
    backgroundColor: "#ffffff",
    marginHorizontal: 12,
    //  paddingVertical: 10,
    //  marginVertical: 5,
    marginTop: 5,
    borderRadius: 5,
    padding: 10,
    //  paddingHorizontal: 5,
  },
  verticalText: {
    fontSize: 10,
    fontFamily: Config.font.regular,
  },
  txtPunchs: {
    fontSize: 11,
    marginLeft: 5,
  },
  line: {
    textDecorationLine: "line-through",
    textDecorationStyle: "solid",
    color: colors.red,
  },
  bottomStyle: {
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    paddingVertical: 10,
    paddingHorizontal: 5,
  },
  titleStyle: {
    color: colors.text2,
    fontFamily: Config.font.regular,
    fontSize: 12,
    marginLeft: 10,
  },
  bottomContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  table: {
    //  borderWidth: 1,
    //  borderColor: "silver", 2
  },
  row: {
    flexDirection: "row",
  },
  cell: {
    flex: 1,
    paddingVertical: 2,
    paddingHorizontal: 3,
    borderWidth: 1,
    borderColor: "silver",
    textAlign: "center",
    fontSize: 10,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  toggleText: {
    flex: 1,
    fontSize: 12,
  },
  card: {
    flexDirection: "row",
    //borderWidth: 1,
    //   borderColor: "#999",
    borderRadius: 8,
    padding: 12,
    margin: 12,
    backgroundColor: "#fff",
  },
  content: {
    flex: 1,
    paddingRight: 10,
  },
  name: {
    fontWeight: "bold",
    fontSize: 16,
  },
  designation: {
    fontSize: 14,
    marginVertical: 2,
  },
  shift: {
    fontSize: 13,
    color: "#555",
    marginBottom: 6,
  },
  separator: {
    borderBottomWidth: 1,
    borderColor: "#ccc",
    marginVertical: 6,
  },
  row_: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 2,
  },
  info: {
    marginLeft: 6,
    fontSize: 12,
  },
  breaks: {
    marginLeft: 20,
    marginVertical: 4,
    flexDirection: "row",
  },
  break: {
    fontSize: 13,
    marginVertical: 1,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  statusColumn: {
    width: 60,
    // alignItems: 'center',
    //  justifyContent: 'center',
    borderLeftWidth: 1,
    borderColor: "#ccc",
    paddingLeft: 8,
  },
  circle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#888",
    marginBottom: 6,
  },
  statusLabel: {
    transform: [{ rotate: "-90deg" }],
    fontSize: 10,
    fontFamily: Config.font.regular,
    color: colors.black,
  },
  divider: {
    width: 1,
    height: 30,
    backgroundColor: "#ccc",
    marginBottom: 6,
  },
  statusDetail: {
    fontSize: 11,
    textAlign: "center",
  },
});
