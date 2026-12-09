import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Text,
} from 'react-native';
import { Modal, Provider, Portal } from 'react-native-paper';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  apiMBDocDetailsAPI,
  apiStoreAPI,
  apiItemCategoryList,
  apiItemNameList,
  apiAddMaterialBooking,
  apiGetItemDetailsByItemCode,
} from '@/Services/getDBData';
import NewBooking from './NewBooking';
import { ZText } from '@/Components/zComps';
import moment from 'moment';
import {
  SeperatorLine,
  ZAppButton,
  ZFldDropDown,
  ZFldTextBox,
  ZFormField,
} from '@/Components/appComps';
import { ZConsole, ZCommon } from '@/Services/zFunctions';
import { colors, Config } from '@/Config';
import { Dropdown } from 'react-native-element-dropdown';
import BarcodeQrScanner from '../QRScannerVesion';

var ZBMData = {};
let Qty = 0;
var DocNo, DocDate;
let scan_data = '';
export default NewMaterialReqBooking = props => {
  const { navigation } = props;
  const { work_order_item } = props.route.params;
  const { VoucherTypeId } = props.route.params;
  const [showProcessed, setshowProcessed] = useState(false);
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState([]);
  const [num, setNum] = useState(0);

  // Store
  const [store, setStore] = useState([]);
  const [storeSelected, setStoreSelected] = useState({});

  // Item Category
  const [category, setCategory] = useState([]);
  const [categorySelected, setCategorySelected] = useState({});

  // Item Name
  const [name, setName] = useState([]);
  const [nameSelected, setNameSelected] = useState([]);

  const [bookedMaterial, setBookedMaterial] = useState([]);

  const [IsInventory, setIsInventory] = useState(
    Config.IsInventoryAllowExcessQty,
  );
  const [ScanCode, setScanCode] = useState('');
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();
  const [enable, setEnable] = useState(false);
  const [resetEnable, setResetEnable] = useState(false);

  const [noData, setNoData] = useState(false);

  const data = [
    { label: 'Item 1', value: '1' },
    { label: 'Item 2', value: '2' },
    { label: 'Item 3', value: '3' },
    { label: 'Item 4', value: '4' },
    { label: 'Item 5', value: '5' },
    { label: 'Item 6', value: '6' },
    { label: 'Item 7', value: '7' },
    { label: 'Item 8', value: '8' },
  ];

  /*{
  "Error": null,
  "Message": "Success",
  "Status": "1",
  "Store": [
    [
      {
        "Id": "1",
        "Name": "Central Store",
        "storecode": "10"
      },
      {
        "Id": "2",
        "Name": "Satellite Store 1",
        "storecode": "20"
      }
    ]
  ]
} */

  /* Store List */
  const loadStore = async () => {
    // ZCommon.ShowLoading(true)
    const params = {};
    ZConsole('calling Material Booking api');
    const response = await apiStoreAPI(params);
    if (response && response.Message === 'Success') {
      if (response.Store[0]) {
        setStore(response.Store[0]);
        ZConsole(response.Store[0]);
      }
    }

    // ZConsole('apiStoreAPI ', JSON.stringify(response))

    ZCommon.ShowLoading(false);
  };

  /* {
  "Error": null,
  "MaterialList": [
    {
      "DocDate": "2023-05-11",
      "DocNo": "IS/2023/00000131"
    }
  ],
  "Message": "Success",
  "Status": "1"
} */
  /* Doc Details */
  const loadDocDetails = async () => {
    ZCommon.ShowLoading(true);
    const params = {};
    ZConsole('calling Material Booking api');
    const response = await apiMBDocDetailsAPI(params);

    ZConsole('apiMBDocDetailsAPI ', JSON.stringify(response));
    if (response && response.Message === 'Success') {
      if (response.MaterialList) {
        DocDate = moment(response.MaterialList[0].DocDate).format(
          'DD MMM yyyy',
        );

        DocNo = response.MaterialList[0].DocNo;
      }
    }
    await loadStore();
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadDocDetails();
    //await loadStore()
  };

  const Validation = async () => {
    if (Object.keys(storeSelected).length == 0) {
      ZCommon.ShowSnack('Please fill the Store');
      return;
    }

    if (Object.keys(categorySelected).length == 0) {
      ZCommon.ShowSnack('Please fill the Item Category !');
      return;
    }
    if (Object.keys(nameSelected).length == 0) {
      ZCommon.ShowSnack('Please fill the Item Name !');
      return;
    }

    await onBookingSubmit();
  };

  const loadItemCOde = async code => {
    setCategorySelected(null);
    setNameSelected(null);
    ZCommon.ShowLoading(true);
    const params = {
      StoreId: NewBooking.Store.Id,
      ItemCode: code,
    };
    ZConsole('params', params);

    const response = await apiGetItemDetailsByItemCode(params);
    if (response && response.Message === 'Success') {
      const arr = response.ItemDetailsByItemCode[0];
      /*  {
         "Id": "1",
         "ItemCategory": "Plumbing",
         "ItemCategoryCode": "PL",
         "ItemCode": "TGCL001",
         "ItemName": "TGCL001: TG - APARTMENT PAINTING (WALLS)",
         "ItemUnitId": "20",
         "Location": "Site Store 1",
         "MainGroupId": "12",
         "Quantity": "50.00",
         "StoreId": "9",
         "unit": "Square Meters"
       } */
      scan_data = arr;
      setScanCode(code);
      // setEnable(true);
      setResetEnable(true);
      setNoData(true);
      NewBooking.ItemCategory = {
        ItemCategory: scan_data.ItemCategory,
        Id: scan_data.MainGroupId,
      };

      setCategory([NewBooking.ItemCategory]);
      setCategorySelected(NewBooking.ItemCategory);
      ZConsole('NewBooking.ItemCategory', NewBooking.ItemCategory);
      NewBooking.ItemNames = {
        ItemName: scan_data.ItemName,
        Id: scan_data.Id,
        BQty: scan_data.Quantity,
      };
      Qty = scan_data.Quantity;
      setName([NewBooking.ItemNames]);
      setNameSelected(NewBooking.ItemNames);
      ZConsole('NewBooking.ItemNames', NewBooking.ItemNames);
    } else {
      setNoData(false);
      setScanCode('');
      ZCommon.ShowSnack(response.Message);
    }

    ZCommon.ShowLoading(false);
  };

  /* Item Category List */
  const loadItemCategory = async Id => {
    ZCommon.ShowLoading(true);
    const params = {
      StoreId: Id,
    };

    const response = await apiItemCategoryList(params);
    if (response && response.Message === 'Success') {
      if (response.MyStock[0].ItemCategory) {
        setCategory(response.MyStock[0].ItemCategory);
      }
    }

    //ZConsole('apiItemCategoryList ', JSON.stringify(response))

    ZCommon.ShowLoading(false);
  };

  /* Item Name List */
  const loadItemName = async Id => {
    ZConsole('storeSelected.Id ', storeSelected.Id);
    ZCommon.ShowLoading(true);
    const params = {
      StoreId: storeSelected.Id,
      ItemCategory: Id,
    };

    const response = await apiItemNameList(params);
    if (response && response.Message === 'Success') {
      if (response.MyStock[0].Items) {
        var arr = response.MyStock[0].Items;
        arr = arr.map(ele => {
          const valueToRemove = '.00';
          const Qty = ele.Quantity.replace(valueToRemove, '');
          return {
            ...ele,
            BQty: Number(Qty),
          };
        });
        setName(arr);
        ZConsole('apiItemNameList ', JSON.stringify(arr));
      }
    }

    ZCommon.ShowLoading(false);
  };

  const incNum = () => {
    // if (num < 10) {
    setNum(num + 1);
    /// } else {
    //  alert('Value should not be greater than 10')
    // }
  };

  const decNum = () => {
    if (num > 0) {
      setNum(num - 1);
    } else {
      alert('Value Should not be less than 0');
    }
  };
  const OnProceed = () => {
    ZConsole('Store Id', NewBooking.Store.Id);
    ZConsole('Store Name', NewBooking.Store.Name);
    ZConsole('ItemCategory Id', NewBooking.ItemCategory.Id);
    ZConsole('ItemCategory Name', NewBooking.ItemCategory.ItemCategory);
    ZConsole('ItemNames Id', NewBooking.ItemNames.Id);
    ZConsole('ItemNames Name', NewBooking.ItemNames.ItemName);
    ZConsole('ItemNames Quantity', NewBooking.ItemNames.Quantity);
    ZConsole('ItemNames ItemUnitId', NewBooking.ItemNames.ItemUnitId);
    ZConsole('ItemNames Unit', NewBooking.ItemNames.unit);
    ZConsole('Entered Quantity', Number(num));
    // ZConsole('Success')
    //loadIssueReturn()
    //ZCommon.ShowSnack('Success')

    const arr = [...bookedMaterial];

    const mbookingObj = {
      StoreId: NewBooking.Store.Id,
      StoreName: NewBooking.Store.Name,
      ItemCategoryId: NewBooking.ItemCategory.Id,
      ItemCategoryName: NewBooking.ItemCategory.ItemCategory,
      ItemId: NewBooking.ItemNames.Id,
      ItemName: NewBooking.ItemNames.ItemName,
      Quantity: num.toString(),
      AvailableQty: NewBooking.ItemNames.BQty,
      ItemUnitId: NewBooking.ItemNames.ItemUnitId,
      ItemUnit: NewBooking.ItemNames.unit,
    };

    arr.push(mbookingObj);
    Qty = 0;
    setNum(0);
    setBookedMaterial(arr);
    // setCategory([]);
    setName([]);
    setCategorySelected('');
    setNameSelected('');
    setScanCode('');
    ZConsole('Booked Materials ', arr);
    setshowProcessed(false);
  };
  const onBookingSubmit = async () => {
    if (Number(num) > 0) {
      //  if (Number(num) <= nameSelected.BQty) {
      ZConsole('Store Id', NewBooking.Store.Id);
      ZConsole('Store Name', NewBooking.Store.Name);
      ZConsole('ItemCategory Id', NewBooking.ItemCategory.Id);
      ZConsole('ItemCategory Name', NewBooking.ItemCategory.ItemCategory);
      ZConsole('ItemNames Id', NewBooking.ItemNames.Id);
      ZConsole('ItemNames Name', NewBooking.ItemNames.ItemName);
      ZConsole('ItemNames Quantity', NewBooking.ItemNames.Quantity);
      ZConsole('ItemNames ItemUnitId', NewBooking.ItemNames.ItemUnitId);
      ZConsole('ItemNames Unit', NewBooking.ItemNames.unit);
      ZConsole('Entered Quantity', Number(num));
      // ZConsole('Success')
      //loadIssueReturn()
      //ZCommon.ShowSnack('Success')

      const arr = [...bookedMaterial];

      const mbookingObj = {
        StoreId: NewBooking.Store.Id,
        StoreName: NewBooking.Store.Name,
        ItemCategoryId: NewBooking.ItemCategory.Id,
        ItemCategoryName: NewBooking.ItemCategory.ItemCategory,
        ItemId: NewBooking.ItemNames.Id,
        ItemName: NewBooking.ItemNames.ItemName,
        Quantity: num.toString(),
        AvailableQty: NewBooking.ItemNames.Quantity,
        ItemUnitId: NewBooking.ItemNames.ItemUnitId,
        ItemUnit: NewBooking.ItemNames.unit,
      };

      arr.push(mbookingObj);
      Qty = 0;
      setNum(0);
      setBookedMaterial(arr);
      //  setCategory([]);
      setName([]);
      setCategorySelected('');
      setNameSelected('');
      setScanCode('');
      ZConsole('Booked Materials ', arr);

      /*  if (IsInventory) {
        setshowProcessed(true);
      } */

      /*  } else {
        if (IsInventory) {
          setshowProcessed(true);
        }  else {
          ZCommon.ShowSnack(
            "Requested quantity cannot be more than current stock."
          );
        } 
      }
     */
    } else {
      ZCommon.ShowSnack('Add minimum requested quantity !');
    }
  };

  const onSubmit = () => {
    if (bookedMaterial.length < 1) {
      ZCommon.ShowSnack('No items to Submit');
      return 0;
    }

    BookingMaterialAdd();
  };

  const delect = name => {
    const temparr = bookedMaterial.slice();
    const index = temparr.findIndex(ele => ele.ItemName === name);
    ZConsole('Name  ' + name + ' ' + index);
    temparr.splice(index, 1);

    setBookedMaterial(temparr);
  };

  /* {
  "Error": null,
  "MaterialBook": {
    "Id": "6",
    "ResponseStatus": "Success",
    "Status": "true"
  },
  "Message": "Success",
  "Status": "1"
} */

  /* Item Name List */
  const BookingMaterialAdd = async () => {
    /*
    1. on APi success call material update count function which was passed from pervious screen
    2. navigating to pervious page
    */

    ZCommon.ShowLoading(true);
    var count = 0;
    for (let i = 0; i < bookedMaterial.length; i++) {
      const params = {
        WorkOrderId: work_order_item.WOId,
        Quantity: bookedMaterial[i]['Quantity'],
        DocDate: DocDate,
        DocNo: DocNo,
        Unit: bookedMaterial[i]['ItemUnitId'],
        StoreId: bookedMaterial[i]['StoreId'],
        Lineno: (i + 1).toString(),
        ItemId: bookedMaterial[i]['ItemId'],
        VoucherTypeId: VoucherTypeId,
      };

      ZConsole('Header ', params);

      const response = await apiAddMaterialBooking(params);
      ZConsole('Response', JSON.stringify(response));
      if (response && response.Message === 'Success') {
        count += 1;
        ZConsole('Count ', count);
      }
    }

    // if (count === bookedMaterial.length) {
    if (count > 0) {
      setBookedMaterial([]);
      props.route.params.onSuccessReq(count);
      navigation.pop();

      ZCommon.ShowSnack('Successfully Updated');
    }

    ZCommon.ShowLoading(false);
  };

  const renderMBItems = ({ item }) => {
    return (
      <View
        style={{
          marginTop: 10,
          paddingHorizontal: 10,
          paddingVertical: 10,
          borderWidth: 1,
          borderColor: 'silver',
          borderRadius: 5,
          backgroundColor: '#F4F8FB',
        }}
      >
        <ZText style={styles.rateLable}>Item Category</ZText>
        <ZText style={styles.rateValue}>{item.ItemCategoryName}</ZText>

        <View
          style={{
            height: 1,
            backgroundColor: 'lightgray',
            marginVertical: 10,
          }}
        />

        <ZText style={styles.rateLable}>Item Name</ZText>
        <ZText style={styles.rateValue}>{item.ItemName}</ZText>

        <View
          style={{
            height: 1,
            backgroundColor: 'lightgray',
            marginVertical: 10,
          }}
        />

        <ZText style={styles.rateLable}>Item Qty/Rate</ZText>
        <ZText style={styles.rateValue}>
          {item.Quantity} X AED {item.ItemUnit}
        </ZText>

        {/*         <View
          style={{
            height: 1,
            backgroundColor: 'lightgray',
            marginVertical: 10,
          }}
        />
        <ZText style={styles.rateLable}>Remarks</ZText>
        <ZText style={styles.rateValue}>{item.remarks}</ZText>
 */}
        <View
          style={{
            height: 1,
            backgroundColor: 'lightgray',
            marginVertical: 10,
          }}
        />
        <TouchableOpacity
          style={{
            flexDirection: 'row',
            alignItems: 'center',
          }}
          onPress={() => delect(item.ItemName)}
        >
          <Ionicons name={'trash-outline'} size={18} color={colors.button} />
          <ZText
            style={{
              color: colors.button,
              fontSize: 16,
              fontWeight: 'bold',
              marginLeft: 5,
            }}
          >
            Remove
          </ZText>
        </TouchableOpacity>
      </View>
    );
  };
  const ValidateScan = async () => {
    if (Object.keys(storeSelected).length == 0) {
      ZCommon.ShowSnack('Please fill the Store');
      return;
    }

    setScan(true);
    setResult();
  };
  const onSuccess = code => {
    setResult(code);
    setScan(false);
    loadItemCOde(code);
  };

  const handleChange = text => {
    const numericText = text.replace(/[^0-9]/g, '');
    setNum(numericText);
  };

  useEffect(() => {
    ZConsole('VoucherTypeId ', VoucherTypeId);
    PageData();
  }, []);

  return (
    <Provider>
      {!scan && (
        <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
          <>
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}

              //style={{ flexGrow: 1 }}
            >
              <View style={{ backgroundColor: colors.pagebackground }}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingHorizontal: 15,
                    paddingVertical: 10,
                    backgroundColor: '#F4F8FB',
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons
                      name="calendar-outline"
                      size={15}
                      color={'gray'}
                    />
                    <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
                      {DocDate}
                    </ZText>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons
                      name="document-outline"
                      size={15}
                      color={'gray'}
                    />
                    <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
                      {DocNo}
                    </ZText>
                  </View>
                </View>
                <View style={{ paddingHorizontal: 15, flex: 1 }}>
                  {/*  <ZFldDropDown
                ddSearchProp={'Name'}
                ddLabelProp={'Name'}
                ddValueProp={'Name'}
                label={'Stores'}
                mandatory={true}
                list={store}
                value={storeSelected}
                placeholder={'Select Store'}
                onChange={item => {
                  loadItemCategory(item.Id)
                  NewBooking.Store = item
                  setStoreSelected(item)
                }}
              /> */}
                  <ZFormField
                    label={'Store'}
                    mandatory={true}
                    mt={Config.formField.mt}
                    valueField={
                      <Dropdown
                        disable={enable}
                        //  ref={ddRefCommunity}
                        selectedTextStyle={{
                          color: colors.black,
                          fontFamily: Config.font.regular,
                        }}
                        style={styles.dropdown}
                        search
                        data={store}
                        labelField="Name"
                        valueField="Id"
                        placeholder={'Store'}
                        placeholderStyle={styles.placeholderStyles}
                        itemTextStyle={{
                          color: colors.black,
                          fontFamily: Config.font.regular,
                        }}
                        inputSearchStyle={{
                          color: colors.text1,
                          fontFamily: Config.font.regular,
                          fontSize: 13,
                        }}
                        searchPlaceholder="Search..."
                        value={storeSelected}
                        onChange={item => {
                          NewBooking.Store = item;
                          setStoreSelected(item);
                          loadItemCategory(item.Id);
                        }}
                      />
                    }
                  />
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <ZFldTextBox
                        mt={10}
                        edit={true}
                        label={'Item Code'}
                        mandatory={false}
                        onChangeText={setScanCode}
                        placeholder={'Item Code'}
                        value={ScanCode}
                        style={{
                          backgroundColor: colors.textbackgroundclr,
                          color: colors.text1,
                          height: 45,
                        }}
                      />
                    </View>
                    <TouchableOpacity
                      style={{
                        padding: 5,
                        borderWidth: 1,
                        borderColor: colors.borderclr,
                        borderRadius: 5,
                        marginTop: 40,
                        marginLeft: 5,
                        height: 45,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      onPress={async () => {
                        ValidateScan();
                      }}
                    >
                      <Ionicons
                        name="qr-code-outline"
                        size={34}
                        color={colors.button}
                      />
                    </TouchableOpacity>
                  </View>
                  {/*   <ZFldDropDown
                ddSearchProp={'ItemCategory'}
                ddLabelProp={'ItemCategory'}
                ddValueProp={'ItemCategory'}
                label={'Item Category'}
                mandatory={true}
                list={category}
                value={categorySelected}
                placeholder={'Select Item Category'}
                onChange={item => {
                  setCategorySelected(item)
                  NewBooking.ItemCategory = item
                  loadItemName(item.Id)
                }}
              /> */}
                  <ZFormField
                    label={'ItemCategory'}
                    mandatory={true}
                    mt={Config.formField.mt}
                    valueField={
                      <Dropdown
                        // disable={enable}
                        //  ref={ddRefCommunity}
                        selectedTextStyle={{
                          color: colors.black,
                          fontFamily: Config.font.regular,
                        }}
                        style={styles.dropdown}
                        search
                        data={category}
                        labelField="ItemCategory"
                        valueField="Id"
                        placeholder={'ItemCategory'}
                        placeholderStyle={styles.placeholderStyles}
                        itemTextStyle={{
                          color: colors.black,
                          fontFamily: Config.font.regular,
                        }}
                        inputSearchStyle={{
                          color: colors.text1,
                          fontFamily: Config.font.regular,
                          fontSize: 13,
                        }}
                        searchPlaceholder="Search..."
                        value={categorySelected}
                        onChange={item => {
                          setCategorySelected(item);
                          NewBooking.ItemCategory = item;
                          loadItemName(item.Id);
                        }}
                      />
                    }
                  />
                  {/*     <ZFldDropDown
                ddSearchProp={'ItemName'}
                ddLabelProp={'ItemName'}
                ddValueProp={'ItemName'}
                label={'Item Name'}
                mandatory={true}
                list={name}
                value={nameSelected}
                placeholder={'Select Item Name'}
                onChange={item => {
                  Qty = item.Quantity
                  setNameSelected(item)
                  NewBooking.ItemNames = item
                }}
              /> */}
                  <ZFormField
                    label={'ItemName'}
                    mandatory={true}
                    mt={Config.formField.mt}
                    valueField={
                      <Dropdown
                        //  disable={enable}
                        //  ref={ddRefCommunity}
                        selectedTextStyle={{
                          color: colors.black,
                          fontFamily: Config.font.regular,
                        }}
                        style={styles.dropdown}
                        search
                        data={name}
                        labelField="ItemName"
                        valueField="Id"
                        placeholder={'ItemName'}
                        placeholderStyle={styles.placeholderStyles}
                        itemTextStyle={{
                          color: colors.black,
                          fontFamily: Config.font.regular,
                        }}
                        inputSearchStyle={{
                          color: colors.text1,
                          fontFamily: Config.font.regular,
                          fontSize: 13,
                        }}
                        searchPlaceholder="Search..."
                        value={nameSelected}
                        onChange={item => {
                          Qty = item.Quantity;
                          setNameSelected(item);
                          NewBooking.ItemNames = item;
                        }}
                      />
                    }
                  />
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginVertical: 10,
                    }}
                  >
                    <ZText style={{ fontSize: 16, fontWeight: 'bold' }}>
                      Booking Quantity *
                    </ZText>
                    <ZText style={{ fontSize: 12 }}>Current Stock: {Qty}</ZText>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-evenly',
                      marginVertical: 10,
                    }}
                  >
                    {/* <TouchableOpacity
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
                </TouchableOpacity> */}
                    <TextInput
                      keyboardType="number-pad"
                      maxLength={5}
                      placeholder="0"
                      onChangeText={handleChange}
                      placeholderTextColor={'gray'}
                      value={num}
                      style={{
                        borderWidth: 1,
                        width: '20%',
                        textAlign: 'center',
                        borderColor: colors.borderclr,
                        fontFamily: Config.font.regular,
                        paddingHorizontal: 15,
                        paddingVertical: 7,
                        borderRadius: 5,
                        backgroundColor: colors.textbackgroundclr,
                        color: colors.black,
                      }}
                    ></TextInput>

                    {/*  <ZText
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
              </ZText> */}
                    {/*  <TouchableOpacity
                  style={{
                    borderWidth: 1,
                    borderColor: colors.borderclr,
                    paddingHorizontal: 10,
                    paddingVertical: 10,
                    borderRadius: 5,
                  }}
                  onPress={incNum}
                >
                  <Ionicons name="add-outline" size={10} color={colors.button} />
                </TouchableOpacity>
 */}
                    <ZAppButton
                      style={{ width: '20%' }}
                      caption={'+ Add'}
                      onPress={() => Validation()}
                    />
                  </View>

                  {/*   {Number(num) <= Qty ? null : (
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
                        style={{
                          fontSize: 10,
                          color: "#B71C1C",
                          paddingLeft: 10,
                        }}
                      >
                        Requested quantity cannot be more than current stock.
                      </ZText>
                    </View>
                  )} */}

                  <FlatList
                    data={bookedMaterial}
                    renderItem={renderMBItems}
                    keyExtractor={(item, index) => '' + index}
                    contentContainerStyle={{
                      flexGrow: 1,
                    }}
                  />
                </View>
              </View>
            </ScrollView>

            <SeperatorLine style={{ marginHorizontal: -15 }} />
            <View style={{ paddingBottom: insets.bottom }}>
              <ZAppButton
                style={{ marginHorizontal: 15, marginVertical: 10 }}
                caption={'Submit'}
                onPress={() => onSubmit()}
              />
            </View>
            <Portal>
              <Modal
                style={{ justifyContent: 'center' }}
                visible={showProcessed}
              >
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 20,
                    paddingHorizontal: 15,
                    borderRadius: 20,
                    // borderTopLeftRadius: 20,
                    marginHorizontal: 10,
                  }}
                >
                  <ZText
                    style={{
                      fontSize: 18,
                      fontWeight: '600',
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginVertical: 10,
                    }}
                  >
                    Do you want to proceed now ?
                  </ZText>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-evenly',
                      marginVertical: 20,
                    }}
                  >
                    <ZAppButton
                      style={{ width: '40%' }}
                      caption={'No'}
                      onPress={() => {
                        setshowProcessed(false);
                      }}
                    />
                    <ZAppButton
                      style={{ width: '40%' }}
                      caption={'Yes'}
                      onPress={() => {
                        OnProceed();
                      }}
                    />
                  </View>
                </View>
              </Modal>
            </Portal>
          </>
        </View>
      )}
      {scan && (
        <View style={{ flex: 1 }}>
          <BarcodeQrScanner
            onResult={data => {
              ZConsole('RESULT:', data);

              if (!data) {
                ZConsole('Scanner closed without result');
                setScan(false);
                return;
              }

              onSuccess(data.value);
            }}
            onClose={() => setScan(false)}
          />
        </View>
      )}
    </Provider>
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
    color: '#A9AFB3',
    fontSize: 13,
  },
  dropdown: {
    height: 45,
    borderWidth: 1,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginTop: 10,
    borderColor: 'lightgray',
    marginHorizontal: 15,
    marginVertical: 10,
    backgroundColor: '#ECEFF1',
  },
  buttonTouchable: {
    //  flex: 1,
    //width: Config.devWidth,
    backgroundColor: colors.button,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    // position: 'absolute',
    //top: Config.devHeight - 60,
  },
  buttonText: {
    fontSize: 21,
    fontWeight: 'bold',
    color: 'white',
  },
  dropdown: {
    // marginVertical: 3,
    height: 45,
    borderColor: 'silver',
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: 'red',
    fontFamily: Config.font.regular,
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
    fontFamily: Config.font.regular,
  },
});
