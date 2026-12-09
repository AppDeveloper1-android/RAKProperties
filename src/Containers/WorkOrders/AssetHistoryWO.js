import React, { useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Provider, Portal, List } from "react-native-paper";
import { ZRow, ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import { SectionTitle } from "@/Components/appComps";
import {
  apiAssetRMWOHistory,
  apiAssetPPMWOHistory,
} from "@/Services/getDBData";
import { isNullOrEmpty, ZCommon, ZConsole } from "@/Services/zFunctions";
import Zbox from "@/Config/Zbox";

const sectionLine = {
  Location: 0,
  Categorization: 0,
  "Product Details": 0,
  "Asset Condition": 0,
  "Asset Info": 0,
  Photos: 0,
};

/**
   const title = [
    { name: 'Location', onPress: null },
    {
      name: 'Categorization',
      onPress: () => props.navigation.navigate('Editcategory'),
    },
    { name: 'Product Details', onPress: null },
    { name: 'Asset Condition', onPress: null },
    { name: 'Asset Info', onPress: null },
    { name: 'Photos', onPress: null },
  ]
 */

var imgList = [];
var img_count_uploaded = 0;
export default AssetHistoryWO = (props) => {
  const { work_order_item } = props.route.params;
  const { navigation } = props;

  const [loadedPageData, setLoadedPageData] = useState(false);

  const refScroll = React.useRef();

  const [rmExpanded, setRmExpanded] = useState(false);
  const [ppmExpanded, setPpmExpanded] = useState(false);

  const [rawPhotos, setrawPhotos] = useState([]);
  const [listRmHistory, setlistRmHistory] = useState([]);
  const [listPpmHistory, setlistPpmHistory] = useState([]);

  /* Scanner  */
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();

  const [showTagReplace, setshowTagReplace] = useState(false);

  const Rm_handlePress = () => {
    setRmExpanded(!rmExpanded);
    setPpmExpanded(false);
  };
  const Ppm_handlePress = () => {
    setPpmExpanded(!ppmExpanded);
    setRmExpanded(false);
  };

  const SectionHeadJust = ({ title, onPress }) => {
    return (
      <ZRow space style={[styles.sectionHead, { marginBottom: 10 }]}>
        <SectionTitle style={styles.sectionTitle} title={title} />
      </ZRow>
    );
  };

  const loadPageData = () => {
    callAssetRMHistory();
  };
  /* RM History */
  const callAssetRMHistory = async () => {
    ZCommon.ShowLoading(true);
    setlistRmHistory([]);
    setlistPpmHistory([]);
    const params = {
      AssetId: work_order_item.AssetId,
    };
    ZConsole("load Asset RM History", params);
    const response = await apiAssetRMWOHistory(params);
    ZConsole("Asset RM History response", JSON.stringify(response));
    if (response && response.WorkOrders[0]?.WorkOrderHistory?.length) {
      setlistRmHistory(response.WorkOrders[0].WorkOrderHistory);
    }
    await callAssetPPMHistory();
  };

  /* PPM History */
  const callAssetPPMHistory = async () => {
    const params = {
      AssetId: work_order_item.AssetId,
    };
    ZConsole("load Asset PPM History", params);
    const response = await apiAssetPPMWOHistory(params);
    ZConsole("Asset PPM History response", JSON.stringify(response));
    if (response && response.WorkOrders[0]?.PPMWorkOrderHistory?.length) {
      setlistPpmHistory(response.WorkOrders[0]?.PPMWorkOrderHistory);
    }

    ZCommon.ShowLoading(false);
  };

  const renderItemRM = ({ item }) => {
    return (
      <View
        style={{
          paddingHorizontal: 15,
          paddingVertical: 10,
          // marginVertical: 5,
          borderWidth: 1,
          borderColor: colors.borderclr,
          backgroundColor: "white",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <ZText style={{ fontSize: 10 }}>RM WO#</ZText>
          <ZText style={{ paddingLeft: 10, fontWeight: "500" }}>
            {item.WONo}
          </ZText>
        </View>
        <View>
          <ZText style={{ fontSize: 14, fontWeight: "500" }}>
            {item.CustomerContract}
          </ZText>
          {/*  <ZText style={{ fontSize: 12, paddingVertical: 5 }}>
                        {item.AssignedToMobile}
                    </ZText> */}
        </View>
        <View
          style={{ height: 1, backgroundColor: "lightgray", marginVertical: 5 }}
        />
        <View
          style={{
            flexDirection: "row",
            // alignItems: 'center',
            paddingVertical: 5,
          }}
        >
          <Ionicons
            style={{ marginTop: 5 }}
            name="business-outline"
            size={14}
            color={"gray"}
          />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: "500" }}>
            {item.Location}
          </ZText>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 5,
          }}
        >
          <Ionicons name="cog-outline" size={14} color={"gray"} />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: "500" }}>
            {item.Asset}
          </ZText>
        </View>

        <View style={{ flexDirection: "row", paddingVertical: 10 }}>
          <View style={{}}>
            <Ionicons name="reader-outline" size={15} color={colors.text2} />
          </View>
          <View
            style={{ flexDirection: "row", flexWrap: "wrap", paddingLeft: 5 }}
          >
            <ZText style={{ fontSize: 13 }}>
              {!isNullOrEmpty(item.ServiceGroupName)
                ? item.ServiceGroupName
                : null}
            </ZText>
            <ZText style={{ fontSize: 13 }}>
              {!isNullOrEmpty(item.FaultCategoryName)
                ? " / " + item.FaultCategoryName
                : null}
            </ZText>
            <ZText style={{ fontSize: 13 }}>
              {!isNullOrEmpty(item.FaultCode) ? " / " + item.FaultCode : null}
            </ZText>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => {
            (Zbox.WorkOrder = "RM"),
              props.navigation.navigate("RMHistoryDetails", {
                work_order_item: item,
              });
          }}
          style={{
            marginHorizontal: 15,
            paddingVertical: 10,
            borderRadius: 8,
            borderColor: colors.button,
            borderWidth: 1,
            alignItems: "center",
            marginVertical: 10,
          }}
        >
          <ZText style={{ color: colors.button }}>View Info</ZText>
        </TouchableOpacity>
      </View>
    );
  };

  const renderItemPPM = ({ item }) => {
    return (
      <View
        style={{
          paddingHorizontal: 15,
          paddingVertical: 10,
          marginVertical: 5,
          borderWidth: 1,
          borderColor: colors.borderclr,
          backgroundColor: "white",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <ZText style={{ fontSize: 10 }}>PPM WO#</ZText>
          <ZText style={{ paddingLeft: 10, fontWeight: "500" }}>
            {item.WONo}
          </ZText>
        </View>
        <View>
          <ZText style={{ fontSize: 14, fontWeight: "500" }}>
            {item.CustomerContract}
          </ZText>
        </View>

        <View
          style={{ height: 1, backgroundColor: "lightgray", marginVertical: 5 }}
        />

        <View
          style={{
            flexDirection: "row",
            // alignItems: 'center',
            paddingVertical: 5,
          }}
        >
          <Ionicons
            style={{ marginTop: 5 }}
            name="business-outline"
            size={14}
            color={"gray"}
          />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: "500" }}>
            {item.Location}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 5,
          }}
        >
          <Ionicons name="cog-outline" size={14} color={"gray"} />
          <ZText style={{ fontSize: 14, paddingLeft: 10, fontWeight: "500" }}>
            {item.AssetCode + " " + item.AssetTag}
          </ZText>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Ionicons name="file-tray-outline" size={15} color={colors.text2} />
          <ZText
            style={{
              fontSize: 13,
              //color: colors.text1,
              paddingLeft: 5,
            }}
          >
            {item.WorkDescription}
          </ZText>
        </View>

        <TouchableOpacity
          onPress={() => {
            (Zbox.WorkOrder = "PPM"),
              props.navigation.navigate("WOHistoryDetails", {
                work_order_item: item,
              });
          }}
          style={{
            marginHorizontal: 15,
            paddingVertical: 10,
            borderRadius: 8,
            borderColor: colors.button,
            borderWidth: 1,
            alignItems: "center",
            marginVertical: 10,
          }}
        >
          <ZText style={{ color: colors.button }}>View Info</ZText>
        </TouchableOpacity>
      </View>
    );
  };

  React.useEffect(() => {
    loadPageData();
  }, []);

  return (
    <Provider>
      <View style={{ flex: 1, backgroundColor: "white" }}>
        <ScrollView
          keyboardShouldPersistTaps={"handled"}
          ref={refScroll}
          style={styles.container}
        >
          <SectionHeadJust title={`Workorders History`} />

          <List.AccordionGroup title={"Workorders"}>
            <List.Accordion
              title={`RM History (${listRmHistory?.length || 0})`}
              titleStyle={
                rmExpanded ? styles.selectedTitle : styles.normalTitle
              }
              style={styles.accordion}
              id={"1"}
            >
              <FlatList
                data={listRmHistory}
                renderItem={renderItemRM}
                keyExtractor={(item, index) => "" + index}
                contentContainerStyle={{ paddingVertical: 5 }}
              />
            </List.Accordion>

            <List.Accordion
              title={`PPM History (${listPpmHistory?.length || 0})`}
              titleStyle={
                ppmExpanded ? styles.selectedTitle : styles.normalTitle
              }
              style={styles.accordion}
              id={"2"}
            >
              <FlatList
                data={listPpmHistory}
                renderItem={renderItemPPM}
                keyExtractor={(item, index) => "" + index}
                contentContainerStyle={{ paddingVertical: 5 }}
              />
            </List.Accordion>
          </List.AccordionGroup>
        </ScrollView>
      </View>

      <Portal></Portal>
    </Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.pagebackground,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  sectionHead: {
    marginLeft: 15,
    marginRight: 5,
    marginTop: 20,
  },
  normalTitle: {
    color: colors.black, // Normal text color
    fontSize: 16,
    fontFamily: Config.font.regular,
  },
  selectedTitle: {
    color: colors.button, // Selected text color
    fontSize: 16,
    fontFamily: Config.font.regular,
  },
  accordion: {
    //height: 50, // Adjust the height according to your requirements
     backgroundColor: 'white',
    // marginBottom: 2,
  },
  buttonText: {
    color: "white",
    fontSize: 13,
  },
  buttonTouchable: {
    //  flex: 1,
    //width: Config.devWidth,
    backgroundColor: colors.button,
    padding: 16,
    justifyContent: "center",
    alignItems: "center",
    // position: 'absolute',
    //top: Config.devHeight - 60,
  },
});
