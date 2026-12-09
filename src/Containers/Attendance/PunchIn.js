import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Dropdown } from "react-native-element-dropdown";
import { Modal, Provider, Portal } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import {
  ZAppButton,
  SeperatorLine,
  ZFldDropDown,
  ZFormField,
  ZAppButton2,
} from "@/Components/appComps";
import { Config, colors, EndPoints } from "@/Config";
import moment from "moment";
import {
  apiGetClientListForAttendace,
  apiGetContractListForAttendace,
  apiGetAreaGroupListForAttendace,
  apiGetTechnicianForAttendancePunchIn,
  apiGetTechnicianForAttendancePunchOut,
  apiAddStaffAttendance,
  apiAddTeamMemberContractHoursWithPhoto,
} from "@/Services/getDBData";
import { ZConsole, mediaCamera, ZCommon } from "@/Services/zFunctions";
//Image Upload
import ReactNativeBlobUtil from "react-native-blob-util";
import Zbox from "@/Config/Zbox";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
let clearItem = false;

export default PunchIn = (props) => {
  /* const { isRemove } = props.route?.params */

  const [time, setTime] = useState(moment().format("hh:mm a"));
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
  const [image, setImage] = useState("");
  const [close, setClose] = useState(false);

  const [showContinue, setShowContinue] = useState(false);

  const openCamera = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaCamera();
    if (pictures) {
      const img = pictures[0];

      ImageFileName = "PI_" + moment().format("DDMMYYYYHHmmssA") + ".png";

      ZConsole("File Name ", ImageFileName);

      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        imageDateTime: ImageFileName,
        DocumentDestination: img.uri,
        ftype: "png",
        Id: Math.floor(Math.random() * 100) + 1,
      };

      props.navigation.navigate("imageTimeStamp", {
        image_obj: new_Item,
        onTimeStampAdded: OnTimeStampAdded,
      });

      return;
    }
  };

  const OnTimeStampAdded = (new_Item) => {
    ZConsole("Added Item ", new_Item);
    setImage(new_Item.uri);
    setClose(true);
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

  const LoadTechPunchInList = async (area_id) => {
    setTechPunchInList([]);
    setSelectTechPunchIn("");
    const params = {
      AreaGroupId: area_id,
    };
    const response = await apiGetTechnicianForAttendancePunchIn(params);
    if (response && response.Technician[0]?.Technicians?.length) {
      const arr = response.Technician[0]?.Technicians;
      setTechPunchInList(arr);
    } else {
      ZCommon.ShowSnack("There is no data  for technician to Punch-in");
    }
  };

  const LoadTechPunchOutList = async (area_id) => {
    setTechPunchOutList([]);
    setSelectTechPunchOut("");
    const params = {
      AreaGroupId: area_id,
    };
    const response = await apiGetTechnicianForAttendancePunchOut(params);
    if (response && response.Technician[0]?.Technicians?.length) {
      const arr = response.Technician[0].Technicians;
      setTechPunchOutList(arr);
    } else {
      ZCommon.ShowSnack("There is no data  for technician to Punch-out");
    }
  };

  const AddPunchIn = async () => {
    const params = {
      MemberId:
        Zbox.PunchIn === "1"
          ? selectTechPunchIn.StaffId
          : selectTechPunchOut.StaffId,
      LeaderId: "0",
      sv_App_DayStartId:
        Zbox.PunchIn === "1" ? "0" : selectTechPunchOut.sv_App_DayStartId,
      MemberName:
        Zbox.PunchIn === "1"
          ? selectTechPunchIn.StaffName
          : selectTechPunchOut.StaffName,
      PunchIn: Zbox.PunchIn === "1" ? "1" : "0",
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
          Zbox.PunchIn === "1" ? "0" : selectTechPunchOut.sv_App_DayStartId,
        ContractId: selectContract.id,
        sv_App_DayStartIds: attendance_id,
        HoursId: "0",
      };
      ZConsole("TeamApi", params);
      const response1 = await apiAddTeamMemberContractHoursWithPhoto(params);
      //ZConsole('arr', response1)

      // props.navigation.pop()

      setShowContinue(true);

      ZCommon.ShowLoading(false);
    }
  };

  const AddPunchInwithOut = async () => {
    const params = {
      MemberId:
        Zbox.PunchIn === "1"
          ? selectTechPunchIn.StaffId
          : selectTechPunchOut.StaffId,
      LeaderId: "0",
      sv_App_DayStartId:
        Zbox.PunchIn === "1" ? "0" : selectTechPunchOut.sv_App_DayStartId,
      MemberName:
        Zbox.PunchIn === "1"
          ? selectTechPunchIn.StaffName
          : selectTechPunchOut.StaffName,
      PunchIn: Zbox.PunchIn === "1" ? "1" : "0",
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

      setShowContinue(true);

      ZCommon.ShowLoading(false);
    }
  };

  const clearData = async () => {
    setTechPunchOutList([]);
    setSelectTechPunchOut("");
    setTechPunchInList([]);
    setSelectTechPunchIn("");
    setAreaList([]);
    setSelectArea("");
    setClientList([]);
    setSelectClient("");
    setContractList([]);
    setSelectContract("");
    setIMGList([]);
    setImage("");
    setClose(false);
    await LoadClientList();
  };
  /*
 ZBox.PunchIn = 1
 Photo needed
 PostImage
 AddAttendance
 AddTeamMemberContractHoursWithPhoto

 ZBox.PunchIn = 0

 Validation need to check Photo added or not
 Photo =1
 PostImage
 AddAttendance
 AddTeamMemberContractHoursWithPhoto

 Photo =0
 AddAttendance

4 Drop Empty
Photo Clear 

success Message


 */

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
          ZConsole("Upload success");

          AddPunchIn();
        }
        ZCommon.ShowSnack(
          Zbox.PunchIn === "1"
            ? "PunchIn Successfully"
            : "PunchOut Successfully"
        );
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

    if (
      Zbox.PunchIn === "1"
        ? selectTechPunchIn.length == 0
        : selectTechPunchOut.length == 0
    ) {
      ZCommon.ShowSnack("Please fill Technician!");
      return;
    }
    //if (Zbox.PunchIn === "1" ? image.length == 0 : null) {
    if (selectContract.IsPhotoCompulsory === "True") {
      if (imgList.length < 1) {
        ZCommon.ShowSnack("Please Take Photo !");
        return 0;
      }
    }
    ZCommon.ShowLoading(true);

    if (imgList.length > 0) {
      submitMedia();
    } else {
      submitWithoutMedia();
    }
  };

  const submitWithoutMedia = async () => {
    AddPunchInwithOut();
  };

  const NoSubmit = async () => {
    await clearData();
  };

  React.useEffect(() => {
    const interval = setInterval(() => {
      setTime(moment().format("hh:mm a"));
    }, 1000); // updates every second

    return () => clearInterval(interval); // cleanup on unmount
  }, []);

  React.useEffect(() => {
    ZConsole("Zbox.PunchIn ", Zbox.PunchIn);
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
                  Zbox.PunchIn === "1"
                    ? LoadTechPunchInList(item.Id)
                    : LoadTechPunchOutList(item.Id);
                  setSelectArea(item);
                }}
              />
            }
          />

          <ZFormField
            mt={5}
            label={"Technician"}
            mandatory={true}
            valueField={
              Zbox.PunchIn === "1" ? (
                <Dropdown
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
                  style={styles.dropdown}
                  search
                  data={techPunchInList}
                  inputSearchStyle={{
                    color: colors.text1,
                    fontFamily: Config.font.regular,
                  }}
                  labelField="EmployeeName"
                  searchField="EmployeeName"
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
                  }}
                />
              ) : (
                <Dropdown
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
                  style={styles.dropdown}
                  search
                  data={techPunchOutList}
                  labelField="StaffName"
                  searchField="StaffName"
                  valueField="StaffId"
                  inputSearchStyle={{
                    color: colors.text1,
                    fontFamily: Config.font.regular,
                  }}
                  placeholder={"Technician"}
                  placeholderStyle={styles.placeholderStyles}
                  itemTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
                  searchPlaceholder="Search..."
                  value={selectTechPunchOut.StaffId}
                  onChange={(item) => {
                    setSelectTechPunchOut(item);
                  }}
                />
              )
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
            <View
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
              <ZText> {moment().format("DD-MM-yyyy")}</ZText>
            </View>

            <View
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
              <ZText>{time}</ZText>
            </View>
          </View>

          <View style={{ paddingVertical: 10 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <ZText
                style={{
                  //  color: colors.black,
                  fontSize: 16,
                  // fontWeight: 'bold',
                  marginTop: 10,
                }}
              >
                {Zbox.PunchIn === "1" ? "Punch-In-Photo" : "Punch-Out-Photo"}
              </ZText>

              {selectContract.IsPhotoCompulsory === "True" ? (
                <ZText style={{ color: "red" }}> *</ZText>
              ) : null}
            </View>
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
        </ScrollView>
        <SeperatorLine style={{ marginHorizontal: -15, marginVertical: 10 }} />
        <View style={{ paddingBottom: insets.bottom }}>
          <ZAppButton
            style={{ marginVertical: 10 }}
            caption={Zbox.PunchIn === "1" ? "Punch In" : "Punch Out"}
            // onPress={() => props.navigation.navigate('AddDetails')}
            onPress={() => {
              Validation();
            }}
          />
        </View>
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
                  NoSubmit();
                }}
              />

              <ZAppButton
                style={{
                  width: "45%",
                  backgroundColor: colors.button,
                }}
                caption={"Yes"}
                onPress={() => {
                  clearItem = false;
                  setShowContinue(!showContinue);

                  Zbox.PunchIn === "1"
                    ? LoadTechPunchInList(selectArea.Id)
                    : LoadTechPunchOutList(selectArea.Id);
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
