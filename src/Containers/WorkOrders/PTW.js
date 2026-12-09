import React, { useState, useEffect, useLayoutEffect } from "react";
import { View, StyleSheet, FlatList } from "react-native";
import { apiPTWListByWorkorderId } from "@/Services/getDBData";
import { colors } from "@/Config";
import { ZText } from "@/Components/zComps";
import { ZConsole, ZCommon } from "@/Services/zFunctions";
import { useSelector } from "react-redux";

export default PTW = (props) => {
  const { offline } = useSelector((state) => state.global);

  const { WOcount } = props.route.params;
  const { work_order_item } = props.route.params;
  /* Work Order Image  */
  const [count, setCount] = useState(WOcount);

  const [rawPTW, setRawPTW] = useState([]);

  useLayoutEffect(() => {
    props.navigation.setOptions({
      headerTitle: "PTW " + "(" + count + ")",
    });
  }, [props]);

  /* Work Order PTW Count */
  const loadPTW = async () => {
    ZCommon.ShowLoading(true);
    setRawPTW([]);
    const params = {
      WorkorderId: work_order_item.WOId,
    };

    ZConsole("calling PTW api");
    const response = await apiPTWListByWorkorderId(params);
    if (response && response.PTWTypes?.PTWTypeList?.length) {
      var arr = response.PTWTypes[0]?.PTWTypeList;
      if (arr) {
        setRawPTW(arr);
      }
    }
    ZConsole("PTW response ", response);

    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadPTW();
  };

  useEffect(() => {
    PageData();
  }, []);

  const renderPTWItem = ({ item }) => {
    return (
      <View
        style={{
          backgroundColor: colors.white,
          borderColor: colors.textbackgroundclr,
          borderRadius: 5,
          borderWidth: 2,
          paddingVertical: 10,
          paddingHorizontal: 10,
        }}
      >
        <ZText style={{ fontSize: 12, marginVertical: 5 }}>{item.Type}</ZText>
      </View>
    );
  };

  return (
    <View
      style={{
        flex: 1,
        paddingHorizontal: 5,
        backgroundColor: colors.pagebackground,
      }}
    >
      {rawPTW.length > 0 ? (
        <FlatList
          data={rawPTW}
          renderItem={renderPTWItem}
          keyExtractor={(item) => item.Id}
        />
      ) : (
        <View
          style={{ alignItems: "center", justifyContent: "center", flex: 1 }}
        >
          <ZText style={{ fontSize: 16 }}>No Data Found</ZText>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    color: colors.black,
  },
  activeColor: {
    color: colors.black,
  },
});
