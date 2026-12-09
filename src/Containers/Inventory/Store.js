import React, { useState, useEffect } from "react";
import { View, FlatList, TouchableOpacity } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText } from "@/Components/zComps";
import { colors } from "@/Config";
import { apiGetMyStockItemCategoryList } from "@/Services/getDBData";
import { ZCommon, ZConsole } from "@/Services/zFunctions";

export default Store = (props) => {
  const ProductId = props.route.params.id;

  const [itemList, setItemList] = useState([]);

  const loadItemCategory = async (props) => {
    ZCommon.ShowLoading(true);
    const params = {
      StoreId: ProductId,
    };
    ZConsole("load", params);
    const response = await apiGetMyStockItemCategoryList(params);
    if (response && response.Message === "Success") {
      const arr = response.MyStock[0].ItemCategory;
      ZConsole("Load", arr);

      setItemList(arr);
    }

    ZCommon.ShowLoading(false);
  };

  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() =>
          props.navigation.navigate("StoreDetails", { id: item.Id })
        }
        style={{
          borderBottomWidth: 1,
          borderBottomColor: colors.borderclr,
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
        <ZText>{item.ItemCategory}</ZText>
        <Ionicons
          name="chevron-forward-outline"
          size={20}
          color={colors.black}
        />
      </TouchableOpacity>
    );
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadItemCategory();
  };

  useEffect(() => {
    PageData();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
      <FlatList
        style={{ flexGrow: 1 }}
        data={itemList}
        renderItem={renderItem}
        keyExtractor={(item, index) => " " + index}
      />
    </View>
  );
};
