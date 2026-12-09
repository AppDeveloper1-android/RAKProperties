import React, { useState } from "react";
import { StyleSheet, View, ScrollView } from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import {
  ZAppButton,
  SeperatorLine,
  ZFldTextBox2,
  ZFormField,
} from "@/Components/appComps";
import {
  apiGetServiceGroupNew,
  apiGetFaultCategory,
  apiGetFaultCode,
  apiGetPriority,
  apiGetAsset,
  apiRRTJCTDuration,
  apiPriorityChangeReasons,
  apiFaultCodeSearch,
} from "@/Services/getDBData";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import NewRequest from "../NewRequest";
import { ZConsole, ZCommon, isNullOrEmpty } from "@/Services/zFunctions";
import moment from "moment";
import Ionicons from "react-native-vector-icons/Ionicons";
let RRT;
let JCT;
let s_RRT;
let s_JCT;

export default CreateNewRequest2 = (props) => {
  const insets = useSafeAreaInsets();
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState([]);
  const [serviceGroup, setServiceGroup] = useState([]);
  const [selectServiceGroup, setSelectServiceGroup] = useState([]);
  const [asset, setAsset] = useState([]);
  const [selectAsset, setSelectAsset] = useState([]);
  const [selectPriority, setSelectPriority] = useState("");
  const [Rrt, setRrt] = useState("");
  const [Jct, setJct] = useState("");
  const [IsRRTJCT, setIsRRTJCT] = useState(false);

  const [faultCategory, setFaultCategory] = useState([]);
  const [selectedFaultCategory, setselectedFaultCategory] = useState("");

  const [faultCode, setFaultCode] = useState([]);
  const [selectedFaultCode, setselectedFaultCode] = useState("");

  const [showPriority, setshowPriority] = useState(false);

  const [selectServiceGroupPriority, setSelectServiceGroupPriority] = useState(
    []
  );
  const [priorityReason, setpriorityReason] = useState([]);
  const [priorityReasonSelected, setpriorityReasonSelected] = useState("");

  const [priorityRemarks, setpriorityRemarks] = useState("");

  const [searchCode, setSearchCode] = useState([]);
  const [selectSearchCode, setselectSearchCode] = useState("");

  const LoadServiceGroup = async (props) => {
    ZCommon.ShowLoading(true);
    const params = {
      ClientContractId: NewRequest.Contract.Id,
    };

    ZConsole("load Service", params);
    const response = await apiGetServiceGroupNew(params);
    if (response && response.Message === "Success") {
      const arr = response.ServiceGroups[0]?.ServiceGroup;
      if (arr) {
        setServiceGroup(arr);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadFaultCodeSearch = async (props) => {
    ZCommon.ShowLoading(true);
    const params = {
      ClientContractId: NewRequest.Contract.Id,
    };
    ZConsole("load Fault Code Search", params);
    const response = await apiFaultCodeSearch(params);
    if (
      response &&
      response.Message === "Success" &&
      response.FaultCodeDetails?.length
    ) {
      const arr = response.FaultCodeDetails;
      /*  const arr2 = arr.slice(0, 20)
       const arr3 = arr2.map((ele) => {
         delete ele.PriorityId
         delete ele.PriorityName
 
         return ele
       })
  */
      if (arr) {
        setSearchCode(arr);
        //setSearchCode(response.FaultCodeDetails)
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadFaultCategory = async (props) => {
    setFaultCategory([]);
    setselectedFaultCategory("");
    setFaultCode([]);
    setselectedFaultCode("");
    ZCommon.ShowLoading(true);
    const params = {
      ServiceGroupId: props.Id,
    };

    ZConsole("load Fault Category", params);
    const response = await apiGetFaultCategory(params);

    ZConsole("load Fault Category response", JSON.stringify(response));
    if (response && response.FaultCategorys[0]?.FaultCategory?.length) {
      const arr = response.FaultCategorys[0]?.FaultCategory;
      if (arr) {
        setFaultCategory(arr);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadFaultCode = async (props) => {
    setFaultCode([]);
    setselectedFaultCode("");
    ZCommon.ShowLoading(true);
    const params = {
      FaultCategoryId: props.Id,
      ClientContractId: NewRequest.Contract.Id,
    };

    ZConsole("load Fault Code", params);
    const response = await apiGetFaultCode(params);

    ZConsole("load Fault Code response", JSON.stringify(response));
    if (response && response.FaultCodes[0]?.FaultCode?.length) {
      const arr = response.FaultCodes[0]?.FaultCode;
      if (arr) {
        setFaultCode(arr);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadAsset = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      Assetcode: 0,
      BaseUnitId: NewRequest.BaseUnit.BaseUnitId,
      WotypeId: NewRequest.Contract.Id,
    };
    ZConsole("load Service", params);
    const response = await apiGetAsset(params);
    if (response && response?.Assets[0].Asset?.length) {
      const arr = response.Assets[0].Asset;
      setAsset(arr);
    } else {
      NewRequest.Asset = {
        Id: "0",
        AssetCode: "",
        AssetName: "",
      };

      //      ZCommon.ShowSnack('No Data Found')
    }
    ZCommon.ShowLoading(false);
  };

  const loadPriorityChangeReasons = async () => {
    const response = await apiPriorityChangeReasons();
    ZConsole("response ", JSON.stringify(response));

    if (
      response &&
      response.Message === "Success" &&
      response?.PriorityReasons?.length
    ) {
      setpriorityReason(response?.PriorityReasons);
    }
  };

  const LoadPriority = async (SubTaskId) => {
    // ZCommon.ShowLoading(true);
    const params = {
      ClientContractId: NewRequest.Contract.Id,
      SubTaskId: SubTaskId,
    };

    ZConsole("Priority", params);
    const response = await apiGetPriority(params);
    if (
      response &&
      response.Message === "Success" &&
      response.PriorityDetails[0]?.Priority.length
    ) {
      const arr = response.PriorityDetails[0]?.Priority;
      if (arr) {
        setPriority(arr);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    } else {
      selectPriority("");
    }
    // ZCommon.ShowLoading(false);
  };

  const LoadRRTJCT = async () => {
    // ZCommon.ShowLoading(true);
    const params = {
      ContractId: NewRequest.Contract.Id,
      PriorityId: NewRequest.Priority.Id,
    };
    const response = await apiRRTJCTDuration(params);

    var currentDate = moment().format("YYYY-MM-DD HH:mm:ss");

    if (response) {
      let parsedDateRRT = moment(
        response.SLA[0]?.SLAs[0].SLATime,
        "DD MMM YYYY HH:mm A"
      );
      let formattedDateRRT = parsedDateRRT.format("YYYY-MM-DD HH:mm:ss");
      let startDateRRT = moment(formattedDateRRT, "YYYY-MM-DD HH:mm:ss");
      let endDateRRT = moment(currentDate, "YYYY-MM-DD HH:mm:ss");

      let parsedDateJCT = moment(
        response.SLA[0]?.SLAs[1].SLATime,
        "DD MMM YYYY HH:mm A"
      );
      let formattedDateJCT = parsedDateJCT.format("YYYY-MM-DD HH:mm:ss");
      let startDateJCT = moment(formattedDateJCT, "YYYY-MM-DD HH:mm:ss");
      let endDateJCT = moment(currentDate, "YYYY-MM-DD HH:mm:ss");

      // RRT = diffYMDHMS(endDateRRT, startDateRRT);
      RRT = diffYMDHMS(startDateRRT, endDateRRT);
      // JCT = diffYMDHMS(endDateJCT, startDateJCT);
      JCT = diffYMDHMS(startDateJCT, endDateJCT);

      s_RRT = response.SLA[0]?.SLAs[0].SLATime;
      s_JCT = response.SLA[0]?.SLAs[1].SLATime;

      setRrt(RRT);
      setJct(JCT);
      ZConsole("RRT ", RRT);
      ZConsole("JCT ", JCT);
      setIsRRTJCT(true);
    }
    // ZCommon.ShowLoading(false);
  };

  function diffYMDHMS(date1, date2) {
    let years = date1.diff(date2, "year");
    date2.add(years, "years");

    let months = date1.diff(date2, "months");
    date2.add(months, "months");

    let days = date1.diff(date2, "days");
    date2.add(days, "days");

    let hours = date1.diff(date2, "hours");
    date2.add(hours, "hours");

    let minutes = date1.diff(date2, "minutes");
    date2.add(minutes, "minutes");

    let seconds = date1.diff(date2, "seconds");

    const values = days + "D : " + hours + "H : " + minutes + "M ";

    return values;
  }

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
  const arrayPriority = [
    { name: "P1" },
    { name: "P2" },
    { name: "P3" },
    { name: "P4" },
  ];

  const ValidationWith = () => {
    if (Object.keys(selectServiceGroup).length == 0) {
      ZCommon.ShowSnack("Please fill Service Group ");
      return;
    }
    if (Object.keys(selectedFaultCategory).length == 0) {
      ZCommon.ShowSnack("Please fill Fault Category ");
      return;
    }

    if (Object.keys(selectedFaultCode).length == 0) {
      ZCommon.ShowSnack("Please fill Fault code ");
      return;
    }

    if (Object.keys(description).length == 0) {
      ZCommon.ShowSnack("Please fill Description !");
      return;
    }
    if (Object.keys(selectPriority).length === 0) {
      ZCommon.ShowSnack("Please fill Priority !");
      return;
    }

    if (Object.keys(priorityReasonSelected).length == 0) {
      ZCommon.ShowSnack("Please fill Priority Change Reason !");
      return;
    }

    if (Object.keys(priorityRemarks).length == 0) {
      ZCommon.ShowSnack("Please fill Priority Change Remarks !");
      return;
    }

    ZConsole("going to CreateNewRequest3");
    props.navigation.navigate("CreateNewRequest3");
  };

  const ValidationWithOut = () => {
    if (Object.keys(selectServiceGroup).length == 0) {
      ZCommon.ShowSnack("Please fill Above Details ");
      return;
    }
    if (Object.keys(selectedFaultCategory).length == 0) {
      ZCommon.ShowSnack("Please fill Fault Category ");
      return;
    }

    if (Object.keys(selectedFaultCode).length == 0) {
      ZCommon.ShowSnack("Please fill Fault code ");
      return;
    }

    if (Object.keys(description).length == 0) {
      ZCommon.ShowSnack("Please fill Description !");
      return;
    }
    if (Object.keys(selectPriority).length == 0) {
      ZCommon.ShowSnack("Please fill Priority !");
      return;
    }

    /*  if (Object.keys(selectAsset).length == 0) {
      NewRequest.Asset = {
        Id: "0",
        AssetCode: "",
        AssetName: "",
      };
    } */

    ZConsole("going to CreateNewRequest3");
    props.navigation.navigate("CreateNewRequest3");
  };

  const LoadPageData = async () => {
    await LoadFaultCodeSearch();
    await LoadServiceGroup();
    await loadPriorityChangeReasons();
    // await LoadAsset();
  };
  React.useEffect(() => {
    LoadPageData();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
        paddingHorizontal: 15,
      }}
    >
      <View style={{ flexDirection: "row", marginVertical: 10 }}>
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
            borderRadius: 5,
            marginHorizontal: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
            borderRadius: 5,
            marginHorizontal: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: colors.black,
            paddingVertical: 3,
            marginVertical: 10,
            borderRadius: 5,
            marginHorizontal: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: "#D5D9DA",
            paddingVertical: 3,
            marginVertical: 10,
            borderRadius: 5,
            marginHorizontal: 10,
          }}
        />
      </View>
      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <ScrollView>
        {/*      <ZFldDropDown
          mb={10}
          mt={5}
          ddSearchProp={'FaultCode'}
          ddLabelProp={'FaultCode'}
          ddValueProp={'Id'}
          label={'Fault Code Search'}
          mandatory={true}
          list={searchCode}
          value={selectSearchCode}
          placeholder={'Fault Code Search'}
          onChange={item => {

            ZConsole('Fault Code Search', item)

            setIsRRTJCT(false)

            NewRequest.Servicedetails = {
              "DepartmentId": "",
              "FaultCategoryCode": "",
              "FaultCategoryId": "",
              "FaultCategoryName": "",
              "FaultCode": "",
              "FaultDescription": " ",
              "Id": item.ServiceGroupId,
              "IsEmergency": "",
              "PriorityId": "",
              "PriorityName": "",
              "ReferenceCode": "",
              "ServiceGroupName": item.ServiceGroupName,
              "SubTaskId": item.ServiceGroupId,
            }
            setSelectServiceGroup({
              "DepartmentId": "",
              "FaultCategoryCode": "",
              "FaultCategoryId": "",
              "FaultCategoryName": "",
              "FaultCode": "",
              "FaultDescription": " ",
              "Id": item.ServiceGroupId,
              "IsEmergency": "",
              "PriorityId": "",
              "PriorityName": "",
              "ReferenceCode": "",
              "ServiceGroupName": item.ServiceGroupName,
              "SubTaskId": item.ServiceGroupId,
            })

            setFaultCategory([{
              "Id": item.TaskId,
              "FaultCategoryCode": "",
              "FaultCategoryName": item.TaskName
            }])
            setselectedFaultCategory({
              "Id": item.TaskId,
              "FaultCategoryCode": "",
              "FaultCategoryName": item.TaskName
            })

            NewRequest.FaultCategory = {
              "Id": item.TaskId,
              "FaultCategoryCode": "",
              "FaultCategoryName": item.TaskName
            }
            setFaultCode([
              {
                "Id": item.SubTaskId,
                "FaultCategoryId": item.TaskId,
                "FaultCode": "",
                "FaultDescription": item.SubTaskName
              }
            ])

            setselectedFaultCode(
              {
                "Id": item.SubTaskId,
                "FaultCategoryId": item.TaskId,
                "FaultCode": "",
                "FaultDescription": item.SubTaskName
              }
            )


            NewRequest.FaultCode = {
              "Id": item.SubTaskId,
              "FaultCategoryId": item.TaskId,
              "FaultCode": "",
              "FaultDescription": item.SubTaskName
            }


            setselectSearchCode(item)
            LoadPriority(item.SubTaskId)

            LoadRRTJCT()
          }}

        /> */}

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginVertical: 10,
          }}
        >
          <ZText
            style={{ color: colors.button, fontFamily: Config.font.regular }}
          >
            Fault Code Search
          </ZText>
          <Ionicons
            style={{ paddingLeft: 20 }}
            name="search-outline"
            size={20}
            color={colors.button}
          />
        </View>

        <Dropdown
          selectedTextStyle={styles.selectedStyle}
          style={styles.dropdown}
          search
          placeholderStyle={styles.placeholderStyles}
          itemTextStyle={{
            color: colors.black,
            fontFamily: Config.font.regular,
            fontSize: 13,
          }}
          inputSearchStyle={{
            color: colors.text1,
            fontFamily: Config.font.regular,
          }}
          searchPlaceholder="Search..."
          searchField="FaultCode"
          labelField="FaultCode"
          valueField="FaultCode"
          placeholder={"Select Fault Code Search"}
          data={searchCode}
          value={selectSearchCode}
          onChange={(item) => {
            ZConsole("Fault Code Search", item);
            setselectSearchCode(item);
            setIsRRTJCT(false);

            NewRequest.Servicedetails = {
              DepartmentId: "",
              FaultCategoryCode: "",
              FaultCategoryId: "",
              FaultCategoryName: "",
              FaultCode: "",
              FaultDescription: " ",
              Id: item.ServiceGroupId,
              IsEmergency: "",
              PriorityId: "",
              PriorityName: "",
              ReferenceCode: "",
              ServiceGroupName: item.ServiceGroupName,
              SubTaskId: item.ServiceGroupId,
            };
            setSelectServiceGroup({
              DepartmentId: "",
              FaultCategoryCode: "",
              FaultCategoryId: "",
              FaultCategoryName: "",
              FaultCode: "",
              FaultDescription: " ",
              Id: item.ServiceGroupId,
              IsEmergency: "",
              PriorityId: "",
              PriorityName: "",
              ReferenceCode: "",
              ServiceGroupName: item.ServiceGroupName,
              SubTaskId: item.ServiceGroupId,
            });

            setFaultCategory([
              {
                Id: item.TaskId,
                FaultCategoryCode: "",
                FaultCategoryName: item.TaskName,
              },
            ]);
            setselectedFaultCategory({
              Id: item.TaskId,
              FaultCategoryCode: "",
              FaultCategoryName: item.TaskName,
            });

            NewRequest.FaultCategory = {
              Id: item.TaskId,
              FaultCategoryCode: "",
              FaultCategoryName: item.TaskName,
            };
            setFaultCode([
              {
                Id: item.SubTaskId,
                FaultCategoryId: item.TaskId,
                FaultCode: "",
                FaultDescription: item.SubTaskName,
                RCAApplicabilityId: item.RCAApplicabilityId,
              },
            ]);

            setselectedFaultCode({
              Id: item.SubTaskId,
              FaultCategoryId: item.TaskId,
              FaultCode: "",
              FaultDescription: item.SubTaskName,
              RCAApplicabilityId: item.RCAApplicabilityId,
            });

            NewRequest.FaultCode = {
              Id: item.SubTaskId,
              FaultCategoryId: item.TaskId,
              FaultCode: "",
              FaultDescription: item.SubTaskName,
              RCAApplicabilityId: item.RCAApplicabilityId,
            };

            NewRequest.Priority = {
              Id: item.PriorityId,
              Notes: "",
              PriorityName: item.PriorityName,
            };

            NewRequest.PriorityReason = {
              Id: "0",
              Notes: "",
              Reasons: "0",
            };

            setSelectServiceGroupPriority({
              Id: item.PriorityId,
              Notes: "",
              PriorityName: item.PriorityName,
            });
            if (!isNullOrEmpty(item.PriorityName)) {
              setSelectPriority({
                Id: item.PriorityId,
                Notes: "",
                PriorityName: item.PriorityName,
              });
            }

            LoadPriority(item.SubTaskId);
            LoadRRTJCT();
          }}
        />
        <View style={{ marginLeft: 15 }}>
          <ZFormField
            mt={5}
            label={"Service Group"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={styles.selectedStyle}
                style={styles.dropdown}
                search
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                searchField="ServiceGroupName"
                labelField="ServiceGroupName"
                valueField="ServiceGroupName"
                placeholder={"Select Service Group"}
                data={serviceGroup}
                value={selectServiceGroup}
                onChange={(item) => {
                  NewRequest.Servicedetails = item;
                  setSelectServiceGroup(item);
                  setIsRRTJCT(false);

                  LoadFaultCategory(item);
                  LoadPriority(item.SubTaskId);
                }}
              />
            }
          />

          <ZFormField
            mt={5}
            label={"Fault Category"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={styles.selectedStyle}
                style={styles.dropdown}
                search
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                searchField="FaultCategoryName"
                labelField="FaultCategoryName"
                valueField="FaultCategoryName"
                placeholder={"Select Fault Category"}
                data={faultCategory}
                value={selectedFaultCategory}
                onChange={(item) => {
                  NewRequest.FaultCategory = item;
                  ZConsole("Fault Category ", item);
                  setselectedFaultCategory(item);
                  LoadFaultCode(item);
                }}
              />
            }
          />

          <ZFormField
            mt={5}
            mb={5}
            label={"Fault Code"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={styles.selectedStyle}
                style={styles.dropdown}
                search
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                searchField="FaultDescription"
                labelField="FaultDescription"
                valueField="FaultDescription"
                placeholder={"Select Fault Code"}
                data={faultCode}
                value={selectedFaultCode}
                onChange={(item) => {
                  NewRequest.FaultCode = item;
                  ZConsole("Fault Code ", item);
                  setselectedFaultCode(item);

                  NewRequest.Priority = {
                    Id: NewRequest.FaultCode.PriorityId,
                    Notes: "",
                    PriorityName: NewRequest.FaultCode.PriorityName,
                  };

                  NewRequest.PriorityReason = {
                    Id: "0",
                    Notes: "",
                    Reasons: "0",
                  };

                  setSelectServiceGroupPriority({
                    Id: NewRequest.FaultCode.PriorityId,
                    Notes: "",
                    PriorityName: NewRequest.FaultCode.PriorityName,
                  });
                  if (!isNullOrEmpty(NewRequest.FaultCode.PriorityName)) {
                    setSelectPriority({
                      Id: NewRequest.FaultCode.PriorityId,
                      Notes: "",
                      PriorityName: NewRequest.FaultCode.PriorityName,
                    });
                  }
                  LoadRRTJCT();
                }}
              />
            }
          />
        </View>

        {/* <ZFldDropDown
          mb={10}
          mt={5}
          ddSearchProp={'ServiceGroupName'}
          ddLabelProp={'ServiceGroupName'}
          ddValueProp={'Id'}
          label={'Service Group'}
          mandatory={true}
          list={serviceGroup}
          value={selectServiceGroup}
          placeholder={'Service Group'}
          onChange={item => {

            ZConsole('Service Group', item)


            NewRequest.Servicedetails = item
            setSelectServiceGroup(item)
            setIsRRTJCT(false)
            ZConsole('PriorityId', NewRequest.Servicedetails.PriorityId)
            ZConsole('PriorityName', NewRequest.Servicedetails.PriorityName)
            ZConsole('SubTaskId', NewRequest.Servicedetails.SubTaskId)

            NewRequest.Priority = {
              Id: NewRequest.Servicedetails.PriorityId,
              Notes: '',
              PriorityName: NewRequest.Servicedetails.PriorityName,
            }

            NewRequest.PriorityReason = {
              Id: '0',
              Notes: '',
              Reasons: '0',
            }

            setSelectServiceGroupPriority({
              Id: NewRequest.Servicedetails.PriorityId,
              Notes: '',
              PriorityName: NewRequest.Servicedetails.PriorityName,
            })

            setSelectPriority({
              Id: NewRequest.Servicedetails.PriorityId,
              Notes: '',
              PriorityName: NewRequest.Servicedetails.PriorityName,
            })

            LoadFaultCategory(item)
            LoadPriority(item.SubTaskId)

            LoadRRTJCT()
          }}
        />

        <ZFldDropDown
          mb={10}
          mt={5}
          ddSearchProp={'FaultCategoryName'}
          ddLabelProp={'FaultCategoryName'}
          ddValueProp={'Id'}
          label={'Fault Category'}
          mandatory={true}
          list={faultCategory}
          value={selectedFaultCategory}
          placeholder={'Fault Category'}
          onChange={item => {
            NewRequest.FaultCategory = item
            ZConsole('Fault Category ', item)
            setselectedFaultCategory(item)
            LoadFaultCode(item)
          }}
        />


        <ZFldDropDown
          mb={10}
          mt={5}
          ddSearchProp={'FaultDescription'}
          ddLabelProp={'FaultDescription'}
          ddValueProp={'Id'}
          label={'Fault Code'}
          mandatory={true}
          list={faultCode}
          value={selectedFaultCode}
          placeholder={'Fault Code'}
          onChange={item => {
            NewRequest.FaultCode = item
            ZConsole('Fault Code ', item)
            setselectedFaultCode(item)
          }}
        />


 */}

        <ZFldTextBox2
          style={{ backgroundColor: colors.textbackgroundclr }}
          label={"Description"}
          mandatory={true}
          onChangeText={setDescription}
          value={description}
          placeholder={"Type Description"}
        />

        <ZFormField
          mt={5}
          label={"Priority"}
          mandatory={true}
          valueField={
            <Dropdown
              selectedTextStyle={styles.selectedStyle}
              style={styles.dropdown}
              search
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              labelField="PriorityName"
              valueField="Id"
              placeholder={"Select Priority"}
              data={priority}
              value={selectPriority}
              dropdownPosition="top"
              onChange={(item) => {
                NewRequest.Priority = item;
                setSelectPriority(item);
                ZConsole("setSelectPriority", setSelectPriority(item));
                if (selectServiceGroupPriority.Id !== item.Id) {
                  ZConsole("Not Equal", selectServiceGroupPriority.Id);

                  setshowPriority(true);
                } else {
                  ZConsole("Equal", selectServiceGroupPriority.Id);
                  setshowPriority(false);
                  NewRequest.PriorityReason = {
                    Id: "0",
                    Notes: "",
                    Reasons: "0",
                  };
                }

                LoadRRTJCT();
              }}
            />
          }
        />

        {showPriority ? (
          <>
            <ZFormField
              label={"Priority Change Reason"}
              mandatory={true}
              mt={5}
              valueField={
                <Dropdown
                  selectedTextStyle={styles.selectedStyle}
                  style={styles.dropdown}
                  search
                  placeholderStyle={styles.placeholderStyles}
                  itemTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
                  inputSearchStyle={{
                    color: colors.text1,
                    fontFamily: Config.font.regular,
                  }}
                  searchPlaceholder="Search..."
                  labelField="Reasons"
                  valueField="Id"
                  placeholder={"Select Priority"}
                  data={priorityReason}
                  value={priorityReasonSelected}
                  dropdownPosition="top"
                  onChange={(item) => {
                    NewRequest.PriorityReason = item;
                    setpriorityReasonSelected(item);
                  }}
                />
              }
            />

            <ZFldTextBox2
              mt={5}
              style={{ backgroundColor: colors.textbackgroundclr }}
              label={"Priority Change Remarks"}
              mandatory={true}
              onChangeText={setpriorityRemarks}
              value={priorityRemarks}
              placeholder={"Type Remarks"}
            />
          </>
        ) : null}

        {IsRRTJCT ? (
          <>
            <ZFormField
              label={"RRT"}
              mandatory={false}
              valueField={
                <View
                  style={{
                    marginBottom: 5,
                    borderWidth: 1,
                    flexDirection: "row",
                    borderColor: colors.borderclr,
                    backgroundColor: colors.textbackgroundclr,
                    borderRadius: 5,
                    paddingVertical: 10,
                    paddingHorizontal: 5,
                    //  width: '45%',
                  }}
                >
                  <ZText style={{ flex: 1 }}> {s_RRT}</ZText>
                  <ZText> {Rrt}</ZText>
                </View>
              }
            />
            <ZFormField
              label={"JCT"}
              mandatory={false}
              valueField={
                <View
                  style={{
                    marginBottom: 5,
                    borderWidth: 1,
                    flexDirection: "row",
                    borderColor: colors.borderclr,
                    backgroundColor: colors.textbackgroundclr,
                    borderRadius: 5,
                    paddingVertical: 10,
                    paddingHorizontal: 5,
                    //  width: '45%',
                  }}
                >
                  <ZText style={{ flex: 1 }}> {s_JCT}</ZText>
                  <ZText> {Jct}</ZText>
                </View>
              }
            />
          </>
        ) : null}

        {/* <ZFormField
          mt={10}
          mb={5}
          label={'Priority'}
          mandatory={true}
          valueField={
            <ZFormRadioButtons
              horizontal={false}
              lfield={'PriorityName'}
              list={priority}
              value={selectPriority.PriorityName}
              onItemSelect={itm => {
                NewRequest.Priority = itm
                setSelectPriority(itm)
              }}
            />
          }
        /> */}
      </ScrollView>

      <SeperatorLine style={{ marginVertical: 10, marginHorizontal: -15 }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZAppButton
          style={{ marginVertical: 10 }}
          caption={"Continue"}
          onPress={() => {
            (NewRequest.Description = !isNullOrEmpty(description)
              ? description.replace(/\n/g, " ")
              : description),
              (NewRequest.PriorityRemarks = !isNullOrEmpty(priorityRemarks)
                ? priorityRemarks.replace(/\n/g, " ")
                : priorityRemarks),
              //Validation()

              showPriority ? ValidationWith() : ValidationWithOut();
          }}
        />
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  dropdown: {
    height: 45,
    //  marginVertical: 3,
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
  selectedStyle: {
    color: colors.black,
    fontFamily: Config.font.regular,
    fontSize: 12,
  },
});
