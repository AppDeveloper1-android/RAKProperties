import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { colors } from "@/Config";
import {
  ZFldDropDown,
  ZAppButton,
  SeperatorLine,
  ZFldTextBox,
} from "@/Components/appComps";
import {} from "@/Services/getDBData";

export default SalesEnquiry = (props) => {
  const [locationList, setLocationList] = useState([]);
  const [selectLocation, setSelectLocation] = useState([]);
  const [interstedList, setInterstedList] = useState([]);
  const [selectIntersted, setSelectIntersted] = useState([]);
  const [remark, setRemark] = useState("");
  const [person, setPerson] = useState("");
  const [contactno, setContactNo] = useState("");
  const [email, setEmail] = useState("");

  const data = [
    { label: "Item 1", value: "1" },
    { label: "Item 2", value: "2" },
    { label: "Item 3", value: "3" },
    { label: "Item 4", value: "4" },
    { label: "Item 5", value: "5" },
    { label: "Item 6", value: "6" },
    { label: "Item 7", value: "7" },
    { label: "Item 8", value: "8" },
  ];

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
        paddingHorizontal: 15,
        paddingVertical: 10,
      }}
    >
      <ScrollView>
        <ZFldDropDown
          ddLabelProp={"Name"}
          ddValueProp={"BId"}
          ddSearchProp={"Name"}
          label={"Location"}
          mandatory={true}
          list={locationList}
          value={selectLocation}
          placeholder={"Location"}
          onChange={(item) => {
            setSelectLocation(item);
          }}
        />
        <ZFldDropDown
          ddLabelProp={"Name"}
          ddValueProp={"BId"}
          ddSearchProp={"Name"}
          label={"Intersted In"}
          mandatory={true}
          list={interstedList}
          value={selectIntersted}
          placeholder={"Intersted In"}
          onChange={(item) => {
            setSelectIntersted(item);
          }}
        />
        <ZFldTextBox
          label={"Remarks"}
          mandatory={true}
          onChangeText={setRemark}
          placeholder={"Unit Remarks"}
          value={remark}
          style={{
            backgroundColor: colors.textbackgroundclr,
            color: colors.text1,
          }}
        />

        <ZFldTextBox
          label={"Contact Person"}
          mandatory={true}
          onChangeText={setPerson}
          placeholder={"Villa / Apt No"}
          value={person}
          style={{
            backgroundColor: colors.textbackgroundclr,
            color: colors.text1,
          }}
        />

        <ZFldTextBox
          label={"Contact No"}
          mandatory={true}
          onChangeText={setContactNo}
          placeholder={"Landmatk"}
          value={contactno}
          style={{
            backgroundColor: colors.textbackgroundclr,
            color: colors.text1,
          }}
        />
        <ZFldTextBox
          label={"Contact Email"}
          mandatory={true}
          onChangeText={setEmail}
          placeholder={"Landmatk"}
          value={email}
          style={{
            backgroundColor: colors.textbackgroundclr,
            color: colors.text1,
          }}
        />
      </ScrollView>
      <SeperatorLine style={{ marginHorizontal: -15, marginVertical: 10 }} />
      <ZAppButton
        style={{ marginVertical: 10 }}
        caption={"Submit"}
        onPress={null}
      />
    </View>
  );
};
