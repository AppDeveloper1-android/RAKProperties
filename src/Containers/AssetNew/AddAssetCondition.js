import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { ZText } from "@/Components/zComps";
import { colors } from "@/Config";
import {
  ZAppButton,
  ZFormField,
  ZFormRadioButtons,
  SeperatorLine,
} from "@/Components/appComps";
import AddNewAssetForm from "./AddNewAssetForm";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  apiGetFunctionalStatusList,
  apiGetAssetConditionList,
} from "@/Services/getDBData";
import { checkValidString, ZCommon, ZConsole } from "@/Services/zFunctions";

const arrayStatus = [
  { status: "In service" },
  { status: "Partially Faulty" },
  { status: "Out of service" },
];
const condition = [
  { feedback: "Excellent" },
  { feedback: "Good" },
  { feedback: "Poor" },
];
const Obsolete = [{ name: "No" }, { name: "Yes" }];

export default AddAssetCondition = (props) => {
  const [service, setService] = useState([]);
  const insets = useSafeAreaInsets();
  const [conditionStatus, setConditionStatus] = useState([]);
  /*   const [obsolete, setObsolete] = useState({
    name: AddNewAssetForm.Obsolete?.name,
  });
  const [serviceType, setServiceType] = useState({
    ID: AddNewAssetForm.FunctionalStatus?.ID,
    NAME: AddNewAssetForm.FunctionalStatus?.NAME,
  });
  const [conditionType, setConditionType] = useState({
    AssetConditionName: AddNewAssetForm.AssetCondition?.AssetConditionName,
    Id: AddNewAssetForm.AssetCondition?.Id,
  });
 */
  const [obsolete, setObsolete] = useState({});
  const [serviceType, setServiceType] = useState({});
  const [conditionType, setConditionType] = useState({});

  const Validation = () => {
    /*
    if (Object.keys(serviceType).length == 0) {
      ZCommon.ShowSnack('Please fill Above Details!')
      return
    }
    if (Object.keys(conditionType).length == 0) {
      ZCommon.ShowSnack('Please fill Building !')
      return
    }

    if (Object.keys(obsolete).length == 0) {
      ZCommon.ShowSnack('Please fill Zone !')
      return
    }
*/

    if (!serviceType || !checkValidString(serviceType.NAME)) {
      ZCommon.ShowSnack("Please fill Above Details!");
      return;
    }

    if (!conditionType || !checkValidString(conditionType.AssetConditionName)) {
      ZCommon.ShowSnack("Please fill Asset Condition !");
      return;
    }

    /*   if (!obsolete || !checkValidString(obsolete.name)) {
      ZCommon.ShowSnack("Please fill Obsolete !");
      return;
    } */

    props.navigation.navigate("AddAssetInfo");
  };

  const LoadFunction = async () => {
    setService([]);
    const params = {};
    const response = await apiGetFunctionalStatusList(params);
    if (response) {
      const arr = response.FunctionalStatusList[0].FunctionalStatus;
      ZConsole("load", arr);
      setService(arr);
    }
  };

  const LoadCondition = async () => {
    const params = {};
    const response = await apiGetAssetConditionList(params);
    if (response) {
      const arr = response.AssetConditionList[0].AssetCondition;
      ZConsole("load", arr);
      setConditionStatus(arr);
    }
  };

  React.useEffect(() => {
    LoadFunction();
    LoadCondition();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.pagebackground,
        paddingHorizontal: 15,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: 15,
          marginBottom: 10,
        }}
      >
        <ZText style={{ fontSize: 14, fontWeight: "bold" }}>
          Add Asset Condition
        </ZText>
        <ZText style={{ fontSize: 12, color: "#BBC1C3" }}>Step 4 of 6</ZText>
      </View>
      <View style={{ flexDirection: "row", marginBottom: 10 }}>
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
            borderTopLeftRadius: 5,
            borderBottomLeftRadius: 5,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: "#D5D9DA",
            paddingVertical: 3,
            marginVertical: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: "#D5D9DA",
            paddingVertical: 3,
            marginVertical: 10,
            borderTopRightRadius: 5,
            borderBottomRightRadius: 5,
          }}
        />
      </View>
      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <ScrollView>
        <ZFormField
          mt={10}
          label={"Functional Status"}
          mandatory={true}
          valueField={
            <ZFormRadioButtons
              horizontal={false}
              lfield={"NAME"}
              list={service}
              value={serviceType["NAME"]}
              onItemSelect={(itm) => {
                AddNewAssetForm.FunctionalStatus = itm;
                setServiceType(itm);
              }}
            />
          }
        />
        <ZFormField
          mt={10}
          label={"Asset Condition"}
          mandatory={true}
          valueField={
            <ZFormRadioButtons
              horizontal={false}
              lfield={"AssetConditionName"}
              list={conditionStatus}
              value={conditionType["AssetConditionName"]}
              onItemSelect={(itm) => {
                AddNewAssetForm.AssetCondition = itm;
                setConditionType(itm);
              }}
            />
          }
        />
        {/*     <ZFormField
          mt={10}
          label={"Obsolete"}
          mandatory={true}
          valueField={
            <ZFormRadioButtons
              //horizontal={true}
              lfield={"name"}
              list={Obsolete}
              value={obsolete.name}
              onItemSelect={(itm) => {
                AddNewAssetForm.Obsolete = itm;
                setObsolete(itm);
              }}
            />
          }
        /> */}
      </ScrollView>
      <SeperatorLine style={{ marginHorizontal: -15, marginVertical: 10 }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZAppButton
          style={{ marginVertical: 10 }}
          caption={"Continue"}
          onPress={() => {
            Validation();
          }}
        />
      </View>
    </View>
  );
};
