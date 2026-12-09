import React, { useState, useEffect, useLayoutEffect } from "react";
import { View, FlatList, TouchableOpacity } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import {
  apiGetMaterialBookingListByWOId,
  apiIssueReturn,
  apiGetNextVoucherCode,
} from "@/Services/getDBData";
import { ZText } from "@/Components/zComps";
import { colors } from "@/Config";
import { SeperatorLine, ZAppButton } from "@/Components/appComps";
import { Modal, Provider, Portal } from "react-native-paper";
import { ZCommon, ZConsole } from "@/Services/zFunctions";
import moment from "moment";
import { useSelector } from "react-redux";
import { fetchLocalWOMeta1 } from "../offlineBox";

var ZBMData = {};
let VDocDate;

const formatDate = moment().format("DD-MMM-yyyy");

export default BookMaterial = (props) => {
  const navigation = props.navigation;
  const { offline } = useSelector((state) => state.global);

  const { WOcount } = props.route.params;
  const { work_order_item } = props.route.params;
  /* Work Order Booked Material  */
  const [count, setCount] = useState(WOcount);

  const [rawData, setRawData] = useState([]);
  const [successModel, setSuccessModel] = useState(false);
  const [showReturn, setShowRetun] = useState(false);
  const [num, setNum] = useState(0);

  useLayoutEffect(() => {
    props.navigation.setOptions({
      headerTitle: "Booked Material " + "(" + count + ")",
      /*   headerLeft: () => (
        <TouchableOpacity
          onPress={() => {
            props.route.params.onSuccessBM(count);
            navigation.pop();
          }}
        >
          <Ionicons
            style={{ marginLeft: 10 }}
            name="arrow-back-sharp"
            size={25}
            color={"black"}
          />
        </TouchableOpacity>
      ), */
    });
  }, [props]);

  /* Work Order Material Booking for both Booking and Esitmation */
  const loadMateralBooking = async () => {
    if (offline) {
      ZCommon.ShowLoading(true);
      const arr = fetchLocalWOMeta1(
        "MaterialBookingList",
        "WorkOrderId",
        work_order_item.WOId
      );
      if (arr) {
        // VoucherId 30 or 40 for material booking
        var booking_filtered = arr.filter((ele) => {
          return ele.VoucherId === "30" || ele.VoucherId === "40";
        });

        ZConsole("offline material booking Length ", booking_filtered.length);

        if (booking_filtered.length) {
          booking_filtered = booking_filtered.map((ele) => {
            const valueToRemove = ".00";
            const Qty = ele.Qty.replace(valueToRemove, "");
            const QtyIssued = ele.QtyIssued.replace(valueToRemove, "");
            const Color = "#E65100";
            const subtract = Qty - QtyIssued;
            // ZConsole('offline subtract ', subtract)
            return {
              ...ele,
              BQty: Number(Qty),
              BQtyIssued: Number(QtyIssued),
              BColor: Color,
              BSubtract: subtract,
            };
          });

          setRawData(booking_filtered);
        }

        ZConsole("material bookin loading from offline");
      }

      ZCommon.ShowLoading(false);
      return;
    }
    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    ZConsole("calling Material Booking api");
    const response = await apiGetMaterialBookingListByWOId(params);

    if (response.Status === "1") {
      if (response && response.StockRequest) {
        if (response.StockRequest) {
          var stocks = response.StockRequest;

          let booking = [];

          var booking_filtered = stocks.filter((ele) => {
            return ele.VoucherId === "30" || ele.VoucherId === "40";
          });

          ZConsole("Booked Material Length ", booking_filtered.length);
          booking_filtered = booking_filtered.map((ele) => {
            const valueToRemove = ".00";
            const Qty = ele.Qty.replace(valueToRemove, "");
            const QtyIssued = ele.QtyIssued.replace(valueToRemove, "");
            const Color = ele.VoucherId === "30" ? "#0288D1" : "#E65100";
            const subtract = Qty - QtyIssued;
            ZConsole("subtract ", subtract);
            return {
              ...ele,
              BQty: Number(Qty),
              BQtyIssued: Number(QtyIssued),
              BColor: Color,
              BSubtract: subtract,
            };
          });
          setRawData(booking_filtered);
          ZConsole("Booked Material Array ", JSON.stringify(booking_filtered));

          setCount(booking_filtered.length);
        }
      }
    }
    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadMateralBooking();
    await LoadVocherNo();
    const dt = new Date();
    ZConsole("date", dt);
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      PageData();
    });
    return unsubscribe;
  }, [navigation]);

  const renderDetails = ({ item }) => {
    return (
      <View
        style={{
          backgroundColor: colors.mainBackground,
          marginVertical: 10,
          paddingVertical: 10,
        }}
      >
        <View
          style={{
            paddingVertical: 1,
            borderWidth: 1,
            borderColor: colors.borderclr,
            borderRadius: 5,
            marginHorizontal: 15,
            paddingHorizontal: 15,
          }}
        >
          <View
            style={{
              paddingVertical: 10,
              paddingHorizontal: 10,
              backgroundColor: colors.mainBackground,
            }}
          >
            {item.VoucherId === "30" ? (
              <ZText style={{ color: item.BColor }}>
                Item {item.VoucherType} from {item.StoreName}
              </ZText>
            ) : (
              <ZText style={{ color: item.BColor }}>
                Item {item.VoucherType} to {item.StoreName}
              </ZText>
            )}

            <SeperatorLine
              style={{ marginHorizontal: -25, marginVertical: 10 }}
            />
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingBottom: 10,
              }}
            >
              <Ionicons
                name="calendar-outline"
                size={15}
                color={colors.text2}
              />
              <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
                {item.voucherdate}
              </ZText>
            </View>
            <ZText style={{ fontSize: 12, paddingBottom: 10 }}>
              {item.voucherno}
            </ZText>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 10,
            }}
          >
            <Ionicons name="file-tray-outline" size={15} color={colors.text2} />
            <ZText style={{ fontSize: 13, paddingLeft: 10 }}>
              {item.ItemName}
            </ZText>
          </View>
          <View style={{ flexDirection: "row", paddingVertical: 10 }}>
            <Ionicons
              style={{ marginTop: 2 }}
              name="file-tray-outline"
              size={15}
              color={colors.text2}
            />
            <View style={{ paddingLeft: 10 }}>
              {item.VoucherId === "30" ? (
                <ZText style={{ fontSize: 13 }}>
                  {item.Qty} {item.UnitName}
                </ZText>
              ) : (
                <ZText style={{ fontSize: 13 }}>
                  {item.QtyIssueReturn}/{item.Qty} {item.UnitName}
                </ZText>
              )}
              {item.VoucherId === "30" ? (
                <ZText style={{ fontSize: 13, color: "silver" }}>
                  (Returned {item.QtyIssued} {item.UnitName})
                </ZText>
              ) : null}

              {/*   <ZText style={{ fontSize: 13, color: 'silver' }}>
                (Returned {item.QtyIssued} {item.UnitName})
              </ZText> */}
            </View>
          </View>

          {item.VoucherId === "30" ? (
            item.BSubtract > 0 ? (
              <>
                <SeperatorLine
                  style={{ marginHorizontal: -15, marginBottom: 10 }}
                />
                <TouchableOpacity
                  disabled={work_order_item.isEnableWO}
                  onPress={() => {
                    if (offline) {
                      ZCommon.ShowSnack(
                        "Unable to return issue in offline mode"
                      );
                    } else {
                      ZBMData = item;
                      setShowRetun(true);
                    }
                  }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingBottom: 15,
                    opacity: work_order_item.isEnableWO ? 0.5 : 1,
                  }}
                >
                  <ZText
                    style={{
                      fontWeight: "bold",
                      fontSize: 13,
                      color: colors.button,
                    }}
                  >
                    Issue Return
                  </ZText>
                  <Ionicons
                    name="chevron-forward-outline"
                    size={18}
                    color={colors.button}
                  />
                </TouchableOpacity>
              </>
            ) : null
          ) : null}
        </View>
      </View>
    );
  };

  const UpdateMaterialBooking = (cnt) => {
    ZConsole("Material Count ", cnt);
  };

  const incNum = () => {
    // if (num < 10) {
    setNum(num + 1);
    //  } else {
    //    alert('Value should not be greater than 10')
    //  }
  };

  const decNum = () => {
    if (num > 0) {
      setNum(num - 1);
    } else {
      alert("Value Should not be less than 0");
    }
  };

  /*  strWoId = model.getWokOrderId();
                        strId = model.getId();

                        S_Quantity = model.getQuantity();
                        S_ItemId = model.getItemId();
                        S_VoucherDate = model.getVoucherDate();
                        S_VoucherNo = model.getVoucherNo();
                        S_ItemUnitId = model.getItemUnitId();
                        S_StoreId = model.getStoreId();
                        S_StoreName = model.getStoreName();
                        S_ItemName = model.getItemName();
                        S_CategoryName = model.getCategoryName();
 */
  const onSubmit = () => {
    if (Number(num) > 0) {
      if (Number(num) <= ZBMData.BQty) {
        //ZConsole('Success')

        setShowRetun(false);
        loadIssueReturn();
      } else {
        ZCommon.ShowSnack(
          "Return Quantity should not exceed than Booked Quantity"
        );
      }
    } else {
      ZCommon.ShowSnack("Current return quantity less than booked quantity.");
    }
  };
  /* {
  "Error": null,
  "IssueReturnResult": {
    "Id": "20064",
    "ResponseStatus": "Success",
    "Status": "true"
  },
  "Message": "Success",
  "Status": "1"
} */
  const LoadVocherNo = async () => {
    const params = {};
    ZConsole("calling Material Transfer Request api");
    const response = await apiGetNextVoucherCode(params);

    ZConsole("apiMBDocDetailsAPI ", JSON.stringify(response));
    if (response && response.Message === "Success") {
      VDocDate = response.NextVoucherCodes[0]?.NextVoucherCode[0].Id;
    }
  };

  const loadIssueReturn = async () => {
    ZCommon.ShowLoading(true);

    const params = {
      WorkOrderId: work_order_item.WOId,
      Quantity: ZBMData.BQty,
      DocDate: moment().format("DD-MMM-yyyy"),
      DocNo: VDocDate,
      Unit: ZBMData.ItemUnitId,
      StoreId: ZBMData.storeid,
      Lineno: "1",
      ItemId: ZBMData.ItemId,
      ReturnId: ZBMData.Id,
      QtyIssued: num,
    };
    ZConsole("params ", params);
    ZConsole("calling Issue Return api");
    const response = await apiIssueReturn(params);
    //ZConsole('Res ', JSON.stringify(response))
    if (response && response.Status === "1") {
      setSuccessModel(!successModel);
    }

    ZCommon.ShowLoading(false);
  };

  /* Work Order Material Booking for both Booking and Esitmation */
  const ReloadMateralBooking = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    ZConsole("calling Material Booking api");
    const response = await apiGetMaterialBookingListByWOId(params);

    if (response.Status === "1") {
      if (response && response.StockRequest) {
        if (response.StockRequest) {
          var stocks = response.StockRequest;

          let booking = [];

          var booking_filtered = stocks.filter((ele) => {
            return ele.VoucherId === "30" || ele.VoucherId === "40";
          });

          ZConsole("Booked Material Length ", booking_filtered.length);
          booking_filtered = booking_filtered.map((ele) => {
            const valueToRemove = ".00";
            const Qty = ele.Qty.replace(valueToRemove, "");
            const QtyIssued = ele.QtyIssued.replace(valueToRemove, "");
            const Color = ele.VoucherId === "30" ? "#0288D1" : "#E65100";
            const subtract = Qty - QtyIssued;
            ZConsole("subtract ", subtract);
            return {
              ...ele,
              BQty: Number(Qty),
              BQtyIssued: Number(QtyIssued),
              BColor: Color,
              BSubtract: subtract,
            };
          });
          setRawData(booking_filtered);
          ZConsole("Booked Material Array ", JSON.stringify(booking_filtered));

          //   props.route.params.onSuccessBM(booking_filtered.length)
          props.route.params.onSuccessBM(booking_filtered.length);
          // navigation.pop();
          props.navigation.setOptions({
            headerTitle:
              "Booked Material " + "(" + booking_filtered.length + ")",
            /*   headerLeft: () => (
              <TouchableOpacity
                onPress={() => {
                  props.route.params.onSuccessBM(booking_filtered.length);
                  navigation.pop();
                }}
              >
                <Ionicons
                  style={{ marginLeft: 10 }}
                  name="arrow-back-sharp"
                  size={25}
                  color={"black"}
                />
              </TouchableOpacity>
            ),  */
          });
        }
      }
    }
    ZCommon.ShowLoading(false);
  };

  return (
    <Provider>
      <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
        <FlatList
          data={rawData}
          renderItem={renderDetails}
          keyExtractor={(item, index) => item.Id + "" + index}
        />
        {/*   <SeperatorLine />
        <ZAppButton
          style={{ marginHorizontal: 15, marginVertical: 10 }}
          caption={'Book New Material'}
          onPress={() => {
            if (offline) {
              ZCommon.ShowSnack('Unable to do new booking in offline mode')
            } else {
              props.navigation.navigate('NewMaterialBooking', {
                work_order_item: work_order_item,
                VoucherTypeId: '30',
              })
            }
          }}
        /> */}
      </View>
      <Portal>
        <Modal style={{ justifyContent: "flex-end" }} visible={showReturn}>
          <TouchableOpacity
            style={{
              alignItems: "flex-end",
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setShowRetun(!showReturn)}
          >
            <Ionicons name="close-circle" size={25} color={"white"} />
          </TouchableOpacity>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              // paddingHorizontal: 15,
              borderTopRightRadius: 20,
              borderTopLeftRadius: 20,
            }}
          >
            <ZText
              style={{ fontSize: 18, fontWeight: "bold", paddingLeft: 15 }}
            >
              Issue Return
            </ZText>
            <View
              style={{
                backgroundColor: "#F4F8FB",
                paddingHorizontal: 15,
                paddingVertical: 20,
                marginHorizontal: 10,
                marginVertical: 10,
                borderRadius: 5,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="calendar-outline" size={15} color={"gray"} />
                  <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
                    {ZBMData.voucherdate}
                  </ZText>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="document-outline" size={15} color={"gray"} />
                  <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
                    {ZBMData.voucherno}
                  </ZText>
                </View>
              </View>
              <SeperatorLine style={{ marginVertical: 10 }} />
              <ZText style={{ fontSize: 12, color: "silver" }}>
                Item Category
              </ZText>
              <ZText style={{ fontSize: 12 }}>{ZBMData.CategoryName}</ZText>
              <SeperatorLine style={{ marginVertical: 10 }} />
              <ZText style={{ fontSize: 12, color: "silver" }}>Item Name</ZText>
              <ZText style={{ fontSize: 12 }}>{ZBMData.ItemName}</ZText>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 15,
              }}
            >
              <ZText style={{ fontSize: 16, fontWeight: "bold" }}>
                Return Quantity
              </ZText>
              <ZText style={{ fontSize: 12 }}>
                Booked Quantity: {ZBMData.BQty}
              </ZText>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-evenly",
                marginVertical: 10,
              }}
            >
              <TouchableOpacity
                style={{
                  borderWidth: 1,
                  borderColor: colors.borderclr,
                  paddingHorizontal: 10,
                  paddingVertical: 10,
                  borderRadius: 5,
                }}
                onPress={decNum}
              >
                <Ionicons
                  name="remove-outline"
                  size={10}
                  color={colors.button}
                />
              </TouchableOpacity>
              <ZText
                style={{
                  borderWidth: 1,
                  borderColor: colors.borderclr,
                  paddingHorizontal: 15,
                  paddingVertical: 7,
                  borderRadius: 5,
                  backgroundColor: colors.textbackgroundclr,
                }}
              >
                {num}
              </ZText>
              <TouchableOpacity
                disabled={ZBMData.BQty <= Number(num) ? true : false}
                style={{
                  borderWidth: 1,
                  borderColor: colors.borderclr,
                  paddingHorizontal: 10,
                  paddingVertical: 10,
                  borderRadius: 5,
                  // backgroundColor: ZBMData.BQty <= Number(num) ?  : false
                }}
                onPress={incNum}
              >
                <Ionicons name="add-outline" size={10} color={colors.button} />
              </TouchableOpacity>
            </View>
            <SeperatorLine />
            <ZAppButton
              style={{ marginHorizontal: 15, marginVertical: 10 }}
              caption={"Submit"}
              /*  onPress={() => props.navigation.navigate('')} */
              onPress={() => onSubmit()}
            />
          </View>
        </Modal>

        <Modal style={{ justifyContent: "center" }} visible={successModel}>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              paddingHorizontal: 15,
              borderRadius: 20,
              // borderTopLeftRadius: 20,
              marginHorizontal: 10,
            }}
          >
            <ZText style={{ fontSize: 18, fontWeight: "bold" }}>
              Issue Return Saved Successfully
            </ZText>
            <View style={{ alignItems: "center", marginVertical: 10 }}>
              <ZAppButton
                style={{ width: "40%" }}
                caption={"Ok"}
                onPress={() => {
                  setSuccessModel(!successModel), ReloadMateralBooking();
                }}
              />
            </View>
          </View>
        </Modal>
      </Portal>
    </Provider>
  );
};
