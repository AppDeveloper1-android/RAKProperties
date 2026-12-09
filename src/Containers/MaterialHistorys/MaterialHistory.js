import React, { useState, useEffect } from "react";
import { View, FlatList, TouchableOpacity } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { apiMaterialHistory } from "@/Services/getDBData";
import { ZText } from "@/Components/zComps";
import { colors } from "@/Config";
import moment from "moment";
import { ZCommon, ZConsole } from "@/Services/zFunctions";
import { SeperatorLine } from "@/Components/appComps";

let WONo;
export default MaterialHistory = (props) => {
  const [rawData, setRawData] = useState([]);

  const arrayMaterialHistory = [
    {
      orderno: "10063349",
      date: "26 Nov 2022",
      person: "Mohammed Husami",
      address: "Villa N 34",
      address2: "HS Cover (M)",
      issue: "COST ISSUE",
      Lumpno: "2",
      service:
        "Plumbing-Water heater Supply and installation-Water Heater 50ltr-Horizontal",
      issue2: "RETURN ISSUE",
      Lumpno2: "4",
      Lumpno3: "1",
      service1:
        "Air Conditioning-Replacement of Ac Thermostat-Honeywell Thermostat",
    },
    {
      orderno: "10063310",
      date: "25 Nov 2022",
      person: "Abbas Twaij",
      address: "Villa 28",
      address2: "",
      issue: "COST ISSUE",
      Lumpno: "2",
      service:
        "Plumbing-Water heater Supply and installation-Water Heater 50ltr-Horizontal",
      issue2: "RETURN ISSUE",
      Lumpno2: "4",
      Lumpno3: "1",
      service1:
        "Air Conditioning-Replacement of Ac Thermostat-Honeywell Thermostat",
    },
    {
      orderno: "10063244",
      date: "24 Nov 2022",
      person: "Nick Anstee",
      address: "Villa 19",
      address2: "",
      issue: "COST ISSUE",
      Lumpno: "2",
      service:
        "Plumbing-Water heater Supply and installation-Water Heater 50ltr-Horizontal",
      issue2: "RETURN ISSUE",
      Lumpno2: "4",
      Lumpno3: "1",
      service1:
        "Air Conditioning-Replacement of Ac Thermostat-Honeywell Thermostat",
    },
    {
      orderno: "10063275",
      date: "23 Nov 2022",
      person: "Taleen Kirresh",
      address: "214",
      address2: "Gold (Y)",
      issue: "COST ISSUE",
      Lumpno: "2",
      service:
        "Plumbing-Water heater Supply and installation-Water Heater 50ltr-Horizontal",
      issue2: "RETURN ISSUE",
      Lumpno2: "4",
      Lumpno3: "1",
      service1:
        "Air Conditioning-Replacement of Ac Thermostat-Honeywell Thermostat",
    },
  ];

  function groupByWithHeader(array, key) {
    const groupedData = array.reduce((result, item) => {
      const group = item[key];
      if (!result[group]) {
        result[group] = [];
      }
      result[group].push(item);
      return result;
    }, {});

    return Object.entries(groupedData).map(([header, data]) => ({
      header,
      WorkOrderNo: data[0].WorkOrderNo,
      DocDate: data[0].DocDate,
      data,
    }));
  }

  const transformData = (inputJson) => {
    // const workOrderMaterials =
    //  inputJson.WorkOrders[0].WorkOrderMaterialsHistory;
    const workOrderMaterials = inputJson;

    // Group by ContractName and WorkOrderNo
    const groupedData = workOrderMaterials.reduce((acc, item) => {
      const key = `${item.ContractName}_${item.WorkOrderNo}`;

      if (!acc[key]) {
        acc[key] = {
          header: item.ContractName,
          WorkOrderNo: item.WorkOrderNo,
          DocDate: item.DocDate,
          data: [],
        };
      }

      acc[key].data.push(item);
      return acc;
    }, {});

    return Object.values(groupedData);
  };

  const loadMateralBooking = async () => {
    ZCommon.ShowLoading(true);

    const params = {
      WorkOrderId: "0",
    };
    const response = await apiMaterialHistory(params);
    if (
      response &&
      response.Message === "Success" &&
      response.WorkOrders[0]?.WorkOrderMaterialsHistory?.length
    ) {
      var stocks = response.WorkOrders[0]?.WorkOrderMaterialsHistory;

      var booking_filtered = stocks.filter((ele) => {
        return (
          ele.VoucherType === "Cost Issue" || ele.VoucherType === "Issue Return"
        );
      });

      // var groupedArray = groupByWithHeader(booking_filtered, "ContractName");
      var groupedArray = transformData(booking_filtered);
      // ZConsole(JSON.stringify(groupedArray))
      setRawData(groupedArray);
    } else {
      ZCommon.ShowSnack("No Data Found");
    }

    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadMateralBooking();
  };

  useEffect(() => {
    PageData();
  }, []);

  const MaterialItem = ({ mitem }) => {
    const [seeMore, setSeeMore] = useState(false);

    return (
      <View
        style={{
          marginBottom: 10,
          backgroundColor: colors.mainBackground,
          paddingVertical: 10,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 15,
            paddingVertical: 5,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <ZText style={{ fontSize: 10 }}>WO#</ZText>
            <ZText style={{ fontSize: 12, fontWeight: "bold", paddingLeft: 5 }}>
              {mitem.WorkOrderNo}
            </ZText>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Ionicons name="calendar-outline" size={18} color={colors.text2} />
            <ZText
              color2="t2"
              style={{
                fontSize: 12,
                paddingLeft: 5,
                //  color: colors.text2
              }}
            >
              {moment(mitem.DocDate, "YYYY-MM-DD hh:mm:ss A").format(
                "DD MMM yyyy",
              )}
            </ZText>
          </View>
        </View>
        <View
          style={{
            borderWidth: 1,
            borderColor: colors.borderclr,
            paddingHorizontal: 15,
            marginVertical: 10,
            paddingHorizontal: 5,
            marginHorizontal: 15,
            borderRadius: 5,
            paddingVertical: 15,
          }}
        >
          <TouchableOpacity
            onPress={() => setSeeMore(!seeMore)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View>
              <ZText style={{ fontSize: 14, fontWeight: "bold" }}>
                {mitem.header}
              </ZText>
            </View>
            <Ionicons
              name="chevron-down-outline"
              size={20}
              color={colors.text2}
            />
          </TouchableOpacity>

          {seeMore ? (
            <View key={mitem.header}>
              {mitem.data.map((item) => (
                <View key={item.ItemCode}>
                  <SeperatorLine
                    style={{ marginHorizontal: -5, marginVertical: 15 }}
                  />
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginHorizontal: 5,
                    }}
                  >
                    <ZText
                      style={{
                        fontSize: 10,
                        alignSelf: "center",

                        backgroundColor:
                          item.VoucherType === "Cost Issue"
                            ? "#CCE7F6"
                            : "#FADCCC",
                        color:
                          item.VoucherType === "Cost Issue"
                            ? "#0288D1"
                            : "#EB7433",
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderRadius: 20,
                      }}
                    >
                      {item.VoucherType.toUpperCase()}
                    </ZText>
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <ZText
                        color2="t2"
                        style={{
                          //color: colors.text2,
                          fontSize: 10,
                        }}
                      >
                        Lump sum:
                      </ZText>
                      <ZText
                        color2="t2"
                        style={{
                          //  color: colors.text2,
                          fontSize: 10,
                          paddingLeft: 5,
                        }}
                      >
                        {Math.trunc(Number(item.PlannedQty))}
                      </ZText>
                    </View>
                  </View>

                  <View style={{ flexDirection: "row", paddingVertical: 10 }}>
                    <Ionicons
                      name="file-tray-outline"
                      size={18}
                      color={colors.text2}
                    />
                    <ZText
                      style={{
                        fontSize: 13,
                        width: "75%",
                        paddingLeft: 10,
                      }}
                    >
                      {item.ItemName} - {item.ItemCode}
                    </ZText>
                  </View>

                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      paddingLeft: 30,
                    }}
                  >
                    <Ionicons name="ellipse" size={5} color={"gray"} />
                    <ZText
                      color2="t2"
                      style={{
                        fontSize: 12,
                        paddingLeft: 10,
                        //color: 'gray',
                      }}
                    >
                      {item.CategoryName}
                    </ZText>
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          {/*   {seeMore ? (
            <>
              <SeperatorLine
                style={{ marginHorizontal: -10, marginVertical: 15 }}
              />
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <ZText
                  style={{
                    fontSize: 10,
                    alignSelf: 'center',
                    backgroundColor: '#CCE7F6',
                    color: '#0288D1',
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 20,
                  }}
                >
                  {mitem.issue}
                </ZText>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <ZText style={{ color: colors.text2, fontSize: 10 }}>
                    Lump sum:
                  </ZText>
                  <ZText
                    style={{
                      color: colors.text2,
                      fontSize: 10,
                      paddingLeft: 5,
                    }}
                  >
                    {mitem.Lumpno2}
                  </ZText>
                </View>
              </View>
              <View style={{ flexDirection: 'row', paddingVertical: 10 }}>
                <Ionicons
                  name="file-tray-outline"
                  size={18}
                  color={colors.text2}
                />
                <ZText style={{ fontSize: 13, width: '75%', paddingLeft: 10 }}>
                  {mitem.service}
                </ZText>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingLeft: 30,
                }}
              >
                <Ionicons name="ellipse" size={5} color={'gray'} />
                <ZText style={{ fontSize: 12, paddingLeft: 10, color: 'gray' }}>
                  Adaptor
                </ZText>
              </View>

              <SeperatorLine style={{ marginVertical: 10 }} />
            </>
          ) : null} */}
        </View>
      </View>
    );
  };
  const renderItem = ({ item }) => {
    return <MaterialItem mitem={item} />;
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.pagebackground,
        paddingHorizontal: 5,
        paddingVertical: 10,
      }}
    >
      <FlatList
        data={rawData}
        renderItem={renderItem}
        keyExtractor={(item, index) => " " + index}
      />
    </View>
  );
};
