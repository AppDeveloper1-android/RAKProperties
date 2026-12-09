import React, { useEffect, useState } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { Portal, Provider, Modal, Card } from "react-native-paper";
import { colors, Config } from "@/Config";
import Ionicons from "react-native-vector-icons/Ionicons";
import {
  apiStaffAttendanceCount,
  apiWOAddMemberClient,
  apiWOAddMemberContract,
} from "@/Services/getDBData";
import {
  SeperatorLine,
  ZAppButton,
  ZAppButton2,
  ZFormField,
} from "@/Components/appComps";
import { isNullOrEmpty, ZCommon, ZConsole } from "@/Services/zFunctions";

import moment from "moment";
import { ZText } from "@/Components/zComps";

export default PendingPunchActionsReview = (props) => {
  const { navigation } = props;

  const [customer, setCustomer] = useState([]);
  const [selectCustomer, setSelectCustomer] = useState({});
  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState({});

  const [attendanceList, setAttendanceList] = useState([]);

  const loadClient = async () => {
    setCustomer([]);
    const response = await apiWOAddMemberClient();

    if (response && response.Message === "Success") {
      if (response.ClientLists[0]?.ClientList?.length) {
        var arr = [];
        arr = response.ClientLists[0].ClientList;
        setCustomer(arr);
        if (arr.length === 1) {
          setSelectCustomer(arr[0]);

          await loadContract(arr[0].Id);
        }
      }
    }
  };

  const loadContract = async (Id) => {
    ZCommon.ShowLoading(true);
    setAttendanceList([]);
    setContract([]);
    const params = {
      ClientId: Id,
    };
    ZConsole("loadContract ", params);
    const response = await apiWOAddMemberContract(params);
    if (response && response.Message === "Success") {
      if (response.ClientContractLists[0]?.ClientContractList?.length) {
        var arr = [];
        arr = response.ClientContractLists[0].ClientContractList;
        setContract(arr);
        if (arr.length === 1) {
          setSelectContract(arr[0]);
          await loadStaffList(arr[0].Id);
        }
      }
    }
    ZCommon.ShowLoading(false);
  };

  const loadStaffList = async (Id) => {
    ZCommon.ShowLoading(true);
    setAttendanceList([]);
    const params = {
      ClientContractId: Id,
    };
    const response = await apiStaffAttendanceCount(params);
    if (response && response.Message === "Success") {
      if (response.StaffAttendanceCount?.length) {
        setAttendanceList(response.StaffAttendanceCount);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const renderItem = ({ item }) => {
    return (
      <Card style={styles.cardItem}>
        <TouchableOpacity
          onPress={() => {
            props.navigation.navigate("TechnicianAttendanceList", {
              attendanceDate: item.AttendanceDate,
              ClientContractId: selectContract.Id,
            });
          }}
          style={{ paddingHorizontal: 10, paddingVertical: 5 }}
        >
          <View
            style={{
              flexDirection: "row",
              marginVertical: 5,
              alignItems: "center",
            }}
          >
            <Ionicons
              style={{ marginRight: 10 }}
              name={"calendar-outline"}
              size={20}
              color={colors.button}
            />
            <ZText style={{ fontSize: 20 }}>
              {moment(item.AttendanceDate, "M/D/YYYY h:mm:ss A").format(
                "dddd, DD MMMM YYYY"
              )}
            </ZText>
          </View>
          <View style={{ marginTop: 5 }}>
            <View style={styles.row}>
              <ZText style={styles.cell}>
                {Number(item.ASIS) + Number(item.Original)}
              </ZText>
              <ZText style={styles.cell}>{item.Modified}</ZText>
              <ZText style={styles.cell}>{item.Removed}</ZText>
              <ZText style={styles.cell}>{item.CompleteRecordCount}</ZText>
            </View>

            <View style={styles.row}>
              <ZText style={styles.cell}>Original</ZText>
              <ZText style={styles.cell}>Modified</ZText>
              <ZText style={styles.cell}>Removed</ZText>
              <ZText
                style={[
                  styles.cell,
                  {
                    fontFamily: Config.font.bold,
                    color: colors.red,
                    textTransform: "uppercase",
                    paddingTop: 5,
                  },
                ]}
              >
                InComplete
              </ZText>
            </View>
          </View>
        </TouchableOpacity>
      </Card>
    );
  };

  /*  React.useEffect(() => {
    const willFocusSubscription = navigation.addListener("focus", () => {
      loadStaffList(selectContract.Id);
    });
    return willFocusSubscription;
  }, [navigation]); */

  const PageDateinitial = async () => {
    await loadClient();
  };

  useEffect(() => {
    PageDateinitial();
  }, []);

  return (
    <View style={styles.container}>
      <View style={{ backgroundColor: "white", paddingHorizontal: 10 }}>
        <ZFormField
          mt={5}
          label={"Client"}
          mandatory={true}
          valueField={
            <Dropdown
              selectedTextStyle={styles.selectedStyle}
              style={styles.dropdown}
              search
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={styles.itemTextStyle}
              inputSearchStyle={styles.inputSearchStyle}
              searchPlaceholder="Search..."
              labelField="ClientName"
              searchField="ClientName"
              valueField="Id"
              placeholder={"Select Client"}
              data={customer}
              value={selectCustomer.Id}
              onChange={(item) => {
                setSelectCustomer(item);
                setSelectContract({});
                ZConsole("Select Client ", item);
                loadContract(item.Id);
              }}
            />
          }
        />

        <ZFormField
          mt={5}
          mb={5}
          label={"Client Contract"}
          mandatory={true}
          valueField={
            <Dropdown
              selectedTextStyle={styles.selectedStyle}
              style={styles.dropdown}
              search
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={styles.itemTextStyle}
              inputSearchStyle={styles.inputSearchStyle}
              searchPlaceholder="Search..."
              labelField="ContractName"
              searchField="ContractName"
              valueField="Id"
              placeholder={"Select Client Contract"}
              data={contract}
              value={selectContract}
              onChange={(item) => {
                setSelectContract(item);
                filterBy = item.Id;
                loadStaffList(item.Id);
              }}
            />
          }
        />
      </View>

      <FlatList
        data={attendanceList}
        renderItem={renderItem}
        keyExtractor={(item, index) => " " + index}
      />

      {/*  <RenderItem />
      <TechnicianRenderItem /> */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.pagebackground,
  },
  dropdown: {
    height: 40,
    marginVertical: 3,
    borderColor: "silver",
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: "red",
    fontFamily: Config.font.regular,
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 12,
    paddingLeft: 10,
    fontFamily: Config.font.regular,
  },
  selectedStyle: {
    color: colors.black,
    fontFamily: Config.font.regular,
    paddingLeft: 10,
    fontSize: 12,
  },
  itemTextStyle: {
    color: colors.black,
    //  paddingLeft: 10,
    fontFamily: Config.font.regular,
    fontSize: 12,
  },
  inputSearchStyle: {
    color: colors.text1,
    fontFamily: Config.font.regular,
    fontSize: 12,
  },
  cardItem: {
    backgroundColor: "#ffffff",
    marginHorizontal: 10,
    paddingVertical: 10,
    marginVertical: 5,
    borderRadius: 5,
    paddingHorizontal: 5,
  },
  verticalText: {
    transform: [{ rotate: "270deg" }], // or '270deg'
    fontSize: 13,
    // /backgroundColor:'green',
    color: colors.button,
  },
  row: {
    flexDirection: "row",
  },
  cell: {
    flex: 1,
    paddingVertical: 2,
    //  paddingHorizontal: 3,
    borderWidth: 1,
    borderColor: "silver",
    textAlign: "center",
    fontSize: 10,
  },
});
