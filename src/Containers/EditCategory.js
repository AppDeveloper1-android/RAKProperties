import React, { useState } from "react";
import { View } from "react-native";
import { colors } from "@/Config";
import { ZFldDropDown, ZAppButton, SeperatorLine } from "@/Components/appComps";

export default EditCategory = (props) => {
  const [selected, setSelected] = useState([]);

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
      }}
    >
      <ZFldDropDown
        ddLabelProp={"name"}
        ddValueProp={"name"}
        ddSearchProp={"name"}
        label={"Master Category"}
        mandatory={true}
        list={data}
        value={selected}
        placeholder={"Aparment"}
        onChange={(item) => {
          setSelected(item);
        }}
      />
      <ZFldDropDown
        ddLabelProp={"name"}
        ddValueProp={"name"}
        ddSearchProp={"name"}
        label={"Category"}
        mandatory={true}
        list={data}
        value={selected}
        placeholder={"Aparment"}
        onChange={(item) => {
          setSelected(item);
        }}
      />
      <ZFldDropDown
        ddLabelProp={"name"}
        ddValueProp={"name"}
        ddSearchProp={"name"}
        label={"Sub Category"}
        mandatory={true}
        list={data}
        value={selected}
        placeholder={"Aparment"}
        onChange={(item) => {
          setSelected(item);
        }}
      />
      <View style={{ marginTop: 250 }}>
        <SeperatorLine style={{ marginHorizontal: -15, marginVertical: 10 }} />
        <ZAppButton caption={"Save Changes"} />
      </View>
    </View>
  );
};
