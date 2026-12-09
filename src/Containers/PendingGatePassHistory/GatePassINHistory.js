import React, { useState, useEffect } from "react";
import { View, FlatList, TextInput, TouchableOpacity } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { apiRMWOHistory } from "@/Services/getDBData";
import { Config, colors } from "@/Config";
import { ZCommon, ZConsole } from "@/Services/zFunctions";
import { ZText } from "@/Components/zComps";
import moment from "moment";
import { SeperatorLine } from "@/Components/appComps";
import {
  apiGetRequestConcoleList,
  apiGetGatePassInListByMMGPId,
  apiGetGatePassOutListByMMGPId,
} from "@/Services/getDBData";
import { color } from "react-native-elements/dist/helpers";

const data = [
  {
    MMGPNo: "1234",
    RequestedDate: "08/12/2024",
    Requestedby: "abcd",
    Status: "Awaiting GatePass-in",
    Startdate: "08/12/2024",
    EndDate: "10/12/2024",
    FromFacility: "abcd",
    toFacility: "ctfzcxg",
  },
  {
    MMGPNo: "1234",
    RequestedDate: "08/12/2024",
    Requestedby: "abcd",
    Status: "Awaiting GatePass-in",
    Startdate: "08/12/2024",
    EndDate: "10/12/2024",
    FromFacility: "abcd",
    toFacility: "ctfzcxg",
  },
];

const sectionList = {
  All: 0,
  "GatePass In": 0,
  "GatePass Out": 0,
};

const searchColumns = ["MMGPRef", "RequestStatus", "Requesttype"];

