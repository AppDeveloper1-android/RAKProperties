import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Modal, Provider, Portal } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import { Dropdown } from "react-native-element-dropdown";
import { ZAppButton, ZAppButton2, ZFormField } from "@/Components/appComps";
import { Config, colors } from "@/Config";
import { ZConsole, ZCommon } from "@/Services/zFunctions";
import {
  apiGetViewTeamMemberWO,
  apiAddTeamMemberWO,
  apiWOAddMemberClient,
  apiWOAddMemberContract,
  apiGetStaffListNew,
} from "@/Services/getDBData";

var Id = "";
var empId = "";
var memberCount = 0;
var memberTotalCount = 0;

export default WOAddTeam = (props) => {
  const { work_order_item } = props.route.params;

  const [technician, setTechnician] = useState(false);
  const insets = useSafeAreaInsets();
  const [remove, setRemove] = useState(false);
  const [removesuccess, setRemovesuccess] = useState(false);
  const [addsuccess, setAddsuccess] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [techData, setTechData] = useState([]);
  const [viewMember, setViewMember] = useState([]);
  const [multiSelect, setMultiSelect] = useState([]);

  const [addMemberList, setAddMemberList] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState({
    EmployeeId: "",
    EmployeeName: "",
  });
  const [showAddModal, setShowAddModal] = useState(false);

  const [sqryAdd, setSqryAdd] = useState("");
  const [sqryRemove, setSqryRemove] = useState("");
  const [listRawRemove, setListRawRemove] = useState([]);
  const [listRawAdd, setListRawAdd] = useState([]);

  const [rawClient, setrawClient] = useState([]);
  /*   const [selectClient, setselectClient] = useState({
    ClientCode: "0",
    ClientName: "All",
    Id: "0"
  }) */

  const [selectClient, setselectClient] = useState({
    ClientCode: work_order_item.ClientCode,
    ClientName: work_order_item.ClientName,
    Id: work_order_item.ClientId,
  });

  const [rawContract, setrawContract] = useState([]);
  /*   const [selectContract, setselectContract] = useState({
    ClientId: "0",
    ContractCode: "0",
    ContractName: "All",
    Id: "0"
  }) */
  const [selectContract, setselectContract] = useState({
    ClientId: work_order_item.ClientId,
    ContractCode: "0",
    ContractName: work_order_item.ContractName,
    Id: work_order_item.ClientContractId,
  });

  //ZConsole('AddMember is remove', isRemove)

  /* Work Order Team Count */
  const loadWOViewTeam = async () => {
    setViewMember([]);
    setListRawRemove([]);

    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    ZConsole("calling View Team api");
    const response = await apiGetViewTeamMemberWO(params);

    if (
      response &&
      response.Status === "1" &&
      response.ViewTeamMemberWO[0]?.ViewTeamMembers
    ) {
      //Count
      var arr = response.ViewTeamMemberWO[0]?.ViewTeamMembers;
      const WOVM_count = response.ViewTeamMemberWO[0].ViewTeamMembers.length;
      if (arr) {
        setViewMember(arr);
        setListRawRemove(arr);
        setRemove(true);
      }
    } else {
      setRemove(false);
    }
    //await loadStaffList()
    ZCommon.ShowLoading(false);
  };

  const loadClient = async () => {
    const response = await apiWOAddMemberClient();

    if (response && response.Message === "Success") {
      if (response.ClientLists[0]?.ClientList?.length) {
        var arr = [];
        arr = response.ClientLists[0].ClientList;
        const objClient = {
          ClientCode: "0",
          ClientName: "All",
          Id: "0",
        };
        const updatedArray = [objClient, ...arr];
        ZConsole("New Array ", JSON.stringify(updatedArray));
        setrawClient(updatedArray);
      }
    }
  };

  const loadContract = async () => {
    const params = {
      ClientId: selectClient.Id,
    };
    const response = await apiWOAddMemberContract(params);
    if (response && response.Message === "Success") {
      if (response.ClientContractLists[0]?.ClientContractList?.length) {
        var arr = [];
        arr = response.ClientContractLists[0].ClientContractList;
        const objContract = {
          ClientId: "0",
          ContractCode: "0",
          ContractName: "All",
          Id: "0",
        };
        const updatedArray = [objContract, ...arr];
        ZConsole("New Array Contract", JSON.stringify(updatedArray));
        setrawContract(updatedArray);
      }
    }
  };

  const loadContractNew = async (Id) => {
    const params = {
      ClientId: Id,
    };
    const response = await apiWOAddMemberContract(params);
    if (response && response.Message === "Success") {
      if (response.ClientContractLists[0]?.ClientContractList?.length) {
        var arr = [];
        arr = response.ClientContractLists[0].ClientContractList;
        const objContract = {
          ClientId: "0",
          ContractCode: "0",
          ContractName: "All",
          Id: "0",
        };
        const updatedArray = [objContract, ...arr];
        ZConsole("New Array Contract", JSON.stringify(updatedArray));
        setrawContract(updatedArray);
      }
    }
  };

  const loadStaffList = async (WoId, Id) => {
    ZCommon.ShowLoading(true);
    setAddMemberList([]);
    const params = {
      WorkOrderId: WoId,
      ClientContractId: Id,
      ClientId: selectClient.Id,
    };
    const response = await apiGetStaffListNew(params);
    if (response && response.Message === "Success") {
      if (response.Team[0]?.Members?.length) {
        var arrStaff = response.Team[0]?.Members;
        arrStaff = arrStaff.map((ele) => {
          return { ...ele, DeleteFlag: "false" };
        });
        ZConsole("Members ", arrStaff);
        setAddMemberList(arrStaff);
        setListRawAdd(arrStaff);
        setSqryAdd("");
      } else {
      }
    }

    ZCommon.ShowLoading(false);
  };

  const AddTeamMember = async (punches) => {
    ZCommon.ShowLoading(true);

    for (let i = 0; i < addMemberList.length; i++) {
      if (addMemberList[i].DeleteFlag === "true") {
        memberCount += 1;
        const params = {
          MemberId: addMemberList[i]["EmployeeId"],
          Punchin: punches,
          MemberName: addMemberList[i]["EmployeeName"],
          WorkOrderId: work_order_item.WOId,
        };
        const response = await apiAddTeamMemberWO(params);
        ZConsole("Add Member ", JSON.stringify(response));
        if (response && response.Message === "Success") {
          const arr = response.AddTeamWO[0].MemberWO[0].Id;
          ZConsole("Count  memberTotalCount ", memberTotalCount);
          ZConsole("Count  memberCount", memberCount);
          if (memberCount === memberTotalCount) {
            //   //   setRemovesuccess(true)
            // setAddMemberList([])
            // setListRawAdd([])
            setAddsuccess(false);

            ZCommon.ShowSnack("Successfully Updated");

            loadStaffList(work_order_item.WOId, selectContract.Id);
          }
        }
      }
    }

    ZCommon.ShowLoading(false);
  };

  const updateObject_Add = (name, updatedObject) => {
    ZConsole(updatedObject);
    const updateArray = addMemberList.map((item) => {
      if (item.EmployeeName === name) {
        return { ...item, ...updatedObject };
      }
      return item;
    });

    setAddMemberList(updateArray);
    setListRawAdd(updateArray);
    // setRemovesuccess(true)
  };

  const renderStaffListItemWO = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          item.DeleteFlag === "true"
            ? updateObject_Add(item.EmployeeName, { DeleteFlag: "false" })
            : updateObject_Add(item.EmployeeName, { DeleteFlag: "true" });
        }}
        style={{
          paddingHorizontal: 15,
          marginVertical: 15,
          flexDirection: "row",
          //  justifyContent: 'space-between',
        }}
      >
        <Ionicons
          style={{ marginRight: 5 }}
          name={
            item.DeleteFlag === "true"
              ? "checkmark-circle"
              : "radio-button-off-outline"
          }
          size={20}
          color={item.DeleteFlag === "true" ? colors.button : colors.black}
        />
        <ZText style={{ fontSize: 12, fontWeight: "600" }}>
          {item.EmployeeName}
        </ZText>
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

  const searchInListAdd = (txt) => {
    setSqryAdd(txt);

    if (txt.trim().length < 1) {
      setAddMemberList(listRawAdd);
      return;
    }

    txt = txt.toLowerCase();

    const arr = listRawAdd.filter((ele) =>
      ele.EmployeeName.toLowerCase().includes(txt)
    );
    setAddMemberList(arr);
  };

  const PageData = async () => {
    await loadClient();
    await loadContract();
    // await loadStaffList(work_order_item.WOId, "0");
    await loadStaffList(work_order_item.WOId, work_order_item.ClientContractId);

    // setAddsuccess(true)
  };

  useEffect(() => {
    //loadWOViewTeam()
    PageData();
  }, []);

  return (
    <Provider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.pagebackground,
          //  paddingHorizontal: 10,
        }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: colors.pagebackground,
          }}
        >
          <View style={{ backgroundColor: "white", paddingHorizontal: 15 }}>
            <ZFormField
              mt={10}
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
                  inputSearchStyle={{
                    color: colors.text1,
                    fontFamily: Config.font.regular,
                  }}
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

                    loadContractNew(item.Id);
                  }}
                />
              }
            />

            <ZFormField
              mt={10}
              mb={10}
              label={"Contract"}
              mandatory={true}
              valueField={
                <Dropdown
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
                  inputSearchStyle={{
                    color: colors.text1,
                    fontFamily: Config.font.regular,
                  }}
                  style={styles.dropdown}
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
                    if (item.Id === "0") {
                      ZConsole("From all Call");
                      loadStaffList("0", item.Id);
                    } else {
                      loadStaffList(work_order_item.WOId, item.Id);
                    }
                  }}
                />
              }
            />
          </View>

          {addMemberList && addMemberList.length ? (
            <>
              <View style={{ paddingHorizontal: 15 }}>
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
                      fontFamily: Config.font.regular,
                      color: "black",
                    }}
                    value={sqryAdd}
                    onChangeText={(txt) => searchInListAdd(txt)}
                    placeholderTextColor={"grey"}
                    placeholder={"Search Technician to Add"}
                  />
                </View>
              </View>
              <FlatList
                data={addMemberList}
                renderItem={renderStaffListItemWO}
                keyExtractor={(item, index) => "" + index}
                ItemSeparatorComponent={Seperaterline}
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
        <View
          style={{
            height: 1,
            backgroundColor: "lightgray",
            //marginVertical: 10,
          }}
        />
        <View style={{ paddingBottom: insets.bottom }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-evenly",
              marginVertical: 10,
              // backgroundColor: colors.white,
              // marginHorizontal: 15, marginVertical: 10
            }}
          >
            <ZAppButton
              style={{ width: (Config.devHeight * 0.4) / 2 }}
              caption={"Cancel"}
              onPress={() => {
                setAddsuccess(false), props.navigation.pop();
              }}
            />
            <ZAppButton
              style={{ width: (Config.devHeight * 0.4) / 2 }}
              caption={"Submit"}
              onPress={() => {
                memberCount = 0;
                memberTotalCount = 0;
                const hasTrueValue = addMemberList.some(
                  (ele) => ele.DeleteFlag === "true"
                );
                if (hasTrueValue === true) {
                  addMemberList.forEach((ele) => {
                    if (ele.DeleteFlag === "true") {
                      memberTotalCount += 1;
                    }
                  });

                  setShowAddModal(true);
                } else {
                  // ZConsole('Not Hava ', hasTrueValue)
                  ZCommon.ShowSnack("Please select one Staff to proceed ! ");
                }
              }}
            />
          </View>
        </View>
        <Portal>
          <Modal
            dismissable={true}
            //  style={{ justifyContent: 'flex-end' }}
            //  visible={addsuccess}
          >
            <View style={{ backgroundColor: "white", flex: 1 }}>
              <TouchableOpacity
                style={{
                  alignItems: "flex-end",
                  marginBottom: 15,
                  marginRight: 15,
                }}
                onPress={() => setAddsuccess(!addsuccess)}
              >
                <Ionicons name="close-circle" size={25} color={"white"} />
              </TouchableOpacity>
              <View
                style={{
                  flex: 0.6,
                  backgroundColor: "white",
                  paddingVertical: 20,
                  paddingHorizontal: 10,
                  borderTopRightRadius: 20,
                  borderTopLeftRadius: 20,
                }}
              >
                <FlatList
                  data={addMemberList}
                  renderItem={renderStaffListItemWO}
                  keyExtractor={(item, index) => "" + index}
                  ItemSeparatorComponent={Seperaterline}
                />
              </View>

              <View
                style={{
                  flex: 0.1,
                  height: 1,
                  backgroundColor: "lightgray",
                  marginVertical: 10,
                }}
              />
              <ZAppButton style={{ marginHorizontal: 15 }} caption={"Submit"} />
            </View>
          </Modal>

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
                This action will be considered as 'Day Start / Punch-In' for the
                selected Team member(s), if the member(s) has not punched in
                already
              </ZText>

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
                  style={{ width: "40%" }}
                  caption={"No"}
                  onPress={() => {
                    setShowAddModal(!showAddModal);
                    AddTeamMember("0");
                  }}
                />

                <ZAppButton
                  style={{ width: "45%" }}
                  caption={"Yes"}
                  onPress={() => {
                    setShowAddModal(!showAddModal);
                    AddTeamMember("1");
                  }}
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
