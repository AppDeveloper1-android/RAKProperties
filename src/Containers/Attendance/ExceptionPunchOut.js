import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  Platform,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Dropdown } from "react-native-element-dropdown";
import { ZText } from "@/Components/zComps";
import {
  ZAppButton,
  SeperatorLine,
  ZFldDropDown,
  ZFormField,
  ZAppButton2,
} from "@/Components/appComps";
import { Config, colors, EndPoints } from "@/Config";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Modal, Provider, Portal } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import moment from "moment";
import {
  apiGetClientListForAttendace,
  apiGetContractListForAttendace,
  apiGetAreaGroupListForAttendace,
  apiGetTechnicianForAttendancePunchIn,
  apiGetTechnicianForAttendancePunchOut,
  apiAddStaffAttendance,
  apiAddTeamMemberContractHoursWithPhoto,
  apiTypePunchs,
  apiExceptionPunchInPunchOut,
} from "@/Services/getDBData";
import {
  ZConsole,
  mediaCamera,
  ZCommon,
  isNullOrEmpty,
} from "@/Services/zFunctions";
//Image Upload
import ReactNativeBlobUtil from "react-native-blob-util";
import Zbox from "@/Config/Zbox";

let ImageDateAndTime, TodayDate, DateAndTime, ImageFileName;
var imageUri;

const data = [
  { label: "Item 1", value: "1" },
  { label: "Item 2", value: "2" },
  { label: "Item 3", value: "3" },
  { label: "Item 4", value: "4" },
  { label: "Item 5", value: "5" },
  { label: "Item 6", value: "6" },
  { label: "Item 7", value: "7" },
  { label: "Item 8", value: "8" },
];

