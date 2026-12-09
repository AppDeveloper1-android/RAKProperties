import React, { useState, useEffect, useRef } from 'react';
import {
  Text,
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Modal, Provider, Portal, RadioButton } from 'react-native-paper';
import { ZText } from '@/Components/zComps';
import { SectionTitle, ZFldTextBox2 } from '@/Components/appComps';
import { Config, colors, EndPoints } from '@/Config';
import { ZConsole, ZCommon } from '@/Services/zFunctions';
import {
  apiPhotoDetails,
  apiGetWOHistory,
  apiPPMTask,
} from '@/Services/getDBData';
import Zbox from '@/Config/Zbox';
import PagerView from 'react-native-pager-view';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ZPhotosHistory from '@/Components/ZPhotosHistory';
const { width, height } = Dimensions.get('window');

let WOVM_count = 0;
let TypeOfWorkOrder;
let TypeOfWorkOrderTitle;

var WODescription = '';
let taskCompleteCount;
let taskAllcount;
let TaskIds;
let LOV_Id;
let ImageDateAndTime, TodayDate, DateAndTime, ImageFileName;
var TaskWO,
  TasklovResultId = '',
  TaskReading = '',
  TaskIsCompleted = '',
  TaskRemarks = '';
let PhotoCount = 0;
let img_count_uploaded = 0;
let CT_Photo = 0;
let CT_Notes = 0;
let CT_WOHistory = 0;
let CT_Booked = 0;
let CT_Estimate = 0;
let CT_CHistory = 0;
var Reload = '';
var arrayAddInfo = '';
//Change the URL for Live and Local
const endpoint = Config.baseURLLocal + EndPoints.postImageAPI;
var currentposition = 0;
/* Work Order Type */
const arrWOType = [
  { woType: 'Reactive Maintenance', value: 'RM' },
  { woType: 'Preventive Maintenance', value: 'PPM' },
  { woType: 'Soft Services', value: 'SS' },
];

const sectionAddress = {};

const title = [
  { name: 'General Info', section: 'General Information' },
  { name: 'Service Detail', section: 'Service Detail' },
  { name: 'Description', section: 'Description' },
  { name: 'Photo/Video', section: 'Photo' },
  /*  { name: "Task Lines", section: "Task" }, */
  { name: 'Additional Information', section: 'Additional Information' },
];

const arrayAdditional = [
  {
    id: 1,
    iname: 'albums-outline',
    category: 'Photos / Video',
    page: 'ViewMedia',
    count: '',
  },
  {
    id: 2,
    iname: 'document-outline',
    category: 'Notes',
    page: '',
    count: '',
  },
  {
    id: 3,
    iname: 'timer-outline',
    category: 'Workorder History',
    page: 'ActionWorkOrder',
    count: '',
  },
  {
    id: 4,
    iname: 'file-tray-outline',
    category: 'Booked Material',
    page: 'BookMaterial',
    count: '',
  },
  {
    id: 5,
    iname: 'create-outline',
    category: 'Estimation',
    page: '',
    count: '',
  },
  {
    id: 6,
    iname: 'person-outline',
    category: 'Customer History',
    page: '',
    count: '',
  },
];

const arrayActions = [
  {
    iname: 'calendar-outline',
    category: 'Create New Request',
    page: 'CreateNewRequestStack',
    details: '',
  },
  {
    iname: 'camera-outline',
    category: 'Add Photos/Video',
    page: 'AddPhotoVideo',
    details: '',
  },
  {
    iname: 'repeat-outline',
    category: 'Change Status',
    page: 'ChangeStatus',
    details: '',
  },
  {
    iname: 'person-outline',
    category: 'Add/Remove Member',
    page: 'ViewTeamMemberWO',
    details: '',
  },
  { iname: 'albums-outline', category: 'Add Assets', page: '', details: '' },
  {
    iname: 'file-tray-outline',
    category: 'Booked Material',
    page: 'NewMaterialBooking',
    details: '',
  },
  {
    iname: 'newspaper-outline',
    category: 'View Invoice',
    page: '',
    details: '',
  },
];

