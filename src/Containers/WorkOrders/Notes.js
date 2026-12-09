import React, { useState, useEffect, useLayoutEffect } from "react";
import { View, StyleSheet, FlatList } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { apiGetNotesList, apiGetWONotesList } from "@/Services/getDBData";
import { colors } from "@/Config";
import { ZText } from "@/Components/zComps";
import { ZConsole, ZCommon } from "@/Services/zFunctions";
import { useSelector } from "react-redux";
import { fetchLocalWOMeta1 } from "../offlineBox";
import moment from "moment";
let CT_Notes;
export default Notes = (props) => {
  const { offline } = useSelector((state) => state.global);

  const { WOcount } = props.route.params;
  const { work_order_item } = props.route.params;
  /* Work Order Image  */
  const [count, setCount] = useState(WOcount);
  /* Work Order Notes  */
  const [rawNotes2, setRawNotes2] = useState([
    {
      SubmittedBy: "Karthick",
      SubmittedDate: "10 May 2023 02:00 PM",
      DesignationName: "Developer",
      Notes: "Welcome to Notes Section to view the Funcatoion",
    },
  ]);

  const [rawNotes, setRawNotes] = useState([]);

  useLayoutEffect(() => {
    props.navigation.setOptions({
      headerTitle: "Notes " + "(" + count + ")",
    });
  }, [props]);

  /* Work Order Notes */
  const loadNotes2 = async () => {
    if (offline) {
      ZCommon.ShowLoading(true);
      const arr = fetchLocalWOMeta1("NotesList", "WOId", work_order_item.WOId);
      if (arr) {
        CT_Notes = arr.length;
        setRawNotes(arr);
        ZConsole("NotesList loading from offline");
      }

      ZCommon.ShowLoading(false);
      return;
    }

    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    ZConsole("calling Notes api");
    const response = await apiGetNotesList(params);
    if (response.Status === "1") {
      if (response && response.NotesList) {
        //Count
        CT_Notes = response.NotesList.length;

        setRawNotes(response.NotesList);
        ZConsole(response.NotesList);
        ZConsole("Count Notes ", response.NotesList.length);
      }
    }
    ZCommon.ShowLoading(false);
  };

  /* Work Order Notes */
  const loadNotes = async () => {
    if (offline) {
      ZCommon.ShowLoading(true);
      const arr = fetchLocalWOMeta1("NotesList", "WOId", work_order_item.WOId);
      if (arr) {
        CT_Notes = arr.length;
        setRawNotes(arr);
        ZConsole("NotesList loading from offline");
      }

      ZCommon.ShowLoading(false);
      return;
    }

    ZCommon.ShowLoading(true);
    const params = {
      WorkorderId: work_order_item.WOId,
    };

    ZConsole("calling Notes api");
    const response = await apiGetWONotesList(params);

    if (
      response &&
      response?.GetWorkorderNotesLists[0]?.GetWorkorderNotesList?.length
    ) {
      //Count
      const arr = response?.GetWorkorderNotesLists[0]?.GetWorkorderNotesList;
      CT_Notes = arr.length;

      setRawNotes(arr);
      ZConsole(arr);
      ZConsole("Count Notes ", CT_Notes);
    }

    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadNotes();
  };

  useEffect(() => {
    PageData();
  }, []);

  /*  {
      SubmittedBy: 'Karthick',
      SubmittedDate: '10 May 2023 02:00 PM',
      DesignationName: 'Developer',
      Notes: 'Welcome to Notes Section to view the Funcatoion',
    }, */
  const renderNotesItem = ({ item }) => {
    return (
      <View
        style={{
          backgroundColor: colors.white,
          borderColor: colors.textbackgroundclr,
          borderRadius: 5,
          borderWidth: 2,
          paddingVertical: 10,
          paddingHorizontal: 10,
        }}
      >
        <View style={{ marginVertical: 5, flexDirection: "row" }}>
          <View style={{ flex: 1 }}>
            <ZText style={{ fontSize: 14 }}>{item.NoteType}</ZText>
          </View>
          <View>
            <ZText style={{ fontSize: 12 }}>
              {moment(item.EntryDate, "MM-DD-YYYY hh:mm:ss A").format(
                "DD MMM YYYY HH:mm A"
              )}
            </ZText>
          </View>
        </View>
        <View style={{ paddingVertical: 5 }}>
          <ZText style={{ fontSize: 13, color: colors.text2 }}>
            Submitted by :{" "}
            <ZText style={{ fontSize: 13 }}>{item.UserName}</ZText>
          </ZText>
        </View>
        <ZText style={{ fontSize: 13, color: colors.text2 }}>
          Notes :{" "}
          {item.IsImportant === "True" ? (
            <Ionicons
              style={{ marginLeft: 10 }}
              name={"ellipse"}
              size={10}
              color={colors.stGreen}
            />
          ) : null}{" "}
          <ZText style={{ fontSize: 13 }}>{item.Description}</ZText>
        </ZText>
      </View>
    );
  };

  return (
    <View
      style={{
        flex: 1,
        paddingHorizontal: 5,
        backgroundColor: colors.pagebackground,
      }}
    >
      <FlatList
        //data={rawNotes2}
        data={rawNotes}
        renderItem={renderNotesItem}
        keyExtractor={(item) => item.Notes}
      />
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
});
