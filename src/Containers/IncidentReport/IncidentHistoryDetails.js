import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Image
} from "react-native";
import { apiPhotoDetailsForIncident } from "@/Services/getDBData";
import { ZFldTextBox2, ZFormField } from "@/Components/appComps";
import { colors, Config } from "@/Config";
import { ZText } from "@/Components/zComps";
import { ZConsole, ZCommon } from "@/Services/zFunctions";

var img_count_uploaded = 0;
var imgList = [];
let inspectionId = "";
let inspectionNo = "";
export default IncidentHistoryDetails = (props) => {
  const { incident_item } = props.route.params;

  /* Incident  Type */
  const [incidentType, setIncidentType] = useState(incident_item.TypeName);

  /* Incident Cause Type*/
  const [incidentCauseType, setincidentCauseType] = useState(
    incident_item.IncidentCauseTypeName
  );

  /* Severity Type */
  const [severityType, setSeverityType] = useState(
    incident_item.SeverityTypeName
  );

  const [incidentLocation, setincidentLocation] = useState();

  const [description, setDescription] = useState(
    incident_item.IncidentDescription
  );

  const [rawPhotos, setrawPhotos] = useState([]);

  const loadIncidentHistoryPhotos = async (TypeId) => {
    ZCommon.ShowLoading(true);

    const params = {
      IncidentId: incident_item.IncidentID,
    };
    const response = await apiPhotoDetailsForIncident(params);
    if (response && response.Status === "true") {
      const arr = response?.Photo?.length;
      if (arr) {
        var arr2 = response.Photo;
        let i = 0;
        arr2 = arr2.map((ele) => {
          i += 1;
          return { ...ele, IsExit: 1, Uri: "", Id: i };
        });
        setrawPhotos(arr2);
      }
    }

    ZCommon.ShowLoading(false);
  };

  const renderImageItem = ({ item, index }) => {
    return (
      <TouchableOpacity
        style={{ padding: 5 }}
        onPress={() =>
          props.navigation.navigate("PhotoView", {
            Photos: rawPhotos,
            Page: "1",
            item_index: index,
          })
        }
      >
        {!item.photoBase64String && !item.Uri ? (
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
            }}
            source={require("@/Assets/Images/thumbnail.jpg")}
          />
        ) : (
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
            }}
            source={{
              uri:
                item.IsExit === 1
                  ? "data:image/jpeg;base64," + item.photoBase64String
                  : item.Uri,
            }}
          />
        )}
      </TouchableOpacity>
    );
  };

  /* initials the APi Call */
  const PageData = async () => {
    var loc =
      incident_item.Location; /* +
      " / " +
      incident_item.ZoneName +
      " / " +
      incident_item.SubZoneName +
      " / " +
      incident_item.Baseunit; */

    setincidentLocation(loc);
    ZConsole("IncidentID ", incident_item.IncidentID);
    await loadIncidentHistoryPhotos();
  };

  useEffect(() => {
    PageData();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        paddingHorizontal: 5,
        backgroundColor: colors.mainBackground,
      }}
    >
      <ScrollView
        keyboardShouldPersistTaps={"handled"}
        contentContainerStyle={{ paddingVertical: 10, paddingHorizontal: 10 }}
      >
        <ZFormField
          label={"Incident Type"}
          mandatory={false}
          mb={10}
          valueField={
            <View
              style={{
                flexDirection: "row",
                marginVertical: 5,
                borderColor: "silver",
                borderWidth: 0.5,
                borderRadius: 5,
                paddingHorizontal: 5,
                backgroundColor: colors.textbackgroundclr,
                paddingVertical: 5,
              }}
            >
              <ZText
                style={[
                  styles.placeholderStyles,
                  {
                    fontSize: 16,
                    color: colors.black,
                    marginVertical: 5,
                    flex: 1,
                  },
                ]}
              >
                {incidentType}
              </ZText>
            </View>
          }
        />

        <ZFormField
          label={"Incident Location"}
          mandatory={false}
          mb={10}
          valueField={
            <View
              style={{
                flexDirection: "row",
                marginVertical: 5,
                borderColor: "silver",
                borderWidth: 0.5,
                borderRadius: 5,
                paddingHorizontal: 5,
                backgroundColor: colors.textbackgroundclr,
                paddingVertical: 5,
              }}
            >
              <ZText
                style={[
                  styles.placeholderStyles,
                  {
                    fontSize: 16,
                    color: colors.black,
                    marginVertical: 5,
                    flex: 1,
                  },
                ]}
              >
                {incidentLocation}
              </ZText>
            </View>
          }
        />

        <ZFormField
          label={"Incident Cause Type"}
          mandatory={false}
          mb={10}
          valueField={
            <View
              style={{
                flexDirection: "row",
                marginVertical: 5,
                borderColor: "silver",
                borderWidth: 0.5,
                borderRadius: 5,
                paddingHorizontal: 5,
                backgroundColor: colors.textbackgroundclr,
                paddingVertical: 5,
              }}
            >
              <ZText
                style={[
                  styles.placeholderStyles,
                  {
                    fontSize: 16,
                    color: colors.black,
                    marginVertical: 5,
                    flex: 1,
                  },
                ]}
              >
                {incidentCauseType}
              </ZText>
            </View>
          }
        />

        <ZFormField
          label={"Incident Severity Type"}
          mandatory={false}
          mb={10}
          valueField={
            <View
              style={{
                flexDirection: "row",
                marginVertical: 5,
                borderColor: "silver",
                borderWidth: 0.5,
                borderRadius: 5,
                paddingHorizontal: 5,
                backgroundColor: colors.textbackgroundclr,
                paddingVertical: 5,
              }}
            >
              <ZText
                style={[
                  styles.placeholderStyles,
                  {
                    fontSize: 16,
                    color: colors.black,
                    marginVertical: 5,
                    flex: 1,
                  },
                ]}
              >
                {severityType}
              </ZText>
            </View>
          }
        />

        <ZFldTextBox2
          editable={false}
          style={{ backgroundColor: colors.textbackgroundclr }}
          label={"Incident Description"}
          mandatory={false}
          onChangeText={setDescription}
          value={description}
          placeholder={"Type Description"}
        />

        <View style={{ marginVertical: 10 }}>
          <ZText
            style={{
              fontWeight: "600",
              fontSize: 16,
            }}
          >
            {`Photos / Videos (${rawPhotos?.length || 0})`}
          </ZText>
          <FlatList
            data={rawPhotos}
            renderItem={renderImageItem}
            numColumns={5}
            keyExtractor={(item) => item.DocumentFileName}
          />
        </View>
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
