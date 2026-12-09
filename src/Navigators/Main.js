import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  ExampleContainer,
  ViewMember,
  AssetVerification,
  AssetHistory,
  EditCategory,
  StoresList,
  Store,
  MaterialHistory,
  Profile,
  ChangePassword,
  PasswordReset,
  CreateNewRequest,
  CreateNewRequest1,
  CreateNewRequest2,
  CreateNewRequest3,
  CreateNewRequestWO,
  CreateNewRequest2WO,
  CreateNewRequest3WO,
  WorkOrderList,
  WorkOrderDetails,
  ViewMedia,
  SupervisorTeam,
  SupervisorCalender,
  SupervisorTeamMap,
  Estimation,
  CustomerHistory,
  SSHistoryDetails,
  RMHistoryDetails,
  Notes,
  ActionWorkOrderHistory,
  BookMaterial,
  AddPhotoVideo,
  NewMaterialBooking,
  NewMaterialReqBooking,
  ChangeStatus,
  AssetRegister,
  AIWOAssistance,
  ChangeStatus2,
  Map,
  Calendars,
  PhotoVideoDelete,
  RemoveMember,
  BaseUnitCreation,
  BaseUnitVerification,
  SalesEnquiry,
  PunchIn,
  MultiPunchIn,
  MultiPunchOut,
  ViewTeamMemberWO,
  Notification,
  PhotoView,
  AddMember,
  HomePage,
  ImageTimeStamp,
  Attendance,
  RMWOHistory,
  PPWOHistory,
  SSWOHistory,
  WOHistoryDetails,
  BeaconScanner,
  LinkBeacon,
  StoreDetails,
  MaterialRequestHistory,
  BookMaterialRequest,
  SignatureHoldWO,
  PendingVerification,
  InVoice,
  PTW,
  BaseUnitScan,
  AddNotes,
  Attachment,
  AttachmentViewer,
  CreateNewRequestScan,
  CreateNewRequestScan1,
  CreateNewRequestScan2,
  CreateNewRequestScan3,
  WOAddTeam,
  DraftMTR,
  MTRequestList,
  PendingAcknowledgement,
  StockAcknowledgement,
  MTRAttachements,
  MTRForm1,
  MTRForm2,
  MTRForm3,
  MTRFormDetails,
  MTREditItems,
  ViewAssetDetails,
  AssetHistoryWO,
  PendingVerificationWOList,
  PVWorkOrderDetails,
  TagBaseUnit,
  ViewAssetDetailsBaseUnit,
  GetMapLocation,
  RFIDList,
  Receipt,
  SupervisorTechnicians,
  PendingGatePass,
  PendingGatepassDetails,
  GatePassInDetails,
  OpenGatePass,
  AssetAttachmentViewer,
  GatePassInHistory,
  ReportedBySearch,
  AssetReplacement,
  AssetAddNotes,
  TagReplaceBaseUnit,
  AssetReviewApproval,
  AssetLocationForm,
  PendingDispatch,
  PendingDispatchDetails,
  PendingPunchActionsReview,
  TechnicianAttendanceList,
  PunchsAmendment,
  AdhocPurchase,
  GroupWO,
  MergeWO,
  PlannedWO,
  HelperWO,
  WorkorderStaff,
  AddAttachement
} from '@/Containers';

import {
  AssetAddSubmitForm,
  AddLocation,
  AddLocationAssetBaseScan,
  AddCategory,
  AddProductDetails,
  AddAssetCondition,
  AddAssetInfo,
  AddPhotos,
  IncidentUpdate,
  IncidentLocation,
  IncidentMedia,
  IncidentHistory,
  IncidentHistoryDetails,
  ExceptionPunchOut,
} from '@/Containers';
import {
  AssetAddSubmitFormFMD,
  AddLocationFMD,
  AddCategoryFMD,
  AddProductDetailsFMD,
  AddAssetConditionFMD,
  AddAssetInfoFMD,
  AddPhotosFMD,
  AddLocationAssetBaseScanFMD,
  AssetVerificationFMD,
  Location,
} from '@/Containers';