export default SSHistoryDetails = props => {
  const { work_order_item } = props.route.params;
  const { Status } = props.route.params;
  const [loading, setLoading] = useState(false);
  const insets = useSafeAreaInsets();
  const arrayWorDetail = [
    //  { title: 'Priority', field: work_order_item.PriorityName },

    { title: 'Customer', field: work_order_item.CustomerName },
    {
      title: 'Contract',
      field: work_order_item.CustomerName,
    },

    {
      title: 'Assets',
      field: work_order_item.AssetCode + ' ' + work_order_item.AssetName,
    },
    { title: 'Location', field: work_order_item.BaseUnitName },
    { title: 'Service Group', field: work_order_item.ServiceGroupName },
    { title: 'Fault Category', field: work_order_item.FaultCategoryName },
    { title: 'Fault Code', field: work_order_item.FaultCode },
  ];

  const [rawdataAddtion, setRawdataAddtion] = useState([
    {
      id: 3,
      iname: 'timer-outline',
      category: 'Workorder History',
      page: 'WOHistoryFlow',
      count: '',
    },
  ]);

  const [rawdataAddtionInfo, setRawdataAddtionInfo] = useState(rawdataAddtion);

  const scrollRefWO = useRef();

  const taskFlag24 = ['2', '4'];
  const [generalInfo, setGeneralInfo] = useState(arrayWorDetail);

  const [selectTitle, setSelectTitle] = React.useState({ name: '' });
  const [showaction, setShowAction] = useState(false);

  const [showButton, setShowButton] = useState(true);

  /* Work Order Image  */
  const [rawdataImg, setRawdataImg] = useState([]);
  /* Work Order Customer History  */
  const [rawCustHistory, setRawCustHistory] = useState([]);
  /* Work Order History */
  const [history, setHistory] = useState([]);
  /* Work Order Material Bookings */
  const [booking, setBooking] = useState([]);
  /* Work Order Material Esitmates */
  const [estimate, setEstimate] = useState([]);
  /* Work Order Notes */
  const [rawNotes, setRawNotes] = useState([]);
  /* Task Line */
  const [showTask, setShowTask] = useState(false);
  const [taskStatus, setTaskStatus] = useState({ feedback: '' });
  const [remarks, setRemarks] = useState(false);

  //const [taskLine, setTaskLine] = React.useState([])

  const [taskLines, setTaskLines] = React.useState([]);
  /* swiper-flatlist Reference */
  const scrollRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [countIndex, setCountIndex] = useState(0);
  const [selectedValues, setSelectedValues] = useState({});
  const perviousRef = useRef(null);

  const [height, setHeight] = useState(0);

  const pagerRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [enable, setEnable] = useState(true);

  const gotoSection = key => {
    scrollRefWO.current.scrollTo({
      x: 0,
      y: sectionAddress[key],
      animated: true,
    });
  };

  const renderTitle = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => gotoSection(item.section)}
        style={{ marginHorizontal: 10 }}
      >
        <ZText
          style={{
            color: 'silver',
            fontSize: 14,
            fontFamily: Config.font.bold,
            textAlign: 'center',
          }}
        >
          {item.name}
        </ZText>
      </TouchableOpacity>
    );
  };

  const Seperaterline = () => {
    return (
      <View
        style={{
          height: 1,
          backgroundColor: 'lightgray',
          marginVertical: 12,
          marginHorizontal: -15,
        }}
      />
    );
  };

  const renderDetails = ({ item }) => {
    return (
      <View style={{ paddingHorizontal: 15 }}>
        <ZText
          style={{
            color: 'silver',
            fontSize: 13,
            fontFamily: Config.font.bold,
          }}
        >
          {item.title}
        </ZText>
        <ZText
          bold
          style={{
            fontSize: 13,
          }}
        >
          {item.field}
        </ZText>
      </View>
    );
  };

  const renderAdditioanl = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() =>
          props.navigation.navigate(item.page, {
            WOcount: item.count,
            work_order_item: work_order_item,
          })
        }
        //  props.navigation.navigate('WorkOrderdetails', { work_order_item: ZData })
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {/* <Ionicons name={item.iname} size={20} color={colors.text2} /> */}
          <ZText
            style={{
              fontSize: 18,
              fontFamily: Config.font.bold,
              paddingVertical: 10,
              //paddingLeft: 10,
            }}
          >
            {item.category}
          </ZText>
        </View>
        <Ionicons
          name="chevron-forward-outline"
          size={25}
          color={colors.text2}
        />
      </TouchableOpacity>
    );
  };

  const renderAction = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          setShowAction(!showaction);
          Zbox.CreateNewRequest = {
            WOType: 2,
            work_order_item: work_order_item,
          };
          props.navigation.navigate(item.page, {
            WOcount: item.count,
            work_order_item: work_order_item,
          });
        }}
        //  props.navigation.navigate('WorkOrderdetails', { work_order_item: ZData })
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name={item.iname} size={20} color={colors.text2} />
          <ZText style={{ fontSize: 12, paddingLeft: 10 }}>
            {item.category}
          </ZText>
        </View>
        <Ionicons
          name="chevron-forward-outline"
          size={20}
          color={colors.text2}
        />
      </TouchableOpacity>
    );
  };

  /* Work Order Image */
  const loadWOPhoto = async () => {
    //  setLoadingnew(true)

    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: work_order_item.WOId,
      PhotoSource: Zbox.WorkOrder,
    };
    ZConsole('calling WO Photo api');
    const response = await apiPhotoDetails(params);

    if (response.Status === '1') {
      if (response && response.Photos[0]?.Photo) {
        ZConsole('Count Photo ', response.Photos[0]?.Photo.length);
        //Count
        CT_Photo = response.Photos[0]?.Photo.length;
        setRawdataImg(response.Photos[0]?.Photo);
      }
    }

    loadWorkOrderHistory();
  };

  /* Work Order History */
  const loadWorkOrderHistory = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
    };
    ZConsole('calling WorkOrderHistory api');
    const response = await apiGetWOHistory(params);

    if (response.Status === '1') {
      if (response && response.WorkOrders[0]?.WorkOrderHistory) {
        ZConsole(response.WorkOrders[0].WorkOrderHistory);

        //Count
        CT_WOHistory = response.WorkOrders[0].WorkOrderHistory.length;
        ZConsole(
          'Count WorkOrderHistory ',
          response.WorkOrders[0].WorkOrderHistory.length,
        );

        var WOH_Size = response.WorkOrders[0].WorkOrderHistory;
        var cnt = WOH_Size.length + 1;
        let WOHistoryList = [];
        for (let i = 0; i < WOH_Size.length; i++) {
          cnt = cnt - 1;
          let Desc = WOH_Size[i].Desc;
          let StaffName = WOH_Size[i].StaffName;
          let Status = WOH_Size[i].Status;
          let Statustime = WOH_Size[i].Statustime;
          let Count = cnt;
          WOHistoryList.push({
            Desc: Desc,
            StaffName: StaffName,
            Status: Status,
            Statustime: Statustime,
            Count: Count,
          });
        }
        setHistory(WOHistoryList);
      }
    }

    //  ZCommon.ShowLoading(false)

    await loadTask();
  };

  /* Work Order Notes */
  const loadTask = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: '0',
    };

    ZConsole('calling Task Line api');
    const response = await apiPPMTask(params);

    if (response.Status === '1') {
      if (response && response.WorkOrders[0].PPMPendingWorkOrderView) {
        //Console(response.WorkOrders[0].PPMPendingWorkOrderView)

        const WOTask = response.WorkOrders[0].PPMPendingWorkOrderView;
        /* Work Order description */
        WODescription = WOTask[0].WorkDescription;

        /* Work Order Total count */
        taskAllcount = WOTask.length;
        ZConsole('All count', taskAllcount);

        /* Work Order Completed count */
        WOTask.forEach(item => {
          item.IsCompleted === 'True' ? taskCompleteCount++ : '';
        });

        const obj = {};
        setTaskLines(
          WOTask.map(ele => {
            obj[ele.Id] =
              ele.LOV && ele.LOV.length
                ? ele.LOV.find(lov => lov.SelectedStatus === '1')?.LovDesc || ''
                : '';
            return { ...ele, Photo: ele.Photo ? ele.Photo : [] };
          }),
        );
        setSelectedValues(obj);
      }
    }

    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    ZConsole('Status', Status);
    await loadWOPhoto();
    //await loadTask()
  };

  const handleScroll = event => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const contentHeight = event.nativeEvent.contentSize.height;
    const scrollViewHeight = event.nativeEvent.layoutMeasurement.height;
    const isScrolledToBottom = offsetY + scrollViewHeight >= contentHeight;

    if (isScrolledToBottom) {
      setShowButton(false);
    } else {
      setShowButton(true);
    }
  };

  /* Added the Activity Indicator */
  useEffect(() => {
    ZConsole(Zbox.WorkOrder);
    WODescription = '';
    taskCompleteCount = 0;
    taskAllcount = 0;
    TaskIds = 0;
    LOV_Id = 0;

    formatDate();

    for (let i = 0; i < arrWOType.length; i++) {
      if (arrWOType[i].woType === work_order_item.WorkorderType) {
        TypeOfWorkOrder = arrWOType[i].value;
        TypeOfWorkOrderTitle = arrWOType[i].value;
      }
    }
    // props.navigation.setOptions({ title: work_order_item.WorkorderType + ' Details'})

    ZConsole('WO Type ', work_order_item.WorkorderType);

    PageData();
  }, []);

  const renderTaskLine = ({ item, index }) => {
    return (
      <TouchableOpacity
        style={{ paddingRight: 10 }}
        onPress={() => {
          ZConsole('Task index ', index);
          currentposition = index;
          setShowTask(true);
          setCurrentPage(index);

          /// setCountIndex(index)
        }}
      >
        <ZText style={{ fontSize: 13 }}>{item.TaskName}</ZText>
        <View>
          {item.PPMTaskTypeId === '1' ? (
            item.IsCompleted === 'True' ? (
              <ZText
                style={{
                  fontSize: 13,
                  fontFamily: Config.font.bold,
                  color: colors.button,
                  paddingVertical: 5,
                }}
              >
                Completed
              </ZText>
            ) : null
          ) : null}

          {item.PPMTaskTypeId === '2' ? (
            <ZText
              style={{
                fontSize: 13,
                fontFamily: Config.font.bold,
                color: colors.button,
                paddingVertical: 5,
              }}
            >
              {item.Reading}
            </ZText>
          ) : null}

          {item.PPMTaskTypeId === '4' ? (
            <ZText
              style={{
                fontSize: 13,
                fontFamily: Config.font.bold,
                color: colors.button,
                paddingVertical: 5,
              }}
            >
              {item.Reading}
            </ZText>
          ) : null}

          {item.PPMTaskTypeId === '3' ? (
            <ZText
              style={{
                fontSize: 13,
                fontFamily: Config.font.bold,
                color: colors.button,
                paddingVertical: 5,
              }}
            >
              {item.LOVDesc}
            </ZText>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

  const goToNextPage = () => {
    if (pagerRef.current && currentPage < taskLines.length) {
      pagerRef.current.setPage(currentPage + 1);
    }
  };

  const goToPreviousPage = () => {
    if (pagerRef.current && currentPage > 0) {
      pagerRef.current.setPage(currentPage - 1);
    }
  };

  const renderPagerViewItem = ({ item, index }) => (
    <View
      key={item.Id}
      style={{
        backgroundColor: 'white',
      }}
    >
      <View
        style={{
          paddingHorizontal: 10,
        }}
      >
        <ZText
          style={{
            fontSize: 17,
            // color: colors.black
          }}
        >
          {item.TaskName}
        </ZText>

        {/* PPM Task CheckBox for Type 3 */}
        {item.PPMTaskTypeId === '3' ? (
          <View
            style={{
              alignContent: 'center',
              justifyContent: 'center',
              // paddingHorizontal: 15,
              paddingTop: 10,
            }}
          >
            {item.LOV && item.LOV.length ? (
              <RadioButton.Group
                disabled={true}
                key={item.Id}
                // onValueChange={value => handleSelection(value, index, item.Id)}
                value={selectedValues[item.Id]}
              >
                {item.LOV.map((option, index) => (
                  <TouchableOpacity
                    disabled={true}
                    key={index}
                    style={{ alignItems: 'center', flexDirection: 'row' }}
                  >
                    <RadioButton.Android
                      uncheckedColor={colors.text2}
                      color={colors.button}
                      value={option.LovDesc}
                    />
                    <ZText
                      style={{
                        marginLeft: 5,
                        fontSize: 14,
                        // color: 'black'
                      }}
                      key={index}
                    >
                      {option.LovDesc}
                    </ZText>
                  </TouchableOpacity>
                ))}
              </RadioButton.Group>
            ) : null}
          </View>
        ) : null}

        {/* PPM Task Reading for Type 2 and 4 */}
        {taskFlag24.includes(item.PPMTaskTypeId) ? (
          <View style={{ marginVertical: 10 }}>
            <View
              style={{
                flexDirection: 'row',
                borderWidth: 0.5,
                borderColor: 'silver',
                borderRadius: 5,
              }}
            >
              <TextInput
                style={{
                  flex: 5,
                  backgroundColor: colors.textbackgroundclr,
                  height: Config.devHeight * 0.05,
                  fontFamily: Config.font.regular,
                  color: colors.black,
                }}
                //   onChangeText={text => handleInputReading(text, index)}
                value={item.Reading === '0.00' ? '0' : item.Reading}
                keyboardType="number-pad"
                maxLength={10}
              />
              <View
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  flex: 1,
                  backgroundColor: 'gray',
                }}
              >
                <Text
                  style={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    fontSize: 16,
                    fontFamily: Config.font.regular,
                  }}
                >
                  {item.Unit}
                </Text>
              </View>
            </View>
          </View>
        ) : null}

        {/* PPM Task CheckBox for Type 1 */}
        {item.PPMTaskTypeId === '1' ? (
          <View
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              marginTop: 10,
            }}
          >
            <TouchableOpacity
              key={item.Id + 'check'}
              style={{ marginTop: 5 }}
              disabled={true}
              /*   onPress={() =>
              item.IsCompleted === 'True'
                ? handleInputCheckBox('False', index)
                : handleInputCheckBox('True', index)
            } */
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Icon
                  name={
                    item.IsCompleted === 'True'
                      ? 'checkbox-marked-outline'
                      : 'checkbox-blank-outline'
                  }
                  size={25}
                  color={item.IsCompleted === 'True' ? 'green' : 'gray'}
                />
                <Text style={{ fontFamily: Config.font.regular }}>
                  {' '}
                  {item.IsCompleted === 'True' ? 'DONE' : 'NOT DONE'}{' '}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Remarks for Type 3 */}
        {item.PPMTaskTypeId === '3' ? (
          <View
            style={{
              marginTop: 10,
            }}
          >
            <ZFldTextBox2
              editable={false}
              key={item.Id}
              label={'Remarks'}
              mandatory={false}
              // onChangeText={text => handleInputRemarks(text, index)}
              value={item.Remarks}
              placeholder={'Write Remarks'}
              style={{
                backgroundColor: colors.textbackgroundclr,
                // paddingVertical: -10
              }}
            />
          </View>
        ) : null}

        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            marginVertical: 10,
          }}
        >
          {item.Photo.map(Photo => (
            <View
              key={Photo.DocumentId}
              style={{
                marginRight: 15,
                marginTop: 5,
                marginLeft: 5,
                flexDirection: 'row',
              }}
            >
              <View>
                <TouchableOpacity disabled={true}>
                  <Image
                    style={{
                      width: Config.devWidth * 0.2,
                      height: Config.devWidth * 0.25,
                      borderWidth: 5,
                      borderRadius: 1,
                    }}
                    source={{
                      uri:
                        Photo.WOTaskId === '0'
                          ? Photo.DocumentDestination
                          : 'data:image/png;base64,' + Photo.photoBase64String,
                    }}
                  />
                </TouchableOpacity>
              </View>
              {/*  <View
                style={{
                  alignItems: 'flex-end',
                  alignContent: 'flex-end',
                  justifyContent: 'flex-end',
                  position: 'absolute',
                  marginLeft: 20,
                }}
              >
                <TouchableOpacity
                  style={{ bottom: 8, left: 24 }}
                  onPress={() => removeSubitem(item.Id, Photo.DocumentId)}
                >
                  <Image
                    style={{ marginLeft: 25, height: 20, width: 20 }}
                    source={require('@/Assets/Images/close.png')}
                  />
                </TouchableOpacity>
              </View> */}
            </View>
          ))}

          {/*  <TouchableOpacity
            onPress={() => {
              TaskIds = item.Id
              openCamera()
            }}
            style={{
              borderWidth: 1,
              borderStyle: 'dashed',
              borderColor: colors.button,
              paddingVertical: 20,
              marginTop: 5,
              borderRadius: 5,
              alignItems: 'center',
              width: Config.devWidth * 0.2,
              height: Config.devWidth * 0.25,
              //   marginLeft: 10,
              //  marginHorizontal: 10,
              justifyContent: 'center',
              backgroundColor: '#ECEFF1',
            }}
          >
            <Ionicons name="camera-outline" size={30} color={colors.button} />
          </TouchableOpacity> */}
        </View>
      </View>
    </View>
  );

  const PhotoView = index => {
    props.navigation.navigate('PhotoView', {
      Photos: rawdataImg,
      Page: '1',
      item_index: index,
    });
  };

  const onPageSelected = e => {
    const index = e.nativeEvent.position;
    ZConsole('Index ' + index);
    ///   currentposition = index

    if (currentposition === index) {
      return;
    }

    currentposition = index;
    setCurrentPage(index);
  };

  return (
    <Provider>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: colors.mainBackground,
          paddingHorizontal: 15,
        }}
      >
        <ZText style={{ fontSize: 18, fontFamily: Config.font.bold }}>
          {Zbox.WorkOrder} WO# {work_order_item.WONo}
        </ZText>
        <ZText
          style={{
            color: '#43A047',
            fontSize: 12,
            textTransform: 'uppercase',
          }}
        >
          {Status === 1 ? 'Site Attended' : work_order_item.Status}
        </ZText>
      </View>
      <View style={{ backgroundColor: colors.mainBackground }}>
        <FlatList
          data={title}
          renderItem={renderTitle}
          keyExtractor={(Item, index) => '' + index}
          horizontal={true}
          contentContainerStyle={{ paddingVertical: 10 }}
        />
      </View>

      <ScrollView
        onScroll={handleScroll}
        ref={scrollRefWO}
        contentContainerStyle={{}}
        style={{ flexGrow: 1, backgroundColor: colors.pagebackground }}
      >
        <View style={{ paddingBottom: insets.bottom }}>
          {/* General Information */}
          <View
            onLayout={event =>
              (sectionAddress['General Information'] =
                event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
            }}
          >
            <SectionTitle
              style={{
                paddingLeft: 15,
                fontSize: 18,
                fontFamily: Config.font.bold,
                paddingVertical: 10,
              }}
              title={'General Information'}
            />
            <FlatList
              data={arrayWorDetail.slice(0, 4)}
              renderItem={renderDetails}
              keyExtractor={(Item, index) => '' + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>

          {/* Service Datail */}
          <View
            onLayout={event =>
              (sectionAddress['Service Detail'] = event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
              marginVertical: 10,
              //  paddingHorizontal: 15,
            }}
          >
            <SectionTitle
              style={{
                paddingLeft: 15,
                fontSize: 18,
                fontFamily: Config.font.bold,
                paddingVertical: 10,
              }}
              title={'Service Detail'}
            />
            <FlatList
              data={arrayWorDetail.slice(4, 7)}
              renderItem={renderDetails}
              keyExtractor={(Item, index) => '' + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
          {/* Description */}
          <View
            onLayout={event =>
              (sectionAddress['Description'] = event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              marginBottom: 10,
              paddingVertical: 10,
              // marginVertical: 10,
              paddingHorizontal: 15,
            }}
          >
            <SectionTitle
              style={{
                fontSize: 18,
                fontFamily: Config.font.bold,
                paddingVertical: 10,
              }}
              title={'Description'}
            />
            <ZText style={{ fontSize: 13, marginVertical: 10 }}>
              {work_order_item.FaultDescription}
            </ZText>
          </View>

          {/* Photos*/}
          <View
            onLayout={event =>
              (sectionAddress['Photo'] = event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
              paddingHorizontal: 15,
            }}
          >
            <SectionTitle
              style={{
                fontSize: 18,
                fontFamily: Config.font.bold,
                paddingVertical: 10,
              }}
              title={`Photos/Videos (${rawdataImg?.length || 0})`}
            />
            <View style={{ fontSize: 13, marginTop: 10 }}>
              <ZPhotosHistory
                rawdata={rawdataImg}
                enableClose={false}
                uriOrBase64={true}
                OnPhotoPress={PhotoView}
                //  OnDelectPress={deleteAlert}
              />
            </View>
          </View>

          {/* Task Lines */}

          {/*      <View
            onLayout={(event) =>
              (sectionAddress["Task"] = event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
              paddingHorizontal: 15,
              marginTop: 10,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <SectionTitle
                style={{
                  fontSize: 18,
                  fontFamily: Config.font.bold,
                  paddingVertical: 10,
                }}
                title={"Tasks"}
              />
              <TouchableOpacity onPress={() => setShowTask(true)}>
                <ZText
                  style={{ fontFamily: Config.font.bold, color: colors.button }}
                >
                  View All
                </ZText>
              </TouchableOpacity>
            </View>
            Task Line Description 
            <ZText style={{ fontSize: 13, paddingVertical: 5 }}>
              {WODescription}
            </ZText>
             Task Line Count
            <ZText
              style={{
                fontSize: 13,
                fontWeight: "bold",
                paddingVertical: 10,
              }}
            >
              {`Task Lines : ${taskCompleteCount || 0} / ${taskAllcount || 0}`}
            </ZText>
            Task List 
            <FlatList
              data={taskLines}
              renderItem={renderTaskLine}
              keyExtractor={(Item, index) => Item.TaskName + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View> */}

          <View
            onLayout={event =>
              (sectionAddress['Additional Information'] =
                event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
              paddingHorizontal: 15,
              marginTop: 10,
            }}
          >
            <FlatList
              data={rawdataAddtionInfo}
              renderItem={renderAdditioanl}
              keyExtractor={(Item, index) => '' + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
        </View>
      </ScrollView>

      <Portal>
        {/* Task Line */}
        <Modal
          style={{ justifyContent: 'flex-end', flex: 1 }}
          visible={showTask}
        >
          <ScrollView
            style={
              {
                // alignItems: 'center',
                // justifyContent: 'center',
              }
            }
          >
            <TouchableOpacity
              style={{
                alignItems: 'flex-end',
                marginBottom: 15,
                marginRight: 15,
              }}
              onPress={() => {
                Reload = '0';
                setShowTask(!showTask);
                //  ReloadTask()
              }}
            >
              <Ionicons name="close-circle" size={25} color={'white'} />
            </TouchableOpacity>

            <View
              style={{
                marginTop: 10,
                backgroundColor: 'white',
                borderTopRightRadius: 20,
                borderTopLeftRadius: 20,
                paddingHorizontal: 10,
              }}
            >
              <ZText
                style={{
                  // color: colors.text1,
                  fontSize: 18,
                  fontWeight: 'bold',
                  paddingVertical: 10,
                  marginTop: 10,
                }}
              >
                Tasks Lines
              </ZText>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingVertical: 15,
                }}
              >
                <TouchableOpacity
                  ref={perviousRef}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    flex: 1,
                  }}
                  onPress={goToPreviousPage}
                  disabled={currentPage === 0}
                >
                  <Ionicons
                    name="chevron-back-outline"
                    size={23}
                    color={currentPage === 0 ? colors.bgColor : colors.button}
                  />
                  <ZText
                    style={{
                      fontSize: 16,
                      color: currentPage === 0 ? colors.bgColor : colors.button,
                    }}
                  >
                    Previous
                  </ZText>
                </TouchableOpacity>

                <View style={{ flex: 1, alignItems: 'center' }}>
                  <Text style={{ fontSize: 16, fontWeight: 'bold' }}>
                    {currentPage + 1} of {taskAllcount}
                  </Text>
                </View>
                <TouchableOpacity
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    flex: 1,
                  }}
                  onPress={goToNextPage}
                  disabled={currentPage === taskLines.length - 1}
                >
                  <ZText
                    style={{
                      fontSize: 16,
                      color:
                        currentPage === taskLines.length - 1
                          ? colors.bgColor
                          : colors.button,
                    }}
                  >
                    Next
                  </ZText>
                  <Ionicons
                    name="chevron-forward-outline"
                    size={23}
                    color={
                      currentPage === taskLines.length - 1
                        ? colors.bgColor
                        : colors.button
                    }
                  />
                </TouchableOpacity>
              </View>

              <View>
                <PagerView
                  scrollEnabled={enable}
                  ref={pagerRef}
                  style={{
                    width: Config.devWidth * 0.94,
                    height: Config.devHeight * 0.6,
                  }}
                  onPageSelected={e => onPageSelected(e)}
                  initialPage={currentPage}
                >
                  {taskLines.map((item, index) =>
                    renderPagerViewItem({ item, index }),
                  )}
                </PagerView>
              </View>

              {/* <Seperaterline
                style={{ marginHorizontal: -15, marginVertical: 5 }}
              />
              <ZAppButton
                onPress={() => {
                  Reload = '1'
                  getUpdateTask(currentPage)
                }}
                caption={'Submit'}
              /> */}
            </View>
          </ScrollView>
        </Modal>
      </Portal>

      {/*  </>
      )} */}
    </Provider>
  );
};

const formatDate = () => {
  var monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const today = new Date();
  var date = today.getDate(); //Current Date
  var month = today.getMonth() + 1; //Current Month
  var month_ = monthNames[today.getMonth()]; //Current Month with name
  var year = today.getFullYear(); //Current Year
  var hours = today.getHours(); //Current Hours
  var min = today.getMinutes(); //Current Minutes
  var sec = today.getSeconds(); //Current Seconds
  //Formate for date and time
  //yyyy-MM-dd hh:mm:ss
  DateAndTime =
    year + '-' + month + '-' + date + ' ' + hours + ':' + min + ':' + sec;
  ZConsole('Current Date and Time  ', DateAndTime);
  //yyyy-MM-dd
  TodayDate = year + '-' + month + '-' + date;

  ZConsole('Today ', TodayDate);
};
