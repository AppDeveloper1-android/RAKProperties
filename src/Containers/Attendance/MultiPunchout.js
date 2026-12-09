import React, { useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Dropdown } from "react-native-element-dropdown";
import { Modal, Provider, Portal, Card } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import { ZAppButton, SeperatorLine, ZFormField } from "@/Components/appComps";
import { Config, colors, EndPoints } from "@/Config";
import ReactNativeBlobUtil from "react-native-blob-util";
import {
  apiAddStaffAttendance,
  apiAddTeamMemberContractHoursWithPhoto,
  apiGetTechnicianForAttendancePunchOutMultiple,
  apiGetClientListForAttendace,
  apiGetContractListForAttendace,
  apiGetAreaGroupListForAttendace,
} from "@/Services/getDBData";
import ZPhotos from "@/Components/ZPhotos";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ZConsole,
  mediaCamera,
  ZCommon,
  is_DeleteFile,
} from "@/Services/zFunctions";
import moment from "moment";

let ImageDateAndTime, TodayDate, DateAndTime, ImageFileName;
let Added_AttendenceId = "";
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
let PunchedInTeams;
const list = [
  {
    service: "Lattice Tech",
    subservice: "Assistant Facilities Manager LATT Driving-s",
  },
  {
    service: "Mohammed Ajmal",
    subservice: "Assistant Facilities Manager MOHA Driving-s",
  },
  {
    service: "Nick Anstee",
    subservice: "Assistant Facilities Manager NIC Driving-s",
  },
  {
    service: "Yasmin Dameri",
    subservice: "Assistant Facilities Manager YASM Driving-s",
  },
  {
    service: "Abdulrahaman Al Shabani",
    subservice: "Assistant Facilities Manager ABDU Driving-s",
  },
  {
    service: "Jackie Bhatia",
    subservice: "Assistant Facilities Manager LATT Driving-s",
  },
];

const searchColumns = ["StaffName", "DesignationName", "ClientName"];

let AttendanceimgName = "";
var img_count_uploaded;
let AttendancestaffId = "";
var AttendanceStaffCount = 0;

