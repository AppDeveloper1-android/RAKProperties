import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import {
  ZFormField,
  ZAppButton,
  SeperatorLine,
  ZFldTextBox2,
} from "@/Components/appComps";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {
  apiGetNoteTypeList,
  apiGetWONotesList,
  apiSaveAssetNotes,
  apiSaveWONotes,
} from "@/Services/getDBData";
import { colors, Config } from "@/Config";
import { ZText } from "@/Components/zComps";
import { ZConsole, ZCommon, isNullOrEmpty } from "@/Services/zFunctions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
const AssetAddNotes = (props) => {
  const { navigation } = props;
  const { assetItem } = props.route.params;
  const insets = useSafeAreaInsets();
  const [text, setText] = useState("");
  const [noteType, setNoteType] = useState([]);
  const [selectType, setSelectType] = useState({});
  const [isChecked, setIsChecked] = useState(false);

  const Validation = async () => {
    if (Object.keys(selectType).length == 0) {
      ZCommon.ShowSnack("Please fill Note Type !");
      return;
    }

    if (Object.keys(text).length == 0) {
      ZCommon.ShowSnack("Please fill Notes !");
      return;
    }

    await SaveNotes();
  };

  const SaveNotes = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetId: assetItem.Id,
      NoteTypeId: selectType.Id,
      Description: !isNullOrEmpty(text) ? text.replace(/\n/g, " ") : text,
    };

    const response = await apiSaveAssetNotes(params);

    if (response?.SaveAssetNote?.Status === "true") {
      ZCommon.ShowSnack("Notes Updated");
      setSelectType({});
      setText("");
      navigation.pop();
    }

    ZConsole("Save Response ", JSON.stringify(response));
    ZCommon.ShowLoading(false);
  };

  /*Notes Types*/
  const loadNotesType = async () => {
    ZCommon.ShowLoading(true);

    const response = await apiGetNoteTypeList();
    if (response?.NoteType[0]?.NoteTypeList?.length) {
      setNoteType(response?.NoteType[0]?.NoteTypeList);
    } else {
      ZCommon.ShowSnack("No Data Found");
    }
    //ZConsole('Response ', JSON.stringify(response))
    ZCommon.ShowLoading(false);
  };

  
    const handleNotes = (text) => {
      const filtered = text.replace(Config.IsTextInputRegex, "");
      setText(filtered);
    };

  /* initials the APi Call */
  const PageData = async () => {
    await loadNotesType();
  };

  useEffect(() => {
    PageData();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
        paddingHorizontal: 15,
      }}
    >
      <ScrollView
        keyboardShouldPersistTaps={"handled"}
        contentContainerStyle={{ paddingVertical: 10 }}
      >
        <ZFormField
          label={"Note Type"}
          mandatory={true}
          valueField={
            <Dropdown
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              style={styles.dropdown}
              search
              data={noteType}
              labelField="NoteType"
              searchField="NoteType"
              valueField="Id"
              placeholder={"Select Note Type"}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              value={selectType.Id}
              onChange={(item) => {
                ZConsole("OnClick");

                setSelectType(item);
              }}
            />
          }
        />

        <ZFldTextBox2
          label={"Add New Note"}
          mandatory={true}
          value={text}
          onChangeText={handleNotes}
          onSubmitEditing={Validation}
          placeholder={"Enter New Note"}
          style={{ marginTop: 10, backgroundColor: colors.textbackgroundclr }}
          mt={10}
        />
      </ScrollView>
      <SeperatorLine style={{ marginHorizontal: -15, marginVertical: 10 }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZAppButton
          style={{ marginVertical: 10 }}
          caption={"Add Notes"}
          onPress={() => {
            Validation();
          }}
        />
      </View>
    </View>
  );
};

export default AssetAddNotes;

const styles = StyleSheet.create({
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
});
