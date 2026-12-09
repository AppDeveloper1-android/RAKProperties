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
import {
  checkValidString,
  isNullOrEmpty,
  ZCommon,
  ZConsole,
} from "@/Services/zFunctions";
import { Portal, Provider, Modal, Card } from "react-native-paper";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Dropdown } from "react-native-element-dropdown";
import { colors, Config } from "@/Config";
import Ionicons from "react-native-vector-icons/Ionicons";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import moment from "moment";
import { ZText } from "@/Components/zComps";
import {
  apiAttendanceDetailsByStaffId,
  apiRangeAllowed,
  apiSaveStaffAttendance,
  apiStaffAttendanceActionONType,
  apiStaffAttendanceReason,
  apiStaffAttendanceType,
} from "@/Services/getDBData";
import {
  SectionTitle,
  SeperatorLine,
  ZAppButton,
  ZAppButton2,
  ZFormField,
  ZFldTextBox,
  ZFldTextBox2,
} from "@/Components/appComps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
let staffDetails = "";

let fromTime = "";
let toTime = "";
let newTimeAllowed = false;
let dateValue = "";
let from_ = "",
  to_ = "";

let currentTime = "";
let arrStaff = "";
const PunchsAmendment = (props) => {
  const { tech_details } = props.route.params;
  const insets = useSafeAreaInsets();
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Remove time part for consistent comparison

  const [date, setDate] = useState(new Date());
  const [show, setShow] = useState(false);
  const [mode, setMode] = useState("date"); // or 'time'

  /* Time Picker */

  const [showPicker, setShowPicker] = useState(false);
  const [selectedTime, setSelectedTime] = useState("Pick Time");

  const [remark, setRemark] = useState("");
  const [selectReason, setSelectReason] = useState({});
  const [reason, setReason] = useState([]);

  const [valueDate, setValueDate] = useState("Pick Date");
  const [valueTime, setValueTime] = useState("Pick Time");

  const [actionType, setActionType] = useState([]);
  const [selectActionType, setselectActionType] = useState({});

  const [actionOn, setActionOn] = useState([]);
  const [selectActionOn, setselectActionOn] = useState({});

  const [fromTimeSelected, setFromTimeSelected] = useState("");
  const [toTimeSelected, setToTimeSelected] = useState("");

  const [fromRange, setFromRange] = useState("");
  const [toRange, setToRange] = useState("");

  const [actionOnFlag, setActionOnFlag] = useState(false);

  const [enable, setEnable] = useState(false);

  const [showRemove, setShowRemove] = useState(false);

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

  const loadActionReason = async (id) => {
    setReason([]);
    setSelectReason("");
    const params = {
      ActionTypeId: id,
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

  const loadStaffDetails = async (item) => {
    ZCommon.ShowLoading(true);
    const params = {
      AttendanceDate: tech_details.AttendanceDate,
      TechnicianId: tech_details.StaffId,
    };
    const response = await apiAttendanceDetailsByStaffId(params);
    if (response && response.Message === "Success") {
      if (response.AttendanceDetailsByStaffId?.length) {
        // staffDetails = response.AttendanceDetailsByStaffId[0];
        const arr = response.AttendanceDetailsByStaffId;

        arrStaff = arr.map((ele) => {
          const obj = {
            ...ele,
            ModifyBreakEndAllowed:
              ele.ModifyBreakEndAllowed === "False" ? false : true,
            ModifyBreakStartAllowed:
              ele.ModifyBreakStartAllowed === "False" ? false : true,
            ModifyPunchInAllowed:
              ele.ModifyPunchInAllowed === "False" ? false : true,
            ModifyPunchOutAllowed:
              ele.ModifyPunchOutAllowed === "False" ? false : true,
            NewBreakEndAllowed:
              ele.NewBreakEndAllowed === "False" ? false : true,
            NewBreakStartAllowed:
              ele.NewBreakStartAllowed === "False" ? false : true,
            NewPunchInAllowed: ele.NewPunchInAllowed === "False" ? false : true,
            NewPunchOutAllowed:
              ele.NewPunchOutAllowed === "False" ? false : true,
            DataIncompleteWarning:
              ele.DataIncompleteWarning === "False" ? false : true,
            DeleteFlag: ele.DeleteFlag === "False" ? false : true,
          };
          return obj;
        });
      }
    }

    ZCommon.ShowLoading(false);
  };

  /* {
      "ActionType": New",
      "AttendanceDate": "",
      "Id": "001",
      "OriginalValue": "",
      "PunchIn": "",
      "PunchOut": ""
    }, */

  const filterActionType = async (items) => {
    var arr = arrStaff.filter(
      (item) => item.ActionTypeId === items.ActionTypeId
    );

    staffDetails = arr[0];

    ZConsole("staffDetails ", staffDetails);
    await actionTypeVaildation(items);
  };

  const actionTypeVaildation = async (staff_item) => {
    await loadActionReason(staff_item.ActionTypeId);

    /* Punch In */
    if (staff_item.ActionTypeId === "3") {
      let items = [];
      var newPunchInAllowed = "";
      var punchNew = "";

      /* Modify PunchIn Allowed */
      if (staffDetails.ModifyPunchInAllowed) {
        punchNew = {
          ActionType:
            "Punch In - " +
            moment(tech_details.PunchIn, "M/D/YYYY h:mm:ss A").format(
              "MMM DD YYYY hh:mm A"
            ),
          AttendanceDate: tech_details.PunchIn,
          ModifyId: "0",
          Id: "0",
          ModifiedValue: tech_details.PunchIn,
          PunchIn: staffDetails.PunchInAllowedFrom,
          PunchOut: staffDetails.PunchInAllowedTo,
        };

        items.push(punchNew);
      }

      /* New PunchIn Allowed */
      if (staffDetails.NewPunchInAllowed) {
        newPunchInAllowed = {
          ActionType: "New PunchIn",
          AttendanceDate: "",
          Id: "1",
          ModifyId: "1",
          ModifiedValue: "",
          PunchIn: staffDetails.PunchInAllowedFrom,
          PunchOut: staffDetails.PunchInAllowedTo,
        };
        items.push(newPunchInAllowed);
      }

      ZConsole("New Item ", items.length);
      setActionOn(items);

      fromTime = moment(staffDetails.PunchInAllowedFrom, "M/D/YYYY h:mm:ss A");
      toTime = moment(staffDetails.PunchInAllowedTo, "M/D/YYYY h:mm:ss A");

      setFromTimeSelected(fromTime);
      setToTimeSelected(toTime);

      from_ = moment(
        staffDetails.PunchInAllowedFrom,
        "M/D/YYYY h:mm:ss A"
      ).format("h:mm A");

      to_ = moment(staffDetails.PunchInAllowedTo, "M/D/YYYY h:mm:ss A").format(
        "h:mm A"
      );

      setFromRange(from_);
      setToRange(to_);
      /*  if (items.length === 1) {
        setselectActionOn(items[0]);
      } */

      /* Punch Out */
    } else if (staff_item.ActionTypeId === "4") {
      let items = [];
      var newPunchOutAllowed = "";
      var punchNew = "";

      /* Modify PunchOut Allowed */
      if (staffDetails.ModifyPunchOutAllowed) {
        punchNew = {
          ActionType:
            "Punch Out - " +
            moment(tech_details.PunchOut, "M/D/YYYY h:mm:ss A").format(
              "MMM DD YYYY hh:mm A"
            ),
          AttendanceDate: tech_details.PunchOut,
          ModifyId: "0",
          Id: "0",
          ModifiedValue: tech_details.PunchOut,
          PunchIn: staffDetails.PunchOutAllowedFrom,
          PunchOut: staffDetails.PunchOutAllowedTo,
        };

        items.push(punchNew);
      }

      /* New PunchOut Allowed */
      if (staffDetails.NewPunchOutAllowed) {
        newPunchOutAllowed = {
          ActionType: "New PunchOut",
          AttendanceDate: "",
          Id: "1",
          ModifyId: "1",
          ModifiedValue: "",
          PunchIn: staffDetails.PunchOutAllowedFrom,
          PunchOut: staffDetails.PunchOutAllowedTo,
        };
        items.push(newPunchOutAllowed);
      }

      ZConsole("New Item ", items.length);
      setActionOn(items);

      fromTime = moment(staffDetails.PunchOutAllowedFrom, "M/D/YYYY h:mm:ss A");
      toTime = moment(staffDetails.PunchOutAllowedTo, "M/D/YYYY h:mm:ss A");

      setFromTimeSelected(fromTime);
      setToTimeSelected(toTime);

      ZConsole("fromTime ", fromTime);
      ZConsole("toTime ", toTime);

      from_ = moment(
        staffDetails.PunchOutAllowedFrom,
        "M/D/YYYY h:mm:ss A"
      ).format("h:mm A");
      to_ = moment(staffDetails.PunchOutAllowedTo, "M/D/YYYY h:mm:ss A").format(
        "h:mm A"
      );

      setFromRange(from_);
      setToRange(to_);

      /*   if (items.length === 1) {
        setselectActionOn(items[0]);
      } */
      /* Break End */
    } else if (staff_item.ActionTypeId === "1") {
      let items = [];
      var newBreakEndAllowed = "";
      /* Modify Break End Allowed */
      if (staffDetails.ModifyBreakEndAllowed) {
        const breakEndOnly = tech_details.BreakDetails?.filter(
          (item) => item.ActionType === "Break End"
        );

        const arrbreakEndOnly = breakEndOnly?.map((ele) => {
          const obj = {
            ...ele,
            ModifyId: "0",
            OriginalValue: ele.ActualBreakTime,
            ActionType:
              ele.ActionType +
              " " +
              moment(ele.ModifiedValue, "M/D/YYYY h:mm:ss A").format(
                "MMM DD YYYY hh:mm A"
              ),
          };
          return obj;
        });

        ZConsole("breakEndOnly ", arrbreakEndOnly);

        if (arrbreakEndOnly?.length) {
          items.push(arrbreakEndOnly);
        }
      }

      if (staffDetails.NewBreakEndAllowed) {
        newBreakEndAllowed = {
          ActionType: "New Break End",
          ActionTypeId: "2",
          TechnicianId: tech_details.StaffId,
          AttendanceDate: tech_details.AttendanceDate,
          Id: "1",
          ModifyId: "1",
          ModifiedValue: "",
          StaffAttendanceDetailsId: "0",
          StaffAttendanceId: "0",
          PunchIn: staffDetails.BreakEndAllowedFrom,
          PunchOut: staffDetails.BreakEndAllowedTo,
        };
        items.push(newBreakEndAllowed);
      }

      const mergedArray = items.flat(); // Flattens one level

      ZConsole(mergedArray);
      setActionOn(mergedArray);

      // if (mergedArray.length === 1) {
      //   setselectActionOn(mergedArray[0]);
      // }

      /* Break Start */
    } else if (staff_item.ActionTypeId === "2") {
      let items = [];
      var newBreakStartAllowed = "";
      /* Modify Break Start Allowed */
      if (staffDetails.ModifyBreakStartAllowed) {
        const breakStartOnly = tech_details.BreakDetails?.filter(
          (item) => item.ActionType === "Break Start"
        );

        const arrbreakStartOnly = breakStartOnly?.map((ele) => {
          const obj = {
            ...ele,
            ModifyId: "0",
            OriginalValue: ele.ActualBreakTime,
            ActionType:
              ele.ActionType +
              " " +
              moment(ele.ModifiedValue, "M/D/YYYY h:mm:ss A").format(
                "MMM DD YYYY hh:mm A"
              ),
          };
          return obj;
        });

        ZConsole("breakStartOnly ", arrbreakStartOnly);
        if (arrbreakStartOnly?.length) {
          items.push(arrbreakStartOnly);
        }
      }

      if (staffDetails.NewBreakStartAllowed) {
        newBreakStartAllowed = {
          ActionType: "New Break Start",
          ActionTypeId: "2",
          TechnicianId: tech_details.StaffId,
          AttendanceDate: tech_details.AttendanceDate,
          Id: "1",
          ModifyId: "1",
          ModifiedValue: "",
          StaffAttendanceDetailsId: "0",
          StaffAttendanceId: "0",
          PunchIn: staffDetails.BreakStartAllowedFrom,
          PunchOut: staffDetails.BreakStartAllowedTo,
        };
        items.push(newBreakStartAllowed);
      }

      const mergedArray = items.flat(); // Flattens one level

      ZConsole("Break Start Items", mergedArray);

      setActionOn(mergedArray);
    }
  };

  const ValidationAmendment = async () => {
    if (Object.keys(selectActionType).length == 0) {
      ZCommon.ShowSnack("Please select Action Type !");
      return;
    }

    if (selectActionType.ActionTypeId !== "5") {
      if (Object.keys(selectActionOn).length == 0) {
        ZCommon.ShowSnack("Please select Action On !");
        return;
      }

      if (selectedTime.length === 0 || selectedTime === "Pick Time") {
        ZCommon.ShowSnack("Please select Time");
        return 0;
      }
    }

    if (Object.keys(selectReason).length == 0) {
      ZCommon.ShowSnack("Please select Reason !");
      return;
    }

    if (!remark || !checkValidString(remark)) {
      ZCommon.ShowSnack("Please fill Remarks !");
      return;
    }

    if (selectActionType.ActionTypeId !== "5") {
      setEnable(true);
      await SaveStaffAttendance();
    } else {
      setShowRemove(true);
    }
  };

  const SaveStaffAttendance = async () => {
    ZCommon.ShowLoading(true);

    const params_staff = {
      ActionTypeId: selectActionType.ActionTypeId,
      ReasonId: selectReason.ReasonId,
      Remarks: remark,
      ActionOnId: selectActionOn.ModifyId,
      ChangeDate: dateValue,
      ChangeTime:
        selectActionType.ActionTypeId !== "5" ? selectedTime : currentTime,
      StaffId: tech_details.StaffId,
      StaffAttendanceId: tech_details.StaffAttendanceId,
      StaffAttendanceDetailsId:
        selectActionType.ActionTypeId === "1" ||
        selectActionType.ActionTypeId === "2"
          ? selectActionOn.StaffAttendanceDetailsId
          : staffDetails.StaffAttendanceDetailId,
    };

    ZConsole("Params ", params_staff);
    const response = await apiSaveStaffAttendance(params_staff);

    if (response && response.Message === "Success") {
      ZCommon.ShowSnack("Succssfully Updated");
      props.navigation.pop();
    } else {
      setEnable(false);
    }

    ZCommon.ShowLoading(false);
  };
  const loadRangeAllowed = async (item) => {
    const params = {
      AttendanceDate: item.AttendanceDate,
      TechnicianId: item.TechnicianId,
      ActionTypeId: selectActionType.ActionTypeId,
      StaffAttendanceDetailId: item.Id === "1" ? "0" : item.Id,
      //  StaffAttendanceDetailId: "0",
    };
    ZConsole("loadRangeAllowed ", params);

    const response = await apiRangeAllowed(params);

    if (response && response.Message === "Success") {
      const allowed = response.StaffAttendanceTimeValidation[0];

      ZConsole("AllowedFrom", allowed.AllowedFrom);
      ZConsole("AllowedTo", allowed.AllowedTo);

      fromTime = moment(allowed.AllowedFrom, "M/D/YYYY h:mm:ss A");
      toTime = moment(allowed.AllowedTo, "M/D/YYYY h:mm:ss A");

      setFromTimeSelected(fromTime);
      setToTimeSelected(toTime);

      ZConsole("fromTime 1", fromTime);
      ZConsole("toTime 1", toTime);
      from_ = moment(allowed.AllowedFrom, "M/D/YYYY h:mm:ss A").format(
        "h:mm A"
      );
      to_ = moment(allowed.AllowedTo, "M/D/YYYY h:mm:ss A").format("h:mm A");

      setFromRange(from_);
      setToRange(to_);

      //fromTime 1 "2025-06-16T05:02:32.000Z"
      // "2025-06-16T07:03:13.000Z"
      ZConsole("fromTime 11", from_);
      ZConsole("toTime 11", to_);
    }

    /* {
  "data": {
    "Error": null,
    "Message": "Success",
    "StaffAttendanceTimeValidation": [
      {
        "AllowedFrom": "6/16/2025 10:32:32 AM",
        "AllowedTo": "6/16/2025 1:26:44 PM"
      }
    ],
    "Status": "1"
  }
} */
  };

  const onTimeChange = (event, time) => {
    setShowPicker(false);
    if (time) {
      const selected = moment(time);

      /*   if (newTimeAllowed === true) {
        setSelectedTime(selected.format("hh:mm A"));
      } else { */
      const allowedDate = fromTimeSelected.format("YYYY-MM-DD");

      // Set same date for fair comparison
      const selectedWithSameDate = moment(
        `${allowedDate} ${selected.format("HH:mm:ss")}`
      );

      if (
        selectedWithSameDate.isSameOrAfter(fromTimeSelected) &&
        selectedWithSameDate.isSameOrBefore(toTimeSelected)
      ) {
        setSelectedTime(selectedWithSameDate.format("hh:mm A"));
        Alert.alert("✅ Time selected", selectedWithSameDate.format("hh:mm A"));
      } else {
        Alert.alert(
          "❌ Invalid Time",
          "Please select a time within allowed range"
        );
      }
    }
    //}
  };

  const pageData = async () => {
    await loadActionType();
    await loadStaffDetails();
  };

  const clearData = async () => {
    setFromTimeSelected("");
    setToTimeSelected("");
    setFromRange("");
    setToRange("");
    setselectActionOn("");
    setSelectedTime("Pick Time");
    setActionOnFlag(false);
    setRemark("");
  };

  React.useEffect(() => {
    ZConsole("tech_details", tech_details);

    currentTime = date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    ZConsole("currentTime", currentTime);
    dateValue = moment(
      tech_details.AttendanceDate,
      "M/D/YYYY h:mm:ss A"
    ).format("YYYY-MM-DD");
    ZConsole("Date ", dateValue);
    pageData();
  }, []);

  return (
    <Provider>
      <View style={styles.container}>
        <ScrollView>
          <View
            style={{
              // marginVertical: 8,
              // justifyContent: "center",
              //alignItems: "center",
              //paddingBottom: 5,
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
                // marginTop: 5,
                //paddingHorizontal: 10,
              }}
            >
              {tech_details.StaffName +
                " - [" +
                tech_details.StaffCode +
                "] - " +
                tech_details.DesignationName +
                " - "}

              <ZText
                style={{
                  fontSize: 16,
                  fontFamily: Config.font.bold,
                  color: colors.button,
                  // marginTop: 5,
                  //paddingHorizontal: 10,
                }}
              >
                {tech_details.IsNightShit === "True"
                  ? tech_details.ShiftName +
                    " [" +
                    moment(tech_details.TimeIn, "HH:mm:ss").format("hh:mm A") +
                    " - " +
                    moment(tech_details.TimeOut, "HH:mm:ss").format("hh:mm A") +
                    "] "
                  : tech_details.IsLeaveType === "True"
                  ? tech_details.ShiftName
                  : tech_details.ShiftName +
                    " [" +
                    moment(tech_details.TimeIn, "HH:mm:ss").format("hh:mm A") +
                    " - " +
                    moment(tech_details.TimeOut, "HH:mm:ss").format("hh:mm A") +
                    "] "}
              </ZText>
            </ZText>
          </View>
          <ZFormField
            label={"Action Type"}
            mandatory={true}
            mt={10}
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
                data={actionType}
                labelField="ActionType"
                valueField="ActionTypeId"
                placeholder="Select Action Type"
                placeholderStyle={styles.placeholderStyles}
                searchPlaceholder="Search..."
                value={selectActionType}
                onChange={(item) => {
                  setselectActionType(item);

                  clearData();

                  filterActionType(item);

                  // loadActionOn(item.ActionTypeId);
                }}
              />
            }
          />

          {selectActionType.ActionTypeId !== "5" ? (
            <ZFormField
              label={"Action On"}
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
                  data={actionOn}
                  labelField="ActionType"
                  valueField="ModifyId"
                  placeholder="Select Action On"
                  placeholderStyle={styles.placeholderStyles}
                  searchPlaceholder="Search..."
                  value={selectActionOn}
                  onChange={(item) => {
                    setSelectedTime("Pick Time");
                    ZConsole("item ModifyId ", item.ModifyId);

                    if (
                      selectActionType.ActionTypeId === "1" ||
                      selectActionType.ActionTypeId === "2"
                    ) {
                      loadRangeAllowed(item);
                    }

                    setActionOnFlag(true);
                    if (item.Id === "0") {
                      newTimeAllowed = true;
                    } else {
                      newTimeAllowed = false;
                    }

                    setselectActionOn(item);
                  }}
                />
              }
            />
          ) : null}

          {selectActionType.ActionTypeId !== "5" ? (
            <>
              {/*    <ZFormField
              label={"Date"}
              mandatory={true}
              mt={10}
              valueField={
                <View
                  style={{
                    flexDirection: "row",
                    //  justifyContent: "space-between",
                  }}
                >
                  <TouchableOpacity
                    disabled={true}
                    onPress={() => showMode("date")}
                    style={{
                      flex: 1,
                      alignItems: "center",
                      //justifyContent:'center',
                      flexDirection: "row",
                      height: 40,
                      backgroundColor: colors.textbackgroundclr,
                      borderWidth: 1,
                      borderColor: colors.borderclr,
                      borderRadius: 5,
                      color: colors.black,
                      //   marginTop: 10,
                      paddingVertical: 5,
                      paddingHorizontal: 5,
                      marginRight: 5,
                    }}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={25}
                      color={colors.button}
                    />
                    <ZText
                      style={{
                        fontSize: 12,
                        fontFamily: Config.font.regular,

                        paddingLeft: 10,
                        color: colors.black,
                      }}
                    >
                      {
                        moment(
                          tech_details.AttendanceDate,
                          "M/D/YYYY h:mm:ss A"
                        ).format("DD MMMM YYYY")
                      }
                    </ZText>
                  </TouchableOpacity>
                </View>
              }
            /> */}

              {actionOnFlag ? (
                <ZFormField
                  label={"Allowed Range"}
                  mandatory={true}
                  mt={5}
                  //  mb={5}
                  valueField={
                    <View style={{ flexDirection: "row" }}>
                      <View
                        style={[
                          styles.dropdown,
                          { flex: 1, justifyContent: "center" },
                        ]}
                      >
                        <ZText>From: {fromRange}</ZText>
                      </View>
                      <View style={{ width: 5 }} />
                      <View
                        style={[
                          styles.dropdown,
                          { flex: 1, justifyContent: "center" },
                        ]}
                      >
                        <ZText>To: {toRange}</ZText>
                      </View>
                    </View>
                  }
                />
              ) : null}

              <ZFormField
                label={"Time"}
                mandatory={true}
                mt={5}
                valueField={
                  <View
                    style={{
                      flexDirection: "row",
                      //  justifyContent: "space-between",
                    }}
                  >
                    <TouchableOpacity
                      onPress={() => setShowPicker(true)}
                      style={{
                        flex: 1,
                        alignItems: "center",
                        //justifyContent:'center',
                        flexDirection: "row",
                        height: 40,
                        backgroundColor: colors.textbackgroundclr,
                        borderWidth: 1,
                        borderColor: colors.borderclr,
                        borderRadius: 5,
                        color: colors.black,
                        //   marginTop: 10,
                        paddingVertical: 5,
                        paddingHorizontal: 5,
                        marginRight: 5,
                      }}
                    >
                      <Ionicons
                        name="time-outline"
                        size={25}
                        color={colors.button}
                      />
                      <ZText
                        style={{
                          fontSize: 12,
                          fontFamily: Config.font.regular,

                          paddingLeft: 10,
                          color: colors.black,
                        }}
                      >
                        {selectedTime}
                      </ZText>
                    </TouchableOpacity>
                  </View>
                }
              />
            </>
          ) : null}

          {showPicker && (
            <DateTimePicker
              mode="time"
              display="default" // or 'clock' or 'default'
              value={new Date()} // Initial value
              onChange={onTimeChange}
            />
          )}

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
        </ScrollView>
        <View style={{ flexDirection: "row" }}>
          {/*   <ZAppButton2
          style={{ marginRight: 5, flex: 1 }}
          caption={"Cancel"}
          onPress={() => {
            //  clearData();
          }}
        /> */}
          <View style={{ paddingBottom: insets.bottom }}>
            <ZAppButton
              disabled={enable}
              style={{
                flex: 1,
                backgroundColor: enable ? colors.gray : colors.button,
              }}
              caption={
                selectActionType.ActionTypeId !== "5"
                  ? "Modify"
                  : "Remove All Entries"
              }
              onPress={() => {
                ValidationAmendment();
              }}
            />
          </View>
        </View>
      </View>

      <Portal>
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
                  setEnable(false);
                  setShowRemove(!showRemove);
                }}
              />

              <ZAppButton
                style={{ flex: 1 }}
                caption={"Yes"}
                onPress={() => {
                  setEnable(true);
                  SaveStaffAttendance();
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
    backgroundColor: colors.mainBackground,
    paddingHorizontal: 15,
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
  verticalText: {
    transform: [{ rotate: "270deg" }], // or '270deg'
    fontSize: 12,
    // /backgroundColor:'green',
    color: colors.button,
    fontFamily: Config.font.bold,
  },
});

export default PunchsAmendment;
