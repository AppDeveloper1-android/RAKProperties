import React, { useState, useEffect, useLayoutEffect } from "react";
import { View, FlatList } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText } from "@/Components/zComps";
import { Config, colors } from "@/Config";
import { ZConsole, ZCommon, getRandomColor } from "@/Services/zFunctions";
import moment from "moment";
import { apiGetWOHistory } from "@/Services/getDBData";
import { useSelector } from "react-redux";
import { fetchLocalWOMeta1 } from "../offlineBox";

export default ActionWorkOrderHistory = (props) => {
  const { offline } = useSelector((state) => state.global);

  const { WOcount } = props.route.params;
  const { work_order_item } = props.route.params;

  // Work Order History List
  const [rawData, setrawData] = useState([]);

  useLayoutEffect(() => {
    props.navigation.setOptions({
      headerTitle: "Workorder History " + "(" + WOcount + ")",
    });
  }, [props]);

  const arrayWorkOrderHistory = [
    {
      month: "NOV",
      date: "22",
      year: "2022",
      status: "WORK STARTED",
      service: "Team Added - Nelson Reyes Mendoza",
      time: "11:52 am",
      person: "Prashant Krishnamoorthy",
    },
    {
      month: "NOV",
      date: "21",
      year: "2022",
      status: "SITE ATTENDED",
      service: "Self assigned by the technician",
      time: "11:52 am",
      person: "Prashant Krishnamoorthy",
    },
    {
      month: "NOV",
      date: "16",
      year: "2022",
      status: "TRIP ATTENDED",
      service: "Team Added - Thilbout Poka",
      time: "02:14 PM",
      person: "Thilbout Poka",
    },
    {
      month: "NOV",
      date: "07",
      year: "2022",
      status: "ASSIGNED",
      service: "Team Added - Thilbout Poka",
      time: "11:52 am",
      person: "Thilbout Poka",
    },
  ];

  /* Work Order History */
  const loadWorkOrderHistory = async () => {
    if (offline) {
      ZCommon.ShowLoading(true);
      var arr = fetchLocalWOMeta1(
        "WorkOrderHistory",
        "workorderid",
        work_order_item.WOId
      );
      if (arr) {
        arr = arr.map((ele) => {
          ZConsole("ele.Statustime ", ele.Statustime);
          let year = moment(ele.Statustime, "DD MMM YYYY HH:mm").format("YYYY");
          let month = moment(ele.Statustime, "DD MMM YYYY HH:mm").format("MMM");
          let date = moment(ele.Statustime, "DD MMM YYYY HH:mm").format("DD");
          let time = moment(ele.Statustime, "DD MMM YYYY HH:mm").format(
            "HH:mm"
          );

          return {
            ...ele,
            month: month,
            date: date,
            year: year,
            time: time,
            ColorStatus: getRandomColor(),
          };
        });
        setrawData(arr);

        ZConsole("NotesList loading from offline");
      }

      ZCommon.ShowLoading(false);
      return;
    }
    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: work_order_item.WOId,
    };
    ZConsole("calling WorkOrderHistory api");
    const response = await apiGetWOHistory(params);

    if (response.Status === "1") {
      if (response && response.WorkOrders[0]?.WorkOrderHistory) {
        var arr = response.WorkOrders[0].WorkOrderHistory;

        arr = arr.map((ele) => {
          ZConsole("ele.Statustime ", ele.Statustime);
          let year = moment(ele.Statustime, "DD MMM YYYY HH:mm").format("YYYY");
          let month = moment(ele.Statustime, "DD MMM YYYY HH:mm").format("MMM");
          let date = moment(ele.Statustime, "DD MMM YYYY HH:mm").format("DD");
          let time = moment(ele.Statustime, "DD MMM YYYY HH:mm").format(
            "HH:mm"
          );

          return {
            ...ele,
            month: month,
            date: date,
            year: year,
            time: time,
            ColorStatus: getRandomColor(),
          };
        });

        ZConsole(JSON.stringify(arr));

        setrawData(arr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadWorkOrderHistory();
  };

  useEffect(() => {
    PageData();
  }, []);

  const renderItem = ({ item }) => {
    return (
      <View
        style={{
          flexDirection: "row",
          marginVertical: 5,
          backgroundColor: colors.white,
        }}
      >
        <View
          style={{
            // flexDirection: 'row',
            // backgroundColor: 'white',
            paddingVertical: 10,
            alignItems: "center",
            paddingHorizontal: 15,
          }}
        >
          <Ionicons name="ellipse" size={8} color={colors.black} />

          <View
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: "gray",
              borderStyle: "dotted",
            }}
          />
        </View>
        <View style={{ paddingHorizontal: 15, alignItems: "center" }}>
          <ZText
            color2="t2"
            style={{
              fontSize: 12,
              // color: colors.text2
            }}
          >
            {item.month}
          </ZText>
          <ZText style={{ fontFamily: Config.font.bold, fontSize: 20 }}>
            {item.date}
          </ZText>
          <ZText
            color2="t2"
            style={{
              fontSize: 12,
              // color: colors.text2
            }}
          >
            {item.year}
          </ZText>
        </View>
        <View style={{ paddingLeft: 10, width: "65%" }}>
          <ZText
            style={{
              fontSize: 16,
              color: item.ColorStatus,
              fontFamily: Config.font.bold,
            }}
          >
            {item.Status}
          </ZText>
          <View
            style={{
              borderWidth: 1,
              borderColor: colors.borderclr,
              paddingVertical: 10,
              marginTop: 5,
              borderRadius: 5,
              paddingHorizontal: 10,
            }}
          >
            <ZText style={{ fontSize: 13 }}>{item.Desc}</ZText>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingVertical: 7,
              }}
            >
              <Ionicons name="timer-outline" size={15} color={colors.text2} />
              <ZText style={{ fontSize: 13, paddingLeft: 5 }}>
                {item.time}
              </ZText>
            </View>
            <View style={{ flexDirection: "row", paddingVertical: 7 }}>
              <Ionicons name="person-outline" size={15} color={colors.text2} />
              <View style={{ paddingLeft: 5 }}>
                <ZText style={{ fontSize: 13 }}>{item.StaffName}</ZText>
                <ZText style={{ fontSize: 13 }}>+971 5 0520 2412</ZText>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.mainBackground }}>
      <FlatList
        data={rawData}
        renderItem={renderItem}
        keyExtractor={(Item, index) => "" + index}
      />
    </View>
  );
};
