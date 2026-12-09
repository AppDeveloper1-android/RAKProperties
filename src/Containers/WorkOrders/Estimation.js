import React, { useState, useEffect, useLayoutEffect } from "react";
import { View, FlatList } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { apiGetMaterialBookingListByWOId } from "@/Services/getDBData";
import { ZText } from "@/Components/zComps";
import { colors } from "@/Config";
import { SeperatorLine } from "@/Components/appComps";
import { Provider, Portal } from "react-native-paper";
import { ZCommon, ZConsole } from "@/Services/zFunctions";
import { useSelector } from "react-redux";
import { fetchLocalWOMeta1 } from "../offlineBox";

export default Estimation = (props) => {
  const { offline } = useSelector((state) => state.global);

  const { WOcount } = props.route.params;
  const { work_order_item } = props.route.params;
  /* Work Order Estimation  */
  const [count, setCount] = useState(WOcount);

  const [rawData, setRawData] = useState([]);

  useLayoutEffect(() => {
    props.navigation.setOptions({
      headerTitle: "Estimation " + "(" + count + ")",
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
        // VoucherId 99 or 80 for estimation
        var booking_filtered = arr.filter((ele) => {
          return ele.VoucherId === "80" || ele.VoucherId === "99";
        });

        ZConsole("offline Estimation Length ", booking_filtered.length);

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

        ZConsole("Estimation loading from offline");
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
            return ele.VoucherId === "80";
          });

          ZConsole("Estimation Length ", booking_filtered.length);

          booking_filtered = booking_filtered.map((ele) => {
            const valueToRemove = ".00";
            const Qty = ele.Qty.replace(valueToRemove, "");
            const QtyIssued = ele.QtyIssued.replace(valueToRemove, "");
            const Color = "#E65100";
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

          ZConsole("Estimation Array ", JSON.stringify(booking_filtered));
        }
      }
    }
    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadMateralBooking();
  };

  useEffect(() => {
    PageData();
  }, []);

  const arrayBookMaterial = [
    {
      issue: "Item Cost From Central Store",
      date: "02 Nov 2022",
      service:
        "Plumbing- Water Heater Supply and installation- Water Heater 50Ltr- Horizontal",
      lump: "2.00 Lump sum",
      returnlump: "(Return 0.00 Lump sum)",
      issue2: "Return Issue",
      id: "1",
    },
    {
      issue: "Issue Return to Central Store",
      date: "02 Nov 2022",
      service:
        "Plumbing/Plumbing- Water Heater Supply and installation- Water Heater 50Ltr- Horizontal",
      lump: "2.00 Lump sum",
      returnlump: "",
      issue2: "",
      id: "",
    },
    {
      issue: "Item Cost From Central Store",
      date: "01 Nov 2022",
      service:
        "Air Conditioning- Replacement of AC thermostat- Honeywell Thermostat",
      lump: "5.00 Lump sum",
      returnlump: "(Return 2.00 Lump sum)",
      issue2: "Return Issue",
      id: "1",
    },
    {
      issue: "Issue Return to Central Store",
      date: "01 Nov 2022",
      service:
        "Air Conditioning- Replacement of AC thermostat- Honeywell Thermostat",
      lump: "5.00 Lump sum",
      returnlump: "",
      issue2: "",
      id: "",
    },
  ];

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
            <ZText style={{ color: item.BColor }}>
              Item {item.VoucherType} to {item.StoreName}
            </ZText>

            <SeperatorLine
              style={{ marginHorizontal: -25, marginVertical: 10 }}
            />
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingBottom: 10,
            }}
          >
            <Ionicons name="calendar-outline" size={15} color={colors.text2} />
            <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
              {item.voucherdate}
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
              <ZText style={{ fontSize: 13 }}>
                {item.Qty} {item.UnitName}
              </ZText>

              {/* <ZText style={{ fontSize: 13, color: 'silver' }}>
                (Returned {item.QtyIssued} {item.UnitName})
              </ZText> */}

              {/*   <ZText style={{ fontSize: 13, color: 'silver' }}>
                (Returned {item.QtyIssued} {item.UnitName})
              </ZText> */}
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <Provider>
      <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
        <FlatList
          data={rawData}
          renderItem={renderDetails}
          keyExtractor={(Item, index) => "" + index}
        />
      </View>
      <Portal></Portal>
    </Provider>
  );
};
