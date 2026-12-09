import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZRow, ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import { ZConsole, ZCommon } from "@/Services/zFunctions";
import { apiContactsList, apiContactsListFMD } from "@/Services/getDBData";
import { ZAppButton } from "@/Components/appComps";
import NewRequest from "../NewRequest";
import { useSafeAreaInsets } from "react-native-safe-area-context";
const searchColumns = [
  "ContactName",
  "ContactType",
  "Email",
  "MobileNumber",
  "ContactAddress",
  "JobTitle",
];

export default ReportedBySearch = (props) => {
  const { reportFrom, ClientContractId } = props.route?.params;
  const insets = useSafeAreaInsets();
  const { navigation } = props;
  const [txtInput, setTxtInput] = React.useState("");

  const [reportedBy, setReportedBy] = useState([]);
  /* Search Option */
  const [search, setSearch] = useState("");
  /* Filtered Data */
  const [filteredDataSource, setFilteredDataSource] = useState([]);
  /*  Master Data Source for the WO */
  const [masterDataSource, setMasterDataSource] = useState([]);

  const searchInList = (txt) => {
    setSearch(txt);

    if (txt.trim().length < 1) {
      setMasterDataSource(filteredDataSource);
      return;
    }
    txt = txt.toLowerCase();
    const arr = filteredDataSource.filter((ele) =>
      ele.searchField.includes(txt)
    );
    setMasterDataSource(arr);
  };

  const onQryChange = (txt = "") => {
    setTxtInput(txt);
  };

  const LoadContactsList = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      SearchText: txtInput,
    };
    const response = await apiContactsList(params);
    if (response && response.Message === "Success") {
      const arr = response.ContactsList;
      if (arr) {
        const arr2 = arr.map((ele) => {
          let newField;

          searchColumns.forEach(
            (clm) => (newField = newField + ele[clm] + " ")
          );
          // let all =
          //   ele.ContactName + " / " + ele.Email + " / " + ele.MobileNumber;
          const obj = {
            ...ele,
            searchField: newField.toLowerCase(),
            label: ele.ContactDetails,
          };
          return obj;
        });

        setReportedBy(arr2);
        setMasterDataSource(arr2);
        setFilteredDataSource(arr2);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadContactsWOList = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      SearchText: txtInput,
      ClientContractId: ClientContractId,
    };
    const response = await apiContactsListFMD(params);
    if (response && response.Message === "Success") {
      const arr = response.ContactsListForFMD;
      if (arr) {
        const arr2 = arr.map((ele) => {
          let newField;

          searchColumns.forEach(
            (clm) => (newField = newField + ele[clm] + " ")
          );
          // let all =
          //   ele.ContactName + " / " + ele.Email + " / " + ele.MobileNumber;
          const obj = {
            ...ele,
            searchField: newField.toLowerCase(),
            label: ele.ContactDetails,
          };
          return obj;
        });

        setReportedBy(arr2);
        setMasterDataSource(arr2);
        setFilteredDataSource(arr2);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };

  const selectedAlert = (prop) => {
    Alert.alert("Warning!", "Are you sure want to select this person !", [
      {
        text: "No",
        onPress: () => ZConsole("Cancel Pressed"),
        style: "cancel",
      },
      {
        text: "Yes",
        onPress: () => {
          NewRequest.isEnabled = true;
          NewRequest.ReportedBy = prop;
          props.navigation.pop();
        },
      },
    ]);
  };
  const renderReportedBy = ({ item }) => {
    return (
      <TouchableOpacity
        style={{
          marginBottom: 5,
          paddingVertical: 5,
          paddingHorizontal: 5,
        }}
        onPress={() => selectedAlert(item)}
      >
        <ZText style={{ fontSize: 12 }}>{item.label}</ZText>
      </TouchableOpacity>
    );
  };

  useEffect(() => {
    ZConsole("reportFrom", reportFrom);
    ZConsole("ClientContractId", ClientContractId);

    // if (reportFrom === "2") {
    LoadContactsWOList();
    // }else{

    // }
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
        paddingHorizontal: 10,
        paddingBottom: insets.bottom,
      }}
    >
      {/*   {reportFrom === "1" ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",

            marginVertical: 10,
            backgroundColor: colors.textbackgroundclr,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              borderWidth: 1,
              borderColor: "sliver",
              height: 45,
              borderRadius: 5,
              paddingHorizontal: 15,
              width: "80%",
            }}
          >
            <Ionicons name="search-outline" size={20} color={colors.button} />
            <TextInput
              placeholderTextColor={"gray"}
              style={{
                marginLeft: 10,
                fontFamily: Config.font.regular,
                color: colors.black,
                width: "100%",
              }}
              placeholder={
                reportedBy === "2" ? "Search Reviewed By" : "Search Reported By"
              }
              value={txtInput}
              onChangeText={onQryChange}
            />
          </View>
          <ZAppButton
            caption={"Search"}
            onPress={() => {
              // if (reportFrom === "2") {
              //   LoadContactsWOList();
              // } else {
              LoadContactsList();
              // }
            }}
          />
        </View>
      ) : null} */}
      {reportedBy && reportedBy.length ? (
        <>
          <View
            style={{
              flexDirection: "row",
              paddingVertical: 5,
              backgroundColor: "white",
              
            }}
          >
            <View style={{ flex: 1 }}>
              <View style={{ paddingHorizontal: 10 }}>
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: "lightgray",
                    borderRadius: 5,
                    flexDirection: "row",
                    alignItems: "center",
                    paddingLeft: 10,
                    // marginTop: 15,
                    //  marginBottom: 10,
                    backgroundColor: colors.textbackgroundclr,
                  }}
                >
                  <Ionicons
                    name="search-outline"
                    size={20}
                    color={colors.button}
                  />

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
                    placeholder={"Search the name"}
                  />
                </View>
              </View>
            </View>
          </View>

          <FlatList
            data={masterDataSource}
            renderItem={renderReportedBy}
            keyExtractor={(item, index) => index + item.ContactId}
          />
        </>
      ) : (
        <>
          <View
            style={{ alignItems: "center", justifyContent: "center", flex: 1 }}
          >
            <ZText style={{ color: "gray" }}>No items . . .</ZText>
          </View>
        </>
      )}
    </View>
  );
};

const ml = 5;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.mainBackground,
  },
  listContainer: {
    paddingHorizontal: 5,
    paddingBottom: 10,
  },
  rowLine: {
    marginTop: 5,
  },
  accordionStyle: {
    //  marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "silver",
  },
  tabBarTitle: {
    fontSize: 12,
    //fontFamily: globals.FONTS.poppinsSemiBold,
  },
  card: {
    padding: 10,
    // borderRadius: 5,
    // marginTop: 7,
    // backgroundColor: colors.card,
  },
  text1: {
    fontSize: 13,
    color: colors.text1,
  },
  text2: {
    fontSize: 11,
    color: colors.text2,
    marginLeft: ml,
  },
});
