import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { apiMTRRequestMasterList } from "@/Services/getDBData";
import { Provider, Card } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import moment from "moment";
import { ZCommon } from "@/Services/zFunctions";
var ZBMData = {};
let Qty = 0;
var ImageFileName;

const searchColumns = [
  "Status",
  "StatusId",
  "Id",
  "MaterialTRDate",
  "MaterialTRNo",
  "Remarks",
  "StoreName",
  "ToStoreId",
  "PriorityId",
];

export default DraftMTR = (props) => {
  const [masterList, setMasterList] = useState([]);

  /* Search Option */
  const [search, setSearch] = useState("");
  /* Filtered Data */
  const [filteredDataSource, setFilteredDataSource] = useState([]);

  const searchInList = (txt) => {
    setSearch(txt);
    if (txt.trim().length < 1) {
      setMasterList(filteredDataSource);
      return;
    }
    txt = txt.toLowerCase();
    const arr = filteredDataSource.filter((ele) =>
      ele.searchField.includes(txt),
    );
    setMasterList(arr);
  };

  const renderMBItems = ({ item }) => {
    return (
      <Card style={{ marginVertical: 4 }}>
        <TouchableOpacity
          onPress={() => {
            props.navigation.navigate("mTRequestList", {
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
              <ZText
                style={{
                  fontSize: 10,
                  color: "white",
                  borderRadius: 10,
                  backgroundColor: item.ColourCode,
                  justifyContent: "center",
                  alignItems: "center",
                  paddingHorizontal: 10,
                }}
              >
                {item.Status}
              </ZText>

              <ZText style={{ marginLeft: 10, fontSize: 12 }}>
                {item.MaterialTRNo}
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
                {moment(item.MaterialTRDate, "YYYY-MM-DD h:mm:ss A").format(
                  "DD MMM yyyy",
                )}
              </ZText>
            </View>
          </View>
          <View style={{ paddingVertical: 10 }}>
            <View style={{ flexDirection: "row", paddingVertical: 10 }}>
              <Ionicons
                name={"file-tray-outline"}
                size={20}
                color={colors.text2}
              />
              <ZText style={{ marginLeft: 5, fontSize: 15 }}>
                {item.StoreName}
              </ZText>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginLeft: 15,
              }}
            >
              <Ionicons name={"ellipse"} size={5} color={colors.text2} />
              <ZText
                style={{ marginLeft: 5, fontSize: 13, color: colors.text2 }}
              >
                {item.SupplyingStore}
              </ZText>
            </View>
          </View>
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

  const loadMTRList = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      FromDate: moment().subtract(30, "days").format("yyyy-MM-DD"),
      ToDate: moment().format("yyyy-MM-DD"),
    };
    const response = await apiMTRRequestMasterList(params);
    if (response && response.Status === "1") {
      if (response.MTRRequestMasterList?.length) {
        const masterData = response.MTRRequestMasterList;
        const arr = [...masterData];
        const arr2 = arr.map((ele) => {
          let newField;

          searchColumns.forEach(
            (clm) => (newField = newField + ele[clm] + " "),
          );
          const obj = {
            ...ele,
            searchField: newField.toLowerCase(),
          };
          return obj;
        });
        setMasterList(arr2);
        setFilteredDataSource(arr2);
      }
    }
    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadMTRList();
  };

  useEffect(() => {
    PageData();
  }, []);

  return (
    <Provider>
      <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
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
            data={masterList}
            renderItem={renderMBItems}
            keyExtractor={(item, index) => "" + index}
            contentContainerStyle={{
              flexGrow: 1,
            }}
          />
        </ScrollView>
        {/*    <SeperatorLine style={{ marginHorizontal: -15 }} />
        <View
          style={{
            paddingHorizontal: 10,
            flexDirection: 'row',
            marginVertical: 10,
          }}
        >
          <TouchableOpacity
            onPress={() => {
              props.navigation.navigate('MTRStack')
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.button,
              paddingHorizontal: 10,
              paddingVertical: 10,
              borderRadius: 5,
              flex: 1
            }}
          >

            <ZText style={{ marginLeft: 10, color: colors.white }}>Add MTR</ZText>
          </TouchableOpacity>
        </View> */}
      </View>
    </Provider>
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
