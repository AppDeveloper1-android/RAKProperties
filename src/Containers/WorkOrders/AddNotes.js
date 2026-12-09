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
  apiSaveWONotes,
} from "@/Services/getDBData";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, Config } from "@/Config";
import { ZText } from "@/Components/zComps";
import { ZConsole, ZCommon, isNullOrEmpty } from "@/Services/zFunctions";

const AddNotes = (props) => {
  const { navigation } = props;
  const { work_order_item } = props.route.params;
  const [text, setText] = useState("");
  const [noteType, setNoteType] = useState([]);
  const [selectType, setSelectType] = useState({});
  const [isChecked, setIsChecked] = useState(false);
  const insets = useSafeAreaInsets();
  /* Check Box Handler */
  const handlePress = () => {
    setIsChecked(!isChecked);
  };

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
      WorkorderId: work_order_item.WOId,
      NoteTypeId: selectType.Id,
      Description: !isNullOrEmpty(text) ? text.replace(/\n/g, " ") : text,
      isImportant: isChecked ? "true" : "false",
    };
    ZConsole("params ", params);
    const response = await apiSaveWONotes(params);

    if (response?.SaveWorkorderNotes?.Status === "true") {
      ZCommon.ShowSnack("Notes Updated");
      setSelectType({});
      setText("");

      props.route.params.onNotes(1);
      navigation.pop();
      // await GetNotes()
    }

    ZConsole("Save Response ", JSON.stringify(response));
    ZCommon.ShowLoading(false);
  };

  const GetNotes = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      WorkorderId: work_order_item.WOId,
    };
    ZConsole("params ", params);
    const response = await apiGetWONotesList(params);
    ZConsole("Notes List Response ", JSON.stringify(response));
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
          onChangeText={setText}
          onSubmitEditing={Validation}
          placeholder={"Enter New Note"}
          style={{ marginTop: 10, backgroundColor: colors.textbackgroundclr }}
          mt={10}
        />

        <TouchableOpacity style={{ marginTop: 5 }} onPress={handlePress}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Icon
              name={
                isChecked ? "checkbox-marked-outline" : "checkbox-blank-outline"
              }
              size={25}
              color={isChecked ? "green" : "gray"}
            />
            <ZText
              style={{
                fontFamily: Config.font.regular,
              }}
            >
              {" "}
              Mark as Important Note
            </ZText>
          </View>
        </TouchableOpacity>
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

export default AddNotes;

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
