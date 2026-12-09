import React, { useState, useEffect } from "react";
import { View, FlatList, TextInput, TouchableOpacity } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { apiPPMWOHistory } from "@/Services/getDBData";
import { Config, colors } from "@/Config";
import { ZConsole, ZCommon, getRandomColor } from "@/Services/zFunctions";
import { ZText } from "@/Components/zComps";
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

export default PPMWOHistory = (props) => {
  const insets = useSafeAreaInsets();
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sqry, setSqry] = useState("");
  const [listRaw, setListRaw] = useState([]);
  const [checkData, setCheckData] = useState(false);
  /* Work Order Image */
  const loadWOHistory = async () => {
    setLoading(true);
    ZCommon.ShowLoading(true);
    const params = {
      Longitude: Config.latitude,
      Latitude: Config.longitude,
    };

    const response = await apiPPMWOHistory(params);

    if (
      response &&
      response.Status === "1" &&
      response.WorkOrders[0]?.PPMWorkOrderHistory
    ) {
      data1 = response;
      var arr = response.WorkOrders[0]?.PPMWorkOrderHistory;
      Count = response.WorkOrders[0]?.PPMWorkOrderHistory?.length;
      setCheckData(true);
      if (arr) {
        const arr2 = arr.map((ele) => {
          let newField;
          searchColumns.forEach(
            (clm) => (newField = newField + ele[clm] + " ")
          );
          const obj = {
            ...ele,
            ColorStatus: getRandomColor(),
            searchField: newField.toLowerCase(),
          };
          return obj;
        });

        setRawData(arr2);
        setListRaw(arr2);
      } else {
        ZConsole("NO Data have");
      }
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
          <ZText style={{ fontSize: 15 }}>PPM WO#</ZText>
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
            <ZText style={{ fontSize: 14 }}>{item.CustomerContract}</ZText>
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
          <ZText style={{ fontSize: 14, paddingLeft: 10 }}>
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
          <ZText style={{ fontSize: 14, paddingLeft: 10 }}>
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
            props.navigation.navigate("WOHistoryDetails", {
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
    <View
      style={{
        backgroundColor: "#ecf0f1",
        flex: 1,
        paddingBottom: insets.bottom,
      }}
    >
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
