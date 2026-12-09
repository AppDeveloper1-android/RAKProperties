import React, { useState, useEffect } from "react";
import { View, FlatList, TouchableOpacity } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText } from "@/Components/zComps";
import { colors } from "@/Config";
import { apiGetGeneralStoresList } from "@/Services/getDBData";
import StoresId from "./StoresId";
import { ZCommon, ZConsole } from "@/Services/zFunctions";

export default StoresList = (props) => {
  const [storeList, setStoreList] = useState([]);

  const loadGeneralStore = async () => {
    ZCommon.ShowLoading(true);
    const params = {};
    const response = await apiGetGeneralStoresList(params);
    if (response && response.Message === "Success") {
      const arr = response.GeneralStoreList[0].StoreList;
      ZConsole(arr);

      setStoreList(arr);
    }
    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadGeneralStore();
  };

  useEffect(() => {
    PageData();
  }, []);
  /*   {
    "Id": "1",
    "StoreCode": "10",
    "StoreName": "Central Store"
}, */

  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          StoresId.Stores = item;
          props.navigation.navigate("Store", { id: item.Id });
        }}
        style={{
          borderWidth: 1,
          borderColor: colors.borderclr,
          marginVertical: 10,
          marginHorizontal: 15,
          paddingVertical: 12,
          borderRadius: 5,
          paddingHorizontal: 10,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <ZText>{item.StoreName}</ZText>
        <Ionicons
          name="chevron-forward-outline"
          size={20}
          color={colors.black}
        />
      </TouchableOpacity>
    );
  };
  return (
    <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
      <FlatList
        style={{ flexGrow: 1 }}
        data={storeList}
        renderItem={renderItem}
        keyExtractor={(item, index) => " " + index}
      />
    </View>
  );
};