export default ExceptionPunchOut = (props) => {
  /* const { isRemove } = props.route?.params */

  /// const [time, setTime] = useState(moment().format("hh:mm:ss a"));
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState([]);
  const [imgList, setIMGList] = useState([]);
  const [showModel, setShowModel] = useState(false);
  const [clientList, setClientList] = useState([]);
  const [selectClient, setSelectClient] = useState([]);
  const [contractList, setContractList] = useState([]);
  const [selectContract, setSelectContract] = useState([]);
  const [areaList, setAreaList] = useState([]);
  const [selectArea, setSelectArea] = useState([]);
  const [techPunchInList, setTechPunchInList] = useState([]);
  const [selectTechPunchIn, setSelectTechPunchIn] = useState([]);
  const [techPunchOutList, setTechPunchOutList] = useState([]);
  const [selectTechPunchOut, setSelectTechPunchOut] = useState([]);
  const [attendanceId, setAttendanceId] = useState([]);

  const [typeList, setTypeList] = useState([]);
  const [selectType, setSelectType] = useState({});

  const [image, setImage] = useState("");
  const [close, setClose] = useState(false);

  const [PunchIn, setPunchIn] = useState("");

  const [date, setDate] = useState(new Date());
  const [showContinue, setShowContinue] = useState(false);

  // Set the min date as 2 days ago
  const minDate = moment()
    .subtract(Config.MissedPunch, "days")
    .startOf("day")
    .toDate();
  // Set the max date as today
  const maxDate = moment().endOf("day").toDate();

  const [show, setShow] = useState(false);
  const [mode, setMode] = useState("date"); // or 'time'
  const [showTime, setShowTime] = useState(false);
  const openCamera = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];

      ImageFileName = "PI_" + moment().format("DDMMYYYYHHmmssA") + ".png";

      ZConsole("File Name ", ImageFileName);

      imageUri = img.uri;
      ZConsole("Image", imageUri);
      setImage(imageUri);
      setClose(true);
    }
  };

  const deleteAlert = () => {
    Alert.alert("Warning!", "Are you sure want to delete photo!", [
      {
        text: "No",
        onPress: () => ZConsole("Cancel Pressed"),
        style: "cancel",
      },
      {
        text: "Yes",
        onPress: () => {
          setImage("");
          setClose(false);
        },
      },
    ]);
  };

  const LoadType = async () => {
    setTypeList([]);
    setSelectType({});
    const params = {};
    const response = await apiTypePunchs(params);
    if (response && response.PunchInPunchOutList?.length) {
      const arr = response.PunchInPunchOutList;
      setTypeList(arr);
    }
  };

  const LoadClientList = async () => {
    const params = {};
    const response = await apiGetClientListForAttendace(params);
    if (response && response.Client[0]?.Clients?.length) {
      const arr = response.Client[0].Clients;
      ZConsole("LoadClient", arr);
      setClientList(arr);
    } else {
      ZCommon.ShowSnack("No Data Found");
    }
  };

  const LoadContractList = async (client_id) => {
    setContractList([]);
    setSelectContract("");

    setAreaList([]);
    setSelectArea("");

    setTechPunchInList([]);
    setSelectTechPunchIn("");

    setTypeList([]);
    setSelectType("");

    const params = {
      ClientId: client_id,
    };
    const response = await apiGetContractListForAttendace(params);
    if (response && response.Contract[0]?.Contracts?.length) {
      const arr = response.Contract[0].Contracts;
      setContractList(arr);
    } else {
      ZCommon.ShowSnack("No Data Found");
    }
  };

  const LoadAreaList = async (contract_id) => {
    setAreaList([]);
    setSelectArea("");

    setTechPunchInList([]);
    setSelectTechPunchIn("");

    setTechPunchOutList([]);
    setSelectTechPunchOut("");

    setTypeList([]);
    setSelectType("");

    const params = {
      ContractId: contract_id,
    };
    const response = await apiGetAreaGroupListForAttendace(params);
    if (response && response.AreaGroup[0]?.AreaGroups?.length) {
      const arr = response.AreaGroup[0].AreaGroups;
      setAreaList(arr);
    } else {
      ZCommon.ShowSnack("No Data Found");
    }
  };

  const LoadExceptionPunchInPunchOut = async (Id) => {
    setTechPunchInList([]);
    setSelectTechPunchIn("");

    const params = {
      // TypeId: Id,
      AreaGroupId: Id,
    };
    ZConsole("params ", params);
    const response = await apiExceptionPunchInPunchOut(params);
    if (response && response.TechnicianListForPunchInPunchOut?.length) {
      const arr = response.TechnicianListForPunchInPunchOut;
      setTechPunchInList(arr);
    } else {
      ZCommon.ShowSnack("There is no data  for technician to Punch-in");
    }
  };

  const AddPunchIn = async () => {
    ZConsole("AddPunchIn call");

    const params = {
      MemberId: selectTechPunchIn.StaffId,
      LeaderId: "0",
      sv_App_DayStartId:
        PunchIn === "1" ? "0" : selectTechPunchIn.sv_App_DayStartId,
      MemberName: selectTechPunchIn.StaffName,
      PunchIn: PunchIn === "1" ? "1" : "0",
      Latitude: Config.latitude,
      Longitude: Config.longitude,
      ImageNames: ImageFileName,
      ContractId: selectContract.id,
      AttendanceSourceId: "4",
      ClientId: selectClient.Id,
      AreagroupId: selectArea.Id,
      IsLeader: "false",
    };
    ZConsole("PunchInApi", params);

    const response = await apiAddStaffAttendance(params);
    if (response) {
      var attendance_id = response.AddStaffAttendance[0].Member[0].Id;
      // ZConsole('arr', arr)
      const params = {
        ImageNames: ImageFileName,
        sv_App_StaffIds:
          PunchIn === "1" ? "0" : selectTechPunchIn.sv_App_DayStartId,
        ContractId: selectContract.id,
        sv_App_DayStartIds: attendance_id,
        HoursId: "0",
      };
      ZConsole("TeamApi", params);
      const response1 = await apiAddTeamMemberContractHoursWithPhoto(params);
      //ZConsole('arr', response1)

      setShowContinue(true);
    }

    ZCommon.ShowLoading(false);
  };

  const submitMedia = async () => {
    ReactNativeBlobUtil.fetch(
      "POST",
      Config.baseURLLocal + EndPoints.postImageAPI,
      {
        FileName: ImageFileName,
        SessionId: Config.deviceID,
        Token: Config.Token,
        DeviceName: Config.DeviceName,
        IPAddress: Config.IpAddress,
        UniqueReferenceKey: Config.deviceID,
        Accept: "application/json",
        "Content-Type": "application/octet-stream",
      },
      ReactNativeBlobUtil.wrap(image)
    )
      .then((res) => {
        const json1 = res.json();
        ZConsole("Submit Media ", json1);
        if (
          json1 &&
          json1.Project?.Message === "Recieved the image on server"
        ) {
          AddPunchIn();
        }
      })
      .catch((err) => {
        ZConsole("Submit Media Error", err);
      });
  };

  const Validation = () => {
    if (selectClient.length == 0) {
      ZCommon.ShowSnack("Please fill Above DropDown!");
      return;
    }
    if (selectContract.length == 0) {
      ZCommon.ShowSnack("Please fill Contract!");
      return;
    }
    if (selectArea.length == 0) {
      ZCommon.ShowSnack("Please fill Area Group!");
      return;
    }
    if (selectType.length == 0) {
      ZCommon.ShowSnack("Please fill Type!");
      return;
    }

    if (selectTechPunchIn.length == 0) {
      ZCommon.ShowSnack("Please fill Technician!");
      return;
    }

    if (selectContract.IsPhotoCompulsory === "True") {
      if (imgList.length < 1) {
        ZCommon.ShowSnack("Please Take Photo !");
        return 0;
      }
    }

    if (image.length > 0) {
      ZConsole("submitMedia call");
      ZCommon.ShowLoading(true);
      submitMedia();
    } else {
      ZConsole("submitWithoutMedia call");
      submitWithoutMedia();
    }
  };

  const submitWithoutMedia = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      MemberId: selectTechPunchIn.StaffId,
      LeaderId: "0",
      sv_App_DayStartId:
        PunchIn === "1" ? "0" : selectTechPunchIn.sv_App_DayStartId,
      MemberName: selectTechPunchIn.StaffName,
      PunchIn: PunchIn === "1" ? "1" : "0",
      Latitude: Config.latitude,
      Longitude: Config.longitude,
      ImageNames: ImageFileName,
      ContractId: selectContract.id,
      AttendanceSourceId: "4",
      ClientId: selectClient.Id,
      AreagroupId: selectArea.Id,
      IsLeader: "false",
    };
    ZConsole("PunchInApi", params);

    const response = await apiAddStaffAttendance(params);
    if (response) {
      var attendance_id = response.AddStaffAttendance[0].Member[0].Id;

      let msg;

      if (PunchIn === "1") {
        msg = "Punch Out Successfully !";
      } else {
        msg = "Punch In Successfully !";
      }
      ZCommon.ShowSnack(msg);

      setShowContinue(true);
    }
    ZCommon.ShowLoading(false);
  };

  const clear_Data = async () => {
    setAreaList([]);
    setSelectArea("");
    setClientList([]);
    setSelectClient("");
    setContractList([]);
    setSelectContract("");
    setTechPunchInList([]);
    setSelectTechPunchIn("");
    setTechPunchOutList([]);
    setSelectTechPunchOut("");
    setTypeList([]);
    setSelectType("");
    setIMGList([]);
    setImage("");
    setClose(false);
    setPunchIn("");

    ZCommon.ShowLoading(false);

    await LoadClientList();
  };

  const onChange = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShow(Platform.OS === "ios"); // keep picker open on iOS
    setDate(currentDate);
  };

  const onChangeTime = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowTime(Platform.OS === "ios"); // keep picker open on iOS
    setDate(currentDate);
  };

  const showMode = (currentMode) => {
    setShow(true);
    setMode(currentMode);
  };

  const showModeTime = (currentMode) => {
    setShowTime(true);
    setMode(currentMode);
  };

  React.useEffect(() => {
    ZConsole("PunchIn ", PunchIn);
    LoadClientList();
  }, []);

  return (
    <Provider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.mainBackground,
          paddingHorizontal: 15,
          paddingVertical: 15,
        }}
      >
        <ScrollView>
          <ZFormField
            mt={5}
            label={"Client"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
                style={styles.dropdown}
                search
                data={clientList}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                labelField="ClientName"
                searchField="ClientName"
                valueField="Id"
                placeholder={"Client"}
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                value={selectClient.Id}
                onChange={(item) => {
                  LoadContractList(item.Id);
                  setSelectClient(item);
                }}
              />
            }
          />

          <ZFormField
            mt={5}
            label={"Contract"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
                style={styles.dropdown}
                search
                data={contractList}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                labelField="ContractName"
                searchField="ContractName"
                valueField="id"
                placeholder={"Contract"}
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                value={selectContract}
                onChange={(item) => {
                  LoadAreaList(item.id);
                  setSelectContract(item);
                }}
              />
            }
          />

          <ZFormField
            mt={5}
            label={"Area Group"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
                style={styles.dropdown}
                search
                data={areaList}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                labelField="AreaGroupName"
                searchField="AreaGroupName"
                valueField="Id"
                placeholder={"Area Group"}
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                value={selectArea}
                onChange={(item) => {
                  setSelectArea(item);
                  // LoadType();

                  LoadExceptionPunchInPunchOut(item.Id);
                }}
              />
            }
          />

          <ZFormField
            mt={5}
            label={"Technician"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
                style={styles.dropdown}
                search
                data={techPunchInList}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                labelField="StaffName"
                searchField="StaffName"
                valueField="StaffId"
                //  placeholder={nRType === 1 ? 'Select Contract' : S_Contract}
                placeholder={"Technician"}
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                value={selectTechPunchIn.StaffId}
                onChange={(item) => {
                  setSelectTechPunchIn(item);
                  let formattedDate;
                  let punchType;
                  if (item.PunchingStatus === "1") {
                    punchType = "Last Punch In ";
                    formattedDate = moment(
                      item.PunchInDate,
                      "MM/DD/YYYY h:mm:ss A"
                    ).format("DD MMMM YYYY hh:mm A");
                  } else {
                    punchType = "Last Punch Out ";
                    formattedDate = moment(
                      item.PunchOutDate,
                      "MM/DD/YYYY h:mm:ss A"
                    ).format("DD MMMM YYYY hh:mm A");
                  }

                  const arr = {
                    Id: "1",
                    Name: punchType + " [ " + formattedDate + " ]",
                  };
                  setPunchIn(item.PunchingStatus);
                  setTypeList([arr]);
                  setSelectType(arr);
                }}
              />
            }
          />

          <ZFormField
            mt={5}
            label={"Type"}
            mandatory={true}
            valueField={
              <Dropdown
                disable={true}
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
                style={styles.dropdown}
                search
                data={typeList}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                labelField="Name"
                searchField="Name"
                valueField="Id"
                placeholder={"Type"}
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                value={selectType}
                onChange={(item) => {
                  setSelectType(item);
                }}
              />
            }
          />

          <ZText style={{ paddingVertical: 5 }}>Date & Time</ZText>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <TouchableOpacity
              onPress={() => showMode("date")}
              style={{
                borderWidth: 1,
                borderColor: colors.borderclr,
                backgroundColor: colors.textbackgroundclr,
                borderRadius: 5,
                paddingVertical: 10,
                paddingHorizontal: 5,
                width: "45%",
              }}
            >
              <ZText>
                {date.toLocaleString([], {
                  year: "numeric",
                  month: "short",
                  day: "2-digit",
                })}
              </ZText>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => showModeTime("time")}
              style={{
                borderWidth: 1,
                borderColor: colors.borderclr,
                backgroundColor: colors.textbackgroundclr,
                borderRadius: 5,
                paddingVertical: 10,
                paddingHorizontal: 5,
                width: "45%",
              }}
            >
              <ZText>
                {date.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                })}
              </ZText>
            </TouchableOpacity>
          </View>

          {show && (
            <DateTimePicker
              value={date}
              mode={mode}
              is24Hour={true}
              display="default"
              onChange={onChange}
              minimumDate={minDate}
              maximumDate={maxDate}
            />
          )}

          {showTime && (
            <DateTimePicker
              value={date}
              mode={mode}
              is24Hour={true}
              display="default"
              onChange={onChangeTime}
            />
          )}

          {!isNullOrEmpty(PunchIn) ? (
            <View style={{ paddingVertical: 10 }}>
              <ZFormField
                mt={10}
                label={"Photo"}
                mandatory={
                  selectContract.IsPhotoCompulsory === "True" ? true : false
                }
                valueField={<></>}
              />
              {/*   <View style={{ flexDirection: "row", alignItems: "center" }}>
              <ZText
                style={{
                  //  color: colors.black,
                  fontSize: 16,
                  // fontWeight: 'bold',
                  marginTop: 10,
                }}
              >
                {PunchIn === "1" ? "Punch-In-Photo" : "Punch-Out-Photo"}
              </ZText>
              <ZText style={{ color: "red" }}>
                {PunchIn === "1" ? "*" : null}
              </ZText>
            </View> */}

              {close ? (
                <View style={{ marginRight: 5, marginTop: 10, marginLeft: 10 }}>
                  <View>
                    <Image
                      style={{
                        width: Config.devWidth * 0.2,
                        height: Config.devWidth * 0.25,
                        borderWidth: 5,
                        borderRadius: 1,
                        //borderColor: 'gold',
                      }}
                      source={{
                        uri: image,
                      }}
                    />
                  </View>
                  {image ? (
                    <View style={[styles.closebox, { marginLeft: 20 }]}>
                      <TouchableOpacity
                        style={{ bottom: 8, left: 24 }}
                        onPress={() => deleteAlert()}
                      >
                        <Image
                          style={{ marginLeft: 25, height: 20, width: 20 }}
                          source={require("@/Assets/Images/close.png")}
                        />
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>
              ) : null}
              {!close ? (
                <TouchableOpacity
                  style={{
                    borderWidth: 1,
                    borderStyle: "dashed",
                    borderColor: colors.button,
                    paddingVertical: 10,
                    marginVertical: 10,
                    width: Config.devWidth * 0.2,
                    height: Config.devWidth * 0.25,
                    borderRadius: 5,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  onPress={() => {
                    openCamera();
                  }}
                >
                  <Ionicons
                    name="camera-outline"
                    size={30}
                    color={colors.button}
                  />
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}
        </ScrollView>

        {!isNullOrEmpty(PunchIn) ? (
          <>
            <SeperatorLine
              style={{ marginHorizontal: -15, marginVertical: 10 }}
            />
            <View style={{ paddingBottom: insets.bottom }}>
              <ZAppButton
                style={{ marginVertical: 10 }}
                caption={PunchIn === "1" ? "Punch Out" : "Punch In"}
                // onPress={() => props.navigation.navigate('AddDetails')}
                onPress={() => {
                  Validation();
                }}
              />
            </View>
          </>
        ) : null}
      </View>

      <Portal>
        <Modal style={{ justifyContent: "center" }} visible={showContinue}>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              paddingHorizontal: 15,
              borderRadius: 20,
              marginHorizontal: 20,
              //  alignItems:'center'
            }}
          >
            <View style={{ alignItems: "center", paddingVertical: 10 }}>
              <ZText
                style={{
                  //color: colors.text1,
                  fontSize: 16,
                  textAlign: "center",
                }}
              >
                Do you want to continue with another Technician in the same
                location?
              </ZText>
            </View>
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
                caption={"No"}
                onPress={() => {
                  setShowContinue(!showContinue);
                  clear_Data();
                }}
              />

              <ZAppButton
                style={{
                  width: "45%",
                  backgroundColor: colors.button,
                }}
                caption={"Yes"}
                onPress={() => {
                  setShowContinue(!showContinue);
                  setTypeList([]);
                  setSelectType({});
                  LoadExceptionPunchInPunchOut(selectArea.Id);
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
    backgroundColor: colors.textbackgroundclr,
    borderWidth: 0.5,
    height: 45,
    borderColor: "silver",
    borderRadius: 5,
    color: colors.black,
    // marginTop: 10,
    paddingVertical: 5,
    paddingHorizontal: 5,
    width: "100%",
    fontFamily: Config.font.regular,
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
    fontFamily: Config.font.light_hair_italic,
  },
  closebox: {
    alignItems: "flex-end",
    alignContent: "flex-end",
    justifyContent: "flex-end",
    position: "absolute",
  },
});
