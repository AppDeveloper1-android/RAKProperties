import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Text,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Modal, Provider, Portal } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ZAppButton, ZAppButton2, SeperatorLine } from "@/Components/appComps";
import { Config, colors } from "@/Config";
import { ZConsole, ZCommon } from "@/Services/zFunctions";
import {
  apiGetViewTeamMemberWO,
  apiRemoveTeamMemberWO,
  apiSaveClusionStaffAttendance,
  apiRemoveMemberCheck,
} from "@/Services/getDBData";
import moment from "moment";

var Id = "";
var empId = "";
var memberCount = 0;
var memberTotalCount = 0;
let inclusion_item = "";

export default ViewTeamMemberWO = (props) => {
  const { work_order_item } = props.route.params;
  const navigation = props.navigation;
  const [technician, setTechnician] = useState(false);
  const insets = useSafeAreaInsets();
  const [remove, setRemove] = useState(false);
  const [removesuccess, setRemovesuccess] = useState(false);
  const [addsuccess, setAddsuccess] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [techData, setTechData] = useState([]);
  const [viewMember, setViewMember] = useState([]);
  const [multiSelect, setMultiSelect] = useState([]);
  const [inclusionAdd, setInclusionAdd] = useState(false);
  const [addMemberList, setAddMemberList] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState({
    EmployeeId: "",
    EmployeeName: "",
  });
  const [showAddModal, setShowAddModal] = useState(false);

  const [sqryAdd, setSqryAdd] = useState("");
  const [sqryRemove, setSqryRemove] = useState("");
  const [listRawRemove, setListRawRemove] = useState([]);

  const [memberIds, setMemberIds] = useState("");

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

      const memberIds = arr.map((m) => m.MemberId).join(",");
      ZConsole(memberIds);

      setMemberIds(memberIds);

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

  const RemoveTeamMember = async (punches) => {
    ZCommon.ShowLoading(true);
   

    for (let i = 0; i < viewMember.length; i++) {
      if (viewMember[i].DeleteFlag === "true") {
        memberCount += 1;
        if (viewMember[i]["WorkorderId"] === "0") {
          const params = {
            MemberId: viewMember[i]["MemberId"],
            MemberName: viewMember[i]["MemberName"],
            PunchOut: punches,
            Id: viewMember[i]["id"],
            WorkOrderId: work_order_item.WOId,
            ActionTypeId: viewMember[i]["Isclusion"] === "2" ? "1" : "2",
            ActionOnDate: moment().format("yyyy-MM-DD"),
          };

          ZConsole("params 1", params);

          const response = await apiSaveClusionStaffAttendance(params);
        } else {
          const params = {
            MemberId: viewMember[i]["MemberId"],
            PunchOut: punches,
            Id: viewMember[i]["id"],
            WorkOrderId: work_order_item.WOId,
          };

          ZConsole("params 2", params);

          const response = await apiRemoveTeamMemberWO(params);
        }

        /*   const response = await apiRemoveTeamMemberWO(params);
        //   ZConsole('Remove Member ', JSON.stringify(response))
        if (
          response &&
          response.Message === "Success" &&
          response.Status === "1"
        ) {
          const arr = response.RemoveTeam[0].MemberRemoveId; */
        ZConsole("Count  memberTotalCount ", memberTotalCount);
        ZConsole("Count  memberCount", memberCount);
        if (memberCount === memberTotalCount) {
          //   setRemovesuccess(true)
          ZCommon.ShowSnack("Successfully Updated");
          loadWOViewTeam();
        }
        /* } else {
          ZCommon.ShowSnack(response.Message);
        }  */
      }
    }

    ZCommon.ShowLoading(false);
  };

  const AddTeamMember = async () => {
    ZCommon.ShowLoading(true);

    const params = {
      MemberId: inclusion_item.MemberId,
      MemberName: inclusion_item.MemberName,
      PunchOut: "1",
      Id: inclusion_item.id,
      WorkOrderId: work_order_item.WOId,
      ActionTypeId: inclusion_item.Isclusion === "2" ? "1" : "2",
      ActionOnDate: moment().format("yyyy-MM-DD"),
    };

    ZConsole("params 1", params);

    const response = await apiSaveClusionStaffAttendance(params);

    ZCommon.ShowSnack("Successfully Updated");
    loadWOViewTeam();

    ZCommon.ShowLoading(false);
  };

  const updateObject = (name, updatedObject) => {
    ZConsole(updatedObject);
    const updateArray = viewMember.map((item) => {
      if (item.MemberName === name) {
        return { ...item, ...updatedObject };
      }
      return item;
    });

    setViewMember(updateArray);
    setListRawRemove(updateArray);
    // setRemovesuccess(true)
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

  const renderStaffListItem = ({ item }) => {
    return (
      <TouchableOpacity
        disabled={item.Isclusion === "1" ? true : false}
        onPress={() => {
          setTechData([item]);
          setTechnician(item.MemberName);
          item.DeleteFlag === "true"
            ? updateObject(item.MemberName, { DeleteFlag: "false" })
            : updateObject(item.MemberName, { DeleteFlag: "true" });
        }}
        style={{
          paddingHorizontal: 15,
          marginVertical: 15,
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        {item.WorkorderId === "0" ? (
          item.Isclusion === "1" ? (
            <Text
              style={{
                color: Config.darkMode ? colors.white : colors.black,
                fontSize: 12,
                fontFamily: Config.font.regular,
                width: "70%",
                textDecorationLine: "line-through",
                textDecorationStyle: "solid",
                textDecorationColor: colors.button,
              }}
            >
              {item.MemberName}
            </Text>
          ) : (
            <ZText
              style={{
                fontSize: 12,
                //fontWeight: "600",
                width: "70%",
                //width: item.WorkorderId === "0" ? "100%" : "70%",
              }}
            >
              {item.MemberName}
            </ZText>
          )
        ) : (
          <ZText
            style={{
              fontSize: 12,
              //fontWeight: "600",
              width: "70%",
              //width: item.WorkorderId === "0" ? "100%" : "70%",
            }}
          >
            {item.MemberName}
          </ZText>
        )}

        {item.Isclusion === "1" ? (
          <TouchableOpacity
            onPress={() => {
              inclusion_item = item;
              setInclusionAdd(true);
            }}
          >
            <Ionicons
              style={{ marginRight: 10 }}
              name={"person-add-outline"}
              size={20}
              color={colors.button}
            />
          </TouchableOpacity>
        ) : (
          <Ionicons
            style={{ marginRight: 10 }}
            name={
              item.DeleteFlag === "true"
                ? "checkmark-circle"
                : "radio-button-off-outline"
            }
            size={20}
            color={item.DeleteFlag === "true" ? colors.button : colors.black}
          />
        )}
      </TouchableOpacity>
    );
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

  const searchInListRemove = (txt) => {
    ZConsole(txt);
    setSqryRemove(txt);

    if (txt.trim().length < 1) {
      setViewMember(listRawRemove);
      return;
    }

    txt = txt.toLowerCase();

    const arr = listRawRemove.filter((ele) =>
      ele.MemberName.toLowerCase().includes(txt)
    );
    setViewMember(arr);
  };

  const checkRemove = () => {
    memberCount = 0;
    memberTotalCount = 0;
    const hasTrueValue = viewMember.some((ele) => ele.DeleteFlag === "true");
    if (hasTrueValue === true) {
      viewMember.forEach((ele) => {
        if (ele.DeleteFlag === "true") {
          memberTotalCount += 1;
        }
      });

      const selectedMemberIds = viewMember
        .filter((m) => m.DeleteFlag === "true")
        .map((m) => m.MemberId)
        .join(",");

      ZConsole(selectedMemberIds);
      //  setShowRemoveModal(true);

      RemoveMemberCheck(selectedMemberIds);
    } else {
      // ZConsole('Not Hava ', hasTrueValue)
      ZCommon.ShowSnack("Please select one Staff to proceed ! ");
    }
  };

  const RemoveMemberCheck = async (selectedMemberIds) => {
    ZCommon.ShowLoading(true);

    const params = {
      MemberIds: memberIds,
      SelectedMemberIds: selectedMemberIds,
    };

    ZConsole("RemoveMemberCheck", params);

    const response = await apiRemoveMemberCheck(params);
    if (response && response.Status === "1") {
      const all_arr = response.MemberCheckDetails[0];
      if (all_arr.RemoveFlag === "True") {
        setShowRemoveModal(true);
      } else {
        ZCommon.ShowSnack(all_arr.ErrorMessage);
      }
    }

    ZCommon.ShowLoading(false);
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      loadWOViewTeam();
    });
    return unsubscribe;
  }, [navigation]);
  return (
    <Provider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.pagebackground,
          paddingHorizontal: 10,
        }}
      >
        <View
          style={{
            paddingHorizontal: 15,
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
          <Ionicons name="search-outline" size={20} color={colors.button} />

          <TextInput
            style={{
              marginLeft: 5,
              paddingVertical: 5,
              fontFamily: Config.font.regular,
              color: colors.black,
            }}
            value={sqryRemove}
            onChangeText={searchInListRemove}
            placeholderTextColor={"grey"}
            placeholder={"Search Technician to Remove"}
          />
        </View>

        <SeperatorLine />

        {remove ? (
          <FlatList
            data={viewMember}
            renderItem={renderStaffListItem}
            keyExtractor={(item, index) => "" + index}
            ItemSeparatorComponent={Seperaterline}
          />
        ) : (
          <View
            style={{ justifyContent: "center", alignItems: "center", flex: 1 }}
          >
            <ZText style={{ fontSize: 16, fontWeight: "400" }}>
              No Data Found
            </ZText>
          </View>
        )}

        <View
          style={{
            height: 1,
            backgroundColor: "lightgray",
            marginVertical: 10,
          }}
        />
        <View style={{ paddingBottom: insets.bottom }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-evenly",
              marginVertical: 10,
            }}
          >
            <ZAppButton
              style={{ width: (Config.devHeight * 0.4) / 2 }}
              caption={"Add Member"}
              onPress={() =>
                props.navigation.navigate("WOAddTeam", {
                  work_order_item: work_order_item,
                })
              }
            />
            <ZAppButton
              style={{ width: (Config.devHeight * 0.4) / 2 }}
              caption={"Remove Member"}
              onPress={() => {
                checkRemove();
              }}
            />
          </View>
        </View>
        <Portal>
          <Modal
            // onDismiss={() => setShowAddModal(false)}
            dismissable={true}
            style={{ justifyContent: "flex-end" }}
            visible={showRemoveModal}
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
                'Do you want this action to be considered as "Day End /
                Punch-Out" for the selected member?'
              </ZText>
              {/*  <View style={{ flexDirection: 'row' }}>
                <Ionicons
                  name="person-remove-outline"
                  size={20}
                  color={colors.button}
                />
                <View style={{ paddingLeft: 10 }}>
                  <ZText style={{ fontSize: 15, fontWeight: '600' }}>
                    {technician}
                  </ZText>
                </View>
              </View> */}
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
                    setShowRemoveModal(!showRemoveModal);
                    RemoveTeamMember("0");
                  }}
                />

                <ZAppButton
                  style={{ width: "45%" }}
                  caption={"Yes"}
                  onPress={() => {
                    setShowRemoveModal(!showRemoveModal);
                    RemoveTeamMember("1");
                  }}
                />
              </View>
            </View>
          </Modal>
          <Modal
            dismissable={true}
            style={{ justifyContent: "center" }}
            visible={removesuccess}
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
                Remove Member Successfully
              </ZText>
              <ZAppButton
                caption={"Go to Home"}
                onPress={() => props.navigation.navigate("homeStack")}
              />
            </View>
          </Modal>

          <Modal
            dismissable={true}
            style={{ justifyContent: "center" }}
            visible={inclusionAdd}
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
                  name="alert-circle-outline"
                  size={25}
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
                Do you want to include the selected member for this workorder?
              </ZText>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-evenly",
                  marginVertical: 10,
                }}
              >
                <ZAppButton2
                  style={{ width: (Config.devHeight * 0.4) / 2 }}
                  caption={"No"}
                  onPress={() => {
                    setInclusionAdd(false);
                  }}
                />
                <ZAppButton
                  style={{
                    width: (Config.devHeight * 0.4) / 2,
                    marginLeft: 10,
                  }}
                  caption={"Yes"}
                  onPress={() => {
                    ZConsole("inclusion_item ", inclusion_item);

                    setInclusionAdd(false);

                    AddTeamMember();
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
    marginVertical: 3,
    borderColor: "silver",
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: "red",
    paddingVertical: 3,
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
  },
});
