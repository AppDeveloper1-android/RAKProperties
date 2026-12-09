import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { apiIncidentHistory } from "@/Services/getDBData";
import { colors, Config } from "@/Config";
import { ZText } from "@/Components/zComps";
import { ZCommon } from "@/Services/zFunctions";

export default IncidentHistory = (props) => {
  const { navigation } = props;

  const [rawHistory, setrawHistory] = useState([]);

  const loadIncidentHistory = async (TypeId) => {
    ZCommon.ShowLoading(true);

    const response = await apiIncidentHistory();
    if (response && response.Status === "true") {
      const arr = response?.Inspection_Details?.length;
      if (arr) {
        setrawHistory(response.Inspection_Details);
      }
    }
    //   setrawHistory()
    ZCommon.ShowLoading(false);
  };

  //  Top TypeName
  //IncidentName
  //MasterCommunity / ZoneName / SubZoneName / Baseunit
  //IncidentDate

  const renderHistory = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() =>
          props.navigation.navigate("IncidentHistoryDetails", {
            incident_item: item,
          })
        }
        style={{
          backgroundColor: colors.white,
          paddingVertical: 10,
          marginVertical: 5,
          borderRadius: 5,
          paddingHorizontal: 10,
        }}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "flex-end",
            alignItems: "flex-end",
          }}
        >
          <ZText
            style={{
              fontSize: 14,
              color: colors.red,
            }}
          >
            {item.TypeName}
          </ZText>
        </View>

        <ZText
          style={{
            fontSize: 13,
          }}
        >
          {item.IncidentName}
        </ZText>
        <ZText
          style={{
            fontSize: 13,
            color: colors.text2,
          }}
        >
          {item.Location }
        </ZText>
        <ZText
          style={{
            fontSize: 13,
            color: colors.text2,
          }}
        >
          {item.IncidentDate}
        </ZText>
      </TouchableOpacity>
    );
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadIncidentHistory();
  };

  useEffect(() => {
    PageData();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        paddingHorizontal: 5,
        backgroundColor: colors.pagebackground,
      }}
    >
      <ScrollView
        keyboardShouldPersistTaps={"handled"}
        contentContainerStyle={{ paddingVertical: 10, paddingHorizontal: 10 }}
      >
        <FlatList
          data={rawHistory}
          renderItem={renderHistory}
          keyExtractor={(item, index) => "INCH" + index}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    color: colors.black,
  },
  activeColor: {
    color: colors.black,
  },
  dropdown: {
    height: 45,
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
    fontSize: 13,
    fontFamily: Config.font.regular,
  },
  inputs: {
    marginLeft: 5,
    paddingHorizontal: 8,
    borderWidth: 0.5,
    borderColor: "silver",
    borderRadius: 5,
    color: colors.black,
    backgroundColor: colors.mainBackground,
    fontFamily: Config.font.regular,
  },
});
