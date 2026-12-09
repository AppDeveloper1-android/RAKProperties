import React, { useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Provider, Portal, List, Card } from "react-native-paper";
import { ZRow, ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import { SectionTitle } from "@/Components/appComps";
import {
  apiAssetRMWOHistory,
  apiAssetPPMWOHistory,
  apiWorkOrderStaff,
} from "@/Services/getDBData";
import { isNullOrEmpty, ZCommon, ZConsole } from "@/Services/zFunctions";
import Zbox from "@/Config/Zbox";
import moment from "moment";

export default WorkorderStaff = (props) => {
  const { work_order_item } = props.route.params;
  const { navigation } = props;

  const [rawList, setrawList] = useState([]);

  const renderItemWOS = ({ item }) => {
    return (
      <Card style={styles.cardItem}>
        <View>
          <View style={{ flexDirection: "row" }}>
            <Ionicons
              name="code-working-outline"
              size={20}
              color={colors.button}
            />
            <ZText
              style={{
                color: colors.button,
                fontSize: 16,
                fontFamily: Config.font.bold,
                marginLeft: 5,
              }}
            >
              {item.StaffCode}
            </ZText>
          </View>

          <ZText
            style={{
              fontSize: 15,
              marginVertical: 5,
            }}
          >
            {item.StaffName}
          </ZText>

          <View style={{ flexDirection: "row" }}>
            <View style={styles.dateRow}>
              <Ionicons name="calendar" size={14} color={colors.button} />
              <ZText
                style={{
                  fontSize: 14,
                  marginHorizontal: 5,
                }}
              >
                {moment(item.StartTime, "M/D/YYYY h:mm:ss A").format(
                  "MMM DD YYYY hh:mm A"
                )}
              </ZText>
            </View>

            <View style={styles.dateRow}>
              <Ionicons name="calendar" size={14} color={colors.button} />
              <ZText
                style={{
                  fontSize: 14,
                  marginHorizontal: 5,
                }}
              >
                {moment(item.EndTime, "M/D/YYYY h:mm:ss A").format(
                  "MMM DD YYYY hh:mm A"
                )}
              </ZText>
            </View>
          </View>

          <View
            style={{
              flexDirection: "row",
              marginVertical: 5,
              alignItems: "center",
            }}
          >
            <Ionicons name="flag-outline" size={13} color={colors.button} />

            <ZText
              style={{
                fontSize: 13,
                marginLeft: 5,
              }}
            >
              {item.Action}
            </ZText>
          </View>
        </View>
      </Card>
    );
  };

  const loadWOStaff = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: work_order_item.WOId,
    };
    const response = await apiWorkOrderStaff(params);

    if (response && response.Status === "1") {
      if (response.WorkOrderStaffsList) {
        setrawList(response.WorkOrderStaffsList);
      }
    }

    ZCommon.ShowLoading(false);
  };

  React.useEffect(() => {
    loadWOStaff();
  }, []);

  return (
    <Provider>
      <View style={styles.container}>
        <FlatList
          data={rawList}
          renderItem={renderItemWOS}
          keyExtractor={(item, index) => "" + index}
          contentContainerStyle={{ paddingVertical: 5 }}
        />
      </View>

      <Portal></Portal>
    </Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.mainBackground,
    paddingHorizontal: 5,
  },
  cardItem: {
    backgroundColor: "#ffffff",
    marginHorizontal: 3,
    paddingVertical: 10,
    marginVertical: 5,
    borderRadius: 5,
    paddingHorizontal: 10,
  },
  dateRow: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
});
