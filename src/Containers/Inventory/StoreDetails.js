import React, { useState, useEffect } from "react";
import { View, FlatList, TextInput } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import { SeperatorLine } from "@/Components/appComps";
import { apiGetMyStockItemsList } from "@/Services/getDBData";
import StoresId from "./StoresId";
import { ZCommon } from "@/Services/zFunctions";

const searchColumns = [
  "ItemName",
  "ItemCode",
  "ItemCategoryCOde",
  "ItemCategory",
  "Location",
  "unit",
  "Quantity",
];

export default StoreDetails = (props) => {
  const itemId = props.route.params.id;

  const [sqry, setSqry] = useState("");
  const [listRaw, setListRaw] = useState([]);
  const [stockList, setStockList] = useState([]);

  const loadItemList = async (id) => {
    ZCommon.ShowLoading(true);
    const params = {
      StoreId: StoresId.Stores.Id,
      ItemCategory: itemId,
    };
    const response = await apiGetMyStockItemsList(params);
    if (response && response.Message === "Success") {
      const data = response.MyStock[0]?.Items;

      const arr = [...data]; // api data

      const arr2 = arr.map((ele) => {
        let newField;

        searchColumns.forEach((clm) => (newField = newField + ele[clm] + " "));

        const obj = { ...ele, searchField: newField.toLowerCase() };
        return obj;
      });

      setStockList(arr2);
      setListRaw(arr2);
    }
    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadItemList();
  };

  useEffect(() => {
    PageData();
  }, []);

  const renderItem = ({ item }) => {
    return (
      <View style={{ paddingHorizontal: 15, marginVertical: 10 }}>
        <ZText style={{ color: colors.button, fontSize: 12 }}>
          {item.ItemCode}
        </ZText>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <ZText style={{ fontSize: 12 }}>
            {item.Location + " / " + item.ItemCategory}
          </ZText>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <ZText style={{ color: colors.borderclr, fontSize: 12 }}>
              Available Quantity :
            </ZText>
            <ZText
              style={{ color: colors.borderclr, fontSize: 12, paddingLeft: 5 }}
            >
              {item.Quantity + " " + item.unit}
            </ZText>
          </View>
        </View>
        <ZText
          style={{
            fontWeight: "600",
            paddingVertical: 5,
            fontSize: 13,
          }}
        >
          {item.ItemName}
        </ZText>
        <SeperatorLine style={{ marginVertical: 5 }} />
      </View>
    );
  };

  const searchInList = (txt) => {
    setSqry(txt);

    if (txt.trim().length < 1) {
      setStockList(listRaw);
      return;
    }

    txt = txt.toLowerCase();

    const arr = listRaw.filter((ele) => ele.searchField.includes(txt));
    setStockList(arr);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
      <View style={{ paddingHorizontal: 15 }}>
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
              fontFamily: Config.font.regular,
              color: colors.black,
            }}
            value={sqry}
            onChangeText={searchInList}
            placeholderTextColor={"grey"}
            placeholder={"Search item name"}
          />
        </View>
      </View>

      <SeperatorLine />
      <FlatList
        data={stockList}
        renderItem={renderItem}
        keyExtractor={(item, index) => " " + index}
      />
    </View>
  );
};
