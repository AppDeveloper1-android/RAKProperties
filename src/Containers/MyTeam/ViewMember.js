import React, { useState } from "react";
import { View, FlatList } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText } from "@/Components/zComps";
import { colors } from "@/Config";
import { apiViewTeamMember } from "@/Services/getDBData";
import { ZCommon, ZConsole } from "@/Services/zFunctions";
import moment from "moment";

var data1 = null;
var Count = 0;

export default ViewMember = () => {
  const [ViewMember, setViewMember] = useState(false);
  const [ViewMemberArray, setViewMemberArray] = useState([]);
  const [loading, setLoading] = useState(false);

  const Header = () => {
    return (
      <View style={{ paddingHorizontal: 15 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Ionicons name="arrow-back-outline" size={25} />
          <ZText style={{ fontSize: 16 }}>View Member</ZText>
          <Ionicons name="person-outline" size={25} />
        </View>

        <View
          style={{
            height: 1,
            backgroundColor: "lightgray",
            marginHorizontal: -15,
            marginVertical: 10,
          }}
        />
      </View>
    );
  };
  const renderList = ({ item }) => {
    return (
      <View
        style={{
          paddingHorizontal: 15,
          marginVertical: 15,
          //  flexDirection: 'row',
          // alignItems: 'center',
          //justifyContent: 'space-between',
        }}
      >
        <View style={{}}>
          <ZText style={{ fontSize: 15, fontWeight: "600" }}>
            {item.MemberName}
          </ZText>

          <ZText style={{ fontSize: 12, fontWeight: "400" }}>
            {item.subservice}
          </ZText>
          {/*  <ZText
            color2="t2"
            style={{
              fontSize: 10,
              color: '#108B96',
              paddingTop: 5,
            }}
          >
            {item.scheduledDays}
          </ZText> */}
        </View>
        <View style={{}}>
          {/*  <ZText style={{ fontWeight: '500', color: '#108B96', fontSize: 12 }}>
            {item.scheduledDays}
          </ZText> 
          <ZText style={{ fontSize: 12, color: 'silver' }}>Active</ZText> */}
          <ZText
            color2="t2"
            style={{
              fontSize: 12,
              color: "#108B96",
              fontWeight: "700",
              //  paddingTop: 5,
            }}
          >
            {item.scheduledDays}
          </ZText>
        </View>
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
      Count = response.Team[0].Members.length;
      const arr = response.Team[0].Members;

      if (arr) {
        const arr2 = arr.map((ele) => {
          const result = getTimeDifference(ele.AddDateTime);
          const values = `${result.days} D : ${result.hours} H : ${result.minutes} M`;
          const obj = {
            ...ele,
            scheduledDays: values,
          };
          return obj;
        });

        setViewMember(true);
        setViewMemberArray(arr2);

        ZConsole("New Array ", arr2);
      } else {
        setViewMember(false);
      }
    }
    setLoading(false);
    ZCommon.ShowLoading(false);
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
    <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
      {ViewMember ? (
        <FlatList
          data={ViewMemberArray}
          renderItem={renderList}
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
    </View>
  );
};

const getTimeDifference = (dateString) => {
  // Convert '04-06-2025 03:28:50 PM' to a usable format: 'April 6, 2025 15:28:50'
  const [month, day, year, time, period] = dateString.split(/[- ]+/);
  const [hour, minute, second] = time.split(":").map(Number);

  // Convert to 24-hour format
  let hours24 = hour;
  if (period === "PM" && hour !== 12) hours24 += 12;
  if (period === "AM" && hour === 12) hours24 = 0;

  const formattedDate = new Date(
    `${year}-${month}-${day}T${hours24
      .toString()
      .padStart(2, "0")}:${minute}:${second}`
  );

  const now = new Date();
  const diffMs = now - formattedDate;

  if (diffMs < 0) {
    return { days: 0, hours: 0, minutes: 0, future: true };
  }

  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  return { days, hours, minutes, future: false };
};