import {
  AssetVerifyAssetInfo,
  AssetVerifyAssetInfoFMD,
  AssetVerifyCategory,
  AssetVerifyCategoryFMD,
  AssetVerifyLocation,
  AssetVerifyCondition,
  AssetVerifyPhoto,
  AssetVerifyPhotosFMD,
  AssetVerifySubmitForm,
  AssetVerifyProductDetails,
  AssetVerifySubmitFormFMD,
  AssetVerifySubmitFormReviewFMD,
  AssetVerifySubmitFormFMDRejection,
  ModifyResubmitFormReviewFMD,
  OpenGatePassList,
} from '@/Containers';

import { Config, colors } from '@/Config';
import { t } from 'i18next';
import { ZConsole } from '@/Services/zFunctions';
import AssetHistoryFMD from '@/Containers/AssetHistoryFMD';
import assetVerifyLocationFMD from '@/Containers/AssetVerification/assetVerifyLocationFMD';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// @refresh reset
const MainNavigator = props => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        name={'homeStack'}
        component={HomeStack}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

const HomeStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        name={'home'}
        component={HomePage}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name={'imageTimeStamp'}
        component={ImageTimeStamp}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Team Members',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'SupervisorTeam'}
        component={SupervisorTeam}
      />

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Teams Calender',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'SupervisorCalender'}
        component={SupervisorCalender}
      />

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Teams Map',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'SupervisorTeamMap'}
        component={SupervisorTeamMap}
      />

      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Add New Member',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'memberAdd'}
        component={AddMember}
        initialParams={{ isRemove: false }}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Remove Member',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'memberRemove'}
        component={RemoveMember}
        initialParams={{ isRemove: true }}
      />

      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,

          title: 'View Member',

          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'Viewmember'}
        component={ViewMember}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Notification',

          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'notification'}
        component={Notification}
      />

      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Media',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'PhotoView'}
        component={PhotoView}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Pending for Signature WO',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'SignatureHoldWO'}
        component={SignatureHoldWO}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Reviewed By',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'ReportedBySearch'}
        component={ReportedBySearch}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Pending Verification',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'PendingVerification'}
        component={PendingVerification}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Pending Verification WO',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'PendingVerificationWO'}
        component={PendingVerificationWOList}
      />

      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Pending Verification WO Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'PVWorkOrderDetails'}
        component={PVWorkOrderDetails}
      />

      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Pending Dispatch',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'SupervisorPendingDispatch'}
        component={PendingDispatch}
      />

      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Pending Dispatch Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'PendingDispatchDetails'}
        component={PendingDispatchDetails}
      />

      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Punch Actions Review',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'SupervisorPunchActions'}
        component={PendingPunchActionsReview}
      />

      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Technician Pending Attendance',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'TechnicianAttendanceList'}
        component={TechnicianAttendanceList}
      />

      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Punch Amendment',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'PunchsAmendment'}
        component={PunchsAmendment}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'RM WO History',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'RMWOHistory'}
        component={RMWOHistory}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'SS WO History',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'SSWOHistory'}
        component={SSWOHistory}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'PPM WO History',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'PPMWOHistory'}
        component={PPWOHistory}
      />

      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Workorder History',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'SSHistoryDetails'}
        component={SSHistoryDetails}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Workorder History',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'RMHistoryDetails'}
        component={RMHistoryDetails}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Workorder History',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'WOHistoryDetails'}
        component={WOHistoryDetails}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Workorder History',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'ActionWorkOrder'}
        component={ActionWorkOrderHistory}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Workorder History',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'WOHistoryFlow'}
        component={WOHistoryFlow}
      />

      <Stack.Screen
        name={'Assetverification'}
        component={AssetVerificationStack}
        initialParams={{ isEdit: false }}
        options={({ navigation, route }) => ({
          title: 'Asset Verification',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: false,
          title: 'Asset History (Last 30D)',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'AssetHistoryStack'}
        component={AssetHistoryStack}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: false,
          title: 'My Added Asset (Last 30D)',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'AssetHistoryStackFMD'}
        component={AssetHistoryStackFMD}
      />

      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Asset Manual Search',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'assetLocationForm'}
        component={AssetLocationForm}
      />

      <Stack.Screen
        options={({ navigation, route }) => ({
          title: 'Edit Categorization',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'Editcategory'}
        component={EditCategory}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          title: 'Create New Asset',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'CreateNewAsset'}
        component={CreateNewAssetStack}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          title: 'Create New Asset',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'CreateNewAssetFMD'}
        component={CreateNewAssetStackFMD}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          title: 'Stores List',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'StoresStack'}
        component={StoresStack}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          title: 'Incident',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'IncidentStack'}
        component={IncidentStack}
      />

      <Stack.Screen
        options={{
          title: 'Asset Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'ViewAssetDetails'}
        component={ViewAssetDetails}
      />

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Incident History',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'IncidentHistory'}
        component={IncidentHistory}
      />
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Incident Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'IncidentHistoryDetails'}
        component={IncidentHistoryDetails}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          title: 'Beacon Registration',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'BeaconStack'}
        component={BeaconStack}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Material Consumed History',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'MaterialHistory'}
        component={MaterialHistory}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Material Request History',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'MaterialRequestHistory'}
        component={MaterialRequestHistory}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Estimation ',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'BookMaterialRequest'}
        component={BookMaterialRequest}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: false,

          title: 'Profile',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'ProfileStack'}
        component={ProfileStack}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: false,
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'CreateNewRequestStack'}
        component={CreateNewRequestStack}
      />

      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: false,
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'CreateNewRequestScanStack'}
        component={CreateNewRequestScanStack}
      />

      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: false,
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'CreateNewRequestWOStack'}
        component={CreateNewRequestWOStack}
      />

      <Stack.Screen
        options={{
          title: 'Scan',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'BaseUnitScan'}
        component={BaseUnitScan}
      />
      <Stack.Screen
        screenOptions={{
          headerShown: false,
        }}
        options={({ navigation, route }) => ({
          title: 'Workorder List',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'WorkOrderStack'}
        component={WorkOrderStack}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Map',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'map'}
        component={Map}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Calendar',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'calendar'}
        component={Calendars}
      />

      <Stack.Screen
        screenOptions={{
          headerShown: false,
        }}
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Create Base Unit',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'BaseUnit'}
        component={BaseUnitCreation}
      />
      <Stack.Screen
        screenOptions={{
          headerShown: false,
        }}
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Tag Baseunit',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'TagBaseUnit'}
        component={TagBaseUnit}
      />
      <Stack.Screen
        screenOptions={{
          headerShown: false,
        }}
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Location Tag Replacement',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'TagReplaceBaseUnit'}
        component={TagReplaceBaseUnit}
      />
      <Stack.Screen
        screenOptions={{
          headerShown: false,
        }}
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Manage Baseunit',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'BaseUnitVerification'}
        component={BaseUnitVerification}
      />

      <Stack.Screen
        screenOptions={{
          headerShown: false,
        }}
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Baseunit Location',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'GetMapLocation'}
        component={GetMapLocation}
      />

      <Stack.Screen
        screenOptions={{
          headerShown: false,
        }}
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Asset RFID',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'RFIDList'}
        component={RFIDList}
      />

      <Stack.Screen
        screenOptions={{
          headerShown: false,
        }}
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Asset Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'ViewAssetDetailsBaseUnit'}
        component={ViewAssetDetailsBaseUnit}
      />
      <Stack.Screen
        screenOptions={{
          headerShown: true,
        }}
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'New Location',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'location'}
        component={Location}
      />

      <Stack.Screen
        screenOptions={{
          headerShown: true,
        }}
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Asset Replacement',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'assetReplacement'}
        component={AssetReplacement}
      />

      <Stack.Screen
        screenOptions={{
          headerShown: true,
        }}
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Sales Enquiry',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'SalesEnquiry'}
        component={SalesEnquiry}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Punch In',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'PunchIn'}
        component={PunchIn}
        initialParams={{ isRemove: false }}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Punch Out',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'PunchOut'}
        component={PunchIn}
        initialParams={{ isRemove: true }}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Add Missed Punch',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'ExceptionPunchOut'}
        component={ExceptionPunchOut}
        initialParams={{ isRemove: true }}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Group Punch In',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'MultiPunchIn'}
        component={MultiPunchIn}
        initialParams={{ isPunchOut: false }}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Group Punch Out',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'MultiPunchOut'}
        component={MultiPunchOut}
      />

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Material Transfer Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'addedMTR'}
        component={DraftMTR}
        initialParams={{ isEdit: true }}
      />

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Material Transfer Request List',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'mTRequestList'}
        component={MTRequestList}
        initialParams={{ isEdit: true }}
      />

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Pending Acknowledgement',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'pendingMTR'}
        component={PendingAcknowledgement}
        initialParams={{ isEdit: true }}
      />
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Stock Acknowledgement',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'stockMTR'}
        component={StockAcknowledgement}
        initialParams={{ isEdit: true }}
      />

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Attchements',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'attcheMTR'}
        component={MTRAttachements}
        initialParams={{ isEdit: true }}
      />

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Material Request Item',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'editMTR'}
        component={MTREditItems}
        initialParams={{ isEdit: true }}
      />

      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: false,
          title: 'Material Transfer Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'MTRStack'}
        component={MaterialTransferRequestStack}
      />

      <Stack.Screen
        name={'PendingGatePassStack'}
        component={PendingGatePassStack}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Movement History',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'GatepassinHistory'}
        component={GatePassInHistory}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Movement History Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'GatepassinDetails'}
        component={GatePassInDetails}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Open GatePass-in',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'opengatepass'}
        component={OpenGatePass}
      />
    </Stack.Navigator>
  );
};

const MaterialTransferRequestStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Material Transfer Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'mtrForm1'}
        component={MTRForm1}
        initialParams={{ isEdit: true }}
      />

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Material Transfer Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'mtrForm2'}
        component={MTRForm2}
        initialParams={{ isEdit: true }}
      />

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Attchements',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'mtrForm3'}
        component={MTRForm3}
        initialParams={{ isEdit: true }}
      />

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Material Transfer Request List',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'mtrFormDetails'}
        component={MTRFormDetails}
        initialParams={{ isEdit: true }}
      />
    </Stack.Navigator>
  );
};

const CreateNewAssetStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      {/*   <Stack.Screen
        options={{
          title: 'Add Product Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddProductDetails'}
        component={AddProductDetails}
      /> */}
      {/*  <Stack.Screen
        options={{
          title: 'Add Asset Info',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddAssetInfo'}
        component={AddAssetInfo}
      />  */}

      <Stack.Screen
        options={{
          title: 'Add Location',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddLocation'}
        component={AddLocation}
      />
      <Stack.Screen
        options={{
          title: 'Add Location',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddLocationBaseScan'}
        component={AddLocationAssetBaseScan}
      />
      <Stack.Screen
        options={{
          title: 'Add Category',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddCategory'}
        component={AddCategory}
      />
      <Stack.Screen
        options={{
          title: 'Add Product Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddProductDetails'}
        component={AddProductDetails}
      />
      <Stack.Screen
        options={{
          title: 'Add Asset Condition',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddAssetCondition'}
        component={AddAssetCondition}
      />
      <Stack.Screen
        options={{
          title: 'Add Asset Info',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddAssetInfo'}
        component={AddAssetInfo}
      />
      <Stack.Screen
        options={{
          title: 'Add Photos',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddPhotos'}
        component={AddPhotos}
      />
      <Stack.Screen
        options={{
          title: 'Asset Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddDetails'}
        component={AssetVerification}
        initialParams={{ isEdit: true }}
      />
      <Stack.Screen
        options={{
          title: 'Asset Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetAddSubmitForm'}
        component={AssetAddSubmitForm}
        initialParams={{ isEdit: true }}
      />
    </Stack.Navigator>
  );
};
const CreateNewAssetStackFMD = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerTitleStyle: {
          fontFamily: Config.font.regular,
        },
        keyboardHandlingEnabled: true,
      }}
    >
      <Stack.Screen
        options={{
          title: 'Select Location',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddLocationFMD'}
        component={AddLocationFMD}
      />
      <Stack.Screen
        options={{
          title: 'Select Location',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddLocationBaseScanFMD'}
        component={AddLocationAssetBaseScanFMD}
      />
      <Stack.Screen
        options={{
          title: 'Select Category',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddCategoryFMD'}
        component={AddCategoryFMD}
      />
      <Stack.Screen
        options={{
          title: 'Add Manf. Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddProductDetailsFMD'}
        component={AddProductDetailsFMD}
      />
      <Stack.Screen
        options={{
          title: 'Add Asset Condition',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddAssetConditionFMD'}
        component={AddAssetConditionFMD}
      />
      <Stack.Screen
        options={{
          title: 'Add Asset Info',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddAssetInfoFMD'}
        component={AddAssetInfoFMD}
      />
      <Stack.Screen
        options={{
          title: 'Add Photos',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddPhotosFMD'}
        component={AddPhotosFMD}
      />
      <Stack.Screen
        options={{
          title: 'Asset Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddDetails'}
        component={AssetVerificationFMD}
        initialParams={{ isEdit: true }}
      />
      <Stack.Screen
        options={{
          title: 'Asset Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetAddSubmitFormFMD'}
        component={AssetAddSubmitFormFMD}
        initialParams={{ isEdit: true }}
      />
    </Stack.Navigator>
  );
};

const IncidentStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerTitleStyle: {
          fontFamily: Config.font.regular,
        },
        keyboardHandlingEnabled: true,
      }}
    >
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'New Incident',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'IncidentMedia'}
        component={IncidentMedia}
      />

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Incident Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'IncidentUpdate'}
        component={IncidentUpdate}
      />

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Incident Location',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'IncidentLocation'}
        component={IncidentLocation}
      />
    </Stack.Navigator>
  );
};

const AssetVerificationStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        options={{
          title: 'Asset Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetVerifySubmitForm'}
        component={AssetVerifySubmitForm}
        initialParams={{ isEdit: true }}
      />
      <Stack.Screen
        options={{
          title: 'Asset Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetVerifySubmitFormFMD'}
        component={AssetVerifySubmitFormFMD}
        initialParams={{ isEdit: true }}
      />
      <Stack.Screen
        options={{
          title: 'Asset Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'FMDRejection'}
        component={AssetVerifySubmitFormFMDRejection}
        initialParams={{ isEdit: true }}
      />
      <Stack.Screen
        options={{
          title: 'Asset Rejection Review',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetReviewApproval'}
        component={AssetReviewApproval}
        initialParams={{ isEdit: true }}
      />
      <Stack.Screen
        options={{
          title: 'Asset Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetVerifySubmitFormReviewFMD'}
        component={AssetVerifySubmitFormReviewFMD}
        initialParams={{ isEdit: true }}
      />
      <Stack.Screen
        options={{
          title: 'Asset Confirmation',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'modifyResubmitFormReviewFMD'}
        component={ModifyResubmitFormReviewFMD}
        initialParams={{ isEdit: true }}
      />
      <Stack.Screen
        options={{
          title: 'New Location',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'location'}
        component={Location}
      />
      <Stack.Screen
        options={{
          title: 'Edit Location',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetVerifyLocation'}
        component={AssetVerifyLocation}
      />
      <Stack.Screen
        options={{
          title: 'Edit Location',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetVerifyLocationFMD'}
        component={assetVerifyLocationFMD}
      />
      <Stack.Screen
        options={{
          title: 'Edit Category',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetVerifyCategory'}
        component={AssetVerifyCategory}
      />
      <Stack.Screen
        options={{
          title: 'Edit Category',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetVerifyCategoryFMD'}
        component={AssetVerifyCategoryFMD}
      />
      <Stack.Screen
        options={{
          title: 'Edit Manufacturer Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetVerifyProductDetails'}
        component={AssetVerifyProductDetails}
      />
      <Stack.Screen
        options={{
          title: 'Edit Asset Condition',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetVerifyAssetCondition'}
        component={AssetVerifyCondition}
      />
      <Stack.Screen
        options={{
          title: 'Edit Asset Info',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetVerifyAssetInfo'}
        component={AssetVerifyAssetInfo}
      />
      <Stack.Screen
        options={{
          title: 'Edit Asset Info',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetVerifyAssetInfoFMD'}
        component={AssetVerifyAssetInfoFMD}
      />
      <Stack.Screen
        options={{
          title: 'Add Photos',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetVerifyPhotos'}
        component={AssetVerifyPhoto}
      />
      <Stack.Screen
        options={{
          title: 'Add Photos',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetVerifyPhotosFMD'}
        component={AssetVerifyPhotosFMD}
      />
      <Stack.Screen
        options={{
          title: 'Attachment View',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'assetAttachmentViewer'}
        component={AssetAttachmentViewer}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Asset Replacement',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'assetReplacement'}
        component={AssetReplacement}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Asset Notes',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'assetAddNotes'}
        component={AssetAddNotes}
      />
    </Stack.Navigator>
  );
};

const StoresStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        options={{ title: 'Stores List' }}
        name={'StoresList'}
        component={StoresList}
      />
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Store',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'Store'}
        component={Store}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          title: 'Store Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'StoreDetails'}
        component={StoreDetails}
      />
    </Stack.Navigator>
  );
};

const BeaconStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        options={{
          title: 'Beacon Scanner',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'BeaconScanner'}
        component={BeaconScanner}
      />
      <Stack.Screen
        options={{
          title: 'Link Beacon',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'LinkBeacon'}
        component={LinkBeacon}
      />
    </Stack.Navigator>
  );
};

const ProfileStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        options={{
          title: 'Profile',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'Profile'}
        component={Profile}
      />
      <Stack.Screen
        options={{
          title: 'Change Password',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'ChangePassword'}
        component={ChangePassword}
      />
    </Stack.Navigator>
  );
};

const CreateNewRequestStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        options={{
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'CreateNewRequest'}
        component={CreateNewRequest}
      />
      <Stack.Screen
        options={{
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'CreateNewRequest1'}
        component={CreateNewRequest1}
      />
      <Stack.Screen
        options={{
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'CreateNewRequest2'}
        component={CreateNewRequest2}
      />
      <Stack.Screen
        options={{
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'CreateNewRequest3'}
        component={CreateNewRequest3}
      />
      <Stack.Screen
        options={{
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'PhotoVideoDelete'}
        component={PhotoVideoDelete}
      />
      <Stack.Screen
        name={'AddDetails'}
        component={AssetVerification}
        initialParams={{ isEdit: true }}
      />

      <Stack.Screen
        options={{
          title: 'Reported By ',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'ReportedBySearch'}
        component={ReportedBySearch}
      />
    </Stack.Navigator>
  );
};

const CreateNewRequestScanStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        options={{
          title: 'Create New Request ',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'CreateNewRequest'}
        component={CreateNewRequestScan}
      />
      <Stack.Screen
        options={{
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'CreateNewRequest1'}
        component={CreateNewRequestScan1}
      />
      <Stack.Screen
        options={{
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'CreateNewRequest2'}
        component={CreateNewRequestScan2}
      />
      <Stack.Screen
        options={{
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'CreateNewRequest3'}
        component={CreateNewRequestScan3}
      />
      <Stack.Screen
        options={{
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'PhotoVideoDelete'}
        component={PhotoVideoDelete}
      />
      <Stack.Screen
        name={'AddDetails'}
        component={AssetVerification}
        initialParams={{ isEdit: true }}
      />
    </Stack.Navigator>
  );
};

const CreateNewRequestWOStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        options={{
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'CreateNewRequest'}
        component={CreateNewRequestWO}
      />
      <Stack.Screen
        options={{
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'CreateNewRequest2'}
        component={CreateNewRequestWO2}
      />
      <Stack.Screen
        options={{
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'CreateNewRequest3'}
        component={CreateNewRequestWO3}
      />
      <Stack.Screen
        options={{
          title: 'Create New Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'PhotoVideoDelete'}
        component={PhotoVideoDelete}
      />
      <Stack.Screen
        name={'AddDetails'}
        component={AssetVerification}
        initialParams={{ isEdit: true }}
      />
    </Stack.Navigator>
  );
};

const WorkOrderStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        options={{
          title: 'Workorder List',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'WorkOrderList'}
        component={WorkOrderList}
      />
      <Stack.Screen
        options={{
          title: 'Workorder Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'WorkOrderdetails'}
        component={WorkOrderDetails}
      />

      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Team Workorders',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'SupervisorTechnicians'}
        component={SupervisorTechnicians}
      />

      <Stack.Screen
        options={{
          title: 'Photo / Video',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'ViewMedia'}
        component={ViewMedia}
      />
      <Stack.Screen
        options={{
          title: 'Estimation',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'Estimation'}
        component={Estimation}
      />
      <Stack.Screen
        options={{
          title: 'Customer History',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'CustomerHistory'}
        component={CustomerHistory}
      />
      <Stack.Screen
        options={{
          title: 'Notes',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'Notes'}
        component={Notes}
      />
      <Stack.Screen
        options={{
          title: 'PTW',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'PTW'}
        component={PTW}
      />
      <Stack.Screen
        options={{
          title: 'Receipt',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'InVoice'}
        component={InVoice}
      />
      <Stack.Screen
        options={{
          title: 'Workorder History',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'ActionWorkOrder'}
        component={ActionWorkOrderHistory}
      />
      <Stack.Screen
        options={{
          title: 'Booked Material Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'BookMaterial'}
        component={BookMaterial}
      />
      <Stack.Screen
        options={{
          title: 'Add/Remove Member',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'ViewTeamMemberWO'}
        component={ViewTeamMemberWO}
      />
      <Stack.Screen
        options={{
          title: 'Add Member',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'WOAddTeam'}
        component={WOAddTeam}
      />
      <Stack.Screen
        options={{
          title: 'Quotation Lines',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'QuotationLines'}
        component={QuotationLines}
      />

      <Stack.Screen
        options={{
          title: 'Add Photo/Video',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddPhotoVideo'}
        component={AddPhotoVideo}
      />
      <Stack.Screen
        options={{
          title: 'Book New Material',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'NewMaterialBooking'}
        component={NewMaterialBooking}
      />
      <Stack.Screen
        options={{
          title: 'Book New Material Request',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'NewMaterialReqBooking'}
        component={NewMaterialReqBooking}
      />
      <Stack.Screen
        options={{
          title: 'Change Status',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'ChangeStatus'}
        component={ChangeStatus}
      />
      <Stack.Screen
        options={{
          title: 'Reviewed By',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'ReportedBySearch'}
        component={ReportedBySearch}
      />
      <Stack.Screen
        options={{
          title: 'View Assets',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AssetRegister'}
        component={AssetRegister}
      />
      <Stack.Screen
        options={{
          title: 'Asset Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'ViewAssetDetails'}
        component={ViewAssetDetails}
      />
      <Stack.Screen
        options={{
          title: 'Asset History',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AssetHistoryWO'}
        component={AssetHistoryWO}
      />
      <Stack.Screen
        options={{
          title: 'Add Notes',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddNotes'}
        component={AddNotes}
      />
      <Stack.Screen
        options={{
          title: 'Receipt',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'WOReceipt'}
        component={Receipt}
      />
      <Stack.Screen
        options={{
          title: 'Adhoc Purchase',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'WOAdhocPurchase'}
        component={AdhocPurchase}
      />
      <Stack.Screen
        options={{
          title: 'Attachment View',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'Attachment'}
        component={Attachment}
      />
      <Stack.Screen
        options={{
          title: 'Attachment View',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AttachmentViewer'}
        component={AttachmentViewer}
      />

      <Stack.Screen
        options={{
          title: 'AI Assistance',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AIWOAssistance'}
        component={AIWOAssistance}
      />
      <Stack.Screen
        options={{
          title: 'Group Workorder',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'GroupWO'}
        component={GroupWO}
      />
      <Stack.Screen
        options={{
          title: 'Merge Workorder',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'MergeWO'}
        component={MergeWO}
      />
      <Stack.Screen
        options={{
          title: 'Planned',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'PlannedWO'}
        component={PlannedWO}
      />
      <Stack.Screen
        options={{
          title: 'Planned Team',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'HelperWO'}
        component={HelperWO}
      />
      <Stack.Screen
        options={{
          title: 'Workorder Staff',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'WorkorderStaff'}
        component={WorkorderStaff}
      />
       <Stack.Screen
        options={{
          title: 'Add Attachement',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AddAttachement'}
        component={AddAttachement}
      />
    </Stack.Navigator>
  );
};

const AssetHistoryStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        options={{
          title: 'Asset History (Last 30D)',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AssetHistory'}
        component={AssetHistory}
      />
      <Stack.Screen
        options={{
          title: 'Asset Details View',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AssetVerification'}
        component={AssetVerification}
        initialParams={{ isEdit: true }}
      />
    </Stack.Navigator>
  );
};
const AssetHistoryStackFMD = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
      }}
    >
      <Stack.Screen
        options={{
          title: 'My Added Asset (Last 30D)',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AssetHistoryFMD'}
        component={AssetHistoryFMD}
      />
      <Stack.Screen
        options={{
          title: 'Asset Details View',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'AssetVerificationFMD'}
        component={AssetVerificationFMD}
        initialParams={{ isEdit: true }}
      />
    </Stack.Navigator>
  );
};

const PendingGatePassStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        options={{
          title: 'Pending Gate Pass-in',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'PendingGatePass'}
        component={PendingGatePass}
      />
      <Stack.Screen
        options={{
          title: 'Awaiting Entry Details',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        }}
        name={'PendingGatePassDeatails'}
        component={PendingGatepassDetails}
      />
      <Stack.Screen
        options={({ navigation, route }) => ({
          headerShown: true,
          title: 'Open GatePass-in',
          headerTitleStyle: {
            fontFamily: Config.font.regular,
          },
        })}
        name={'opengatepass'}
        component={OpenGatePass}
      />
    </Stack.Navigator>
  );
};

export default HomeStack;

const HeaderRight = ({ onPressCart = null }) => {
  return (
    <TouchableOpacity style={{ marginRight: 15 }} onPress={null}>
      <Ionicons name={'person-outline'} size={25} color={'white'} />
    </TouchableOpacity>
  );
};

const HeaderRight2 = ({ onPressCart = null }) => {
  return (
    <TouchableOpacity style={{ marginRight: 15 }} onPress={null}>
      <Ionicons name={'power-outline'} size={25} color={'white'} />
    </TouchableOpacity>
  );
};

const HeaderRight3 = ({ onPressCart = null }) => {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <TouchableOpacity style={{ marginRight: 20 }} onPress={null}>
        <Ionicons name={'search-outline'} size={25} color={'white'} />
      </TouchableOpacity>
      <TouchableOpacity style={{ marginRight: 15 }} onPress={null}>
        <Ionicons name={'power-outline'} size={25} color={'white'} />
      </TouchableOpacity>
    </View>
  );
};