export default MultiPunchOut = (props) => {
  const [staffList, setStaffList] = useState([]);
  /* Filtered Data */
  const [filteredDataSource, setFilteredDataSource] = useState([]);
  const [imgList, setIMGList] = useState([]);
  const [showModel, setShowModel] = useState(false);
  const [showPopup, setshowPopup] = useState(false);
  const insets = useSafeAreaInsets();
  const [appendString, setAppendString] = useState("");

  const [contractList, setContractList] = useState([]);
  const [selectContract, setSelectContract] = useState([]);
  const [areaList, setAreaList] = useState([]);
  const [selectArea, setSelectArea] = useState([]);
  const [clientList, setClientList] = useState([]);
  const [selectClient, setSelectClient] = useState([]);

  /* Search Option */
  const [search, setSearch] = useState("");
  const [AttendenceId, setAttendenceId] = useState("");
  const [count, setCount] = useState(0);

  const openCamera = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];

      const dt = new Date();
      const dd = dt.getDate();
      const MM = dt.getMonth() + 1;
      const yyyy = dt.getFullYear();
      const hh = dt.getHours();
      const mm = dt.getMinutes();
      const ss = dt.getSeconds();

      ImageFileName = "MPO_" + moment().format("DDMMYYYYHHmmssA") + ".png";

      ZConsole("File Name ", ImageFileName);

      if (imgList.find((ele) => ele.uri === img.uri)) {
        ZCommon.ShowSnack("it seems image already exists");
        return;
      }
      const arr = [...imgList];
      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        imageDateTime: ImageFileName,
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
    const arr = [...imgList];
    arr.push(new_Item);
    setIMGList(arr);
  };

  const PhotoView = (index) => {
    props.navigation.navigate("PhotoView", {
      Photos: imgList,
      Page: "2",
      item_index: index,
    });
  };

  const deleteAlert = (name) => {
    Alert.alert("Warning!", "Are you sure want to delete photo!", [
      {
        text: "No",
        onPress: () => ZConsole("Cancel Pressed"),
        style: "cancel",
      },
      { text: "Yes", onPress: () => delete2(name) },
    ]);
  };

  const delete2 = (name) => {
    const temparr = imgList.slice();
    const index = temparr.findIndex((ele) => ele.fileName === name);
    ZConsole("File Name  " + name + " " + index);
    is_DeleteFile(imgList[index].uri);
    temparr.splice(index, 1);
    setIMGList(temparr);
    //setCount(temparr.length)
  };

  const Validation_MPO_Old = () => {
    AttendanceimgName = "";
    img_count_uploaded = 0;

    if (imgList.length > 0) {
      submitMedia();
    } else {
      submitWithoutMedia();
    }
  };

  const Validation_MPO = () => {
    AttendanceimgName = "";
    img_count_uploaded = 0;

    if (selectClient.length === 0) {
      ZCommon.ShowSnack("Please fill Client!");
      return;
    }
    if (selectContract.length === 0) {
      ZCommon.ShowSnack("Please fill Contract !");
      return;
    }
    if (selectArea.length === 0) {
      ZCommon.ShowSnack("Please fill Area !");
      return;
    }

    if (selectContract.IsPhotoCompulsory === "True") {
      if (imgList.length === 0) {
        ZCommon.ShowSnack("Please Take Group Photo !");
        return;
      }

      submitMedia();
    } else {
      if (imgList.length > 0) {
        submitMedia();
      } else {
        submitWithoutMedia();
      }
    }

    setShowModel(false);
  };

  const submitWithoutMedia = async () => {
    await AddPunchInWithout();
  };

  const submitMedia = async () => {
    ZCommon.ShowLoading(true);
    img_count_uploaded = 0;
    if (imgList.length < 1) {
      return 0;
    }
    if (imgList.length < 1) return;

    for (let i = 0; i < imgList.length; i++) {
      AttendanceimgName = AttendanceimgName + "," + imgList[i]["imageDateTime"];
    }

    ZConsole("Img New", AttendanceimgName.substring(1));
    AttendanceimgName = AttendanceimgName.substring(1);

    for (let i = 0; i < imgList.length; i++) {
      const fileUri = imgList[i]["uri"];
      const imageDateTime = imgList[i]["imageDateTime"];
      const fileName = imgList[i]["fileName"];
      const fileTypes = imgList[i]["type"];

      ZConsole("fileTypes ", fileTypes);
      ZConsole("imageDateTime ", imageDateTime);
      ZConsole("fileUri ", fileUri);
      ZConsole("fileName ", fileName);
      const ext2 = fileTypes.substring(fileTypes.lastIndexOf(".") + 1);
      ZConsole("ReactNativeBlobUtil");
      ZConsole("FileName ", imageDateTime);
      ReactNativeBlobUtil.fetch(
        "POST",
        Config.baseURLLocal + EndPoints.postImageAPI,
        {
          FileName: imageDateTime,
          SessionId: Config.deviceID,
          Token: Config.Token,
          DeviceName: Config.DeviceName,
          IPAddress: Config.IpAddress,
          UniqueReferenceKey: Config.deviceID,
          Accept: "application/json",
          "Content-Type": "application/octet-stream",
        },
        ReactNativeBlobUtil.wrap(fileUri)
      )
        .then((res) => {
          const json1 = res.json();
          ZConsole("Submit Media ", json1);
          if (
            json1 &&
            json1.Project?.Message === "Recieved the image on server"
          ) {
            ZConsole("Upload success");
            img_count_uploaded = img_count_uploaded + 1;

            ZConsole("img_count_uploaded", img_count_uploaded);
            ZConsole("imgList.length", imgList.length);
            if (img_count_uploaded === imgList.length) {
              ZConsole("Calling the Add Punch In");
              AddPunchIn();
            }
          }
        })
        .catch((err) => {
          ZConsole("Submit Media Error", err);
        });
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
    setShowModel(true);
  };

  const LoadContractList = async (client_id) => {
    setContractList([]);
    setSelectContract("");

    setAreaList([]);
    setSelectArea("");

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

    /*   const response = await apiGetTeamMemberContractList(params);
      if (response) {
        const arr = response.Team[0].Members;
        setContractList(arr);
      } */
  };

  const LoadAreaList = async (contract_id) => {
    setAreaList([]);
    setSelectArea("");

    const params = {
      ContractId: contract_id,
    };
    const response = await apiGetAreaGroupListForAttendace(params);
    if (response) {
      const arr = response.AreaGroup[0].AreaGroups;
      setAreaList(arr);
    }
  };

  const LoadTech = async () => {
    ZCommon.ShowLoading(true);
    const params = {};
    const response = await apiGetTechnicianForAttendancePunchOutMultiple(
      params
    );
    if (response) {
      const arr = response.Technician[0].Technicians;

      if (arr) {
        const arr2 = arr.map((ele) => {
          let newField;

          searchColumns.forEach(
            (clm) => (newField = newField + ele[clm] + " ")
          );
          const obj = {
            ...ele,
            searchField: newField.toLowerCase(),
          };
          return obj;
        });

        setStaffList(arr2);
        setFilteredDataSource(arr2);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const updateObject = (name, updatedObject) => {
    let tot_count = 0;
    ZConsole(updatedObject);
    const updateArray = staffList.map((item) => {
      if (item.StaffId === name) {
        return { ...item, ...updatedObject };
      }
      return item;
    });

    for (let i = 0; i < updateArray.length; i++) {
      if (updateArray[i].DeleteFlag === "true") {
        tot_count = tot_count + 1;
      }
    }

    setCount(tot_count);

    setStaffList(updateArray);
  };

  const renderItem = ({ item }) => {
    return (
      <Card style={{ marginVertical: 5, backgroundColor: "#ffffff" }}>
        <TouchableOpacity
          onPress={() => {
            item.DeleteFlag === "true"
              ? updateObject(item.StaffId, { DeleteFlag: "false" })
              : updateObject(item.StaffId, { DeleteFlag: "true" });
          }}
          style={{
            paddingHorizontal: 15,
            marginVertical: 15,
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <View style={{ width: "90%" }}>
            <ZText
              style={{
                fontSize: 14,
                fontFamily: Config.font.bold,
                marginVertical: 5,
              }}
            >
              {item.EmployeeName}
            </ZText>
            <ZText
              color2="t2"
              style={{
                fontSize: 12,
                // color: 'gray'
              }}
            >
              {item.DesignationName}
            </ZText>

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingVertical: 5,
              }}
            >
              <ZText
                style={{
                  fontSize: 10,
                  // color: 'gray'
                }}
              >
                {moment(item.PunchInDate, "MM/DD/YYYY h:mm:ss A").format(
                  "DD MMMM YYYY hh:mm A"
                )}
              </ZText>

              <ZText
                style={{
                  fontSize: 10,
                  // color: 'gray'
                }}
              >
                {item.hours}
              </ZText>
            </View>
          </View>
          <View
            style={{
              width: "10%",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Ionicons
              name={
                item.DeleteFlag === "true"
                  ? "checkmark-circle"
                  : "radio-button-off-outline"
              }
              size={20}
              color={item.DeleteFlag === "true" ? colors.button : colors.black}
            />
          </View>
        </TouchableOpacity>
      </Card>
    );
  };

  const Seperaterline = () => {
    return (
      <View
        style={{
          height: 1,
          backgroundColor: "lightgray",
          // marginHorizontal: 15,
        }}
      />
    );
  };

  const Validation = () => {
    var chkselone = false;
    for (let i = 0; i < staffList.length; i++) {
      if (staffList[i].DeleteFlag === "true") {
        chkselone = true;
        PunchOut();
        return;
      }
    }

    if (chkselone === false) {
      ZCommon.ShowSnack("Please select one item to proceed !");
      return;
    }
  };

  const PunchOut = () => {
    Added_AttendenceId = "";
    AttendancestaffId = "";
    AttendanceStaffCount = 0;

    const add_result = staffList
      .filter((emp) => emp.DeleteFlag === "true")
      .map((emp) => emp.EmployeeName)
      .join(", " + "\n");

    PunchedInTeams = add_result;

    ZConsole("Teams ", PunchedInTeams);

    for (let i = 0; i < staffList.length; i++) {
      if (staffList[i].DeleteFlag === "true") {
        AttendanceStaffCount = AttendanceStaffCount + 1;
        AttendancestaffId = AttendancestaffId + "," + staffList[i].StaffId;
      }
    }
    AttendancestaffId = AttendancestaffId.substring(1);

    setshowPopup(true);
  };

  const AddPunchIn = async () => {
    let itemCount = 0;
    for (let i = 0; i < staffList.length; i++) {
      if (staffList[i].DeleteFlag === "true") {
        const params = {
          MemberId: staffList[i].StaffId,
          MemberName: staffList[i].StaffName,
          LeaderId: "0",
          sv_App_DayStartId: staffList[i].sv_App_DayStartId,
          PunchIn: "0",
          Latitude: Config.latitude,
          Longitude: Config.longitude,
          ImageNames: ImageFileName,
          ContractId: staffList[i].ContractId,
          AttendanceSourceId: "5",
          ClientId: staffList[i].ClientId,
          AreagroupId: staffList[i].AreagroupId,
          IsLeader: "false",
        };

        ZConsole("PunchInApi Count ", i);
        ZConsole("PunchInApi ", params);

        const response = await apiAddStaffAttendance(params);
        if (response) {
          var attendance_id = response.AddStaffAttendance[0].Member[0].Id;
          itemCount = itemCount + 1;
          Added_AttendenceId = Added_AttendenceId + "," + attendance_id;
        }
      }
    }

    if (itemCount === AttendanceStaffCount) {
      Added_AttendenceId = Added_AttendenceId.substring(1);
      ZConsole("Added_AttendenceId " + Added_AttendenceId);

      setTimeout(() => {
        loadPhotoDetails();
      }, 500);
    }
  };

  const AddPunchInWithout = async () => {
    ZCommon.ShowLoading(true);
    let itemCount = 0;
    for (let i = 0; i < staffList.length; i++) {
      if (staffList[i].DeleteFlag === "true") {
        const params = {
          MemberId: staffList[i].StaffId,
          MemberName: staffList[i].StaffName,
          LeaderId: "0",
          sv_App_DayStartId: staffList[i].sv_App_DayStartId,
          PunchIn: "0",
          Latitude: Config.latitude,
          Longitude: Config.longitude,
          ImageNames: ImageFileName,
          ContractId: staffList[i].ContractId,
          AttendanceSourceId: "5",
          ClientId: staffList[i].ClientId,
          AreagroupId: staffList[i].AreagroupId,
          IsLeader: "false",
        };

        ZConsole("PunchInApi Count ", i);
        ZConsole("PunchInApi ", params);

        const response = await apiAddStaffAttendance(params);
        if (response) {
          var attendance_id = response.AddStaffAttendance[0].Member[0].Id;
          itemCount = itemCount + 1;
          Added_AttendenceId = Added_AttendenceId + "," + attendance_id;
        }
      }
    }

    if (itemCount === AttendanceStaffCount) {
      Added_AttendenceId = Added_AttendenceId.substring(1);
      ZConsole("Added_AttendenceId " + Added_AttendenceId);

      setTimeout(() => {
        // setSelectClient([]);
        //  setSelectContract([]);
        //  setSelectArea([]);
        ZCommon.ShowLoading(false);
        setCount(0);
        LoadTech();
      }, 500);
    }
  };

  const loadPhotoDetails = async () => {
    const params = {
      ImageNames: AttendanceimgName,
      sv_App_StaffIds: AttendancestaffId,
      ContractId: "1",
      sv_App_DayStartIds: Added_AttendenceId,
      HoursId: "0",
    };
    ZConsole("TeamApi", params);
    const response1 = await apiAddTeamMemberContractHoursWithPhoto(params);
    ZConsole("arr", response1);
    for (let i = 0; i < imgList.length; i++) {
      is_DeleteFile(imgList[i]["uri"]);
    }
    ZCommon.ShowSnack("Selected member's Punch Out recorded successfully");

    setShowModel(!showModel);
    ZCommon.ShowLoading(false);
    setCount(0);
    await LoadTech();
  };

  const searchInList = (txt) => {
    setSearch(txt);

    if (txt.trim().length < 1) {
      setStaffList(filteredDataSource);
      return;
    }

    txt = txt.toLowerCase();

    const arr = filteredDataSource.filter((ele) =>
      ele.searchField.includes(txt)
    );
    setStaffList(arr);
  };

  React.useEffect(() => {
    LoadTech();
  }, []);

  return (
    <Provider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.textbackgroundclr,
          // paddingHorizontal: 15,
          paddingVertical: 15,
        }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View style={{ paddingHorizontal: 10 }}>
            <View style={styles.searchbox}>
              <Ionicons
                style={{ marginLeft: 7 }}
                name={"search-outline"}
                size={17}
                color={colors.text1}
              />
              <TextInput
                placeholderTextColor={"gray"}
                value={search}
                onChangeText={searchInList}
                style={styles.input}
                placeholder={"Search Technician"}
              />
            </View>
          </View>
          <ZText>{appendString}</ZText>
          <FlatList
            data={staffList}
            renderItem={renderItem}
            keyExtractor={(item, index) => "" + index}
            // ItemSeparatorComponent={Seperaterline}
            contentContainerStyle={{ paddingHorizontal: 10 }}
          />
          {/*  </> :
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <ZText>No Data Found</ZText>
            </View>} */}
        </ScrollView>
        {staffList.length > 0 ? (
          <>
            <SeperatorLine
              style={{ marginHorizontal: -15, marginVertical: 10 }}
            />

            <View
              style={{ paddingBottom: insets.bottom, paddingHorizontal: 10 }}
            >
              <ZAppButton
                caption={`Punch Out (${count})`}
                onPress={() => {
                  Validation();
                }}
              />
            </View>
          </>
        ) : null}

        <Portal>
          <Modal style={{ justifyContent: "center" }} visible={showPopup}>
            <View
              style={{
                backgroundColor: "white",
                paddingVertical: 20,
                paddingHorizontal: 15,
                borderRadius: 20,
                marginHorizontal: 15,
              }}
            >
              <ZText
                style={{
                  // fontSize: 14,
                  paddingTop: 5,

                  alignSelf: "center",
                }}
              >
                The following members are removed from the team.
              </ZText>

              <View style={{ paddingHorizontal: 5, paddingVertical: 10 }}>
                <ZText style={{ fontSize: 12, color: colors.button }}>
                  {PunchedInTeams}
                </ZText>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginVertical: 20,
                }}
              >
                <ZAppButton
                  style={{ width: "45%" }}
                  caption={"No"}
                  onPress={() => setshowPopup(!showPopup)}
                />
                <ZAppButton
                  style={{ width: "45%" }}
                  caption={"Yes"}
                  onPress={() =>
                    setTimeout(() => {
                      setshowPopup(!showPopup);
                      LoadClientList();
                    }, 1000)
                  }
                />
              </View>
            </View>
          </Modal>
          <Modal style={{ justifyContent: "center" }} visible={showModel}>
            <View
              style={{
                backgroundColor: "white",
                paddingVertical: 20,
                paddingHorizontal: 15,
                borderRadius: 20,
                marginHorizontal: 15,
              }}
            >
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
                      setSelectArea(item);
                    }}
                  />
                }
              />

              <ZText
                style={{
                  // color: colors.black,
                  fontSize: 16,

                  marginTop: 10,
                }}
              >
                Group Photo{" "}
                {selectContract.IsPhotoCompulsory === "True" ? (
                  <ZText style={{ color: "red" }}> *</ZText>
                ) : null}
              </ZText>

              <View>
                <ZPhotos
                  rawdata={imgList}
                  //  getImageList={null}
                  OnPhotoPress={PhotoView}
                  enableClose={true}
                  OnDelectPress={deleteAlert}
                />
                <TouchableOpacity
                  style={{
                    marginVertical: 10,
                    width: 80,
                    justifyContent: "center",
                    alignItems: "center",
                    borderStyle: "dashed",
                    borderWidth: 1,
                    borderRadius: 5,
                    borderColor: colors.button,
                    paddingHorizontal: 10,
                    paddingVertical: 10,
                  }}
                  onPress={() => openCamera()}
                >
                  <Ionicons
                    name="camera-outline"
                    size={30}
                    color={colors.button}
                  />
                </TouchableOpacity>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginVertical: 20,
                }}
              >
                <ZAppButton
                  style={{ width: "45%" }}
                  caption={"Cancel"}
                  onPress={() => setShowModel(!showModel)}
                />
                <ZAppButton
                  style={{ width: "45%" }}
                  caption={"Ok"}
                  onPress={() => Validation_MPO()}
                />
              </View>
            </View>
          </Modal>
        </Portal>
      </View>
    </Provider>
  );
};

const styles = StyleSheet.create({
  searchbox: {
    paddingHorizontal: 5,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "lightgray",
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    paddingVertical: 5,
    color: colors.black,
    marginLeft: 5,
    fontSize: 13,
    fontFamily: Config.font.regular,
  },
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
});
