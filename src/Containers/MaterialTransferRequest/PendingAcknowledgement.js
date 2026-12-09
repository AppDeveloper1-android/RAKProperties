import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import { SeperatorLine } from "@/Components/appComps";
import { Card } from "react-native-paper";
import { apiStockAcknowList } from "@/Services/getDBData";
import { ZCommon } from "@/Services/zFunctions";

const searchColumns = [
  "ApprovedBy",
  "ApprovedDate",
  "Id",
  "MTRID",
  "MaterialTRDate",
  "MaterialTRNo",
  "Remarks",
  "Status",
  "StoreName",
  "TransferDate",
  "TransferNo",
  "UserName",
];

export default PendingAcknowledgement = (props) => {
  const { navigation } = props;

  const [rawList, setrawList] = useState([]);
  /* Search Option */
  const [search, setSearch] = useState("");
  /* Filtered Data */
  const [filteredDataSource, setFilteredDataSource] = useState([]);

  const searchInList = (txt) => {
    setSearch(txt);

    if (txt.trim().length < 1) {
      setrawList(filteredDataSource);
      return;
    }

    txt = txt.toLowerCase();

    const arr = filteredDataSource.filter((ele) =>
      ele.searchField.includes(txt)
    );
    setrawList(arr);
  };

  const renderStockItems = ({ item }) => {
    return (
      <Card style={{ marginVertical: 4 }}>
        <TouchableOpacity
          onPress={() => {
            props.navigation.navigate("stockMTR", {
              mTR_item: item,
            });
          }}
          style={{
            paddingHorizontal: 10,
            paddingVertical: 10,
          }}
        >
          <View style={{ flexDirection: "row" }}>
            <View style={{ flex: 1, flexDirection: "row" }}>
              <Ionicons
                name={"document-outline"}
                size={16}
                color={colors.text2}
              />
              <ZText style={{ marginLeft: 10, fontSize: 12 }}>
                {item.TransferNo}
              </ZText>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <ZText style={{ marginLeft: 5, fontSize: 12 }}>
                {item.MaterialTRNo}
              </ZText>
            </View>
          </View>
          <View style={{ flexDirection: "row", paddingVertical: 5 }}>
            <View style={{ flex: 1, flexDirection: "row" }}>
              <Ionicons
                name={"calendar-outline"}
                size={16}
                color={colors.text2}
              />
              <ZText style={{ marginLeft: 10, fontSize: 12 }}>
                {item.TransferDate}
              </ZText>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Ionicons
                name={"calendar-outline"}
                size={16}
                color={colors.text2}
              />
              <ZText style={{ marginLeft: 5, fontSize: 12 }}>
                {item.MaterialTRDate}
              </ZText>
            </View>
          </View>

          <SeperatorLine />

          <ZText style={{ fontSize: 15, color: colors.text2 }}>
            Req Store : <ZText style={{ fontSize: 15 }}>{item.StoreName}</ZText>
          </ZText>
          <ZText style={{ fontSize: 15, color: colors.text2 }}>
            Sup Store :{" "}
            <ZText style={{ fontSize: 15 }}>{item.SuppliedStore}</ZText>
          </ZText>

          <View style={{ flexDirection: "row" }}>
            <View style={{ flex: 1 }}>
              <ZText style={{ fontSize: 15, color: colors.text2 }}>
                Remarks : <ZText style={{ fontSize: 15 }}>{item.Remarks}</ZText>
              </ZText>
            </View>
            <View style={{ alignItems: "center" }}>
              <ZText style={{ fontSize: 15, color: colors.text2 }}>
                Priority :{" "}
                <ZText style={{ fontSize: 15 }}>{item.Priority}</ZText>
              </ZText>
            </View>
          </View>
        </TouchableOpacity>
      </Card>
    );
  };

  const loadStockList = async () => {
    ZCommon.ShowLoading(true);
    const params = {};
    const response = await apiStockAcknowList(params);
    if (response && response.Status === "1") {
      if (response.StockAcknowledgementList?.length) {
        const masterData = response.StockAcknowledgementList;
        const arr = [...masterData];
        const arr2 = arr.map((ele) => {
          let newField;

          searchColumns.forEach(
            (clm) => (newField = newField + ele[clm] + " ")
          );
          const obj = {
            ...ele,
            searchField: newField.toLowerCase(),
          };
          return obj;
        });
        setrawList(arr2);
        setFilteredDataSource(arr2);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const PageData = async () => {
    await loadStockList();
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      PageData();
    });
    return unsubscribe;
  }, [navigation]);

  return (
    <View
      style={{
        backgroundColor: colors.pagebackground,
        flex: 1,
        paddingHorizontal: 10,
        paddingVertical: 10,
      }}
    >
      <View
        style={{
          borderWidth: 1,
          borderColor: "lightgray",
          borderRadius: 5,
          flexDirection: "row",
          alignItems: "center",
          paddingLeft: 10,
          marginBottom: 5,
          backgroundColor: colors.textbackgroundclr,
        }}
      >
        <Ionicons name="search-outline" size={20} color={colors.button} />
        <TextInput
          style={{
            marginLeft: 5,
            paddingVertical: 5,
            color: colors.black,
            fontFamily: Config.font.regular,
          }}
          value={search}
          onChangeText={searchInList}
          placeholderTextColor={"grey"}
          placeholder={"Search MTR"}
        />
      </View>

      <FlatList
        data={rawList}
        renderItem={renderStockItems}
        keyExtractor={(item, index) => "" + index}
        contentContainerStyle={{
          flexGrow: 1,
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  rateLable: {
    color: colors.txtColor,
    marginTop: 3,
    fontSize: 12,
  },
  rateValue: {
    fontSize: 12,
    color: colors.black,
    marginTop: 3,
  },
  placeholderStyles: {
    color: "#A9AFB3",
    fontSize: 13,
  },
  dropdown: {
    height: 45,
    borderWidth: 1,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginTop: 10,
    borderColor: "lightgray",
    marginHorizontal: 15,
    marginVertical: 10,
    backgroundColor: "#ECEFF1",
  },
});
