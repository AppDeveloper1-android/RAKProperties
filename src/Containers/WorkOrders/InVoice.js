import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from "react-native";
import { Modal, Provider, Portal } from "react-native-paper";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZFormField, ZAppButton } from "@/Components/appComps";
import { Dropdown } from "react-native-element-dropdown";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import moment from "moment";
import {
  apiGetInvoicelistbycustomer,
  apiGetCustomerContractbyunit,
  apiPaymentType,
  apiReceiptMaster,
  apiReceiptSettlement,
  apiPaymentLinkTransaction,
  apiPaymentLinkTransactionInvoice,
} from "@/Services/getDBData";
import { colors, Config } from "@/Config";
import { ZText } from "@/Components/zComps";
import { ZConsole, ZCommon, isNullOrEmpty } from "@/Services/zFunctions";
import { useSelector } from "react-redux";
let Total = 0;
let email, mob;
export default InVoice = (props) => {
  const { offline } = useSelector((state) => state.global);
  const { work_order_item } = props.route.params;
  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState({});
  const insets = useSafeAreaInsets();
  const [invoice, setInvoice] = useState([]);

  const [showCollection, setShowCollection] = useState(false);
  const [showPaymentLink, setShowPaymentLink] = useState(false);

  const [CollectionType, setCollectionType] = useState(false);
  /* Remarks */
  const [completeRemarks, setCompleteRemarks] = useState("");
  const [chequeNo, setchequeNo] = useState("");
  const [chequeDate, setchequeDate] = useState("");
  const [bankName, setbankName] = useState("");

  const [paymentType, setPaymentType] = useState([]);
  const [selectPType, setSelectPType] = useState("");

  const [totalInvoice, setTotalInvoice] = useState("");
  const [InvoiceNo, setInvoiceNo] = useState("");
  const [invoiceDetails, setinvoiceDetails] = useState("");

  const loadInvoice = async () => {
    setInvoice([]);
    ZCommon.ShowLoading(true);

    const params = {
      ClientId: work_order_item.ClientId,
      ClientContractId: work_order_item.ClientContractId,
      WorkOrderId: work_order_item.WOId,
    };

    const response = await apiGetInvoicelistbycustomer(params);
    if (
      response &&
      response?.Status === "1" &&
      response?.CustomerInvoiceDetail?.length
    ) {
      const arr = response?.CustomerInvoiceDetail;
      if (arr) {
        setInvoice(arr);
      }
    }

    //{"CustomerInvoiceDetail":null,"Error":null,"Message":"No Invoices Available","Status":"0"}

    //ZCommon.ShowLoading(false)

    await loadContract(work_order_item.BaseUnitId);
  };

  const loadContract = async (BId) => {
    const params = {
      UnitId: BId,
    };
    const response = await apiGetCustomerContractbyunit(params);
    if (response && response.Message === "Success") {
      const arr = response.CustomerContracts[0]?.CustomerContract;

      if (arr) {
        setContract(arr);
        for (let i = 0; i < arr.length; i++) {
          if (arr[i].Balancecallout === work_order_item.Balancecallout) {
            setSelectContract(arr[i]);
          }
        }
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };

  /* {
  "Error": null,
  "GetPaymentType": [
    {
      "Id": "10",
      "PaymentMode": "Cash"
    },
    {
      "Id": "20",
      "PaymentMode": "Cheque"
    }
  ],
  "Message": "Success",
  "Status": "1"
} */
  const loadPaymentType = async () => {
    const response = await apiPaymentType();

    if (response && response.Message === "Success") {
      const arr = response?.GetPaymentType;
      if (arr) {
        setPaymentType(arr);
      }
    }
  };

  const ZInvoice = (props) => {
    return (
      <View style={{}}>
        <ZText
          style={{
            color: "silver",
            fontSize: 16,
            fontWeight: "500",
            paddingVertical: 10,
          }}
        >
          {props.label}
        </ZText>
        <ZText
          bold
          style={{
            fontSize: 16,
          }}
        >
          {props.value}
        </ZText>
      </View>
    );
  };

  const ZInvoiceRow = (props) => {
    return (
      <View
        style={{
          flexDirection: "row",
          paddingVertical: 10,
          // justifyContent: 'center',
          alignItems: "center",
        }}
      >
        <ZText
          style={{
            color: "silver",
            fontSize: 16,
            fontWeight: "500",
            marginRight: 10,
          }}
        >
          {props.label}
        </ZText>
        <ZText
          bold
          style={{
            fontSize: 16,
          }}
        >
          {props.value}
        </ZText>
      </View>
    );
  };

  const updateObject = (id, updatedObject) => {
    var amount = "";
    var invoiceNos = "";
    var inoviceDetails = "";
    let totalCount = 0;
    email = "";
    mob = "";
    const updateArray = invoice.map((item) => {
      if (item.Id === id) {
        return { ...item, ...updatedObject };
      }
      return item;
    });

    for (let i = 0; i < updateArray.length; i++) {
      email = updateArray[0].Email;
      mob = updateArray[0].MobileNumber;

      if (updateArray[i].DeleteFlag === "true") {
        totalCount = totalCount + 1;
        if (amount === "") {
          amount = Number(updateArray[i].Amount);
        } else {
          amount = Number(amount) + Number(updateArray[i].Amount);
        }
        if (invoiceNos === "") {
          invoiceNos = " * " + updateArray[i].InvoiceNo + "\n";
        } else {
          invoiceNos = invoiceNos + " * " + updateArray[i].InvoiceNo + "\n";
        }
        if (inoviceDetails === "") {
          inoviceDetails = " * " + updateArray[i].Details + "\n";
        } else {
          inoviceDetails =
            inoviceDetails + " * " + updateArray[i].Details + "\n";
        }
      }
    }

    ZConsole("Total Amount ", amount);
    ZConsole("Invoice No ", invoiceNos);
    ZConsole("Invoice Details", inoviceDetails);
    ZConsole("totalCount", totalCount);

    Total = totalCount;
    setTotalInvoice(amount);
    setInvoiceNo(invoiceNos);
    setinvoiceDetails(inoviceDetails);
    setInvoice(updateArray);
  };

  const renderInovice = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          item.DeleteFlag === "true"
            ? updateObject(item.Id, { DeleteFlag: "false" })
            : updateObject(item.Id, { DeleteFlag: "true" });
        }}
        style={{
          marginTop: 10,
          paddingHorizontal: 15,
          paddingVertical: 15,
          // flexDirection: 'row',
          //  justifyContent: 'space-between',
          borderWidth: 0.5,
          borderColor: "silver",
          borderRadius: 5,
        }}
      >
        <View style={{ flexDirection: "row" }}>
          <View style={{ flex: 0.2 }}>
            <Ionicons
              style={{}}
              name={
                item.DeleteFlag === "true"
                  ? "checkmark-circle"
                  : "radio-button-off-outline"
              }
              size={20}
              color={item.DeleteFlag === "true" ? colors.button : colors.black}
            />
          </View>
          <View style={{ flex: 1 }}>
            <View>
              <View style={{ flexDirection: "row" }}>
                <ZText style={{ fontSize: 15, fontWeight: "600", flex: 1 }}>
                  {item.InvoiceNo}
                </ZText>
                <ZText style={{ fontSize: 12 }}>{item.InvoiceDate}</ZText>
              </View>

              <View style={{ flexDirection: "row" }}>
                <ZText
                  color2="t2"
                  style={{
                    fontSize: 12,
                    flex: 1,
                    // color: 'gray'
                  }}
                >
                  {item.Details}
                </ZText>
                <ZText
                  color2="t2"
                  style={{
                    fontSize: 12,
                  }}
                >
                  {item.Amount}
                </ZText>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const Vaildation = (from) => {
    if (selectContract.length === 0) {
      ZCommon.ShowSnack("Please select one Customer");
      return;
    }
    if (totalInvoice.length === 0) {
      ZCommon.ShowSnack("Please insert one Amount");
      return;
    }

    if (from === "1") {
      setShowCollection(true);
    } else {
      setShowPaymentLink(true);
    }
  };

  const VaildationCollection = async () => {
    var count = 0;
    /*  if(CollectionType){
      if (selectPType.length === 0) {
        ZCommon.ShowSnack('Please select the appropriate Payment Type')
        return
      }
      
    }else{
      if (selectPType.length === 0) {
        ZCommon.ShowSnack('Please select the appropriate Payment Type')
        return
      }
    }
 */

    if (selectPType.length === 0) {
      ZCommon.ShowSnack("Please select the appropriate Payment Type");
      return;
    }

    if (completeRemarks.length === 0) {
      ZCommon.ShowSnack("Please enter the remarks");
      return;
    }

    ZCommon.ShowLoading(true);
    let ReceiptId = "";
    const params = {
      ClientId: work_order_item.ClientId,
      PaymentMode: selectPType.Id,
      Amount: totalInvoice,
      IMEI: "0",
      ChequeDate: moment().format("yyyy-MM-DD"),
      ChequeNo: "0",
      Bank: "0",
      Remarks: !isNullOrEmpty(completeRemarks)
        ? completeRemarks.replace(/\n/g, " ")
        : completeRemarks,
      WorkOrderId: work_order_item.WOId,
      StatusId: work_order_item.StatusId,
      IsCreditAvailable: work_order_item.IsCreditAvailable,
      IsCreditHold: work_order_item.IsCreditHold,
      OrderRef: "Tech_" + Math.floor(Math.random() * 100) + 1,
      TransactionRefNo: "",
    };

    ZConsole("Receipt Params ", params);
    const response = await apiReceiptMaster(params);

    ZConsole("Receipt response ", response);
    if (response && response?.Expense?.ResponseStatus === "Success") {
      ReceiptId = response.Expense?.Id;
      await ReceiptSettlement(ReceiptId);
    }
  };

  /* {
  "Error": null,
  "Expense": {
    "ReceiptSettlement": [
      {
        "Id": "11",
        "Receiptno": "REC/2023/PR/1000015"
      }
    ]
  },
  "Message": "Success",
  "Status": "1"
} */
  const ReceiptSettlement = async (Ids) => {
    var set_count = 0;
    for (let i = 0; i < invoice.length; i++) {
      if (invoice[i].DeleteFlag === "true") {
        set_count = set_count + 1;

        const params_settlement = {
          Id: Ids,
          Amount: invoice[i].Amount,
          Invoiceno: invoice[i].InvoiceNo,
          InvoiceId: invoice[i].Id,
          LineNo: set_count,
        };

        ZConsole("Settlement Params ", params_settlement);

        const respSettlement = await apiReceiptSettlement(params_settlement);
        if (
          respSettlement &&
          respSettlement?.Expense?.ReceiptSettlement?.length
        ) {
          if (Total === set_count) {
            const Receiptno =
              respSettlement?.Expense?.ReceiptSettlement[0].Receiptno;

            var msg = "Receipt No " + Receiptno + " generated successfully.";
            ZCommon.ShowSnack(msg);
            setShowCollection(!showCollection);
            setSelectPType("");
            setCompleteRemarks("");

            await reloadInvoice(work_order_item.ClientContractId);
          }
        }

        ZConsole("Settlement ", respSettlement);
      }
    }

    ZCommon.ShowLoading(false);
  };

  const Is_Email_MOb_Payment_Link = async (fromType) => {
    ZCommon.ShowLoading(true);
    const params = {
      Amount: totalInvoice,
      clientid: work_order_item.ClientContractId,
      SendInfo: fromType === 1 ? "Email" : "Mobile",
      Sendby: fromType === 1 ? email : mob,
      RequestDate: moment().format("yyyy-MM-DD"),
    };

    ZConsole("Payment Link ", params);
    //{"Error": null, "Id": "2", "Message": "", "Status": "1"}
    const response = await apiPaymentLinkTransaction(params);
    if (response && response?.Status === "1") {
      var ID = response?.Id;
      Payment_Link(ID);
    }
    //   ZConsole('Payment Link response ', response)
  };

  const Payment_Link = async (Ids) => {
    var set_count = 0;
    for (let i = 0; i < invoice.length; i++) {
      if (invoice[i].DeleteFlag === "true") {
        set_count = set_count + 1;

        const params = {
          Amount: invoice[i].Amount,
          InvoiceId: invoice[i].Id,
          PaymentId: Ids,
        };

        ZConsole("Payment_Link ", params);
        //    {"Error": null, "InsertedId": "1", "Message": "", "Status": "1"}
        const response = await apiPaymentLinkTransactionInvoice(params);
        ZConsole("Payment_Link ", response);
        if (response && response?.Status === "1") {
          if (Total === set_count) {
            ZCommon.ShowSnack("Successfully Updated");
            setShowPaymentLink(!showPaymentLink);
            await reloadInvoice(work_order_item.ClientContractId);
          }
        }
      }
    }

    ZCommon.ShowLoading(false);
  };

  const reloadInvoice = async (ClientContractId) => {
    setInvoice([]);
    ZCommon.ShowLoading(true);

    const params = {
      ClientId: work_order_item.ClientId,
      ClientContractId: ClientContractId,
      WorkOrderId: work_order_item.WOId,
    };

    const response = await apiGetInvoicelistbycustomer(params);
    if (
      response &&
      response?.Status === "1" &&
      response?.CustomerInvoiceDetail?.length
    ) {
      const arr = response?.CustomerInvoiceDetail;
      if (arr) {
        setInvoice(arr);
      }
    }

    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadInvoice();
    await loadPaymentType();
  };

  useEffect(() => {
    PageData();
  }, []);

  return (
    <Provider>
      <View style={{ paddingHorizontal: 15 }}>
        <View style={{ marginBottom: 10 }}>
          <ZText
            style={{
              color: "silver",
              fontSize: 16,
              fontWeight: "500",
              paddingVertical: 10,
            }}
          >
            Customer
          </ZText>
          <ZText
            bold
            style={{
              fontSize: 16,
            }}
          >
            {work_order_item.ClientName}
          </ZText>
        </View>
        <ZFormField
          label={"Contract"}
          mandatory={true}
          valueField={
            <Dropdown
              selectedTextStyle={{ color: colors.black }}
              style={styles.dropdown}
              search
              data={contract}
              labelField="ContractName"
              searchField="ContractName"
              valueField="Id"
              placeholder={"Select Contract"}
              placeholderStyle={styles.placeholderStyles}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              value={selectContract.Id}
              onChange={(item) => {
                ZConsole(item);

                reloadInvoice(item.Id);
              }}
            />
          }
        />
      </View>
      <ScrollView
        style={{
          flexGrow: 1,
          backgroundColor: colors.pagebackground,
          marginBottom: 10,
        }}
      >
        <View
          style={{ backgroundColor: "#ecf0f1", flex: 1, paddingHorizontal: 15 }}
        >
          <FlatList
            data={invoice}
            renderItem={renderInovice}
            keyExtractor={(item, index) => " " + index}
          />
        </View>
      </ScrollView>
      <View
        style={{
          height: 1,
          backgroundColor: "lightgray",
        }}
      />
      <View style={{ paddingBottom: insets.bottom }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "white",
            paddingVertical: 10,
            paddingHorizontal: 10,
          }}
        >
          <View
            style={{
              flex: 0.5,
              alignItems: "center",
              justifyContent: "flex-start",
            }}
          >
            <ZText
              bold
              style={{
                fontSize: 18,
              }}
            >
              {totalInvoice ? "AED " + totalInvoice : "AED 0"}
            </ZText>
          </View>
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignContent: "center",
              justifyContent: "flex-end",
            }}
          >
            <TouchableOpacity
              onPress={() => Vaildation("2")}
              style={{
                backgroundColor: colors.button,
                paddingVertical: 10,
                paddingHorizontal: 15,
                borderRadius: 5,
                elevation: 1,
                alignItems: "center",
              }}
            >
              <ZText style={{ color: "white", fontSize: 13 }}>
                Payment Link
              </ZText>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => Vaildation("1")}
              style={{
                backgroundColor: colors.button,
                paddingVertical: 10,
                paddingHorizontal: 15,
                borderRadius: 5,
                elevation: 1,
                alignItems: "center",
                marginLeft: 10,
              }}
            >
              <ZText style={{ color: "white", fontSize: 13 }}>
                Cash Payment
              </ZText>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <Portal>
        <Modal style={{ justifyContent: "flex-end" }} visible={showCollection}>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              paddingHorizontal: 15,
              //marginHorizontal: 10,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
            }}
          >
            <View style={{ flexDirection: "row" }}>
              <ZText
                style={{
                  //  marginTop: 10,
                  fontWeight: "bold",
                  fontSize: 18,
                  flex: 1,
                }}
              >
                Cash Collection
              </ZText>

              <TouchableOpacity
                style={{
                  alignItems: "flex-end",
                  //  marginBottom: 15,
                  //  marginRight: 15,
                }}
                onPress={() => {
                  setShowCollection(!showCollection);
                }}
              >
                <Ionicons name="close-circle" size={25} color={colors.button} />
              </TouchableOpacity>
            </View>

            <ZInvoice label={"Receipt To"} value={work_order_item.ReceiptTo} />
            <ZInvoice label={"Receipt Description"} value={invoiceDetails} />

            <ZInvoice label={"Amount"} value={totalInvoice} />
            <ZInvoice
              label={"Collected By"}
              value={
                work_order_item.AssignedToName +
                " " +
                moment().format("DD MMM yyyy")
              }
            />

            {CollectionType ? (
              <>
                <TextInput
                  textAlignVertical="top"
                  placeholder={"Write Cheque Number"}
                  placeholderTextColor={"gray"}
                  //multiline={true}
                  numberOfLines={1}
                  onChangeText={setchequeNo}
                  value={chequeNo}
                  style={{
                    //  marginBottom: 10,
                    marginTop: 15,
                    paddingHorizontal: 8,
                    borderWidth: 0.5,
                    borderColor: "silver",
                    borderRadius: 5,
                    color: colors.black,
                    backgroundColor: colors.textbackgroundclr,
                    height: 40,
                    fontFamily: Config.font.regular,
                  }}
                />

                <TextInput
                  textAlignVertical="top"
                  placeholder={"Write Bank Name"}
                  placeholderTextColor={"gray"}
                  //multiline={true}
                  numberOfLines={1}
                  onChangeText={setbankName}
                  value={bankName}
                  style={{
                    //  marginBottom: 10,
                    marginTop: 15,
                    paddingHorizontal: 8,
                    borderWidth: 0.5,
                    borderColor: "silver",
                    borderRadius: 5,
                    color: colors.black,
                    backgroundColor: colors.textbackgroundclr,
                    height: 40,
                    fontFamily: Config.font.regular,
                  }}
                />

                <TextInput
                  textAlignVertical="top"
                  placeholder={"Write Cheque Date"}
                  placeholderTextColor={"gray"}
                  //multiline={true}
                  numberOfLines={1}
                  onChangeText={setchequeDate}
                  value={chequeDate}
                  style={{
                    //  marginBottom: 10,
                    marginTop: 15,
                    paddingHorizontal: 8,
                    borderWidth: 0.5,
                    borderColor: "silver",
                    borderRadius: 5,
                    color: colors.black,
                    backgroundColor: colors.textbackgroundclr,
                    height: 40,
                    fontFamily: Config.font.regular,
                  }}
                />
              </>
            ) : null}

            <ZFormField
              mt={10}
              label={"Payment Type"}
              mandatory={true}
              valueField={
                <Dropdown
                  selectedTextStyle={{ color: colors.black }}
                  style={styles.dropdown}
                  search
                  data={paymentType}
                  labelField="PaymentMode"
                  searchField="PaymentMode"
                  inputSearchStyle={{
                    color: colors.text1,
                    fontFamily: Config.font.regular,
                  }}
                  valueField="Id"
                  placeholder={"Select Contract"}
                  placeholderStyle={styles.placeholderStyles}
                  itemTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
                  searchPlaceholder="Search..."
                  value={selectPType.Id}
                  onChange={(item) => {
                    //  ZConsole(item)
                    setSelectPType(item);
                  }}
                />
              }
            />
            <TextInput
              textAlignVertical="top"
              placeholder={"Write Remarks"}
              placeholderTextColor={"gray"}
              multiline={true}
              numberOfLines={2}
              onChangeText={setCompleteRemarks}
              value={completeRemarks}
              style={{
                marginBottom: 10,
                marginTop: 15,
                paddingHorizontal: 8,
                borderWidth: 0.5,
                borderColor: "silver",
                borderRadius: 5,
                color: colors.black,
                backgroundColor: colors.textbackgroundclr,
                height: 80,
                fontFamily: Config.font.regular,
              }}
            />

            <ZAppButton
              caption={"Submit"}
              onPress={() => VaildationCollection()}
            />
          </View>
        </Modal>

        <Modal style={{ justifyContent: "center" }} visible={showPaymentLink}>
          <TouchableOpacity
            style={{
              alignItems: "flex-end",
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => {
              setShowPaymentLink(!showPaymentLink);
            }}
          >
            <Ionicons name="close-circle" size={25} color={"white"} />
          </TouchableOpacity>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              paddingHorizontal: 15,
              marginHorizontal: 10,
              borderRadius: 20,
            }}
          >
            <View style={{ flexDirection: "row" }}>
              <ZText
                style={{
                  //  marginTop: 10,
                  fontWeight: "bold",
                  fontSize: 18,
                  flex: 1,
                }}
              >
                Send Payment Link
              </ZText>
            </View>
            <ZInvoiceRow label={"Total Invoices"} value={Total} />
            <ZInvoiceRow label={"Total Amount"} value={totalInvoice} />
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-evenly",
                marginTop: 10,
              }}
            >
              <ZAppButton
                caption={"Send as SMS"}
                onPress={() => {
                  Is_Email_MOb_Payment_Link("1");
                }}
              />

              <ZAppButton
                caption={"Send as Email"}
                onPress={() => {
                  Is_Email_MOb_Payment_Link("2");
                }}
              />
            </View>
          </View>
        </Modal>
      </Portal>
    </Provider>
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
  },
});
