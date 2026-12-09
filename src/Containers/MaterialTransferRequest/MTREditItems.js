import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { setMTRList } from "@/Store/globalReducer";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZFormField, ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import { ZConsole, ZCommon } from "@/Services/zFunctions";
import { SeperatorLine } from "@/Components/appComps";

export default MTREditItems = (props) => {
  const dispatch = useDispatch();
  const mTRList = useSelector((state) => state.global.mTRList);

  const { mTR_edit_item } = props.route.params;
  ZConsole("mTR_edit_item ", mTR_edit_item);

  const [arrList, setArrList] = useState(mTRList);
  const [num, setNum] = useState(0);

  const MTR_Items = (props) => {
    return (
      <View style={styles.itemStly}>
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
          {props.Item_value}
        </ZText>
      </View>
    );
  };

  /* initials the APi Call */
  const PageData = async () => {
    setNum(mTR_edit_item.ReqQty);
  };

  // Function to update a specific item by Id
  const updateItem = (id, newValues) => {
    /*    setArrList(prevItems =>
               prevItems.map(item =>
                   item.Id === id ? { ...item, ...newValues } : item
               )
           );
    */
    const arr = arrList.map((item) =>
      item.Id === id ? { ...item, ...newValues } : item
    );

    ZConsole("Arr", arr);
  };

  const onBookingSubmit = async () => {
    if (Number(num) > 0) {
      if (Number(num) <= mTR_edit_item.AvailableStock) {
        MTR_Update();
      } else {
        ZCommon.ShowSnack(
          "Booking quantity cannot be more than current stock."
        );
      }
    } else {
      ZCommon.ShowSnack("Add minimum requested quantity !");
    }
  };

  const MTR_Update = () => {
    /* 
        Navigate to back
        setMTRList 
        Updated Ele
        Find Ele
        duplecate MTR List
        */

    const arr = arrList.map((item) =>
      item.Id === mTR_edit_item.Id
        ? {
            ...item,
            ReqQty: num,
            NetAmount: Number(item.Rate) * Number(num),
          }
        : item
    );
    ZCommon.ShowSnack("Updated");

    dispatch(setMTRList(arr));
    props.navigation.pop();
  };

  useEffect(() => {
    PageData();
  }, []);

  return (
    <View
      style={{
        backgroundColor: colors.pagebackground,
        flex: 1,
      }}
    >
      <ScrollView>
        <View style={{ paddingHorizontal: 10, paddingVertical: 10 }}>
          <ZFormField
            label={"Store"}
            mandatory={false}
            valueField={<MTR_Items Item_value={mTR_edit_item.ToStore} />}
          />

          <ZFormField
            label={"Item Category"}
            mandatory={false}
            valueField={<MTR_Items Item_value={mTR_edit_item.ToStore} />}
          />

          <ZFormField
            label={"Item Sub Category"}
            mandatory={false}
            valueField={<MTR_Items Item_value={mTR_edit_item.ToStore} />}
          />

          <ZFormField
            label={"Item Name"}
            mandatory={false}
            valueField={<MTR_Items Item_value={mTR_edit_item.ToStore} />}
          />

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginVertical: 10,
            }}
          >
            <ZText style={{ fontSize: 16, fontWeight: "bold" }}>
              Booking Quantity{" "}
              <ZText style={{ fontSize: 16, fontWeight: "bold", color: "red" }}>
                *
              </ZText>
            </ZText>
            <ZText style={{ fontSize: 12 }}>
              Current Stock: {Number(mTR_edit_item.AvailableStock)}
            </ZText>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "flex-end",
              marginVertical: 10,
            }}
          >
            <TextInput
              keyboardType="number-pad"
              maxLength={5}
              placeholder="0"
              placeholderTextColor={"gray"}
              onChangeText={(txt) => setNum(txt)}
              value={num}
              style={{
                borderWidth: 1,
                width: "30%",
                textAlign: "center",
                borderColor: colors.borderclr,
                fontFamily: Config.font.regular,
                paddingHorizontal: 15,
                paddingVertical: 7,
                borderRadius: 5,
                backgroundColor: colors.textbackgroundclr,
                color: colors.black,
              }}
            ></TextInput>

            {/*   <ZAppButton
                            style={{ width: '20%' }}
                            caption={'+ Add'}
                            onPress={() => Validation()}
                        /> */}
          </View>

          {Number(num) <= Number(mTR_edit_item.AvailableStock) ? null : (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#FFEBEE",
                paddingVertical: 5,
                marginVertical: 10,
                borderRadius: 20,
                paddingHorizontal: 10,
              }}
            >
              <Ionicons
                name="information-circle-outline"
                size={15}
                color={"#B71C1C"}
              />
              <ZText
                style={{ fontSize: 10, color: "#B71C1C", paddingLeft: 10 }}
              >
                Booking quantity cannot be more than current stock.
              </ZText>
            </View>
          )}
        </View>
      </ScrollView>

      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <View
        style={{
          paddingHorizontal: 10,
          flexDirection: "row",
          marginVertical: 10,
        }}
      >
        <TouchableOpacity
          onPress={() => {
            props.navigation.pop();
          }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.button,
            paddingHorizontal: 10,
            paddingVertical: 10,
            borderRadius: 5,
            flex: 1,
          }}
        >
          <ZText style={{ marginLeft: 10, color: colors.white }}>Cancel</ZText>
        </TouchableOpacity>
        <View style={{ width: 2 }} />
        <TouchableOpacity
          onPress={() => {
            onBookingSubmit();
          }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.button,
            paddingHorizontal: 10,
            paddingVertical: 10,
            borderRadius: 5,
            marginLeft: 10,
            flex: 1,
          }}
        >
          <ZText style={{ marginLeft: 10, color: colors.white }}>Update</ZText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  rateLable: {
    color: colors.txtColor,
    marginTop: 3,
    fontSize: 12,
  },
  rateValue: {
    fontSize: 12,
    color: colors.black,
    marginTop: 3,
  },
  placeholderStyles: {
    color: "#A9AFB3",
    fontSize: 13,
  },
  dropdown: {
    height: 45,
    borderWidth: 1,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginTop: 10,
    borderColor: "lightgray",
    marginHorizontal: 15,
    marginVertical: 10,
    backgroundColor: "#ECEFF1",
  },
  itemStly: {
    flexDirection: "row",
    //marginVertical: 5,
    borderColor: "silver",
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: "red",
    paddingVertical: 5,
  },
});
