import React, { useState, useEffect, useRef } from "react";
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import {
  ZConsole,
  devLocation,
  ZCommon,
  openMap,
  checkValidString,
  isNullOrEmpty,
} from "@/Services/zFunctions";
import {
  ZAppButton,
  ZAppButton2,
  SeperatorLine,
  ZFormField,
  ZFldDropDown,
} from "@/Components/appComps";
import { colors, Config, EndPoints } from "@/Config";
import {
  apiWorkorderEquipment,
  apiWorkorderManpower,
  apiWorkorderMaterials,
  apiHelperAndSecondary,
} from "@/Services/getDBData";
import Ionicons from "react-native-vector-icons/Ionicons";

import { Modal, Provider, Portal, List, Card } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import moment from "moment";

export default PlannedWO = (props) => {
  const { work_order_item } = props.route.params;

  const [rawEquipment, setRawEquipment] = useState([]);
  const [rawManpower, setRawManpower] = useState([]);
  const [rawMaterials, setRawMaterials] = useState([]);
  const [rawHelper, setRawHelper] = useState([]);

  const [eqExpanded, setEqExpanded] = useState(false);
  const [manExpanded, setManExpanded] = useState(false);
  const [matExpanded, setMatExpanded] = useState(false);
  const [helpExpanded, setHelpExpanded] = useState(false);

  const Eq_handlePress = () => {
    setEqExpanded(!eqExpanded);

    setManExpanded(false);
    setMatExpanded(false);
    setHelpExpanded(false);
  };

  const Man_handlePress = () => {
    setManExpanded(!manExpanded);
    setEqExpanded(false);
    setMatExpanded(false);
    setHelpExpanded(false);
  };

  const Mat_handlePress = () => {
    setMatExpanded(!matExpanded);
    setEqExpanded(false);
    setManExpanded(false);
    setHelpExpanded(false);
  };

  const Help_handlePress = () => {
    setHelpExpanded(!helpExpanded);
    setEqExpanded(false);
    setManExpanded(false);
    setMatExpanded(false);
  };

  /* Workorder Equipment */
  const load_WorkorderEquipment = async () => {
    ZCommon.ShowLoading(true);

    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    const response = await apiWorkorderEquipment(params);
    if (response && response.Status === "1") {
      setRawEquipment(response.WorkorderEquipment);
    }
  };
  const renderEquipment = ({ item }) => {
    return (
      <Card style={styles.cardItem}>
        <View>
          <View
            style={{
              flexDirection: "row",
              marginVertical: 5,
              //justifyContent: "center",
              alignItems: "center",
            }}
          >
            {/*  <Ionicons
              style={{ marginRight: 5 }}
              name={"code-slash-outline"}
              size={18}
              color={colors.button}
            /> */}
            <ZText
              style={{
                fontSize: 14,
              }}
            >
              {item.Name}
            </ZText>
            <ZText
              style={{
                fontSize: 14,
              }}
            >
              {" [" + item.Code + "]"}
            </ZText>
          </View>

          <View style={{ flexDirection: "row" }}>
            <View style={{ flex: 1 }}>
              <ZText
                style={{
                  fontSize: 12,
                }}
              >
                Qty:{" "}
                <ZText
                  style={{
                    fontSize: 12,
                  }}
                >
                  {item.Qty}
                </ZText>
              </ZText>
            </View>
            <View style={{ flex: 1, alignItems: "flex-end" }}>
              <ZText
                style={{
                  fontSize: 12,
                }}
              >
                Unit:{" "}
                <ZText
                  style={{
                    fontSize: 12,
                  }}
                >
                  {item.Unit}
                </ZText>
              </ZText>
            </View>
          </View>
        </View>
      </Card>
    );
  };

  /* Workorder Manpower */
  const load_WorkorderManpower = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    const response = await apiWorkorderManpower(params);
    if (response && response.Status === "1") {
      setRawManpower(response.WorkorderManpower);
    }
  };

  const renderManpower = ({ item }) => {
    return (
      <Card style={styles.cardItem}>
        <View>
          <View
            style={{
              flexDirection: "row",
              marginVertical: 5,
              //justifyContent: "center",
              alignItems: "center",
            }}
          >
            {/* <Ionicons
              style={{ marginRight: 5 }}
              name={"code-slash-outline"}
              size={18}
              color={colors.button}
            /> */}

            <ZText
              style={{
                fontSize: 14,
              }}
            >
              {item.Name}
            </ZText>
            <ZText
              style={{
                fontSize: 14,
              }}
            >
              {" [" + item.Code + "]"}
            </ZText>
          </View>

          <View style={{ flexDirection: "row", marginVertical: 3 }}>
            <View style={{ flex: 1, justifyContent: "center" }}>
              <ZText
                style={{
                  fontSize: 12,
                }}
              >
                Qty:{" "}
                <ZText
                  style={{
                    fontSize: 12,
                  }}
                >
                  {item.Qty + " Resources"}
                </ZText>
              </ZText>
            </View>
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "flex-end",
              }}
            >
              <ZText
                style={{
                  fontSize: 12,
                }}
              >
                Duration:{" "}
                <ZText
                  style={{
                    fontSize: 12,
                  }}
                >
                  {item.Duration + " Hrs"}
                </ZText>
              </ZText>
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <ZText
              style={{
                fontSize: 12,
              }}
            >
              Total Estimated Duration:{" "}
              <ZText
                style={{
                  fontSize: 12,
                }}
              >
                {item.Total + " Hrs"}
              </ZText>
            </ZText>
          </View>
        </View>
      </Card>
    );
  };

  /* Workorder Materials */
  const load_WorkorderMaterials = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    const response = await apiWorkorderMaterials(params);
    if (response && response.Status === "1") {
      setRawMaterials(response.WorkorderMaterials);
    }

    ZCommon.ShowLoading(false);
  };

  const renderMaterials = ({ item }) => {
    return (
      <Card style={styles.cardItem}>
        <View>
          <View
            style={{
              flexDirection: "row",
              marginVertical: 5,
              //justifyContent: "center",
              alignItems: "center",
            }}
          >
            {/* <Ionicons
              style={{ marginRight: 5 }}
              name={"code-slash-outline"}
              size={18}
              color={colors.button}
            /> */}
            <ZText
              style={{
                fontSize: 14,
              }}
            >
              {item.Code + " - " + item.Description}
            </ZText>
          </View>

          <ZText
            color2="t2"
            style={{
              fontSize: 14,
            }}
          >
            {item.ItemSubCategoryName + " / " + item.ItemType}
          </ZText>

          <View style={{ flexDirection: "row", marginVertical: 5 }}>
            <View
              style={{ flex: 1, flexDirection: "row", alignItems: "center" }}
            >
              {/*  <Ionicons
                style={{ marginRight: 5 }}
                name={"pricetag-outline"}
                size={15}
                color={colors.button}
              /> */}
              <ZText
                style={{
                  fontSize: 12,
                }}
              >
                Qty:{" "}
                <ZText
                  style={{
                    fontSize: 12,
                  }}
                >
                  {item.Qty}
                </ZText>
              </ZText>
            </View>
            <View style={{ flex: 1, alignItems: "flex-end" }}>
              <ZText
                style={{
                  fontSize: 12,
                }}
              >
                UOM:{" "}
                <ZText
                  style={{
                    fontSize: 12,
                  }}
                >
                  {item.Unit}
                </ZText>
              </ZText>
            </View>
          </View>
        </View>
      </Card>
    );
  };
  /* Helper And Secondary */
  const load_HelperAndSecondary = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    const response = await apiHelperAndSecondary(params);
    if (response && response.Status === "1") {
      setRawHelper(response.HelperAndSecondaryTechnicianList);
    }

    ZCommon.ShowLoading(false);
  };

  const renderHelperAndSecondary = ({ item }) => {
    return (
      <Card style={styles.cardItem}>
        <View>
          <ZText
            style={{
              fontSize: 16,
              fontFamily: Config.font.bold,
              marginVertical: 5,
            }}
          >
            {item.StaffName + " - [" + item.StaffCode + "]"}
          </ZText>

          <ZText
            style={{
              fontSize: 14,
            }}
          >
            {item.DesignationName}
          </ZText>
          {/*  <ZText
            style={{
              fontSize: 13,
            }}
          >
            Trade
            <ZText
              style={{
                fontSize: 13,
              }}
            >
              {item.Trade}
            </ZText>
          </ZText> */}

          <View
            style={{
              flexDirection: "row",
              marginVertical: 5,
              //justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Ionicons
              style={{ marginRight: 5 }}
              name={"call-outline"}
              size={15}
              color={colors.button}
            />
            <ZText
              style={{
                fontSize: 13,
              }}
            >
              {item.MobileNumber}
            </ZText>
          </View>

          <View style={{}}>
            <View
              style={{ flex: 1, flexDirection: "row", alignItems: "center" }}
            >
              <Ionicons
                style={{ marginRight: 5 }}
                name={"time-outline"}
                size={15}
                color={colors.button}
              />
              <ZText
                style={{
                  fontSize: 13,
                }}
              >
                Start:{" "}
                <ZText
                  style={{
                    fontSize: 13,
                  }}
                >
                  {moment(item.StartDate, "M/D/YYYY h:mm:ss A").format(
                    "MMM DD YYYY hh:mm A"
                  )}
                </ZText>
              </ZText>
            </View>
            <View
              style={{
                flex: 1,
                flexDirection: "row",
                marginTop: 5,
                alignItems: "center",
              }}
            >
              <Ionicons
                style={{ marginRight: 5 }}
                name={"flag-outline"}
                size={15}
                color={colors.button}
              />
              <ZText
                style={{
                  fontSize: 13,
                }}
              >
                End:{" "}
                <ZText
                  style={{
                    fontSize: 13,
                  }}
                >
                  {moment(item.EndDate, "M/D/YYYY h:mm:ss A").format(
                    "MMM DD YYYY hh:mm A"
                  )}
                </ZText>
              </ZText>
            </View>
          </View>
        </View>
      </Card>
    );
  };

  const pageData = async () => {
    await load_WorkorderEquipment();
    await load_WorkorderManpower();
    await load_WorkorderMaterials();
    //  await load_HelperAndSecondary();
  };

  useEffect(() => {
    pageData();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.mainBackground }}>
      <ScrollView>
        <List.AccordionGroup title={"Planned"}>
          <List.Accordion
            title={`Materials (${rawMaterials?.length || 0})`}
            titleStyle={matExpanded ? styles.selectedTitle : styles.normalTitle}
            style={styles.accordion}
            id={"1"}
            expanded={matExpanded}
            onPress={Mat_handlePress}
          >
            <FlatList
              data={rawMaterials}
              renderItem={renderMaterials}
              keyExtractor={(item, index) => "" + index}
              style={{ paddingHorizontal: 5 }}
            />
          </List.Accordion>

          <List.Accordion
            title={`Manpower (${rawManpower?.length || 0})`}
            titleStyle={manExpanded ? styles.selectedTitle : styles.normalTitle}
            style={styles.accordion}
            id={"2"}
            expanded={manExpanded}
            onPress={Man_handlePress}
          >
            <FlatList
              data={rawManpower}
              renderItem={renderManpower}
              keyExtractor={(item, index) => "" + index}
              style={{ paddingHorizontal: 5 }}
            />
          </List.Accordion>

          <List.Accordion
            title={`Equipment (${rawEquipment?.length || 0})`}
            titleStyle={eqExpanded ? styles.selectedTitle : styles.normalTitle}
            style={styles.accordion}
            id={"3"}
            expanded={eqExpanded}
            onPress={Eq_handlePress}
          >
            <FlatList
              data={rawEquipment}
              renderItem={renderEquipment}
              keyExtractor={(item, index) => "" + index}
              style={{ paddingHorizontal: 5 }}
            />
          </List.Accordion>

          {/* <List.Accordion
          title={`Helper / Secondary Technician (${rawHelper?.length || 0})`}
          titleStyle={helpExpanded ? styles.selectedTitle : styles.normalTitle}
          style={styles.accordion}
          id={"4"}
          expanded={helpExpanded}
          onPress={Help_handlePress}
        >
          <FlatList
            data={rawHelper}
            renderItem={renderHelperAndSecondary}
            keyExtractor={(item, index) => "" + index}
            style={{ paddingHorizontal: 5 }}
          />
        </List.Accordion> */}
        </List.AccordionGroup>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.mainBackground,
  },
  normalTitle: {
    color: colors.black, // Normal text color
    fontSize: 16,
  },
  selectedTitle: {
    color: colors.button, // Selected text color
    fontSize: 16,
    fontFamily: Config.font.regular,
  },
  accordion: {
    //height: 50, // Adjust the height according to your requirements
    backgroundColor: "white",
    marginBottom: 2,
  },
  separator: {
    borderBottomWidth: 1,
    borderColor: "#ccc",
    marginVertical: 6,
  },
  cardItem: {
    backgroundColor: "#ffffff",
    marginHorizontal: 3,
    paddingVertical: 10,
    marginVertical: 5,
    borderRadius: 5,
    paddingHorizontal: 10,
  },
});
