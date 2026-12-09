import React, { useState, useEffect } from "react";
import { View, FlatList, TextInput, TouchableOpacity } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { apiRMWOHistory } from "@/Services/getDBData";
import { Config, colors } from "@/Config";
import { ZCommon, getRandomColor } from "@/Services/zFunctions";
import { ZText } from "@/Components/zComps";
import moment from "moment";
import { SeperatorLine } from "@/Components/appComps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
const searchColumns = [
  "WONo",
  "WOId",
  "CustomerContract",
  "ClientName",
  "Location",
];
var data1 = null;
var Count = 0;

export default RMWOHistory = (props) => {
    const insets = useSafeAreaInsets();
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sqry, setSqry] = useState("");
  const [listRaw, setListRaw] = useState([]);
  const [checkData, setCheckData] = useState(false);
  const [openedListItem, setOpenedListItem] = useState("");

  const arrayHistoryList = [
    {
      personname: "Majid Alkabban",
      no: "0015",
      wo: "WO#",
      workorderno: "10063349",
    },
    {
      personname: "Akram Ghariani",
      no: "8738",
      wo: "WO#",
      workorderno: "10063348",
    },
    {
      personname: "Jackie Bhatia",
      no: "1018",
      wo: "WO#",
      workorderno: "10063347",
    },
    {
      personname: "Taleen Kirrish",
      no: "8915",
      wo: "WO#",
      workorderno: "10063346",
    },
  ];

  /* Work Order Image */
  const loadWOHistory = async () => {
    setLoading(true);
    ZCommon.ShowLoading(true);
    const params = {};

    const response = await apiRMWOHistory(params);
    var currentDate = moment().format("YYYY-MM-DD HH:mm:ss");
    if (
      response &&
      response.Status === "1" &&
      response.WorkOrders[0]?.WorkOrderHistory
    ) {
      data1 = response;
      var arr = response.WorkOrders[0]?.WorkOrderHistory;
      Count = response.WorkOrders[0]?.WorkOrderHistory.length;
      setCheckData(true);
      const arr2 = arr.map((ele) => {
        let newField;
        let calDate = "";
        if (ele.ScheduledDate1.trim() !== "") {
          let parsedDate = moment(
            ele.ScheduledDate1,
            "DD MMM YYYY HH:mm:ss:SSS"
          );
          let formattedDate = parsedDate.format("YYYY-MM-DD HH:mm:ss");
          let startDate = moment(formattedDate, "YYYY-MM-DD HH:mm:ss");
          let endDate = moment(currentDate, "YYYY-MM-DD HH:mm:ss");
          calDate = diffYMDHMS(endDate, startDate);
        }
        searchColumns.forEach((clm) => (newField = newField + ele[clm] + " "));
        const obj = {
          ...ele,
          ColorStatus: getRandomColor(),
          searchField: newField.toLowerCase(),
          scheduledDays: calDate,
        };
        return obj;
      });

      setRawData(arr2);
      setListRaw(arr2);
    } else {
      ZCommon.ShowSnack("No Data Found");
    }
    setLoading(false);
    ZCommon.ShowLoading(false);
  };

  function diffYMDHMS(date1, date2) {
    let years = date1.diff(date2, "year");
    date2.add(years, "years");

    let months = date1.diff(date2, "months");
    date2.add(months, "months");

    let days = date1.diff(date2, "days");
    date2.add(days, "days");

    let hours = date1.diff(date2, "hours");
    date2.add(hours, "hours");

    let minutes = date1.diff(date2, "minutes");
    date2.add(minutes, "minutes");

    let seconds = date1.diff(date2, "seconds");

    const values = days + "D : " + hours + "H : " + minutes + "M ";

    return values;
  }

  const searchInList = (txt) => {
    setSqry(txt);

    if (txt.trim().length < 1) {
      setRawData(listRaw);
      return;
    }

    txt = txt.toLowerCase();

    const arr = listRaw.filter((ele) =>
      ele.searchField.toLowerCase().includes(txt)
    );
    setRawData(arr);
  };

  const Header = () => {
    return (
      <View style={{ paddingHorizontal: 15, backgroundColor: "white" }}>
        <View
          style={{
            borderWidth: 1,
            borderColor: "lightgray",
            // marginVertical: 10,
            // paddingVertical: 10,
            borderRadius: 5,
            flexDirection: "row",
            alignItems: "center",
            paddingLeft: 10,
            marginTop: 15,
            marginBottom: 10,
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
            placeholder={"Search any Workorder"}
            placeholderTextColor={"gray"}
          />
        </View>
        <View
          style={{
            height: 1,
            backgroundColor: "lightgray",
            marginHorizontal: -15,
            //marginVertical: 5,
          }}
        />
      </View>
    );
  };

  const renderItem = ({ item }) => {
    return (
      <View
        style={{
          paddingHorizontal: 15,
          paddingVertical: 10,
          marginVertical: 5,
          backgroundColor: "white",
        }}
      >
        <View style={{ flexDirection: "row" }}>
          <ZText style={{ fontSize: 15 }}>RM WO#</ZText>
          <ZText style={{ paddingLeft: 10, fontWeight: "500" }}>
            {item.WONo}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View>
            <ZText style={{ fontSize: 14, fontWeight: "500" }}>
              {item.CustomerContract}
            </ZText>
            <ZText style={{ fontSize: 12, paddingVertical: 5 }}>
              {item.AssignedToMobile}
            </ZText>
          </View>
        </View>
        <View
          style={{ height: 1, backgroundColor: "lightgray", marginVertical: 5 }}
        />
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 5,
          }}
        >
          <Ionicons name="calendar-outline" size={13} color={"gray"} />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: "500" }}>
            {item.ScheduledDate}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: "row",
            // alignItems: 'center',
            paddingVertical: 5,
          }}
        >
          <Ionicons
            style={{ marginTop: 5 }}
            name="business-outline"
            size={14}
            color={"gray"}
          />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: "500" }}>
            {item.Location}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 5,
          }}
        >
          <Ionicons name="reader-outline" size={13} color={"gray"} />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: "500" }}>
            {item.FaultDescription}
          </ZText>
        </View>
        <TouchableOpacity
          onPress={() =>
            props.navigation.navigate("RMHistoryDetails", {
              work_order_item: item,
            })
          }
          style={{
            marginHorizontal: 15,
            paddingVertical: 10,
            borderRadius: 8,
            backgroundColor: "#00838F",
            alignItems: "center",
            marginVertical: 10,
          }}
        >
          <ZText style={{ color: "white" }}>View Info</ZText>
        </TouchableOpacity>
      </View>
    );
  };

  const renderItemNew = ({ item }) => {
    return <WorkOrderItem witem={item} />;
  };

  const WorkOrderItem = ({ witem }) => {
    const [seeMore, setSeeMore] = useState(false);
    const [seeMore1, setSeeMore1] = useState(false);
    const [seeMore2, setSeeMore2] = useState(false);
    return (
      <View
        style={{
          marginBottom: 10,
          backgroundColor: colors.mainBackground,
          paddingVertical: 10,
          paddingHorizontal: 15,
        }}
      >
        <ZText style={{ fontSize: 10 }}>{witem.WorkOrderTypeName} WO#</ZText>
        <TouchableOpacity
          onPress={() => {
            if (witem.WONo === openedListItem) {
              setOpenedListItem("");
              setSeeMore1(false);
              setSeeMore2(false);
            } else {
              setOpenedListItem(witem.WONo);
            }
            setSeeMore1(!seeMore1);
          }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 5,
          }}
        >
          <ZText style={{ fontSize: 16, fontWeight: "bold" }}>
            {witem.WONo}
          </ZText>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {witem.WorkOrderTypeName !== "PPM" ? (
              <>
                <ZText
                  style={{
                    fontSize: 12,
                    fontWeight: "bold",
                    color: witem.AppointmentStatusColor,
                  }}
                >
                  {witem.PriorityName}
                </ZText>
                <Ionicons
                  style={{ paddingHorizontal: 10, marginTop: 3 }}
                  name="ellipse"
                  size={5}
                  color={"gray"}
                />
              </>
            ) : null}

            <ZText
              style={{
                fontSize: 12,
                fontWeight: "bold",
                textTransform: "uppercase",
                color: witem.AppointmentStatusColor,
              }}
            >
              {witem.Status}
            </ZText>
            <TouchableOpacity
              /*   onPress={() => {
                setOpenedListItem(witem.WONo)

                setSeeMore1(!seeMore1)
              }} */
              style={{ paddingLeft: 10 }}
            >
              <Ionicons
                name={
                  seeMore1 === true
                    ? "chevron-up-outline"
                    : "chevron-down-outline"
                }
                size={18}
                color={seeMore1 === true ? "white" : "gray"}
              />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
        {openedListItem === witem.WONo ? (
          <TouchableOpacity
            onPress={() => setSeeMore2(!seeMore2)}
            style={{
              borderWidth: 1,
              borderColor: colors.borderclr,
              marginVertical: 10,
              paddingVertical: 15,
              borderRadius: 5,
              paddingHorizontal: 15,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View>
                <ZText style={{ fontSize: 13, fontWeight: "bold" }}>
                  {witem.ContractName}
                </ZText>
                <ZText style={{ fontSize: 12 }}>{witem.AssetCode}</ZText>
              </View>
              {/*  <TouchableOpacity onPress={() => setSeeMore2(!seeMore2)} >
                <Ionicons
                  name={
                    seeMore2 === true
                      ? 'chevron-up-outline'
                      : 'chevron-down-outline'
                  }
                  size={20}
                  color={'gray'}
                />
              </TouchableOpacity> */}
            </View>

            {/*  {openedListItem === witem.WONo && seeMore2 ? ( */}
            <>
              {/*  <SeperatorLine
                style={{ marginVertical: 10, marginHorizontal: -15 }}
              /> */}
              <View
                style={{
                  //  marginVertical: 10,
                  height: 1,
                  backgroundColor: colors.borderclr,
                }}
              />
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: 3,
                }}
              >
                <View style={{ alignItems: "flex-start", height: "100%" }}>
                  <Ionicons
                    style={{ marginTop: 9 }}
                    name="calendar-outline"
                    size={15}
                    color={colors.text2}
                  />
                </View>

                <View style={{ flexDirection: "row", padding: 5 }}>
                  <View style={{ flex: 1.8 }}>
                    <ZText
                      style={{
                        fontSize: 13,
                        marginVertical: 3,
                        // paddingVertical: 2,
                        alignItems: "center",
                      }}
                    >
                      APT: {witem.ScheduledDate}
                    </ZText>
                    <ZText
                      style={{
                        fontSize: 13,
                        marginVertical: 3,
                        // paddingVertical: 2,

                        alignItems: "center",
                      }}
                    >
                      RRT: {witem.RRT}
                    </ZText>
                    <ZText
                      style={{
                        fontSize: 13,
                        marginVertical: 3,
                        // paddingVertical: 2,

                        alignItems: "center",
                      }}
                    >
                      JCT: {witem.JCT}
                    </ZText>
                  </View>
                  <View style={{ flex: 1.5 }}>
                    <View
                      style={{
                        marginVertical: 3,
                        // paddingVertical: 2,
                        paddingHorizontal: 5,
                        borderWidth: 0.5,
                        borderColor: "gray",
                        borderRadius: 5,
                        alignItems: "center",
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 13,
                        }}
                      >
                        {witem.scheduledDays}
                      </ZText>
                    </View>

                    <View
                      style={{
                        marginVertical: 3,
                        // paddingVertical: 2,
                        paddingHorizontal: 5,
                        borderWidth: 0.5,
                        borderColor: witem.RRTColor,
                        borderRadius: 5,
                        alignItems: "center",
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 13,
                        }}
                      >
                        {witem.RRTDuration}
                      </ZText>
                    </View>

                    <View
                      style={{
                        marginVertical: 3,
                        //paddingVertical: 2,
                        paddingHorizontal: 5,
                        borderWidth: 0.5,
                        borderColor: witem.JCTColor,
                        borderRadius: 5,
                        alignItems: "center",
                      }}
                    >
                      <ZText
                        style={{
                          fontSize: 13,
                        }}
                      >
                        {witem.JCTDuration}
                      </ZText>
                    </View>
                  </View>
                </View>
              </View>

              {/* location */}
              <View style={{ flexDirection: "row", paddingVertical: 10 }}>
                <Ionicons
                  style={{ marginTop: 3 }}
                  name="location-outline"
                  size={15}
                  color={colors.text2}
                />
                <ZText
                  style={{
                    fontSize: 13,
                    // color: colors.text1,
                    paddingLeft: 5,
                    width: "70%",
                  }}
                >
                  {witem.Location}
                </ZText>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons
                  name="file-tray-outline"
                  size={15}
                  color={colors.text2}
                />
                <ZText
                  style={{
                    fontSize: 13,
                    //color: colors.text1,
                    paddingLeft: 5,
                  }}
                >
                  {/*   {!checkValidString(witem.Asset) ? 'No Asset Linked' : witem.Asset} */}

                  {witem.WorkOrderTypeName !== "PPM"
                    ? witem.Asset.trim() !== "-" || ""
                      ? witem.Asset
                      : "No Asset Linked"
                    : witem.WorkDescription}
                </ZText>
              </View>
              <View
                style={{
                  marginVertical: 10,
                  height: 1,
                  backgroundColor: colors.borderclr,
                }}
              />
              <View
                style={
                  {
                    // flexDirection: 'row',
                    //alignItems: 'center',
                  }
                }
              >
                <ZAppButton2
                  style={{ width: "100%" }}
                  caption={"View Info"}
                  onPress={() => {
                    props.navigation.navigate("RMHistoryDetails", {
                      work_order_item: witem,
                    });
                  }}
                />
              </View>
            </>
            {/*   ) : null} */}
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadWOHistory();
  };

  /* useEffect call */
  useEffect(() => {
    PageData();
  }, []);

  if (loading) {
    return <View></View>;
  }

  if (!data1) {
    return <View></View>;
  }

  return (
    <View style={{ backgroundColor: "#ecf0f1", flex: 1,paddingBottom: insets.bottom  }}>
      {Count > 0 ? (
        <>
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
              <Ionicons name="search-outline" size={20} color={colors.button} />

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
                placeholder={"Search any Workorder"}
              />
            </View>
          </View>
          <SeperatorLine />
          <FlatList
            data={rawData}
            renderItem={renderItem}
            keyExtractor={(item, index) => "" + index}
          />
        </>
      ) : (
        <View
          style={{ justifyContent: "center", alignItems: "center", flex: 1 }}
        >
          <ZText style={{ fontSize: 16, fontWeight: "400" }}>
            No Data Found
          </ZText>
        </View>
      )}
    </View>
  );
};
