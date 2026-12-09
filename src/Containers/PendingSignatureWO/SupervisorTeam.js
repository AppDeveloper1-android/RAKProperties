import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from "react-native";

import Ionicons from "react-native-vector-icons/Ionicons";
import { apiSupervisorVisibility } from "@/Services/getDBData";
import { colors, Config } from "@/Config";
import { Card } from "react-native-paper";
import { ZConsole, ZCommon } from "@/Services/zFunctions";
import { ZText } from "@/Components/zComps";

export default SupervisorTeam = (props) => {
  const [supervisorTeam, setsupervisorTeam] = useState([]);
  const [markers, setMarkers] = useState([]);
  const [selectedMarker, setSelectedMarker] = useState([]);
  const [showArea, setShowArea] = React.useState(false);
  const [openedListItem, setOpenedListItem] = useState("");

  const loadSupervisorTeam = async () => {
    ZCommon.ShowLoading(true);
    ZConsole("calling Supervisor TeamMember api");
    //const response = await apiSupervisorTeamMember()
    const response = await apiSupervisorVisibility();
    ZConsole("response ", JSON.stringify(response));

    // if (response?.Status === '1' && response?.SupervisorTeam[0]?.MembersSupervisor?.length) {
    //     var arr = response?.SupervisorTeam[0]?.MembersSupervisor
    //     setsupervisorTeam(arr)
    // }

    if (
      response?.Status === "1" &&
      response?.TeamMemeberList[0]?.LeaderList?.length
    ) {
      var arr = response?.TeamMemeberList[0]?.LeaderList;

      setsupervisorTeam(arr);
    } else {
      ZCommon.ShowSnack("No Data Found !");
    }
    ZCommon.ShowLoading(false);
  };

  const AccordionItem = ({ item }) => {
    const [expanded, setExpanded] = useState(false);

    const toggleAccordion = () => {
      setExpanded(!expanded);
    };

    return (
      <View>
        {/* Header */}
        <TouchableWithoutFeedback onPress={toggleAccordion}>
          <View style={{ padding: 10, backgroundColor: "#e0e0e0" }}>
            <Text>{item.MemberName}</Text>
          </View>
        </TouchableWithoutFeedback>

        {/* Content (conditionally rendered based on the state) */}
        {expanded && (
          <View style={{ padding: 10, backgroundColor: "#f0f0f0" }}>
            <Text>{item.MemberName}</Text>
          </View>
        )}
      </View>
    );
  };

  const ItemRender = ({ icon, value }) => {
    return (
      <View
        style={{
          flexDirection: "row",
          paddingVertical: 2,
          alignItems: "center",
        }}
      >
        <Ionicons style={{}} name={icon} size={15} color={colors.text2} />
        <ZText
          style={{
            fontSize: 13,
            paddingLeft: 10,
            //width: '70%',
          }}
        >
          {value}
        </ZText>
      </View>
    );
  };

  const ItemRenderLead = ({ icon, value }) => {
    return (
      <View
        style={{
          flexDirection: "row",
          paddingVertical: 2,
          alignItems: "center",
        }}
      >
        <Ionicons name={icon} size={20} color={colors.text2} />
        <ZText
          style={{
            fontSize: 15,
            paddingLeft: 5,
            //width: '70%',
          }}
        >
          {value}
        </ZText>
      </View>
    );
  };

  //<ion-icon name="briefcase-outline"></ion-icon>
  //b<ion-icon name="person-outline"></ion-icon>
  //<ion-icon name="timer-outline"></ion-icon>
  const renderViewTeam = ({ item, index }) => {
    return (
      <View
        key={item.MemeberId}
        style={{ paddingHorizontal: 5, paddingVertical: 5 }}
      >
        <ItemRender icon={"timer-outline"} value={item.CheckIn} />
        <ItemRender icon={"person-outline"} value={item.MemberName} />
        <ItemRender icon={"briefcase-outline"} value={item.DesignationName} />
        <ItemRender icon={"call-outline"} value={item.MobileNumber} />

        <View style={{ height: 1, backgroundColor: colors.borderclr }} />
      </View>
    );
  };

  const SupervisorTeam = ({ item, index }) => {
    const [seeMore, setSeeMore] = useState(false);

    const [expanded, setExpanded] = useState(false);

    const toggleAccordion = () => {
      setExpanded(!expanded);
    };

    return (
      <View
        style={{
          paddingHorizontal: 15,
          marginVertical: 15,
        }}
      >
        <View style={{ marginVertical: 10 }}>
          <View style={{ flexDirection: "row" }}>
            <ZText
              style={{
                flex: 1,
                fontSize: 15,
                fontFamily: Config.font.bold,
                color: colors.button,
              }}
            >
              Team Lead
            </ZText>
            <ZText
              style={{
                fontSize: 13,
                fontFamily: Config.font.bold,
              }}
            >
              Check In: {item.CheckIn}
            </ZText>
          </View>

          <View style={{ marginVertical: 6 }}>
            <ItemRenderLead
              icon={"person-circle-outline"}
              value={item.LeaderName}
            />
            <ItemRenderLead
              icon={"call-outline"}
              value={"+971 " + item.MobileNumber}
            />
          </View>
        </View>

        {item?.MemberList?.length > 0 ? (
          <>
            <View style={{ height: 1, backgroundColor: colors.borderclr }} />
            <View
              style={{
                borderColor: colors.borderclr,
                borderRadius: 5,
                borderWidth: 1,
              }}
            >
              <TouchableOpacity
                onPress={toggleAccordion}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 5,
                  paddingHorizontal: 5,
                  backgroundColor: colors.textDetails,
                }}
              >
                <ZText style={{ fontSize: 14, fontWeight: "bold" }}>
                  {`Team Members (${item?.MemberList?.length || 0})`}
                </ZText>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <TouchableOpacity style={{ paddingLeft: 10 }}>
                    {expanded ? (
                      <Ionicons
                        name={"chevron-up-outline"}
                        size={20}
                        color={"gray"}
                      />
                    ) : (
                      <Ionicons
                        name={"chevron-down-outline"}
                        size={20}
                        color={"gray"}
                      />
                    )}
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
              {expanded ? (
                <>
                  {item.MemberList.map((item, index) =>
                    renderViewTeam({ item, index })
                  )}
                </>
              ) : null}
            </View>
          </>
        ) : null}
      </View>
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
  const renderSupervisorTeam = ({ item, index }) => {
    return <SupervisorTeam item={item} />;
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadSupervisorTeam();
  };

  useEffect(() => {
    PageData();
  }, []);

  return (
    <View
      style={{
        // marginHorizontal: 25,
        // flexDirection: 'row',
        // flexWrap: 'wrap',
        flex: 1,
        marginVertical: 10,
        paddingHorizontal: 10,
        // justifyContent: 'center',
        // alignItems: 'center',
        backgroundColor: colors.pagebackground,
      }}
    >
      <FlatList
        data={supervisorTeam}
        renderItem={renderSupervisorTeam}
        keyExtractor={(item) => item.DesignationName}
        ItemSeparatorComponent={Seperaterline}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    color: colors.black,
  },
  container: {
    flex: 1,
    backgroundColor: colors.mainBackground,
  },
  activeColor: {
    color: colors.black,
  },
  map: {
    width: Config.devWidth,
    height: Config.devHeight * 0.93,
  },
});
