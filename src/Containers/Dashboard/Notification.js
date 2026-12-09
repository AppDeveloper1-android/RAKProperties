import * as React from "react";
import { View, FlatList } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Config, colors } from "@/Config";
import { Card } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import {
  apiGetNotificationList,
  apiNotificationUnReadUpdate,
} from "@/Services/getDBData";
import { ZConsole, ZCommon } from "@/Services/zFunctions";

var data1 = null;
var Count = 0;

export default Notification = (props) => {
  const [notificationList, setNotificationList] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const arrayNotification = [
    {
      workorder: "Technician acknowledged the workorder #99",
      orderno: "Workorder #MW-0D07125 has been acknowledged by the technician.",
      time: "10 minutes ago",
      id: "1",
    },
    {
      workorder: "Technician acknowledged the workorder #10366",
      orderno: "Workorder #10366 has been acknowledged by the technician.",
      time: "4 hours ago",
      id: "1",
    },
    {
      workorder: "Technician acknowledged the workorder #20456",
      orderno: "Workorder #20456 has been acknowledged by the technician.",
      time: "31 Jan 2023, 09:15 AM",
      id: "",
    },
    {
      workorder: "Technician acknowledged the workorder #20456",
      orderno: "Workorder #20456 has been acknowledged by the technician.",
      time: "29 Jan 2023, 12:56 AM",
      id: "",
    },
  ];

  /*   "id": "376538",
    "ReferenceType": "WorkOrder",
    "ToUserId": "3226",
    "FromUserId": "0",
    "NotificationDate": "03 Aug 2019 13:49",
    "subject": "Workorder note submitted",
    "notificationtext": "A note has been submitted for the work order : 10021942",
    "unread": "True" */

  const LoadNotificationList = async () => {
    setLoading(true);
    ZCommon.ShowLoading(true);
    const params = {};
    const response = await apiGetNotificationList(params);
    data1 = response;
    if (
      response &&
      response.Status === "1" &&
      response.Notification[0]?.NotificationList?.length
    ) {
      var arr = response.Notification[0].NotificationList;
      Count = response.Notification[0].NotificationList.length;

      /*   const params = {}
      const response1 = await apiNotificationUnReadUpdate(params)
      ZConsole('arr', response1) */

      ZConsole("Notification", arr);
      if (arr) {
        arr = arr.map((ele) => {
          return { ...ele, unread: ele.unread === "False" ? false : true };
        });

        setNotificationList(arr);
        LoadNotificationReaded();
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
    setLoading(false);
    ZCommon.ShowLoading(false);
  };

  const LoadNotificationReaded = async () => {
    const params = {};
    const response = await apiNotificationUnReadUpdate(params);
  };

  const renderNotification = ({ item }) => {
    return (
      <Card
        style={{ padding: 5, marginVertical: 5, backgroundColor: colors.white }}
      >
        <View
          style={{
            paddingHorizontal: 15,
            flexDirection: "row",
            // marginVertical: 10,
            paddingVertical: 20,
          }}
        >
          {item.unread ? (
            <Ionicons
              style={{ marginTop: 20 }}
              name={"ellipse"}
              size={8}
              color={"#3A9FA9"}
            />
          ) : null}
          <Ionicons
            style={{ marginTop: 15, marginLeft: 10 }}
            name="chatbox-ellipses-outline"
            size={18}
            color={colors.borderclr}
          />
          <View style={{ paddingLeft: 10, width: "90%" }}>
            <ZText
              style={{
                // color: colors.text1,
                fontSize: 14,
                fontFamily: Config.font.bold,
              }}
            >
              {item.subject}
            </ZText>
            <ZText
              style={{
                fontSize: 13,
                //color: colors.text1,
                paddingVertical: 5,
              }}
            >
              {item.notificationtext}
            </ZText>
            <ZText
              style={{
                color: "silver",
                fontSize: 10,
                fontFamily: Config.font.regular,
              }}
            >
              {item.NotificationDate}
            </ZText>
          </View>
        </View>
      </Card>
    );
  };

  const renderNotificationOLd = ({ item }) => {
    return (
      <View
        style={{
          paddingHorizontal: 15,
          flexDirection: "row",
          // marginVertical: 10,
          paddingVertical: 20,
          backgroundColor: item.id === "" ? colors.mainBackground : "#F4F8FB",
        }}
      >
        {item.id === "" ? null : (
          <Ionicons
            style={{ marginTop: 20 }}
            name={"ellipse"}
            size={8}
            color={"#3A9FA9"}
          />
        )}
        <Ionicons
          style={{ marginTop: 15, marginLeft: 10 }}
          name="chatbox-ellipses-outline"
          size={18}
          color={colors.borderclr}
        />
        <View style={{ paddingLeft: 10, width: "90%" }}>
          <ZText
            style={{
              // color: colors.text1,
              fontSize: 14,
              fontFamily: Config.font.bold,
            }}
          >
            {item.subject}
          </ZText>
          <ZText
            style={{
              fontSize: 13,
              //color: colors.text1,
              paddingVertical: 5,
            }}
          >
            {item.notificationtext}
          </ZText>
          <ZText
            style={{
              color: "silver",
              fontSize: 10,
              fontFamily: Config.font.regular,
            }}
          >
            {item.NotificationDate}
          </ZText>
        </View>
      </View>
    );
  };
  const Seperaterline = () => {
    return <View style={{ height: 1, backgroundColor: colors.borderclr }} />;
  };

  React.useEffect(() => {
    LoadNotificationList();
  }, []);

  if (loading) {
    return <View></View>;
  }

  if (!data1) {
    return <View></View>;
  }

  return (
    <View style={{ flex: 1, paddingHorizontal: 10 }}>
      {Count > 0 ? (
        <FlatList
          data={notificationList}
          renderItem={renderNotification}
          keyExtractor={(item, index) => "" + index}
          // ItemSeparatorComponent={Seperaterline}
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
    </View>
  );
};
