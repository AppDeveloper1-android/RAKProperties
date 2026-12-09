import React, { useState, useEffect, useLayoutEffect } from "react";
import { View, FlatList, TextInput, TouchableOpacity } from "react-native";
import { apiGetCustomerHistory } from "@/Services/getDBData";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Config, colors } from "@/Config";
import { ZText } from "@/Components/zComps";
import { ZAppButton2, SeperatorLine } from "@/Components/appComps";
import { ZCommon, ZConsole, isNullOrEmpty } from "@/Services/zFunctions";
import { useSelector } from "react-redux";
import { fetchLocalWOMeta1 } from "../offlineBox";
import moment from "moment";

var data1 = null;
var Count = 0;

const searchColumns = [
  "WONo",
  "WOId",
  "CustomerContract",
  "ClientName",
  "Location",
];

var TypeScreenWO = "";
/* Work Order Type */
const arrWOType = [
  { woType: "Reactive Maintenance", value: "RM", screen: "RMHistoryDetails" },
  {
    woType: "Preventive Maintenance",
    value: "PPM",
    screen: "WOHistoryDetails",
  },
  { woType: "Soft Services", value: "SS", screen: "SSHistoryDetails" },
];

export default CustomerHistory = (props) => {
  const { offline } = useSelector((state) => state.global);
  const [openedListItem, setOpenedListItem] = useState("");
  const { WOcount } = props.route.params;
  const { work_order_item } = props.route.params;
  /* Work Order Booked Material  */
  const [count, setCount] = useState(WOcount);
  const [loading, setLoading] = useState(false);
  const [rawData, setRawData] = useState([]);
  const [listRaw, setListRaw] = useState([]);
  const [sqry, setSqry] = useState("");

  useLayoutEffect(() => {
    props.navigation.setOptions({
      headerTitle: "Location History " + "(" + count + ")",
    });
  }, [props]);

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

  /*Work Order Customer History */
  const loadCustomerHistory = async () => {
    if (offline) {
      ZCommon.ShowLoading(true);
      const arr = fetchLocalWOMeta1(
        "CustomerHistory",
        "ClientContractId",
        work_order_item.ClientContractId
      );
      if (arr) {
        ZConsole("CustomerHistory loading from offline");
        setRawData(arr);
      }

      ZCommon.ShowLoading(false);
      return;
    }
    setLoading(true);
    ZCommon.ShowLoading(true);
    const params = {
      ClientContractId: work_order_item.ClientContractId,
    };

    ZConsole("calling CustomerHistory api");
    const response = await apiGetCustomerHistory(params);

    ZConsole("response ", JSON.stringify(response));
    if (
      response &&
      response.Status === "1" &&
      response.CustomerHistory[0]?.GetCustomerHistory
    ) {
      //  setRawData(response.CustomerHistory[0].GetCustomerHistory)
      data1 = response;
      var arr = response.CustomerHistory[0].GetCustomerHistory;
      Count = response.CustomerHistory[0].GetCustomerHistory.length;
      const arr2 = arr.map((ele) => {
        let newField;
        const targetDate = moment(ele.ReportedDate, "YYYY-MM-DD hh:mm:ss A");
        const currentDate = moment();
        const duration = moment.duration(currentDate.diff(targetDate));

        const days = duration.days();
        const hours = duration.hours();
        const minutes = duration.minutes();
        const values = days + "D : " + hours + "H : " + minutes + "M ";

        let TypeName = "";
        if (ele.WorkOrderTypeId === "1") {
          TypeName = "RM";
        } else if (ele.WorkOrderTypeId === "2") {
          TypeName = "PPM";
        } else if (ele.WorkOrderTypeId === "30") {
          TypeName = "SS";
        }

        searchColumns.forEach((clm) => (newField = newField + ele[clm] + " "));
        const obj = {
          ...ele,
          searchField: newField.toLowerCase(),
          scheduledDays: values,
          WorkOrderTypeName: TypeName,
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

  const renderItemOld = ({ item }) => {
    return (
      <View
        style={{
          paddingHorizontal: 15,
          paddingVertical: 10,
          marginVertical: 5,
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
          <View>
            <ZText style={{ fontSize: 14, fontWeight: "500" }}>
              {item.CustomerContract}
            </ZText>
            {/* <ZText style={{ fontSize: 12, paddingVertical: 5 }}>
              {item.no}
            </ZText> */}
          </View>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <ZText style={{ fontSize: 10 }}>WO#</ZText>
            <ZText style={{ paddingLeft: 10, fontWeight: "800" }}>
              {item.WONo}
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
          <Ionicons name="map-outline" size={13} color={"gray"} />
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
            name="location-outline"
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
          <Ionicons name="map-outline" size={13} color={"gray"} />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: "500" }}>
            {item.WorkDescription}
          </ZText>
        </View>
        <TouchableOpacity
          onPress={() =>
            props.navigation.navigate(TypeScreenWO, {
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

  const WorkOrderItem = ({ witem }) => {
    const [seeMore, setSeeMore] = useState(false);
    const [seeMore1, setSeeMore1] = useState(false);
    const [seeMore2, setSeeMore2] = useState(false);
    return (
      <View
        style={{
          marginBottom: 10,
          backgroundColor: colors.mainBackground,
          paddingVertical: 15,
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
              <SeperatorLine
                style={{ marginVertical: 10, marginHorizontal: -15 }}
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
                    ? witem.Asset.trim() !== "-"
                      ? witem.Asset
                      : "No Asset Linked"
                    : witem.WorkDescription}
                </ZText>
              </View>

              {witem.WorkOrderTypeName === "RM" ? (
                <View style={{ flexDirection: "row", paddingVertical: 10 }}>
                  <View style={{}}>
                    <Ionicons
                      name="reader-outline"
                      size={15}
                      color={colors.text2}
                    />
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      flexWrap: "wrap",
                      paddingLeft: 5,
                    }}
                  >
                    <ZText style={{ fontSize: 13 }}>
                      {!isNullOrEmpty(witem.ServiceGroupName)
                        ? witem.ServiceGroupName
                        : null}
                    </ZText>
                    <ZText style={{ fontSize: 13 }}>
                      {!isNullOrEmpty(witem.FaultCategoryName)
                        ? " / " + witem.FaultCategoryName
                        : null}
                    </ZText>
                    <ZText style={{ fontSize: 13 }}>
                      {!isNullOrEmpty(witem.FaultCode)
                        ? " / " + witem.FaultCode
                        : null}
                    </ZText>
                  </View>
                </View>
              ) : null}
              <SeperatorLine
                style={{ marginVertical: 10, marginHorizontal: -15 }}
              />
              <View
                style={
                  {
                    // flexDirection: 'row',
                    // alignItems: 'center',
                    // justifyContent: 'space-between',
                  }
                }
              >
                <ZAppButton2
                  style={{ width: "100%" }}
                  caption={"View Info"}
                  onPress={() => {
                    props.navigation.navigate(TypeScreenWO, {
                      work_order_item: witem,
                    });
                  }}
                />
              </View>
            </>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };

  const renderItem = ({ item }) => {
    return <WorkOrderItem witem={item} />;
  };

  /* initials the APi Call */
  const PageData = async () => {
    ZConsole("WO Type ", work_order_item.WorkorderType);
    await loadCustomerHistory();
  };

  useEffect(() => {
    for (let i = 0; i < arrWOType.length; i++) {
      if (arrWOType[i].woType === work_order_item.WorkorderType) {
        TypeScreenWO = arrWOType[i].screen;
      }
    }

    PageData();
  }, []);

  if (loading) {
    return <View></View>;
  }

  if (!data1) {
    return <View></View>;
  }

  return (
    <View style={{ backgroundColor: "#ecf0f1", flex: 1 }}>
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
                //  width: 300,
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
