import React, { useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Modal, Provider, Portal } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import { Dropdown } from "react-native-element-dropdown";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ZAppButton,
  ZAppButton2,
  SeperatorLine,
  ZFormField,
} from "@/Components/appComps";
import { Config, colors } from "@/Config";
import {
  ZConsole,
  ZCommon,
  checkValidString,
  isNullOrEmpty,
} from "@/Services/zFunctions";
import {
  apiAddTeamMember,
  apiWOAddMemberClient,
  apiWOAddMemberContract,
  apiGetStaffListNew,
  apiSaveFavorite,
  apiFavoriteTeamMember,
} from "@/Services/getDBData";
import AntDesigns from "react-native-vector-icons/AntDesign";
import { SwipeListView } from "react-native-swipe-list-view";

var empName = "";
var empId = "";
var data1 = null;
var Count = 0;

let PunchedInTeams = "";
let PunchInTeams = "";
let IsFrom = "";
let FavContract = "",
  FavClient = "";
const AddMember = (props) => {
  // const [technician, setTechnician] = useState(false)
  const [loading, setLoading] = useState(false);
  const [addmember, setAddmember] = useState(false);
  const [addmembersuccess, setAddmembersuccess] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [addMemberList, setAddMemberList] = useState([]);
  const [addShowMember, setAddShowMember] = useState([]);
  const insets = useSafeAreaInsets();
  const [warningMSG, setWarningMSG] = useState(false);
  const [warningPunchIn, setWarningPunchIn] = useState(false);
  const [showFavourite, setshowFavourite] = useState(false);
  const [FavouriteList, setFavouriteList] = useState([]);

  const [selectedStaff, setSelectedStaff] = useState({
    EmployeeId: "",
    EmployeeName: "",
  });

  const [sqry, setSqry] = useState("");
  const [listRaw, setListRaw] = useState([]);

  const [rawClient, setrawClient] = useState([]);
  const [selectClient, setselectClient] = useState({});
  /* const [selectClient, setselectClient] = useState({
    ClientCode: "0",
    ClientName: "All",
    Id: "0",
  }); */

  const [rawContract, setrawContract] = useState([]);
  const [selectContract, setselectContract] = useState({});
  /* const [selectContract, setselectContract] = useState({
    ClientId: "0",
    ContractCode: "0",
    ContractName: "All",
    Id: "0",
  }); */

  const [rawClientFav, setrawClientFav] = useState([]);
  const [selectClientFav, setselectClientFav] = useState({});

  const [rawContractFav, setrawContractFav] = useState([]);
  const [selectContractFav, setselectContractFav] = useState({});

  const loadClient = async () => {
    const response = await apiWOAddMemberClient();

    if (response && response.Message === "Success") {
      if (response.ClientLists[0]?.ClientList?.length) {
        var arr = [];
        arr = response.ClientLists[0].ClientList;
        setrawClient(arr);
        if (arr.length === 1) {
          setselectClient(arr[0]);
          loadContract(arr[0].Id);
        }
      }
    }
  };

  const loadContract = async (Id) => {
    setListRaw([]);
    setAddMemberList([]);

    const params = {
      ClientId: Id,
    };
    ZConsole("loadContract ", params);
    const response = await apiWOAddMemberContract(params);
    if (response && response.Message === "Success") {
      if (response.ClientContractLists[0]?.ClientContractList?.length) {
        var arr = [];
        arr = response.ClientContractLists[0].ClientContractList;

        setrawContract(arr);

        if (arr.length === 1) {
          setselectContract(arr[0]);
          loadStaffList(arr[0].Id);
        }
      }
    }
  };

  const loadFavClient = async () => {
    setFavouriteList([]);
    const response = await apiWOAddMemberClient();

    if (response && response.Message === "Success") {
      if (response.ClientLists[0]?.ClientList?.length) {
        var arr = [];
        arr = response.ClientLists[0].ClientList;
        setrawClientFav(arr);
        if (arr.length === 1) {
          FavClient = arr[0].Id;
          setselectClientFav(arr[0]);
          await loadFavContract(arr[0].Id);
        }
      }
    }
  };

  const loadFavContract = async (Id) => {
    const params = {
      ClientId: Id,
    };
    ZConsole("loadContract ", params);
    const response = await apiWOAddMemberContract(params);
    if (response && response.Message === "Success") {
      if (response.ClientContractLists[0]?.ClientContractList?.length) {
        var arr = [];
        arr = response.ClientContractLists[0].ClientContractList;

        setrawContractFav(arr);

        if (arr.length === 1) {
          FavContract = arr[0].Id;
          setselectContractFav(arr[0]);
          ZConsole("Param ", arr[0]);
          /*  setFavouriteList([]);
          ZCommon.ShowLoading(true);
          const params = {
            LeaderId: Config.userInfo.StaffId,
            ClientId: Id,
            ClientContractId: arr[0].Id,
          };
          ZConsole("Param ", params);
          const response = await apiFavoriteTeamMember(params);
          if (
            response &&
            response.Message === "Success" &&
            response.FavoriteTeamMemberList?.length
          ) {
            const arr = response.FavoriteTeamMemberList;

            setFavouriteList(arr);
          }

          ZCommon.ShowLoading(false); */
        }
      }
    }
  };

  const loadFavoriteTeamMember = async (Id) => {
    setFavouriteList([]);
    ZCommon.ShowLoading(true);

    const params = {
      LeaderId: Config.userInfo.StaffId,
      /*  ClientId: selectClientFav.Id,
      ClientContractId: Id, */
    };

    const response = await apiFavoriteTeamMember(params);
    if (
      response &&
      response.Message === "Success" &&
      response.FavoriteTeamMemberList?.length
    ) {
      const arr = response.FavoriteTeamMemberList;

      setFavouriteList(arr);
    }
    ZCommon.ShowLoading(false);
  };

  const loadStaffList = async (Id) => {
    ZConsole("params", Id);
    ZCommon.ShowLoading(true);
    setAddMemberList([]);
    const params = {
      WorkOrderId: "0",
      ClientId: selectClient.Id,
      ClientContractId: Id,
    };

    const response = await apiGetStaffListNew(params);

    if (response && response.Message === "Success") {
      data1 = response;
      const arr = response.Team[0]?.Members;
      if (arr) {
        Count = response.Team[0]?.Members.length;

        const arr2 = arr.map((ele) => {
          const obj = {
            ...ele,
            FavouriteFlag: !isNullOrEmpty(ele.FTMId) ? "true" : "false",
          };
          return obj;
        });

        ZConsole("Listed Array ", arr2);
        setListRaw(arr2);
        setAddMemberList(arr2);
      } else {
        ZCommon.ShowSnack("No Data Found");
        setListRaw([]);
        setAddMemberList([]);
      }
    }

    ZCommon.ShowLoading(false);
  };

  /* {
    "EmployeeId": "1",
    "EmployeeName": "Praveen [100001] [Electrical Systems] - Sr. Electrician - P"
}, */
  const AddStaffList = async (punches) => {
    ZCommon.ShowLoading(true);
    setShowAddModal(false);

    let count = 0;
    let total = 0;

    for (let i = 0; i < addMemberList.length; i++) {
      if (addMemberList[i].DeleteFlag === "true") {
        total = total + 1;
      }
    }

    for (let i = 0; i < addMemberList.length; i++) {
      if (addMemberList[i].DeleteFlag === "true") {
        const params = {
          MemberId: addMemberList[i].EmployeeId,
          MemberName: addMemberList[i].EmployeeName,
          PunchIn: punches,
          ClientId: selectClient.Id,
          ClientContractId: selectContract.Id,
        };

        ZConsole("Params ", params);
        const response = await apiAddTeamMember(params);
        if (response && response.Message === "Success") {
          const arr = response.AddTeams[0]?.MemberId;
          count = count + 1;
          if (arr !== null) {
            // if (punches === "1") {
            if (count === total) {
              setAddmembersuccess(true);
              setSqry("");
            }
            // }
          } else {
            ZCommon.ShowSnack("Members not added !");
          }
        }
      }
    }

    ZCommon.ShowLoading(false);
  };

  const FTMStaffList = async (punches) => {
    ZCommon.ShowLoading(true);
    setShowAddModal(false);

    let count = 0;

    let total = 0;

    for (let i = 0; i < FavouriteList.length; i++) {
      if (FavouriteList[i].Active === "True") {
        total = total + 1;
      }
    }

    for (let i = 0; i < FavouriteList.length; i++) {
      if (FavouriteList[i].Active === "True") {
        const params = {
          MemberId: FavouriteList[i].MemberId,
          MemberName: FavouriteList[i].EmployeeName,
          PunchIn: punches,
          ClientId: selectClientFav.Id,
          ClientContractId: selectContractFav.Id,
        };

        ZConsole("Params ", params);
        const response = await apiAddTeamMember(params);
        if (response && response.Message === "Success") {
          const arr = response.AddTeams[0]?.MemberId;
          count = count + 1;
          if (arr !== null) {
            if (count === total) {
              setAddmembersuccess(true);
              setSqry("");
            }
          } else {
            ZCommon.ShowSnack("Members not added !");
          }
        }
      }
    }

    ZCommon.ShowLoading(false);
  };

  const renderStaffListItemOld = ({ item }) => {
    const bl = selectedStaff.EmployeeId === item.EmployeeId;
    return (
      <TouchableOpacity
        onPress={() => {
          // setTechData([item])
          // setTechnician(item.EmployeeName)
          setSelectedStaff(item);
        }}
        style={{
          paddingHorizontal: 15,
          marginVertical: 15,
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <ZText style={{ fontSize: 15, fontWeight: "600", width: "70%" }}>
          {item.EmployeeName}
        </ZText>

        <Ionicons
          style={{ marginRight: 10 }}
          name={bl ? "radio-button-on-outline" : "radio-button-off-outline"}
          size={20}
          color={bl ? colors.button : colors.black}
        />
      </TouchableOpacity>
    );
  };

  const ValidationFavourite = async () => {
    ZCommon.ShowLoading(true);
    for (let i = 0; i < addMemberList.length; i++) {
      if (!isNullOrEmpty(addMemberList[i].FTMId)) {
        if (addMemberList[i].FavouriteFlag === "false") {
          const params = {
            LeaderId: Config.userInfo.StaffId,
            MemberId: addMemberList[i].EmployeeId,
            Id: addMemberList[i].FTMId,
          };

          const response = await apiSaveFavorite(params);
          ZConsole("Remove params ", params);
        }
      } else {
        if (addMemberList[i].FavouriteFlag === "true") {
          const params = {
            LeaderId: Config.userInfo.StaffId,
            MemberId: addMemberList[i].EmployeeId,
            Id: "0",
          };
          const response = await apiSaveFavorite(params);
          ZConsole("Add params ", params);
        }
      }
    }

    ZCommon.ShowLoading(false);

    await loadStaffList(selectContract.Id);
  };
  const ValidationMember = async (punches) => {
    IsFrom = "1";
    var check = false;
    ZConsole("techData", addMemberList);
    for (let i = 0; i < addMemberList.length; i++) {
      if (addMemberList[i]["DeleteFlag"] === "true") {
        check = true;
      }
    }

    if (check) {
      const add_result = addMemberList
        .filter(
          (emp) => emp.DeleteFlag === "true" && emp.PunchInRequired === "False"
        )
        .map((emp) => emp.EmployeeName)
        .join(", " + "\n");

      PunchedInTeams = add_result;

      const add_not_result = addMemberList
        .filter(
          (emp) => emp.DeleteFlag === "true" && emp.PunchInRequired === "True"
        )
        .map((emp) => emp.EmployeeName)
        .join(", " + "\n");

      PunchInTeams = add_not_result;

      if (!checkValidString(PunchedInTeams)) {
        setShowAddModal(true);
      } else {
        setWarningPunchIn(true);
      }
    } else {
      ZCommon.ShowSnack("Select Technician to add");
    }
  };

  const ValidationFTMMember = async () => {
    if (Object.keys(selectClientFav).length == 0) {
      ZCommon.ShowSnack("Please fill Client !");
      return;
    }

    if (Object.keys(selectContractFav).length == 0) {
      ZCommon.ShowSnack("Please fill Contract !");
      return;
    }

    IsFrom = "2";
    var check = false;

    for (let i = 0; i < FavouriteList.length; i++) {
      if (FavouriteList[i]["Active"] === "True") {
        check = true;
      }
    }

    if (check) {
      /*  const add_result = FavouriteList.filter(
        (emp) => emp.Active === "True" && emp.PunchInRequired === "False"
      )
        .map((emp) => emp.EmployeeName)
        .join(", " + "\n");

      PunchedInTeams = add_result;
      ZConsole("PunchedInTeams ", PunchedInTeams);
      const add_not_result = FavouriteList.filter(
        (emp) => emp.Active === "True" && emp.PunchInRequired === "True"
      )
        .map((emp) => emp.EmployeeName)
        .join(", " + "\n");

      PunchInTeams = add_not_result;

      ZConsole("PunchInTeams ", PunchInTeams);
 */
      setshowFavourite(false);
      //  if (!checkValidString(PunchedInTeams)) {
      setShowAddModal(true);
      //   } else {
      //    setWarningPunchIn(true);
      //  }
    } else {
      ZCommon.ShowSnack("Select Technician to add");
    }
  };

  const updateObject = (Id, updatedObject) => {
    const updateArray = addMemberList.map((item) => {
      if (item.EmployeeId === Id) {
        ZConsole(item.EmployeeName);
        ZConsole(item.EmployeeId);
        return { ...item, ...updatedObject };
      }
      return item;
    });

    setAddMemberList(updateArray);
    setListRaw(updateArray);
  };

  const updateFTMObject = (Id, updatedObject) => {
    const updateArray = FavouriteList.map((item) => {
      if (item.MemberId === Id) {
        return { ...item, ...updatedObject };
      }
      return item;
    });

    setFavouriteList(updateArray);
  };

  /* --------- */
  const updateFavObject = async (Id, FTMId, updatedFavObject) => {
    // ZConsole("FavouriteFlag ", updatedFavObject.FavouriteFlag);
    // ZConsole("EmployeeId ", Id);
    // ZConsole("FTMId ", FTMId);

    let Update_obj = {};

    if (!isNullOrEmpty(FTMId)) {
      if (updatedFavObject.FavouriteFlag === "false") {
        const params = {
          LeaderId: Config.userInfo.StaffId,
          MemberId: Id,
          Id: FTMId,
        };

        const response = await apiSaveFavorite(params);
        ZConsole("Remove params ", params);

        Update_obj = {
          FavouriteFlag: updatedFavObject.FavouriteFlag,
          FTMId: "",
        };
      }
    } else {
      if (updatedFavObject.FavouriteFlag === "true") {
        const params = {
          LeaderId: Config.userInfo.StaffId,
          MemberId: Id,
          Id: "0",
        };
        const response = await apiSaveFavorite(params);
        if (response && response.Message === "Success") {
          Update_obj = {
            FavouriteFlag: updatedFavObject.FavouriteFlag,
            FTMId: response.FavoriteTeamMemberSave[0].Id,
          };
        }

        ZConsole("Add params ", params);
      }
    }

    const updateArray = addMemberList.map((item) => {
      if (item.EmployeeId === Id) {
        return { ...item, ...Update_obj };
      }
      return item;
    });

    // ZConsole("Updated ", updateArray);

    setAddMemberList(updateArray);
    setListRaw(updateArray);
  };

  /* --------- */

  const renderAsset = ({ item }) => {
    return (
      <View
        style={{
          paddingHorizontal: 10,
          paddingVertical: 10,
          backgroundColor: "#FFF",
          borderBottomColor: "#ccc",
          borderBottomWidth: 1,
        }}
      >
        <TouchableOpacity
          onPress={() => {
            item.DeleteFlag === "true"
              ? updateObject(item.EmployeeId, { DeleteFlag: "false" })
              : updateObject(item.EmployeeId, { DeleteFlag: "true" });
          }}
          style={{
            //  paddingHorizontal: 5,
            marginVertical: 10,
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          {item.FavouriteFlag === "true" ? (
            <AntDesigns name="team" size={20} color={colors.button} />
          ) : (
            <AntDesigns name="team" size={20} color={colors.white} />
          )}

          <View style={{ flex: 1, marginLeft: 10 }}>
            <ZText style={{ fontSize: 13 }}>{item.EmployeeName}</ZText>
            {item.PunchInRequired === "False" ? (
              <ZText style={{ fontSize: 12, paddingVertical: 3 }}>
                {item.PunchInDate}
              </ZText>
            ) : null}
          </View>

          <View style={{}}>
            <Ionicons
              style={{ marginRight: 10 }}
              name={
                item.DeleteFlag === "true"
                  ? "radio-button-on-outline"
                  : "radio-button-off-outline"
              }
              size={20}
              color={item.DeleteFlag === "true" ? colors.button : colors.black}
            />
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const renderHiddenItem = (data, rowMap) => (
    <View style={styles.rowBack}>
      <TouchableOpacity
        style={[styles.backRightBtn, { right: 0 }]}
        onPress={() => {
          data.item.FavouriteFlag === "true"
            ? updateFavObject(data.item.EmployeeId, data.item.FTMId, {
                FavouriteFlag: "false",
              })
            : updateFavObject(data.item.EmployeeId, data.item.FTMId, {
                FavouriteFlag: "true",
              });
        }}
      >
        {data.item.FavouriteFlag === "true" ? (
          <AntDesigns name="deleteusergroup" size={30} color={colors.button} />
        ) : (
          <AntDesigns name="addusergroup" size={30} color={colors.button} />
        )}
      </TouchableOpacity>
    </View>
  );

  const renderStaffListItem = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          item.DeleteFlag === "true"
            ? updateObject(item.EmployeeId, { DeleteFlag: "false" })
            : updateObject(item.EmployeeId, { DeleteFlag: "true" });
        }}
        style={{
          paddingHorizontal: 10,
          marginVertical: 10,
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flex: 1 }}>
          <ZText style={{ fontSize: 13 }}>{item.EmployeeName}</ZText>
          {item.PunchInRequired === "False" ? (
            <ZText style={{ fontSize: 12 }}>{item.PunchInDate}</ZText>
          ) : null}
        </View>

        <View style={{}}>
          <Ionicons
            style={{ marginRight: 10 }}
            name={
              item.DeleteFlag === "true"
                ? "radio-button-on-outline"
                : "radio-button-off-outline"
            }
            size={20}
            color={item.DeleteFlag === "true" ? colors.button : colors.black}
          />
        </View>
      </TouchableOpacity>
    );
  };

  const renderFavourite = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          item.Active === "True"
            ? updateFTMObject(item.MemberId, { Active: "False" })
            : updateFTMObject(item.MemberId, { Active: "True" });
        }}
        style={{
          paddingHorizontal: 10,
          paddingVertical: 5,
          marginVertical: 10,
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <View style={{}}>
          <Ionicons
            style={{ marginRight: 10 }}
            name={
              item.Active === "True"
                ? "radio-button-on-outline"
                : "radio-button-off-outline"
            }
            size={20}
            color={item.Active === "True" ? colors.button : colors.black}
          />
        </View>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <ZText style={{ fontSize: 13 }}>{item.EmployeeName}</ZText>
          {item.PunchInRequired === "False" ? (
            <ZText style={{ fontSize: 12 }}>{item.PunchInDate}</ZText>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

  const Seperaterline = () => {
    return (
      <View
        style={{
          height: 1,
          backgroundColor: "lightgray",
          marginHorizontal: 15,
        }}
      />
    );
  };

  const searchInList = (txt) => {
    setSqry(txt);

    if (txt.trim().length < 1) {
      setAddMemberList(listRaw);
      return;
    }

    txt = txt.toLowerCase();

    const arr = listRaw.filter((ele) =>
      ele.EmployeeName.toLowerCase().includes(txt)
    );
    setAddMemberList(arr);
  };

  const PageData = async () => {
    await loadClient();
    await loadFavClient();
    await loadFavoriteTeamMember();

    setshowFavourite(true);
  };

  React.useEffect(() => {
    PageData();
  }, []);

  return (
    <Provider>
      <View
        style={{
          flex: 1,
          paddingHorizontal: 15,
          backgroundColor: colors.mainBackground,
        }}
      >
        <View style={{ flex: 1 }}>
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
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                search
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                labelField="ClientName"
                valueField="Id"
                placeholder={"Select Client"}
                data={rawClient}
                value={selectClient.Id}
                onChange={(item) => {
                  setselectClient(item);
                  setselectContract([]);
                  ZConsole("Select Client ", item);
                  loadContract(item.Id);
                }}
              />
            }
          />

          <ZFormField
            mt={5}
            mb={5}
            label={"Contract"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                style={styles.dropdown}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                search
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                labelField="ContractName"
                valueField="Id"
                placeholder={"Select Contract"}
                data={rawContract}
                value={selectContract.Id}
                onChange={(item) => {
                  setselectContract(item);
                  ZConsole("Select Contract ", item);
                  loadStaffList(item.Id);
                }}
              />
            }
          />
          {Count > 0 ? (
            <>
              <View style={{}}>
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: "lightgray",
                    borderRadius: 5,
                    flexDirection: "row",
                    alignItems: "center",
                    paddingLeft: 10,
                    marginTop: 15,
                    marginBottom: 10,
                    backgroundColor: colors.textbackgroundclr,
                  }}
                >
                  <Ionicons
                    name="search-outline"
                    size={20}
                    color={colors.button}
                  />

                  <TextInput
                    style={{
                      marginLeft: 5,
                      paddingVertical: 5,
                      flex: 1,
                      fontFamily: Config.font.regular,
                      color: colors.black,
                    }}
                    value={sqry}
                    onChangeText={searchInList}
                    placeholderTextColor={"grey"}
                    placeholder={"Search Technician"}
                  />
                </View>
              </View>
              <SeperatorLine />
              {/*  <FlatList
                data={addMemberList}
                renderItem={renderStaffListItem}
                keyExtractor={(item, index) => "" + index}
                ItemSeparatorComponent={Seperaterline}
              /> */}

              <SwipeListView
                data={addMemberList}
                renderItem={renderAsset}
                renderHiddenItem={renderHiddenItem}
                rightOpenValue={-75}
                keyExtractor={(item) => item.EmployeeId}
              />
            </>
          ) : (
            <View
              style={{
                justifyContent: "center",
                alignItems: "center",
                flex: 1,
              }}
            >
              <ZText style={{ fontSize: 16, fontWeight: "400" }}>
                No Data Found
              </ZText>
            </View>
          )}
        </View>
        <Portal>
          <Modal
            // onDismiss={() => setShowAddModal(false)}
            dismissable={true}
            style={{ justifyContent: "flex-end" }}
            visible={showAddModal}
          >
            <View
              style={{
                backgroundColor: "white",
                paddingVertical: 20,
                paddingHorizontal: 15,
                borderTopRightRadius: 20,
                borderTopLeftRadius: 20,
              }}
            >
              <ZText style={{ fontSize: 16, fontWeight: "bold" }}>
                Action Required
              </ZText>
              <ZText style={{ paddingVertical: 10 }}>
                Proceed with 'Day Start / Punch In' for the following members?
              </ZText>

              <View style={{ paddingHorizontal: 5 }}>
                <ZText style={{ fontSize: 12, color: colors.button }}>
                  {PunchInTeams}
                </ZText>
              </View>

              <View
                style={{
                  height: 1,
                  backgroundColor: "lightgray",
                  marginHorizontal: -15,
                  marginVertical: 10,
                }}
              />
              <View
                style={{
                  flexDirection: "row",
                  //alignItems: 'center',
                  justifyContent: "space-between",
                }}
              >
                <ZAppButton2
                  style={{ width: "45%" }}
                  caption={"No"}
                  onPress={() => {
                    setShowAddModal(false);
                    setWarningMSG(true);
                  }}
                />

                <ZAppButton
                  style={{ width: "45%" }}
                  caption={"Yes"}
                  onPress={() => {
                    ZConsole("IsFrom", IsFrom);
                    if (IsFrom === "2") {
                      FTMStaffList("1");
                    } else {
                      AddStaffList("1");
                    }
                  }}
                />
              </View>
            </View>
          </Modal>
          <Modal
            dismissable={true}
            style={{ justifyContent: "center" }}
            visible={addmembersuccess}
          >
            <View
              style={{
                backgroundColor: "white",
                paddingVertical: 20,
                paddingHorizontal: 15,
                marginHorizontal: 10,
                borderRadius: 20,
              }}
            >
              <View style={{ alignItems: "center" }}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={20}
                  color={"#4BA44F"}
                />
              </View>
              <ZText
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  paddingVertical: 10,

                  alignSelf: "center",
                }}
              >
                New Member Added Successfully
              </ZText>

              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                  marginVertical: 10,
                }}
              >
                <ZAppButton
                  style={{
                    width: (Config.devHeight * 0.4) / 2,
                  }}
                  caption={"Ok"}
                  onPress={() => {
                    setAddmembersuccess(false);
                    if (IsFrom === "1") {
                      loadStaffList(selectContract.Id);
                    } else {
                      loadFavoriteTeamMember(selectContractFav.Id);
                    }
                  }}
                />
              </View>
            </View>
          </Modal>

          <Modal
            dismissable={true}
            style={{ justifyContent: "center" }}
            visible={warningMSG}
          >
            <View
              style={{
                backgroundColor: "white",
                paddingVertical: 20,
                paddingHorizontal: 15,
                marginHorizontal: 10,
                borderRadius: 20,
              }}
            >
              <View style={{ alignItems: "center" }}>
                <Ionicons name="warning-outline" size={20} color={colors.red} />
              </View>
              <ZText
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  paddingVertical: 10,
                  alignSelf: "center",
                }}
              >
                Member cannot be added without punch-In.
              </ZText>
              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                  marginVertical: 10,
                }}
              >
                <ZAppButton
                  style={{
                    width: (Config.devHeight * 0.4) / 2,
                  }}
                  caption={"Ok"}
                  onPress={() => {
                    setWarningMSG(false);
                  }}
                />
              </View>
            </View>
          </Modal>

          <Modal
            dismissable={true}
            style={{ justifyContent: "center" }}
            visible={warningPunchIn}
          >
            <View
              style={{
                backgroundColor: "white",
                paddingVertical: 20,
                paddingHorizontal: 15,
                marginHorizontal: 20,
                borderRadius: 20,
              }}
            >
              <View style={{ alignItems: "center" }}>
                <Ionicons name="warning-outline" size={30} color={colors.red} />
              </View>
              <ZText
                style={{
                  fontSize: 14,
                  paddingTop: 5,

                  alignSelf: "center",
                }}
              >
                The following members have already punched in. Their earlier
                punch-in will be considered.
              </ZText>
              <ZText
                style={{
                  fontSize: 12,

                  paddingTop: 5,
                  alignSelf: "center",
                }}
              >
                Do you still want to continue?
              </ZText>
              <View style={{ paddingHorizontal: 5, paddingVertical: 10 }}>
                <ZText style={{ fontSize: 12, color: colors.button }}>
                  {PunchedInTeams}
                </ZText>
              </View>
              <View
                style={{
                  height: 1,
                  backgroundColor: "lightgray",
                  marginHorizontal: -15,
                  marginVertical: 10,
                }}
              />
              <View
                style={{
                  flexDirection: "row",
                  //alignItems: 'center',
                  justifyContent: "space-between",
                }}
              >
                <ZAppButton2
                  style={{ width: "45%" }}
                  caption={"No"}
                  onPress={() => {
                    setWarningPunchIn(false);
                  }}
                />

                <ZAppButton
                  style={{ width: "45%" }}
                  caption={"Yes"}
                  onPress={() => {
                    setWarningPunchIn(false);

                    if (!checkValidString(PunchInTeams)) {
                      AddStaffList("1");
                    } else {
                      setShowAddModal(true);
                    }
                  }}
                />
              </View>
            </View>
          </Modal>

          <Modal
            dismissable={true}
            style={{ justifyContent: "center" }}
            visible={showFavourite}
          >
            <View
              style={{
                backgroundColor: "white",
                paddingVertical: 20,
                paddingHorizontal: 15,
                marginHorizontal: 15,
                borderRadius: 20,
              }}
            >
              <ZText
                style={{
                  fontSize: 18,
                  // fontWeight: "600",
                  fontFamily: Config.font.bold,
                  paddingVertical: 5,
                  alignSelf: "center",
                }}
              >
                Favourite Team Members
              </ZText>
              <View
                style={{
                  height: 1,
                  backgroundColor: "lightgray",
                  marginHorizontal: -15,
                  marginVertical: 5,
                }}
              />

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
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    search
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    labelField="ClientName"
                    valueField="Id"
                    placeholder={"Select Client"}
                    data={rawClientFav}
                    value={selectClientFav.Id}
                    onChange={(item) => {
                      FavClient = item.Id;
                      setselectClientFav(item);
                      setselectContractFav([]);
                      ZConsole("Select Client ", item);
                      loadFavContract(item.Id);
                    }}
                  />
                }
              />

              <ZFormField
                mt={5}
                mb={5}
                label={"Contract"}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    style={styles.dropdown}
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    search
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    labelField="ContractName"
                    valueField="Id"
                    placeholder={"Select Contract"}
                    data={rawContractFav}
                    value={selectContractFav.Id}
                    onChange={(item) => {
                      FavContract = item.Id;
                      setselectContractFav(item);
                      ZConsole("Select Contract ", item);
                      //  loadFavoriteTeamMember(item.Id);
                    }}
                  />
                }
              />
              <ScrollView contentContainerStyle={{ height: 350 }}>
                <FlatList
                  //scrollEnabled={false}
                  data={FavouriteList}
                  renderItem={renderFavourite}
                  keyExtractor={(item, index) => "" + index}
                  ItemSeparatorComponent={Seperaterline}
                />
              </ScrollView>
              <View
                style={{
                  height: 1,
                  backgroundColor: "lightgray",
                  marginHorizontal: -15,
                  marginVertical: 10,
                }}
              />
              <View
                style={{
                  flexDirection: "row",
                  //alignItems: 'center',
                  justifyContent: "space-between",
                }}
              >
                <ZAppButton2
                  style={{ width: "48%" }}
                  caption={"Cancel"}
                  onPress={() => {
                    setshowFavourite(false);
                  }}
                />

                <ZAppButton
                  style={{ width: "48%" }}
                  caption={"Add Member"}
                  onPress={() => {
                    ValidationFTMMember();
                  }}
                />
              </View>
            </View>
          </Modal>
        </Portal>
      </View>

      {Count > 0 ? (
        <View style={{ paddingBottom: insets.bottom }}>
          <View
            style={{
              height: 1,
              backgroundColor: "lightgray",
              //  marginVertical: 10,
            }}
          />

          {/*    <View
            style={{
              flexDirection: "row",
              marginVertical: 10,
              justifyContent: "space-evenly",
            }}
          > */}
          {/*  <ZAppButton2
              style={{ width: "45%" }}
              caption={"Cancel"}
              onPress={() => {
                props.navigation.pop();
              }}
            /> */}
          <ZAppButton
            style={{ marginHorizontal: 15, marginVertical: 10 }}
            caption={"Add Member"}
            onPress={() => {
              ValidationMember();
            }}
          />
          {/*   </View> */}
        </View>
      ) : null}
    </Provider>
  );
};
export default AddMember;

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
  rowBack: {
    alignItems: "center",
    backgroundColor: "#DDD",
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingLeft: 15,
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