export default GatePassInHistory = (props) => {
  const [historyList, setHistoryList] = useState([]);
  const [historyInList, setHistoryInList] = useState([]);
  const [historyOutList, setHistoryOutList] = useState([]);
  const [selectTitle, setSelectTitle] = React.useState("All");
  const [list, setList] = useState([]);
  const [listIn, setListIn] = useState([]);
  const [listOut, setListOut] = useState([]);
  const [search, setSearch] = useState("");

  const transformData = (inputJson) => {
    // const workOrderMaterials =
    //  inputJson.WorkOrders[0].WorkOrderMaterialsHistory;
    const workOrderMaterials = inputJson;

    // Group by ContractName and WorkOrderNo
    const groupedData = workOrderMaterials.reduce((acc, item) => {
      const key = `${item.MMGPRef}_${item.Id}`;

      if (!acc[key]) {
        acc[key] = {
          header: item.MMGPRef,
          Requesttype: item.Requesttype,
          DocDate: item.requesteddate,
          RequestStatus: item.RequestStatus,
          MMGPSearch:
            item.MMGPRef + " " + item.RequestStatus + " " + item.Requesttype,
          data: [],
        };
      }

      acc[key].data.push(item);
      return acc;
    }, {});

    return Object.values(groupedData);
  };

  const LoadHistoryList = async () => {
    // setOpenMMGP([]);
    ZCommon.ShowLoading(true);
    const params = {};
    const response = await apiGetRequestConcoleList(params);
    ZConsole("GatePass history ", response);

    if (response && response.Message === "Success") {
      const arr = response.RequestConcoleList;
      /*  const arr3 = arr.map((ele) => ele.MovementtypeId === "1");
      const arr4 = arr.map((ele) => ele.MovementtypeId === "2"); */
      const arr2 = arr.map((ele) => {
        let newField;

        searchColumns.forEach((clm) => (newField = newField + ele[clm] + " "));
        const obj = {
          ...ele,
          searchField: newField.toLowerCase(),
        };
        return obj;
      });
      if (arr2) {
        var groupedArray = transformData(arr2);

        ZConsole("groupedArray", JSON.stringify(groupedArray));
        setHistoryList(groupedArray);
        setList(groupedArray);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
      const arr3 = arr.filter((ele) => ele.MovementtypeId === "1");
      ZConsole("Arr3", arr3);
      const arrIn = arr3.map((ele) => {
        let newField;

        searchColumns.forEach((clm) => (newField = newField + ele[clm] + " "));
        const obj = {
          ...ele,
          searchField: newField.toLowerCase(),
        };
        return obj;
      });
      if (arrIn) {
        var groupedArray = transformData(arrIn);
        ZConsole("groupedArray In", groupedArray);
        setHistoryInList(groupedArray);
        setListIn(groupedArray);
      }
      const arr4 = arr.filter((ele) => ele.MovementtypeId === "2");
      ZConsole("Arr3", arr4);
      const arrOut = arr4.map((ele) => {
        let newField;

        searchColumns.forEach((clm) => (newField = newField + ele[clm] + " "));
        const obj = {
          ...ele,
          searchField: newField.toLowerCase(),
        };
        return obj;
      });
      if (arrOut) {
        var groupedArray = transformData(arrOut);
        ZConsole("groupedArray In", groupedArray);
        setHistoryOutList(groupedArray);
        setListOut(groupedArray);
      }
    }
    ZCommon.ShowLoading(false);
  };
  const LoadHistoryInList = async () => {
    const params = {
      RequestId: 34,
    };
    const response = await apiGetGatePassInListByMMGPId(params);
    ZConsole("GatePass historyIn", response);
    return;
    if (response && response.Message === "Success") {
      const arr = response.RequestConcoleList;
      if (arr) {
        setHistoryList(arr);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
  };
  const LoadHistoryOutList = async () => {
    const params = { RequestId: 34 };
    const response = await apiGetGatePassOutListByMMGPId(params);
    ZConsole("GatePass history Out", response);
    return;
    if (response && response.Message === "Success") {
      const arr = response.RequestConcoleList;
      if (arr) {
        setHistoryList(arr);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
  };

  const renderItem = ({ item }) => {
    return <HistoryItem mitem={item} />;
  };

  const HistoryItem = ({ mitem }) => {
    const [seeItem, setSeeItem] = useState(false);
    return (
      <View
        style={{
          // borderWidth: 1,
          // borderColor: colors.borderclr,
          marginVertical: 5,
          paddingVertical: 15,
          borderRadius: 5,
          paddingHorizontal: 15,
          marginHorizontal: 10,
          backgroundColor: "white",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View
            style={{
              backgroundColor: "#F3F4F6",
              borderRadius: 15,
              padding: 5,
            }}
          >
            <ZText
              style={{
                fontSize: 10,
                fontFamily: Config.font.bold,
                textalign: "center",
                color: "#79818C",
              }}
            >
              {mitem.Requesttype}
            </ZText>
          </View>
          <View
            style={{
              backgroundColor: "#EFF6FF",
              borderRadius: 20,
              padding: 5,
              paddingLeft: 10,
            }}
          >
            <ZText
              style={{ fontSize: 10, textalign: "center", color: "#7E9BE9" }}
            >
              {mitem.RequestStatus}
            </ZText>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => setSeeItem(!seeItem)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View>
            <ZText
              style={{
                fontSize: 14,
                fontFamily: Config.font.bold,
                paddingVertical: 5,
              }}
            >
              {mitem.header}
            </ZText>
            <View style={{ flexDirection: "row" }}>
              <Ionicons
                style={{ marginTop: 2 }}
                name="calendar-outline"
                size={12}
                color={colors.text2}
              />
              <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
                {moment(mitem.DocDate, "DD-MM-YYYY hh:mm:ss A").format(
                  "DD MMM yyyy"
                )}
              </ZText>
            </View>
          </View>
          <Ionicons
            name={
              seeItem === true ? "chevron-up-outline" : "chevron-down-outline"
            }
            size={18}
            color={"gray"}
          />
        </TouchableOpacity>

        {seeItem ? (
          <>
            <View key={mitem.header}>
              {mitem.data.map((item) => (
                <View key={item.MMGPRef}>
                  <SeperatorLine
                    style={{ marginHorizontal: -5, marginVertical: 15 }}
                  />
                  <TouchableOpacity
                    onPress={() =>
                      props.navigation.navigate("GatepassinDetails", {
                        gate_pass_item: item,
                      })
                    }
                    style={{
                      borderWidth: 1,
                      borderColor: colors.borderclr,
                      marginVertical: 5,
                      borderRadius: 10,
                      paddingHorizontal: 5,
                      paddingVertical: 20,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        // marginTop: 10,
                      }}
                    >
                      <View
                        style={{ flexDirection: "row", alignItems: "center" }}
                      >
                        <View
                          style={{
                            backgroundColor: "#EFF6FF",
                            paddingHorizontal: 5,
                            paddingVertical: 5,
                            borderRadius: 5,
                          }}
                        >
                          <Ionicons
                            name="arrow-back"
                            size={12}
                            color={"#3B82F6"}
                          />
                        </View>
                        <View>
                          <ZText
                            style={{
                              fontWeight: "500",
                              fontSize: 12,
                              paddingLeft: 10,
                            }}
                          >
                            {item.GPInOutNo}
                          </ZText>
                          <View style={{ flexDirection: "row" }}>
                            <Ionicons
                              style={{ marginTop: 2, paddingLeft: 10 }}
                              name="calendar-outline"
                              size={9}
                              color={colors.text2}
                            />
                            <ZText style={{ fontSize: 8, paddingLeft: 10 }}>
                              {moment(item.InoutEntrydate, "DD-MM-YYYY").format(
                                "MMMM D, YYYY"
                              )}
                            </ZText>
                          </View>
                        </View>
                      </View>

                      <TouchableOpacity
                        style={{
                          alignItems: "center",
                          marginTop: 10,
                          paddingRight: 10,
                        }}
                      >
                        <Ionicons name="eye" size={12} color={"black"} />
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </>
        ) : null}
      </View>
    );
  };

  const renderList = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          /*  refScroll.current.scrollTo({
              x: 0,
              y: sectionList[item] - 20,
              animated: true,
            }); */
          setSelectTitle(item);
          setSearch("");
        }}
      >
        <ZText
          style={{
            color: selectTitle === item ? colors.button : "silver",
            fontSize: 16,
            fontWeight: "600",
            textAlign: "center",
            paddingHorizontal: 30,
          }}
        >
          {item}
        </ZText>
        <View
          style={{
            height: 2,
            backgroundColor:
              selectTitle === item ? colors.button : "transparent",
            borderRadius: 5,
            marginTop: 10,
            width: "70%",
            alignSelf: "center",
            // borderWidth:1,
            //borderColor: selectTitle === item ? colors.button : "transparent"
          }}
        />
      </TouchableOpacity>
    );
  };
  const searchInList = (txt) => {
    setSearch(txt);

    if (txt.trim().length < 1) {
      if (selectTitle === "All") {
        setHistoryList(list);
      } else if (selectTitle === "GatePass In") {
        setHistoryInList(listIn);
      } else if (selectTitle === "GatePass Out") {
        setHistoryOutList(listOut);
      }
      return;
    }

    txt = txt.toLowerCase();
    if (selectTitle === "All") {
      const arr = list.filter((ele) => ele.MMGPSearch.includes(txt));
      setHistoryList(arr);
    } else if (selectTitle === "GatePass In") {
      const arr = listIn.filter((ele) => ele.MMGPSearch.includes(txt));
      setHistoryInList(arr);
    } else if (selectTitle === "GatePass Out") {
      const arr = listOut.filter((ele) => ele.MMGPSearch.includes(txt));
      setHistoryOutList(arr);
    }
  };
  React.useEffect(() => {
    LoadHistoryList();
    //  LoadHistoryOutList();
    // LoadHistoryInList();
  }, []);

  return (
    <View style={{ backgroundColor: "#ecf0f1", flex: 1 }}>
      <View style={{ paddingHorizontal: 15, backgroundColor: "white" }}>
        <FlatList
          data={Object.keys(sectionList)}
          renderItem={renderList}
          keyExtractor={(Item, index) => "secLine_" + index}
          horizontal={true}
          contentContainerStyle={{
            justifyContent: "space-between",
            paddingVertical: 10,
          }}
        />
      </View>

      <View
        style={{
          borderWidth: 1,
          borderColor: colors.white,
          borderRadius: 5,
          flexDirection: "row",
          alignItems: "center",
          paddingLeft: 10,
          marginTop: 10,
          marginBottom: 10,
          backgroundColor: colors.white,
          marginHorizontal: 15,
        }}
      >
        <Ionicons name="search-outline" size={20} color={colors.button} />

        <TextInput
          style={{
            marginLeft: 5,
            paddingVertical: 5,
            color: colors.black,
            fontFamily: Config.font.regular,
          }}
          value={search}
          onChangeText={searchInList}
          placeholderTextColor={"grey"}
          placeholder={"Search"}
        />
      </View>
      {/*   <SeperatorLine /> */}
      {selectTitle === "All" ? (
        <FlatList
          data={historyList}
          renderItem={renderItem}
          keyExtractor={(item, index) => "" + index}
        />
      ) : selectTitle === "GatePass In" ? (
        <FlatList
          data={historyInList}
          renderItem={renderItem}
          keyExtractor={(item, index) => "" + index}
        />
      ) : selectTitle === "GatePass Out" ? (
        <FlatList
          data={historyOutList}
          renderItem={renderItem}
          keyExtractor={(item, index) => "" + index}
        />
      ) : null}
    </View>
  );
};
