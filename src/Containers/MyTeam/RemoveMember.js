import React, { useState } from "react";
import { View, FlatList, TextInput, TouchableOpacity } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Modal, Provider, Portal } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import { ZAppButton, ZAppButton2, SeperatorLine } from "@/Components/appComps";
import { Config, colors } from "@/Config";
import { ZConsole, ZCommon } from "@/Services/zFunctions";
import { apiViewTeamMember, apiRemoveTeamMember } from "@/Services/getDBData";
import { useSafeAreaInsets } from "react-native-safe-area-context";
var Id = "";
var empId = "";
var data1 = null;
var Count = 0;

export default RemoveMember = (props) => {
  const [technician, setTechnician] = useState(false);
  const [loading, setLoading] = useState(false);
  const [remove, setRemove] = useState(false);
  const [removesuccess, setRemovesuccess] = useState(false);
  const insets = useSafeAreaInsets();
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  // const [showRemoveSuccess, setShowRemoveSuccess] = useState(false)
  const [techData, setTechData] = useState([]);
  const [ViewMember, setViewMember] = React.useState(false);
  const [multiSelect, setMultiSelect] = React.useState([]);

  const [sqry, setSqry] = useState("");
  const [listRaw, setListRaw] = useState([]);

  //ZConsole('AddMember is remove', isRemove)

  const loadViewMember = async () => {
    setLoading(true);
    ZCommon.ShowLoading(true);
    const params = {};
    const response = await apiViewTeamMember(params);

    data1 = response;
    if (
      response &&
      response.Message === "Success" &&
      response.Team[0]?.Members?.length
    ) {
      const arr = response.Team[0]?.Members;

      if (arr) {
        Count = response.Team[0]?.Members.length;
        setViewMember(arr);
        setListRaw(arr);
        setRemove(true);
      }
    } else {
      setViewMember([]);
      setListRaw([]);
      // setRemove(false)
    }
    setLoading(false);
    ZCommon.ShowLoading(false);
  };
  /*  {
    "Id": "1501"
} */

  const ValidationMember = async (punches) => {
    var check = false;
    ZConsole("techData", ViewMember);
    for (let i = 0; i < ViewMember.length; i++) {
      if (ViewMember[i]["DeleteFlag"] === "true") {
        check = true;
      }
    }

    //ZConsole('Member Status',check )

    if (check) {
      setShowRemoveModal(true);
    } else {
      ZCommon.ShowSnack("Select Technician to remove");
    }
  };

  const RemoveTeamMember = async (punches) => {
    setShowRemoveModal(false);
    ZCommon.ShowLoading(true);
    let count = 0;
    let total = 0;

    for (let i = 0; i < ViewMember.length; i++) {
      if (ViewMember[i].DeleteFlag === "true") {
        total = total + 1;
      }
    }

    for (let i = 0; i < ViewMember.length; i++) {
      if (ViewMember[i].DeleteFlag === "true") {
        const params = {
          MemberId: ViewMember[i].MemberId,
          PunchOut: punches,
          Id: ViewMember[i].id,
        };
        ZConsole("Remove params ", params);
        const response = await apiRemoveTeamMember(params);
        if (
          response &&
          response.Message === "Success" &&
          response.Status === "1"
        ) {
          const arr = response.RemoveTeam[0].MemberRemoveId;
          count = count + 1;
          if (arr !== null) {
            if (count === total) {
              setRemovesuccess(true);
            }
          } else {
            ZCommon.ShowSnack("Member not removed !");
          }
        }
      }
    }

    ZCommon.ShowLoading(false);
  };

  const updateObject = (Id, updatedObject) => {
    ZConsole(Id);
    ZConsole(updatedObject);
    const updateArray = ViewMember.map((item) => {
      if (item.MemberId === Id) {
        ZConsole(item.MemberName);
        ZConsole(item.MemberId);
        return { ...item, ...updatedObject };
      }
      return item;
    });

    setViewMember(updateArray);
    setListRaw(updateArray);
    // setRemovesuccess(true)
  };
  const renderStaffListItem = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          // setTechData([item])
          // setTechnician(item.MemberName)
          item.DeleteFlag === "true"
            ? updateObject(item.MemberId, { DeleteFlag: "false" })
            : updateObject(item.MemberId, { DeleteFlag: "true" });
        }}
        style={{
          paddingHorizontal: 10,
          marginVertical: 10,
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <ZText style={{ fontSize: 13, fontWeight: "600", width: "70%" }}>
          {item.MemberName}
        </ZText>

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
      setViewMember(listRaw);
      return;
    }

    txt = txt.toLowerCase();

    const arr = listRaw.filter((ele) =>
      ele.MemberName.toLowerCase().includes(txt)
    );
    setViewMember(arr);
  };

  React.useEffect(() => {
    loadViewMember();
  }, []);

  if (loading) {
    return <View></View>;
  }

  if (!data1) {
    return <View></View>;
  }

  return (
    <Provider>
      <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
        {remove ? (
          <View style={{ flex: 1 }}>
            <View style={{ paddingHorizontal: 15, backgroundColor: "white" }}>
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
            <FlatList
              data={ViewMember}
              renderItem={renderStaffListItem}
              keyExtractor={(item, index) => "" + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
        ) : (
          <View
            style={{ justifyContent: "center", alignItems: "center", flex: 1 }}
          >
            <ZText style={{ fontSize: 16, fontWeight: "400" }}>
              No Data Found
            </ZText>
          </View>
        )}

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
                Punch-out" for the selected member?'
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
                  style={{ width: "45%" }}
                  caption={"No"}
                  onPress={() => {
                    RemoveTeamMember("0");
                  }}
                />

                <ZAppButton
                  style={{ width: "45%" }}
                  caption={"Yes"}
                  onPress={() => {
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
                caption={"Ok"}
                onPress={() => {
                  loadViewMember();
                  setRemovesuccess(false);
                }}
              />
            </View>
          </Modal>
        </Portal>
      </View>

      {Count > 0 ? (
        <>
          <View
            style={{
              height: 1,
              backgroundColor: "lightgray",
              //  marginHorizontal: 15,
              // marginVertical: 10,
            }}
          />
          <View style={{ paddingBottom: insets.bottom }}>
            <ZAppButton
              style={{ marginHorizontal: 15, marginVertical: 10 }}
              caption={"Remove Member"}
              onPress={() => {
                ValidationMember();
              }}
            />
          </View>
        </>
      ) : null}
    </Provider>
  );
};
