/*
 load api data if the previous call made before 1 hour
 */

import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { navigateAndSimpleReset } from '@/Navigators/utils';
import { EndPoints, Config } from '../Config';
import { apiPost, apiPostMedia, apiPostSecurity } from './api2';
//Image Upload
import ReactNativeBlobUtil from 'react-native-blob-util';
import RNFS from 'react-native-fs';
import { setLoginLoading, setAppLoading } from '@/Store/globalReducer';
import moment from 'moment';
import {
  ZConsole,
  ZCommon,
  decryptData,
  devLocation,
  YesNo,
  myPosition,
} from './zFunctions';
import { StockAcknowledgement } from '@/Containers';

//const usrID = () => Config.userInfo.Id
//const adtID = () => Config.currentAudit.auditID

const commonAPICall = async (ep, headers, mname) => {
  ZConsole(mname + ' api call');
  ZConsole(ep + ' headers ', JSON.stringify(headers));
  // ZCommon.dispatch(setAppLoading(true))
  // ZCommon.ShowLoading(true)
  const response = await apiPost(ep, headers);
  // ZCommon.dispatch(setAppLoading(false))
  // ZCommon.ShowLoading(false)
  ZConsole(mname + ' response', JSON.stringify(response));
  if (response && response.error) {
    ZConsole(mname + ' api error', response.error);
    return null;
  } else if (
    response &&
    response.data?.ErrorDetails &&
    response.data?.ErrorDetails[0]?.LoggedIn === 'true'
  ) {
    alert(response.data.ErrorDetails[0].ErrorMessage);
    navigateAndSimpleReset('login');
    return null;
  } else if (response && response.data) {
    /*    ZConsole(mname + ' api response')
     console.dir(response.data)
     if (__DEV__) {
       console.dir(response.data)
     } */
    return response.data;
  } else return null;
};

const commonAPICallSecurity = async (ep, headers, mname, body) => {
  ZConsole(mname + ' api call');
  ZConsole(' End Point ', ep);
  ZConsole(' headers ', JSON.stringify(headers));
  ZConsole(' body ', JSON.stringify(body));

  const response = await apiPostSecurity(ep, headers, JSON.stringify(body));
  ZConsole(mname + ' response', JSON.stringify(response));

  if (response && response.error) {
    ZConsole(mname + ' api error', response.error);
    return null;
  } else if (response && response.data) {
    return response.data;
  } else return null;
};

const commonAPICallMedia = async (ep, headers, fdata) => {
  ZConsole(ep + ' headers ', JSON.stringify(headers));

  // ZCommon.dispatch(setAppLoading(true))
  //ZCommon.ShowLoading(true)
  const response = await apiPostMedia(ep, headers, fdata);
  // ZCommon.dispatch(setAppLoading(false))
  // ZCommon.ShowLoading(false)

  if (response && response.error) {
    return null;
  } else if (response && response.data) {
    /*    
     console.dir(response.data)
     if (__DEV__) {
       console.dir(response.data)
     } */
    return response.data;
  } else return null;
};

const headerUser = () => ({
  LoginUserId: Config.userInfo?.Id || null,
  UserId: Config.userInfo?.Id || null,
});

export const checkLoginStatus = async () => {
  const params = {
    username: 'ishwar1902',
    password: 'abcd1234$',
  };
  login(params);
  return;
  let credentials = await AsyncStorage.getItem('credentials');
  if (credentials) {
    credentials = JSON.parse(credentials);
    const params = {
      username: credentials.username,
      password: credentials.password,
    };
    login(params);
  } else {
    navigateAndSimpleReset('login');
  }
};

export const gotoSignIn = async () => {
  Config.userInfo = null;
  Config.Token = '';
  Config.credentials = null;
  await AsyncStorage.removeItem('credentials');
  navigateAndSimpleReset('signin');
};

export const gotoHomePage = async () => {
  navigateAndSimpleReset('login');
};

export const login2 = async params => {
  ZConsole('login api call');

  const headers = {
    EmailAddress: params.username,
    Pswd: params.password,
  };

  ZCommon.dispatch(setAppLoading(true));
  ZCommon.dispatch(setLoginLoading(true));
  const response = await apiPost(EndPoints.loginAPI, headers);
  ZConsole('login response', JSON.stringify(response));
  ZCommon.ShowLoading(false);
  ZCommon.dispatch(setLoginLoading(false));
  ZCommon.dispatch(setAppLoading(false));
  if (response && response.error) {
    ZCommon.ShowSnack('Login Failed.\nSomething went wrong\n' + response.error);
  } else if (response?.data?.Status === '1') {
    const credentials = {
      username: decryptData(params.username),
      password: decryptData(params.password),
    };

    AsyncStorage.setItem('credentials', JSON.stringify(credentials));
    ZConsole('credentials saved in phone');
    Config.userInfo = response.data.CheckAuthenticationApp[0];
    // Config.loginResponse = response.data.Users
    Config.credentials = credentials;
    Config.Token = response.data.Token;
    navigateAndSimpleReset('Main');
  } else {
    AsyncStorage.removeItem('credentials');
    const msg =
      response?.data?.Users?.Error || response?.data?.Users?.ErrorMessage || '';
    ZCommon.ShowSnack('Login Failed. Credentials might be invalid.\n ' + msg);
  }
};

export const login = async params => {
  /**
      show loading
      call api
      get response
      response action
 
      success > dashboard
      fail > login page
      */

  ZConsole('login api call');

  const headers = {
    User: params.username,
    Pswd: params.password,
    CookieId: Config.deviceID,
    responseToken: params.responseToken,
    TokenId: params.TokenId,
    IsReact: '1',
  };

  ZCommon.ShowLoading(true);
  ZCommon.dispatch(setLoginLoading(true));

  const response = await apiPost(EndPoints.loginAPI, headers);
  ZConsole('login response', JSON.stringify(response));

  if (response && response.error) {
    ZCommon.ShowLoading(false);
    ZCommon.dispatch(setLoginLoading(false));
    ZCommon.ShowSnack('Login Failed.\nSomething went wrong\n' + response.error);
    if (!params.fromLogin) navigateAndSimpleReset('login');
  } else if (
    response &&
    response.data &&
    response.data.Status?.toLowerCase() === 'true'
  ) {
    const token = response.data.Token;
    const date = response.CreateDate;
    const user = params.username;

    ZCommon.ShowSnack('Login Success!');
    ZCommon.ShowLoading(false);
    ZCommon.dispatch(setLoginLoading(false));
    const credentials = {
      username: params.username,
      password: params.password,
      remember: params.remember,
    };
    const logInfo = {
      TokenId: token,
      CreateDate: date,
      UserName: user,
      isLoggedIn: true,
    };
    AsyncStorage.setItem('logInfo', JSON.stringify(logInfo));
    if (params.remember)
      AsyncStorage.setItem('credentials', JSON.stringify(credentials));

    Config.userInfo = response.data.CheckAuthenticationApp[0];
    Config.isPhotoRestricted =
      Config.userInfo.isPhotoRestricted === 'False' ? false : true;
    Config.isAssignTechnician =
      Config.userInfo.isAssignTechnician === 'False' ? false : true;
    Config.isTransferTechnician =
      Config.userInfo.isTransferTechnician === 'False' ? false : true;

    // Config.isPhotoRestricted = false
    // Config.isAssignTechnician = false
    // Config.isTransferTechnician = false

    Config.Token = response.data.Token;
    Config.credentials = credentials;
    navigateAndSimpleReset('Main');
  } else {
    ZCommon.ShowLoading(false);
    ZCommon.dispatch(setLoginLoading(false));
    ZCommon.ShowSnack('Login Failed. Credentials seems invalid. ');
    if (!params.fromLogin) navigateAndSimpleReset('login');
  }
  //navigateAndSimpleReset('Main')
};

export const logout = async () => {
  /**
      remove credential information
      reset navigation     
      */
  const result = await YesNo('Alert', 'Are you sure to logout ?');
  if (result === 'no') return;

  gotoSignIn();
};

export const apiLogin = async params => {
  const headers = {
    User: params.username,
    Pswd: params.password,
    CookieId: Config.deviceID,
    responseToken: params.responseToken,
    TokenId: params.TokenId,
    IsReact: '1',
    // IsCaptchaEnabled:params.IsCaptchaEnabled,
  };
  return await commonAPICall(EndPoints.loginAPI, headers, 'Login Details');
};

export const apiGetPendingWOCount = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetPendingWOCountAPI,
    headers,
    'Over All count data',
  );
};

export const apiGetPendingAllWO = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetPendingAllWOAPI,
    headers,
    'Over all WO data',
  );
};

export const apiGetTechOfflineDetails = async () => {
  const headers = {
    UserId: Config.userInfo.ID,
    Token: Config.userInfo.OfflineToken,
    //  SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetTechOfflineDetails,
    headers,
    'GetTechOfflineDetails',
  );
};

export const apiGetTechOfflineDetailsMaster = async () => {
  const headers = {
    UserId: Config.userInfo.ID,
    Token: Config.userInfo.OfflineToken,
    //  SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetTechOfflineDetailsMaster,
    headers,
    'GetTechOfflineDetailsMaster',
  );
};

export const apiGetTechOfflineDetailsMasterPhotoByRowNo = async () => {
  const headers = {
    UserId: Config.userInfo.ID,
    Token: Config.userInfo.OfflineToken,
    // SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetTechOfflineDetailsMasterPhotoByRowNo,
    headers,
    'GetTechOfflineDetailsMasterPhotoByRowNo',
  );
};

export const apiAcknowleged = async params => {
  const headers = {
    WOId: params.WorkOrderId,
    Token: Config.Token,
    SessionId: Config.deviceID,
    SessionKey: Config.deviceID,
  };
  ZConsole('AcknowlegedWorkOrder ', headers);
  return await commonAPICall(
    EndPoints.WorkOrderAcknowledgedAPI,
    headers,
    'Acknowleged WO details data',
  );
};

export const apiGetInvoicelistbycustomer = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    ClientId: params.ClientId,
    ContracttId: params.ClientContractId,
    WorkOrderId: params.WorkOrderId,
  };
  ZConsole('Headers', headers);
  return await commonAPICall(
    EndPoints.GetInvoicelistbycustomerAPI,
    headers,
    'wo Invoice by customer data',
  );
};

export const apiSaveStatusChange = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    StatusId: params.StatusId,

    StaffId: params.StaffId,
    MobileNumber: params.MobileNumber,
    StatusTime: params.StatusTime,

    Notes: params.Notes,
    Latitude: params.Latitude,
    Longitude: params.Longitude,

    SignatureHold: params.SignatureHold,
    ServiceReportRequested: params.ServiceReportRequested,
    ServiceReportEmailId: params.ServiceReportEmailId,

    Rating: params.Rating,
    Remarks: params.Remarks,
    AppVersion: params.AppVersion,

    ExtendDate: params.ExtendDate,
    DurationTime: params.DurationTime,

    HoldReasonId: params.HoldReasonId,

    causeID: params.causeID,
    ResolutionID: params.ResolutionID,
    rootCauseRemark: params.rootCauseRemark,
    ResolutionRemark: params.ResolutionRemark,
    SelfHoldDate: params.SelfHoldDate,
    SelfHoldEndDate: params.SelfHoldEndDate,
    ReviewedBy: params.ReviewedBy,
  };
  return await commonAPICall(
    EndPoints.UpdateWO_StatusAPI,
    headers,
    'save Status details data',
  );
};

export const apiPhotoDetails = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    TypeId: '1',
    WorkOrderId: params.WorkOrderId,
    PhotoSource: params.PhotoSource,
    InOutId: params.InOutId,
  };
  return await commonAPICall(
    EndPoints.GetPhotoDetailsAPI,
    headers,
    'Photo Details data',
  );
};

export const apiPostImage = async ({ params, formData }) => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    FileName: params.FileName,
    Accept: 'application/json',
    'Content-Type': 'multipart/form-data',
  };
  ZConsole('Header ', headers);
  ZConsole('Form Data ', JSON.stringify(formData));
  ZConsole('apiPostImage Call');
  return await commonAPICallMedia(EndPoints.postImageAPI, headers, formData);
};

export const apiGetCustomerHistory = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientContractId: params.ClientContractId,
    Latitude: '1',
    Longitude: '1',
    TypeId: '1',
  };
  return await commonAPICall(
    EndPoints.GetCustomerHistoryAPI,
    headers,
    'customer data',
  );
};

export const apiGetWOHistory = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    Latitude: Config.latitude,
    Longitude: Config.longitude,
  };
  return await commonAPICall(
    EndPoints.GetWOHistoryAPI,
    headers,
    'work order history data',
  );
};

export const apiGetNotesList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(EndPoints.GetNotesListAPI, headers, 'notes data');
};

export const apiGetViewTeamMemberWO = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetViewTeamMemberWOAPI,
    headers,
    'wo view team data',
  );
};

export const apiRemoveTeamMemberWO = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    MemberId: params.MemberId,
    Id: params.Id,
    PunchOut: params.PunchOut,
  };
  return await commonAPICall(
    EndPoints.RemoveTeamMemberWOAPI,
    headers,
    'wo view team data',
  );
};

export const apiAddTeamMemberWO = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    MemberId: params.MemberId,
    MemberName: params.MemberName,
    Punchin: params.Punchin,
  };
  return await commonAPICall(
    EndPoints.AddTeamMemberWOAPI,
    headers,
    'wo add view team data',
  );
};

export const apiGetMaterialBookingListByWOId = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetMaterialBookingListByWOIdAPI,
    headers,
    'wo material data',
  );
};

export const apiPPMTask = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    StatusId: params.StatusId,
  };
  return await commonAPICall(EndPoints.PPMTask, headers, 'PPM Task data');
};
export const apiGetStaffList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetStaffList,
    headers,
    'Add Member data',
  );
};

export const apiGetStaffListNew = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    ClientContractId: params.ClientContractId,
    ClientId: params.ClientId,
  };
  return await commonAPICall(
    EndPoints.GetStaffList,
    headers,
    'Add Member data',
  );
};

export const apiGetStatusListAPI = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Status: params.Status,
    inscope: params.Inscope,
    WOId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetStatusListAPI,
    headers,
    'Status List As Read data',
  );
};

export const apiWorkOrderRegret = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Reason: params.Reason,
    WOId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.WorkOrderRegretAPI,
    headers,
    'WorkOrderRegret data',
  );
};

export const apiWorkOrderDelayNotification = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DelayMinutes: params.DelayMinutes,
    Remarks: params.Remarks,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.SaveWorkOrderDelayNotificationAPI,
    headers,
    'WorkOrder DelayNotification data',
  );
};

export const apiCustomerNotRespondingNotification = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Remarks: params.Remarks,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.SaveCustomerNotRespondingNotificationAPI,
    headers,
    'Customer Not RespondingNotification data',
  );
};

export const apiUpdateDelayTimeAsRead = async params => {
  const headers = {
    WorkOrderId: params.WorkOrderId,
    UserName: 'Service',
    PassWord: 'Service',
  };
  return await commonAPICall(
    EndPoints.UpdateDelayTimeAsReadAPI,
    headers,
    'Update DelayTime As Read data',
  );
};

export const apisavePhotoDetails = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    DocumentTypeId: params.DocumentTypeId,
    DocumentSource: params.DocumentSource,
    DocumentSourceId: params.DocumentSourceId,
    DocumentFileName: params.DocumentFileName,
    AttachedBy: params.AttachedBy,
    IssueDate: params.IssueDate,
    AttachDate: params.AttachDate,
    FileSize: params.FileSize,
    FileType: params.FileType,
    StatusId: params.StatusId,
    WOTaskId: params.WOTaskId,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.savePhotoDetailsAPI,
    headers,
    'save photo details data',
  );
};

export const apiEstimationLineItems = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    LineTypeId: params.LineTypeId,
  };
  return await commonAPICall(
    EndPoints.EstimationLineItemsAPI,
    headers,
    'Estimate As Read data',
  );
};

export const apiGetQLWorkorderId = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkorderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetQLWorkorderIdAPI,
    headers,
    'Estimate As Read data',
  );
};

export const apiQuotation = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    Id: params.Id,
    WorkorderId: params.WorkOrderId,
    Userid: Config.userInfo.ID,
    ClientId: params.ClientId,
    ClientContarctId: params.ClientContractId,
    NetAmount: params.NetAmount,
    SubTotal: params.SubTotal,
    VatAmount: params.VatAmount,
    TenantPayableAED: params.TenantPayableAED,
    CustomerPayableAED: params.CustomerPayableAED,
  };
  ZConsole(headers);
  return await commonAPICall(
    EndPoints.QuotationAPI,
    headers,
    'Save Rate Card Qutotations data',
  );
};

export const apiQuotationdetails = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,

    quotationid: params.quotationid,
    unitid: params.unitid,
    unitprice: params.unitprice,
    qty: params.qty,
    linetotal: params.linetotal,
    itemid: params.itemid,
    itemname: params.itemname,
    PayById: params.PayById,
    SpaceId: params.SpaceId,
  };
  ZConsole(headers);
  return await commonAPICall(
    EndPoints.QuotationdetailsAPI,
    headers,
    'Save Rate Card Qutotations details data',
  );
};

export const apiAddTeamMember = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    MemberId: params.MemberId,
    MemberName: params.MemberName,
    PunchIn: params.PunchIn,
    ClientId: params.ClientId,
    ClientContractId: params.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.AddTeamMember,
    headers,
    'Add Member data',
  );
};

export const apiViewTeamMember = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.ViewTeamMember,
    headers,
    'View Member data',
  );
};

export const apiRemoveTeamMember = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    MemberId: params.MemberId,
    Id: params.Id,
    PunchOut: params.PunchOut,
  };
  return await commonAPICall(
    EndPoints.RemoveTeamMember,
    headers,
    'View Member data',
  );
};

export const apiGetAreaGroupList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetAreaGroupList,
    headers,
    'Area Group List data',
  );
};

export const apiGetCustomer = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AreaId: params.AreaId,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(EndPoints.GetCustomer, headers, 'Customer data');
};

export const apiGetLocation = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SubCommunityId: params.SubCommunityId,
    ClientContractId: params.ClientContarctId,
    Clientid: params.Clientid,
    AreaId: params.AreaId,
  };
  return await commonAPICall(EndPoints.GetLocation, headers, 'Unit data');
};

export const apiGetCustomerContractbyunit = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    UnitId: params.UnitId,
  };
  return await commonAPICall(
    EndPoints.GetCustomerContractbyunit,
    headers,
    'Contract data',
  );
};

export const apiGetServiceGroup = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientContractId: params.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.GetServiceGroup,
    headers,
    'Service data',
  );
};

export const apiGetPriority = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientContractId: params.ClientContractId,
    SubTaskId: params.SubTaskId,
  };
  return await commonAPICall(EndPoints.GetPriority, headers, 'Priority data');
};

export const apiCreateMaintenanceRequest = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    MRNumber: params.MRNumber,
    SubZone: params.SubZone,
    Location: params.Location,
    Details: params.Details,
    ServiceGroup: params.ServiceGroup,
    Priority: params.Priority,
    ServiceProviderId: params.ServiceProviderId,
    SubCommunityId: params.SubCommunityId,
    AssetId: params.AssetId,
    BaseUnitId: params.BaseUnitId,
    FaultCodeId: params.FaultCodeId,
    SourceId: params.SourceId,
    ClientContractId: params.ClientContractId,
    ParentId: params.ParentId,
    PriorityChangeReasonId: params.PriorityChangeReasonId,
    PriorityChangeRemarks: params.PriorityChangeRemarks,
    Latitude: params.Latitude,
    Longitude: params.Longitude,
    IsCustomerSignature: params.IsCustomerSignature,
    IsTechnicianSignature: params.IsTechnicianSignature,
    IsBulkSignature: params.IsBulkSignature,
    RCAApplicabilityId: params.RCAApplicabilityId,
    IsRequesterNotAvailable: params.IsRequesterNotAvailable,
  };
  ZConsole(
    'apiCreateMaintenanceRequest params.IsBulkSignature',
    params.IsBulkSignature,
  );
  return await commonAPICall(
    EndPoints.CreateMaintenanceRequest,
    headers,
    'CreateMaintenanceRequest data',
  );
};

export const apiCreateMaintenanceRequestFMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    MRNumber: params.MRNumber,
    ZoneGroupId: params.ZoneGroupId,
    SubZone: params.SubZone,
    Location: params.Location,
    Details: params.Details,
    ServiceGroup: params.ServiceGroup,
    Priority: params.Priority,
    ServiceProviderId: params.ServiceProviderId,
    SubCommunityId: params.SubCommunityId,
    AssetId: params.AssetId,
    BaseUnitId: params.BaseUnitId,
    SubBaseUnitId: params.SubBaseUnitId,
    FaultCodeId: params.FaultCodeId,
    SourceId: params.SourceId,
    ClientContractId: params.ClientContractId,
    ParentId: params.ParentId,
    PriorityChangeReasonId: params.PriorityChangeReasonId,
    PriorityChangeRemarks: params.PriorityChangeRemarks,
    Latitude: params.Latitude,
    Longitude: params.Longitude,
    ReportingLevel: params.ReportingLevel,
    ReportedBy: params.ReportedBy,
    ContactNumber: params.ContactNumber,
    PropertyId: params.PropertyId,
    IsCustomerSignature: params.IsCustomerSignature,
    IsTechnicianSignature: params.IsTechnicianSignature,
    IsBulkSignature: params.IsBulkSignature,
    RCAApplicabilityId: params.RCAApplicabilityId,
    IsRequesterNotAvailable: params.IsRequesterNotAvailable,
  };
  return await commonAPICall(
    EndPoints.CreateMaintenanceRequestForFMD,
    headers,
    'CreateMaintenanceRequest FMD data',
  );
};

export const apiWorkorderSelfAssignUpdate = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    workorderNo: params.workorderNo,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    AppVersion: params.AppVersion,
    Latitude: params.Latitude,
    Longitude: params.Longitude,
  };
  return await commonAPICall(
    EndPoints.WorkorderSelfAssignUpdate,
    headers,
    'WorkorderSelfAssignUpdate data',
  );
};

export const apiGetAsset = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Assetcode: params.Assetcode,
    BaseUnitId: params.BaseUnitId,
    WotypeId: params.WotypeId,
  };
  return await commonAPICall(EndPoints.GetAsset, headers, 'Asset data');
};

export const apiGetAssetDetails = async params => {
  const headers = {
    Token: Config.Token,
    AssetCode: params.AssetCode,
    TypeId: params.TypeId,
  };
  return await commonAPICall(
    EndPoints.GetAssetDetails,
    headers,
    'GetAssetDetails',
  );
};

export const apiGetGeneralStoresList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetGeneralStoresList,
    headers,
    'Store data',
  );
};

export const apiGetMyStockItemCategoryList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    StoreId: params.StoreId,
  };
  return await commonAPICall(
    EndPoints.GetMyStockItemCategoryList,
    headers,
    'Item List data',
  );
};

export const apiGetMyStockItemsList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    StoreId: params.StoreId,
    ItemCategory: params.ItemCategory,
  };
  return await commonAPICall(
    EndPoints.GetMyStockItemsList,
    headers,
    'stock List data',
  );
};

export const apiGetArealist = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    CityId: params.CityId,
    IsSelf: params.IsSelf,
  };
  return await commonAPICall(EndPoints.GetArealist, headers, 'Area List data');
};

export const apiGetProperty = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AreaId: params.AreaId,
    IsSelf: params.IsSelf,
  };
  return await commonAPICall(
    EndPoints.GetProperty,
    headers,
    'Property List data',
  );
};

export const apiGetPropertyNewRequest = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AreaId: params.AreaId,
    IsSelf: params.IsSelf,
    ClientId: params.ClientId,
    ClientContractId: params.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.GetPropertyNewRequest,
    headers,
    'Property List data',
  );
};

export const apiGetZone = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SubCommunityId: params.SubCommunityId,
  };
  return await commonAPICall(EndPoints.GetZone, headers, 'Zone List data');
};
export const apiGetSubZone = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ZoneId: params.ZoneId,
  };
  return await commonAPICall(
    EndPoints.GetSubZone,
    headers,
    'SubZone List data',
  );
};
export const apiGetBaseUnit = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SubZoneId: params.SubZoneId,
    IsHIM: params.IsHIM,
  };
  return await commonAPICall(
    EndPoints.GetBaseUnit,
    headers,
    'BaseUnit List data',
  );
};

export const apiGetAssetMasterCategory = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    CityId: params.CityId,
  };
  return await commonAPICall(
    EndPoints.GetAssetMasterCategory,
    headers,
    'Master Category List data',
  );
};

export const apiGetAssetCategory = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AssetMasterCategoryId: params.AssetMasterCategoryId,
  };
  return await commonAPICall(
    EndPoints.GetAssetCategory,
    headers,
    'Asset Category List data',
  );
};

export const apiGetAssetSubCategory = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AssetCategoryID: params.AssetCategoryID,
  };
  return await commonAPICall(
    EndPoints.GetAssetSubCategory,
    headers,
    'Asset Sub Category List data',
  );
};

export const apiGetOEMs = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(EndPoints.GetOEMs, headers, 'OEM List data');
};

export const apiGetBrandss = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    OEM: params.OEM,
  };
  return await commonAPICall(EndPoints.GetBrandss, headers, 'Brands List data');
};

export const apiGetModels = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Brand: params.Brand,
  };
  return await commonAPICall(EndPoints.GetModels, headers, 'Model List data');
};

export const apiGetFunctionalStatusList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetFunctionalStatusList,
    headers,
    'Functional List data',
  );
};

export const apiGetAssetConditionList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetAssetConditionList,
    headers,
    'AssetCondition data',
  );
};

export const apiCreateAsset = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AssetCode: params.AssetCode,
    AssetName: params.AssetName,
    AssetSubCategoryId: params.AssetSubCategoryId,
    BaseUnitId: params.BaseUnitId,
    OEMDetailId: params.OEMDetailId,
    Brand: params.Brand,
    Model: params.Model,
    ModelId: params.ModelId,
    SerialNo: params.SerialNo,
    ManufacturingYear: params.ManufacturingYear,
    WarrantyDate: params.WarrantyDate,
    FunctionalStatusId: params.FunctionalStatusId,
    AssetConditionId: params.AssetConditionId,
    ClientContractId: params.ClientContractId,
    Notes: params.Notes,
    Obsolete: params.Obsolete,
  };
  return await commonAPICall(
    EndPoints.CreateAsset,
    headers,
    'CreateAsset List data',
  );
};
export const apiCreateAssetFMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AssetCode: params.AssetCode,
    AssetName: params.AssetName,
    AssetSubCategoryId: params.AssetSubCategoryId,
    BaseUnitId: params.BaseUnitId,
    OEMDetailId: params.OEMDetailId,
    Brand: params.Brand,
    Model: params.Model,
    ModelId: params.ModelId,
    SerialNo: params.SerialNo,
    ManufacturingYear: params.ManufacturingYear,
    WarrantyDate: params.WarrantyDate,
    FunctionalStatusId: params.FunctionalStatusId,
    AssetConditionId: params.AssetConditionId,
    ClientContractId: params.ClientContractId,
    Notes: params.Notes,
    Obsolete: params.Obsolete,
    SubBaseUnitId: params.SubBaseUnitId,
    Capacity: params.Capacity,
    CapacityUnit: params.CapacityUnit,
  };
  return await commonAPICall(
    EndPoints.CreateAssetFMD,
    headers,
    'CreateAssetFMD List data',
  );
};

export const apiSaveOEMs = async params => {
  const headers = {
    OEMName: params.OEMName,
  };
  return await commonAPICall(EndPoints.SaveOEMs, headers, 'Save OEM List data');
};

export const apiSaveMake = async params => {
  const headers = {
    BrandName: params.BrandName,
    OEMId: params.OEMId,
  };
  return await commonAPICall(
    EndPoints.SaveBrand,
    headers,
    'Save Make List data',
  );
};

export const apiSaveModel = async params => {
  const headers = {
    ModelName: params.ModelName,
    OEMId: params.OEMId,
    BrandId: params.BrandId,
    AssetSubCategoryId: params.AssetSubCategoryId,
  };
  return await commonAPICall(
    EndPoints.SaveModel,
    headers,
    'Save Model List data',
  );
};

export const apiGetBaseUnitCombo = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: params.Id,
    Type: params.Type,
  };
  return await commonAPICall(
    EndPoints.GetBaseUnitCombo,
    headers,
    'Base Unit Combo List data',
  );
};

export const apiCreateBaseUnit = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: params.Id,
    BaseUnitName: params.BaseUnitName,
    SubZoneId: params.SubZoneId,
    BusinessSubTypeId: params.BusinessSubTypeId,
    UnitSizeId: params.UnitSizeId,
    AreaId: params.AreaId,
    PropertyId: params.PropertyId,
    ZoneId: params.ZoneId,
    ZoneGroupId: params.ZoneGroupId,
    Notes: params.Notes,
    LandMark: params.LandMark,
    Makanino: params.Makanino,
    Latitude: params.Latitude,
    Longitude: params.Longitude,
    Locality: params.Locality,
    BuildingName: params.BuildingName,
    BuildingNameGroup: params.BuildingNameGroup,
    Street: params.Street,
    OccupancyId: params.OccupancyId,
    BaseUnitCode: params.BaseUnitCode,
    BaseUnitQrCode: params.BaseUnitQrCode,
    CriticalityId: params.CriticalityId,
    IsRentable: params.IsRentable,
    IsPermitRequired: params.IsPermitRequired,
    TotalSQFT: params.TotalSQFT,
  };
  return await commonAPICall(
    EndPoints.CreateBaseUnit,
    headers,
    'CreateBaseUnit data',
  );
};

export const apiUpdatePpm = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    PPMWOId: params.PPMWOId,
    TaskId: params.woTaskId,
    IsCompleted: params.IsCompleted,
    Reading: params.Reading,
    LOVResultId: params.LOVResultId,
    LovResultIds: params.LovResultIds,
    SubZone: params.SubZone,
    SubCommunityId: params.SubCommunityId,
    AssetId: params.AssetId,
    BaseunitId: params.BaseunitId,
    ClientContractId: params.ClientContractId,
    Remarks: params.Remarks,
  };
  return await commonAPICall(
    EndPoints.UpdatePpmAPI,
    headers,
    'PPM Task Update details data',
  );
};

export const apiMobCalenderMap = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    IsSupervisor: params.IsSupervisor,
  };
  return await commonAPICall(
    EndPoints.GetMobCalenderMapAPI,
    headers,
    'Get Map',
  );
};

export const apiLineChartGraph = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetLineChartGraphAPI,
    headers,
    'Get Line Chart',
  );
};

export const apiRatingCount = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetRatingCountAPI,
    headers,
    'Get Rating Count',
  );
};

export const apiMBDocDetailsAPI = async params => {
  const headers = {
    DocType: '1',
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetMaterialBookingDocDetailsAPI,
    headers,
    'Get Material Booking Doc Details',
  );
};

export const apiIssueReturn = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    EmployeeId: '0',
    WorkOrderId: params.WorkOrderId,
    Quantity: params.Quantity,
    DocDate: params.DocDate,
    DocNo: params.DocNo,
    Unit: params.Unit,
    StoreId: params.StoreId,
    Lineno: params.Lineno,
    ItemId: params.ItemId,
    Id: '0',
    ReturnId: params.ReturnId,
    QtyIssued: params.QtyIssued,
  };
  return await commonAPICall(
    EndPoints.IssueReturnAPI,
    headers,
    'Issue Return BM',
  );
};

export const apiStoreAPI = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetVanStoreAPI,
    headers,
    'Get Store API',
  );
};

export const apiItemCategoryList = async params => {
  const headers = {
    StoreId: params.StoreId,
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetMyStockItemCategoryListAPI,
    headers,
    'Get Item Category',
  );
};

export const apiItemNameList = async params => {
  const headers = {
    StoreId: params.StoreId,
    ItemCategory: params.ItemCategory,
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetMyStockItemsListAPI,
    headers,
    'Get Item Name',
  );
};

export const apiAddMaterialBooking = async params => {
  const headers = {
    WorkOrderId: params.WorkOrderId,
    Quantity: params.Quantity,
    DocDate: params.DocDate,
    DocNo: params.DocNo,
    Unit: params.Unit,
    StoreId: params.StoreId,
    Lineno: params.Lineno,
    ItemId: params.ItemId,
    VoucherTypeId: params.VoucherTypeId,
    Id: '0',
    EmployeeId: '0',
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.AddMaterialBookingAPI,
    headers,
    'Add Material Booking ',
  );
};

export const apiRMWOHistory = async params => {
  const headers = {
    Latitude: Config.latitude,
    Longitude: Config.longitude,
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetRMWOHistoryAPI,
    headers,
    'RM WO History ',
  );
};

export const apiPPMWOHistory = async params => {
  const headers = {
    Latitude: Config.latitude,
    Longitude: Config.longitude,
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetPPMWOHistoryAPI,
    headers,
    'PPM WO History ',
  );
};

export const apiSSWOHistory = async params => {
  const headers = {
    Latitude: Config.latitude,
    Longitude: Config.longitude,
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetSSWOHistoryAPI,
    headers,
    'SS WO History ',
  );
};

export const apiMaterialHistory = async params => {
  const headers = {
    WorkOrderId: params.WorkOrderId,
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetMaterialsHistoryAPI,
    headers,
    'Material History ',
  );
};

export const apiVerifyBeacon = async params => {
  const headers = {
    MACAddress: params.MACAddress,
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.VerifyBeaconAPI,
    headers,
    'Verify Beacon',
  );
};

export const apiCreateBeacon = async params => {
  const headers = {
    MACAddress: params.MACAddress,
    UUID: params.Uuid,
    Major: params.Major,
    Minor: params.Minor,
    Power: params.Power,
    RSSI: params.Rssi,
    TimeStamp: params.TimeStamp,
    TypeId: '1',
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  ZConsole('apiCreateBeacon ', headers);
  return await commonAPICall(
    EndPoints.CreateBeaconAPI,
    headers,
    'Create Beacon',
  );
};

export const apiLinkBeacon = async params => {
  const headers = {
    BeaconId: params.BeaconId,
    BaseUnitId: params.BaseUnitId,
    TypeId: '1',
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(EndPoints.LinkBeaconAPI, headers, 'Link  Beacon');
};

export const apiUnLinkBeacon = async params => {
  const headers = {
    BeaconId: params.BeaconId,
    BaseUnitId: params.BaseUnitId,
    TypeId: '1',
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.UnLinkBeaconAPI,
    headers,
    'UnLink Beacon',
  );
};

export const apiScanBaseUnit = async params => {
  const headers = {
    Baseunitid: params.Baseunitid,
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.ScanBaseUnitAPI,
    headers,
    'Base Unit Verification',
  );
};

export const apiShiftTime = async params => {
  const headers = {
    Date: params.TechDate,
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(EndPoints.ShiftTimeAPI, headers, 'Get Shift Time');
};

export const apiEmergencyReason = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.EmergencyReasonAPI,
    headers,
    'Get Emergency Reason',
  );
};

export const apiGetClientListForAttendace = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetClientListForAttendace,
    headers,
    'GetClientListForAttendace ',
  );
};

export const apiGetContractListForAttendace = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    ClientId: params.ClientId,
  };
  return await commonAPICall(
    EndPoints.GetContractListForAttendace,
    headers,
    'GetContractListForAttendace',
  );
};

export const apiGetAreaGroupListForAttendace = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    ContractId: params.ContractId,
  };
  return await commonAPICall(
    EndPoints.GetAreaGroupListForAttendace,
    headers,
    'GetAreaGroupListForAttendace ',
  );
};

export const apiGetTechnicianForAttendancePunchIn = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    AreaGroupId: params.AreaGroupId,
  };
  return await commonAPICall(
    EndPoints.GetTechnicianForAttendancePunchIn,
    headers,
    'GetTechnicianForAttendancePunchIn ',
  );
};

export const apiGetTechnicianForAttendancePunchOut = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    AreaGroupId: params.AreaGroupId,
  };
  return await commonAPICall(
    EndPoints.GetTechnicianForAttendancePunchOut,
    headers,
    'GetTechnicianForAttendancePunchOut ',
  );
};

export const apiAddStaffAttendance = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    DeviceId: Config.deviceID,
    MemberId: params.MemberId,
    LeaderId: params.LeaderId,
    sv_App_DayStartId: params.sv_App_DayStartId,
    MemberName: params.MemberName,
    PunchIn: params.PunchIn,
    Latitude: params.Latitude,
    Longitude: params.Longitude,
    ImageNames: params.ImageNames,
    ContractId: params.ContractId,
    AttendanceSourceId: params.AttendanceSourceId,
    ClientId: params.ClientId,
    AreagroupId: params.AreagroupId,
    IsLeader: params.IsLeader,
  };
  return await commonAPICall(
    EndPoints.AddStaffAttendanceAPI,
    headers,
    'AddStaffAttendanceAPI',
  );
};

export const apiAddTeamMemberContractHoursWithPhoto = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    UserId: Config.userInfo.ID,
    ImageNames: params.ImageNames,
    CreatedBy: Config.userInfo.ID,
    sv_App_StaffIds: params.sv_App_StaffIds,
    ContractId: params.ContractId,
    sv_App_DayStartIds: params.sv_App_DayStartIds,
    HoursId: '0',
  };
  return await commonAPICall(
    EndPoints.AddTeamMemberContractHoursWithPhoto,
    headers,
    'AddTeamMemberContractHoursWithPhoto ',
  );
};

export const apiGetStaffListForAttendance = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetStaffListForAttendance,
    headers,
    'GetStaffListForAttendance ',
  );
};

export const apiGetTeamMemberContractList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    StaffIds: params.StaffIds,
  };
  return await commonAPICall(
    EndPoints.GetTeamMemberContractList,
    headers,
    'GetTeamMemberContractList ',
  );
};

export const apiGetTechnicianForAttendancePunchOutMultiple = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetTechnicianForAttendancePunchOutMultiple,
    headers,
    'GetTechnicianForAttendancePunchOutMultiple ',
  );
};
export const apiGetTechnicianDetailsForAttendace = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetTechnicianDetailsForAttendace,
    headers,
    'GetTechnicianDetailsForAttendace',
  );
};

export const apiSpace = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(EndPoints.GetSpace, headers, 'Rate Card Space');
};

export const apiIsScanValid = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    Lat: Config.latitude,
    Long: Config.longitude,
  };
  return await commonAPICall(
    EndPoints.IsScanValidAPI,
    headers,
    'Is Scan Valid',
  );
};

export const apiGetNotificationList = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetNotificationList,
    headers,
    'GetNotificationList',
  );
};

export const apiGetNotificationListCount = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetNotificationListCount,
    headers,
    'GetNotificationListCount',
  );
};

export const apiNotificationUnReadUpdate = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.NotificationUnReadUpdate,
    headers,
    'NotificationUnReadUpdate',
  );
};

export const apiEmergencySave = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    Date: params.TechDate,
    StartTime: params.StartTime,
    EndTime: params.EndTime,
  };
  return await commonAPICall(EndPoints.EmergencySave, headers, 'EmergencySave');
};

export const apiPendingSignature = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetWorkordersListByTechnician,
    headers,
    'Signature',
  );
};

export const apiSignatureUpdate = async params => {
  const headers = {
    WorkorderId: params.WorkorderId,
    Rating: params.Rating,
    Remarks: params.Remarks,
    StatusId: params.StatusId,
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    ReviewedBy: params.ReviewedBy,
  };
  return await commonAPICall(
    EndPoints.UpdateWorkOrderCustomerFeedback,
    headers,
    'Customer FeedBack',
  );
};

export const apiRRTJCTDuration = async params => {
  const headers = {
    ContractId: params.ContractId,
    PriorityId: params.PriorityId,
  };
  return await commonAPICall(EndPoints.GetRRTJCTDuration, headers, 'RRT JCT');
};

export const apiScanDetails = async params => {
  const headers = {
    ScanType: params.ScanType,
    ScanCode: params.ScanCode,
    DeviceDateTime: params.DeviceDateTime,
    AppScreen: params.AppScreen,
    Lat: Config.latitude,
    Long: Config.longitude,
  };
  return await commonAPICall(
    EndPoints.SaveScannerDeviceDetails,
    headers,
    'Save Scanner Device Details',
  );
};

export const apiQuotationsByWO = async params => {
  const headers = {
    WorkorderId: params.WorkorderId,
    QuotationId: params.QuotationId,
  };
  return await commonAPICall(
    EndPoints.GetQuotationsByWorkorderId,
    headers,
    'Qutotation Details',
  );
};

export const apiDeleteRCQ = async params => {
  const headers = {
    LineItemId: params.LineItemId,
    QuotationId: params.QuotationId,
  };
  return await commonAPICall(
    EndPoints.DeleteRCQ,
    headers,
    'Qutotation Delete Details',
  );
};

export const apiDeleteQuotationById = async params => {
  const headers = {
    WorkorderId: params.WorkorderId,
    QuotationId: params.QuotationId,
  };
  return await commonAPICall(
    EndPoints.DeleteQuotationById,
    headers,
    'Qutotation Delete Details',
  );
};

export const apiPaymentType = async () => {
  const headers = {
    SessionId: Config.deviceID,
    Token: Config.Token,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetPaymentType,
    headers,
    'Payment Type List Details',
  );
};

export const apiReceiptMaster = async params => {
  const headers = {
    ClientId: params.ClientId,
    PaymentMode: params.PaymentMode,
    Amount: params.Amount,
    IMEI: params.IMEI,
    ChequeDate: params.ChequeDate,
    ChequeNo: params.ChequeNo,
    Bank: params.Bank,
    Remarks: params.Remarks,
    WorkOrderId: params.WorkOrderId,
    StatusId: params.StatusId,
    IsCreditAvailable: params.IsCreditAvailable,
    IsCreditHold: params.IsCreditHold,
    OrderRef: params.OrderRef,
    TransactionRefNo: params.TransactionRefNo,
    Longitude: Config.longitude,
    Latitude: Config.latitude,
  };
  return await commonAPICall(
    EndPoints.SaveReceiptMaster,
    headers,
    'Save Receipt Master Details',
  );
};

export const apiReceiptSettlement = async params => {
  const headers = {
    Id: params.Id,
    InvoiceId: params.InvoiceId,
    Amount: params.Amount,
    LineNo: params.LineNo,
    Invoiceno: params.Invoiceno,
  };
  return await commonAPICall(
    EndPoints.SaveReceiptSettlement,
    headers,
    'Save Receipt Settlement Details',
  );
};

export const apiPaymentLinkTransaction = async params => {
  const headers = {
    Amount: params.Amount,
    clientid: params.clientid,
    SendInfo: params.SendInfo,
    Sendby: params.Sendby,
    RequestDate: params.RequestDate,
  };
  return await commonAPICall(
    EndPoints.SavePaymentLinkTransaction,
    headers,
    'Save Payment Link Transaction Details',
  );
};

export const apiPaymentLinkTransactionInvoice = async params => {
  const headers = {
    Amount: params.Amount,
    PaymentId: params.PaymentId,
    InvoiceId: params.InvoiceId,
  };
  return await commonAPICall(
    EndPoints.SavePaymentLinkTransactionInvoice,
    headers,
    'Save Payment Link Transaction Invoice Details',
  );
};

export const apiAssetContract = async params => {
  const headers = {
    UnitId: params.UnitId,
    ContracttId: params.ContracttId,
  };
  return await commonAPICall(
    EndPoints.GetAssetContract,
    headers,
    'Asset Register Details',
  );
};

export const apiUpdateAsset = async params => {
  const headers = {
    Id: params.Id,
    AssetCode: params.AssetCode,
    AssetName: params.AssetName,
    AssetSubCategoryId: params.AssetSubCategoryId,
    BaseUnitId: params.BaseUnitId,
    BrandId: params.BrandId,
    Brand: params.Brand,
    Model: params.Model,
    ModelId: params.ModelId,
    OEMId: params.OEMId,
    OEMDetailId: params.OEMDetailId,
    SerialNo: params.SerialNo,
    IsHired: params.IsHired,
    WarrentyEndDate: params.WarrentyEndDate,
    AssetBarCode: params.AssetBarCode,
    ThirdPartyAssetCode: params.ThirdPartyAssetCode,
    AssetCrticality: params.AssetCrticality,
    ManufacturingYear: params.ManufacturingYear,
    IsEssentialServiceAsset: params.IsEssentialServiceAsset,
    ClientContractId: params.ClientContractId,
    FunctionalStatusId: params.FunctionalStatusId,
    AssetConditionId: params.AssetConditionId,
    Notes: params.Notes,
    Obsolete: params.Obsolete,
  };
  return await commonAPICall(
    EndPoints.UpdateAsset,
    headers,
    'Updated Asset Details',
  );
};
export const apiPTWType = async () => {
  const headers = {};
  return await commonAPICall(EndPoints.PTWType, headers, 'PTW Type Details');
};

export const apiSavePTW = async params => {
  const headers = {
    WorkorderId: params.WorkorderId,
    PermitTypeId: params.PermitTypeId,
    ContactName: params.ContactName,
    ContactNo: params.ContactNo,
    EquipmentsSystem: params.EquipmentsSystem,
    WPApplicableFrom: params.WPApplicableFrom,
    WPApplicableTo: params.WPApplicableTo,
    TechnicianIds: params.TechnicianIds,
    Id: params.Id,
  };
  return await commonAPICall(EndPoints.SavePTW, headers, 'PTW Save Details');
};

export const apiVerifyWorkorderCount = async params => {
  const headers = {
    WorkOrderId: params.WorkOrderId,
    ClientId: params.ClientId,
    ContracttId: params.ContracttId,
  };
  return await commonAPICall(
    EndPoints.GetVerifyWorkorderCount,
    headers,
    'Verify WO Count Details',
  );
};

export const apiHSECheckList = async params => {
  const headers = {
    WorkOrderTypeId: params.WorkOrderTypeId,
    StatusId: params.StatusId,
    WOID: params.WOID,
  };
  return await commonAPICall(
    EndPoints.GetHSEChecklist,
    headers,
    'HSE Check List Details',
  );
};

export const apiPTWChecklist = async params => {
  const headers = {
    WorkOrderTypeId: params.WorkOrderTypeId,
    StatusId: params.StatusId,
    WorkOrderId: params.WorkOrderId,
    PTWId: params.PTWId,
  };
  return await commonAPICall(
    EndPoints.GetPTWChecklist,
    headers,
    'PTW Check List Details',
  );
};

export const apiPTWListByWorkorderId = async params => {
  const headers = {
    WorkorderId: params.WorkorderId,
  };
  return await commonAPICall(
    EndPoints.GETPTWListByWorkorderId,
    headers,
    'PTW Check List Details',
  );
};

export const apiAssetsByBaseUnit = async params => {
  const headers = {
    BaseUnitId: params.BaseUnitId,
  };
  return await commonAPICall(
    EndPoints.GetAssetsbyBaseUnit,
    headers,
    'Asset List Details',
  );
};

export const apiUpdateAssetInWO = async params => {
  const headers = {
    AssetId: params.AssetId,
    WOId: params.WOId,
  };
  return await commonAPICall(
    EndPoints.UpdateAssetInWO,
    headers,
    'Updated Asset Details',
  );
};

export const apiValidateBaseUnitAsset = async params => {
  const headers = {
    AssetBarcode: params.AssetBarcode,
    BaseUnitId: params.BaseUnitId,
  };
  return await commonAPICall(
    EndPoints.ValidateBaseUnitAsset,
    headers,
    'Validate BaseUnit Asset Details',
  );
};

export const apiForgetPassword = async params => {
  const headers = {
    UserName: 'Service',
    PassWord: 'Service',
    Email: params.Email,
    MobileNo: params.MobileNo,
  };
  return await commonAPICall(
    EndPoints.ForgetPassword,
    headers,
    'Forget Password Details',
  );
};

export const apiResetPassword = async params => {
  const headers = {
    UserName: 'Service',
    PassWord: 'Service',
    Email: params.Email,
    VerificationCode: params.VerificationCode,
    NewPassword: params.NewPassword,
  };
  return await commonAPICall(
    EndPoints.ResetPassword,
    headers,
    'Reset Password Details',
  );
};

export const apiChangePassword = async params => {
  const headers = {
    // UserName: 'Service',
    //PassWord: 'Service',
    AppUserName: params.AppUserName,
    OldPassWord: params.OldPassWord,
    NewPassword: params.NewPassword,
  };
  return await commonAPICall(
    EndPoints.ChangePassword,
    headers,
    'Change Password Details',
  );
};

export const apiGetAssetHistoryUser = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetAsset_History_User,
    headers,
    'Asset History Details',
  );
};

export const apiGetNoteTypeList = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetNoteTypeList,
    headers,
    'notes types data',
  );
};

export const apiSaveWONotes = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkorderId: params.WorkorderId,
    NoteTypeId: params.NoteTypeId,
    Description: params.Description,
    isImportant: params.isImportant,
    Id: '0',
  };
  return await commonAPICall(
    EndPoints.SaveWorkorderNotes,
    headers,
    'Save Notes data',
  );
};

export const apiGetWONotesList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkorderId: params.WorkorderId,
  };
  return await commonAPICall(
    EndPoints.GetWorkorderNotesList,
    headers,
    'notes types data',
  );
};

export const apiGetMenuList = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetMenuDetailsNew,
    headers,
    'menu list data',
  );
};

export const apiSupervisorTeamMember = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetSupervisorTeamMember,
    headers,
    'Supervisor Team Member data',
  );
};

export const apiTeamMemberSupervisorForMap = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetTeamMemberSupervisorForMap,
    headers,
    'Supervisor Team Map data',
  );
};

export const apiCalenderSlotMap = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SlotDate: params.SlotDate,
  };
  return await commonAPICall(
    EndPoints.GetCalenderSlotMap,
    headers,
    'Calender Slot Map data',
  );
};

export const apiAppDetails = async () => {
  const headers = {};
  return await commonAPICall(
    EndPoints.GetAppDetails,
    headers,
    'App Details Details',
  );
};

export const apiSupervisorVisibility = async () => {
  const headers = {};
  return await commonAPICall(
    EndPoints.GetTeamMembersList,
    headers,
    'Supervisor Team Members Details',
  );
};

export const apiTransferTechnician = async params => {
  const headers = {
    AssignedTechnicianId: params.AssignedTechnicianId,
    AppointmentDateTime: params.AppointmentDateTime,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetTransferTechnician,
    headers,
    'Transfer Technician Details',
  );
};

export const apiUpdateWOTechnician = async params => {
  const headers = {
    TechnicianId: params.TechnicianId,
    AppointmentDateTime: params.AppointmentDateTime,
    WorkOrderId: params.WorkOrderId,
    StatusId: '109',
    Remarks: '',
  };
  return await commonAPICall(
    EndPoints.UpdateWOTechnician,
    headers,
    'Updated Transfer Technician Details',
  );
};

export const apiWOAttachment = async params => {
  const headers = {
    WorkOrderId: params.WorkOrderId,
    PhotoSource: params.PhotoSource,
  };
  return await commonAPICall(
    EndPoints.GetWOAttachment,
    headers,
    'Updated Transfer Technician Details',
  );
};

export const apiSSOAuthentication = async params => {
  const headers = {
    Email: params.Email,
    AccessToken: params.AccessToken,
    DisplayName: params.DisplayName,
    SSOUserId: params.SSOUserId,
    Token: moment().format('DDMMYYYYHHmmss'),
    TokenId: params.TokenId,
  };
  return await commonAPICall(
    EndPoints.SSOAuthentication,
    headers,
    'SSO Auth Details',
  );
};

export const apiEnforceChangePassword = async params => {
  const headers = {
    UserName: params.UserName,
    ConfirmPassword: params.ConfirmPassword,
    Token: moment().format('DDMMYYYYHHmmss'),
  };
  return await commonAPICall(
    EndPoints.EnforceChangePassword,
    headers,
    'Enforce Change Password Details',
  );
};

export const apiPriorityChangeReasons = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.PriorityChangeReasons,
    headers,
    'Priority Change Reasons Details',
  );
};

export const apiBackgroundLocation = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AppVersion: Config.AppVersion,
    Latitude: Config.latitude,
    Longitude: Config.longitude,
  };
  return await commonAPICall(
    EndPoints.SaveDeviceLocation,
    headers,
    'Location Details',
  );
};

export const apiGetServiceGroupNew = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientContractId: params.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.GetServiceGroupNew,
    headers,
    'Service Group New data',
  );
};

export const apiGetFaultCategory = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ServiceGroupId: params.ServiceGroupId,
  };
  return await commonAPICall(
    EndPoints.GetFaultCategory,
    headers,
    'Fault Category data',
  );
};

export const apiGetFaultCode = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    FaultCategoryId: params.FaultCategoryId,
    ClientContractId: params.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.GetFaultCode,
    headers,
    'Fault Code data',
  );
};

export const apiAssetRMWOHistory = async params => {
  const headers = {
    Longitude: Config.longitude,
    Latitude: Config.latitude,
    AssetID: params.AssetId,
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.AssetRMWOHistory,
    headers,
    'Asset RM WO History Code data',
  );
};

export const apiAssetPPMWOHistory = async params => {
  const headers = {
    Longitude: Config.longitude,
    Latitude: Config.latitude,
    AssetID: params.AssetId,
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.AssetPPMWOHistory,
    headers,
    'Asset PPM WO History Code data',
  );
};

export const apiTagReplacement = async params => {
  const headers = {
    AssetCode: params.AssetCode,
    AssetId: params.AssetId,
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.TagReplacement,
    headers,
    'Tag Replacement data',
  );
};

export const apiWOAddMemberClient = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.WOAddMemberClient,
    headers,
    'Work Order Client data',
  );
};

export const apiWOAddMemberContract = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientId: params.ClientId,
  };
  return await commonAPICall(
    EndPoints.WOAddMemberContract,
    headers,
    'Work Order Contract data',
  );
};

export const apiUploadMedia = async params => {
  const mediaName = params.image.imageDateTime + '.png';

  const headers = {
    FileName: mediaName,
    SessionId: Config.deviceID,
    Token: Config.Token,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };

  ZConsole('apiUploadMedia headers', JSON.stringify(headers));

  const formD = new FormData();
  formD.append('file', {
    type: params.image.type,
    uri: params.image.uri,
    name: mediaName,
    fileName: mediaName,
  });

  ZConsole(
    'apiUploadMedia formD',
    JSON.stringify({
      type: params.image.type,
      uri: params.image.uri,
      name: mediaName,
      fileName: mediaName,
    }),
  );

  const mname = 'UploadMedia';

  ZConsole(mname + ' api call');
  ZCommon.ShowLoading(true);
  const response = await apiPostMedia(EndPoints.postImageAPI, headers, formD);
  ZCommon.ShowLoading(false);
  ZConsole(mname + ' response', JSON.stringify(response));
  if (response && response.error) {
    ZConsole(mname + ' api error', response.error);
    return null;
  } else if (response && response.data) return response.data;
  else return null;
};

export const apiUploadImageBlob = async (FileName, URI) => {
  let result = false;
  try {
    let response = await ReactNativeBlobUtil.fetch(
      'POST',
      Config.baseURLLocal + EndPoints.postImageAPI,
      {
        FileName: FileName,
        SessionId: Config.deviceID,
        Token: Config.Token,
        DeviceName: Config.DeviceName,
        IPAddress: Config.IpAddress,
        UniqueReferenceKey: Config.deviceID,
        Accept: 'application/json',
        'Content-Type': 'application/octet-stream',
      },
      ReactNativeBlobUtil.wrap(URI),
    );
    if (response) {
      response = await response.json();
      ZConsole(FileName, ' Submit Media response', response);
      if (
        response &&
        response.Project?.Message === 'Recieved the image on server'
      ) {
        ZConsole(FileName, ' Submit Media success');
        result = true;
      }
    }
  } catch (err) {
    ZConsole(FileName, ' Submit Media Error', err);
    result = false;
  }
  return result;
};

export const apiGetTest = async (params, bdy = null) => {
  const headers = {
    UserName: params.UserName,
    PassWord: params.PassWord,
    SessionId: params.SessionId,
    ResponseToken: params.ResponseToken,
    IsReact: '1',
  };
  const body = {
    DeviceId: bdy.DeviceId,
    SessionKey: bdy.SessionKey,
    IsIOS: bdy.IsIOS,
    TokenId: bdy.TokenId,
  };

  return await commonAPICallSecurity('CheckLogin', headers, 'CheckLogin', body);
};

export const apiGetIncidentType = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICallSecurity(
    'GetIncidentType',
    headers,
    'GetIncidentType',
    {},
  );
};

export const apiGetIncidentNo = async bdy => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  const body = {
    IncidentTypeId: bdy.IncidentTypeId,
  };
  return await commonAPICallSecurity(
    'GetIncidentNo',
    headers,
    'GetIncidentNo',
    body,
  );
};

export const apiGetSectionStructure = async bdy => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  const body = {
    IncidentTypeId: bdy.IncidentTypeId,
  };
  return await commonAPICallSecurity(
    'GetSectionStructure',
    headers,
    'GetSectionStructure',
    body,
  );
};

export const apiGetIncidentCauseType = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICallSecurity(
    'GetIncidentCauseType',
    headers,
    'GetIncidentCauseType',
    {},
  );
};

export const apiGetSeverityType = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICallSecurity(
    'GetSeverityType',
    headers,
    'GetSeverityType',
    {},
  );
};

export const apiSecurityCustomer = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICallSecurity('GetCustomer', headers, 'GetCustomer', {});
};

export const apiSecurityContract = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientId: params.ClientId,
  };
  return await commonAPICallSecurity(
    'GetCustomerContract',
    headers,
    'GetCustomerContract',
    {},
  );
};

export const apiSecurityMasterCommunity = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientContractId: params.ClientContractId,
  };
  const body = {
    UserId: Config.userInfo.ID,
  };
  return await commonAPICallSecurity(
    'GetMasterCommunityByUser',
    headers,
    'GetMasterCommunityByUser',
    body,
  );
};

export const apiSecuritySubCommunity = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  const body = {
    MasterCommunityId: params.masterCommunityId,
  };
  return await commonAPICallSecurity(
    'GetSubCommunityByMasterCommunity',
    headers,
    'GetSubCommunityByMasterCommunity',
    body,
  );
};

export const apiSecurityZone = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  const body = {
    SubCommunityId: params.subCommunityId,
  };
  return await commonAPICallSecurity(
    'GetZoneBySubCommunity',
    headers,
    'GetZoneBySubCommunity',
    body,
  );
};

export const apiSecuritySubZone = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  const body = {
    ZoneId: params.zoneId,
  };
  return await commonAPICallSecurity(
    'GetSubZoneByZone',
    headers,
    'GetSubZoneByZone',
    body,
  );
};

export const apiSecurityBaseUnit = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  const body = {
    SubZoneId: params.subZoneId,
  };
  return await commonAPICallSecurity(
    'GetBaseUnitBySubZone',
    headers,
    'GetBaseUnitBySubZone',
    body,
  );
};

export const apiSaveInspection = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  const body = {
    Id: '0',
    IncidentDescription: params.IncidentDescription,
    IncidentTypeId: params.IncidentTypeId,
    MasterCommunityID: params.MasterCommunityID,
    SubCommunityID: params.SubCommunityID,
    UserId: Config.userInfo.ID,
    IncidentNo: params.IncidentNo,
    SevirityId: params.SevirityId,
    CausedById: params.CausedById,
    Baseunitid: params.Baseunitid,
  };
  return await commonAPICallSecurity(
    'SaveInspection',
    headers,
    'SaveInspection',
    body,
  );
};

export const apiSaveDocuments = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  const body = {
    Id: params.incidentId,
    DocumentTypeId: '14',
    DocumentSource: 'Security App',
    DocumentFileName: params.fileName,
    AttachedBy: Config.userInfo.ID,
    UserId: Config.userInfo.ID,
    IssueDate: params.issueDate,
    FileSize: params.fileSize,
    FileType: params.fileType,
  };
  return await commonAPICallSecurity(
    'SaveDocumentsForInspection',
    headers,
    'SaveDocumentsForInspection',
    body,
  );
};

export const apiSaveIncidentDetails = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  const body = {
    Id: params.incidentId,
    SectionId: params.sectionId,
    FieldId: params.fieldId,
    Value: params.value,
    IncidentValDetailID: '0',
    IsLOV: 'false',
    IsSaveAsDraft: 'true',
  };
  return await commonAPICallSecurity(
    'SaveIncidentDetails',
    headers,
    'SaveIncidentDetails',
    body,
  );
};

export const apiIncidentHistory = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  const body = {
    UserId: Config.userInfo.ID,
  };
  return await commonAPICallSecurity(
    'GetIncidentHistory',
    headers,
    'GetIncidentHistory',
    body,
  );
};
export const apiPhotoDetailsForIncident = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    IncidentId: params.IncidentId,
  };

  return await commonAPICallSecurity(
    'GetPhotoDetailsForIncident',
    headers,
    'GetPhotoDetailsForIncident',
    {},
  );
};

/* Material Transfer Request */

export const apiMTRStoreList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetStoreList,
    headers,
    'Get Store List data',
  );
};

export const apiMainGroupList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetMainGroupList,
    headers,
    'Get Main Group List data',
  );
};

export const apiSubGroupList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    MainGroupId: params.MainGroupId,
  };
  return await commonAPICall(
    EndPoints.GetSubGroupList,
    headers,
    'Get Sub Group List data',
  );
};

export const apiItemMasterList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ItemSubGroupId: params.ItemSubGroupId,
    StoreId: params.StoreId,
  };
  return await commonAPICall(
    EndPoints.GetItemMasterList,
    headers,
    'Get Item Master List data',
  );
};

export const apiMTRVoucherCode = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    TransactionType: 'MaterialTransferRequest',
  };
  return await commonAPICall(
    EndPoints.GetNextVoucherCode,
    headers,
    'Get MTR Doc Details',
  );
};

export const apiMTRRequestMasterList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    FromDate: params.FromDate, //2024-06-03
    ToDate: params.ToDate,
  };
  return await commonAPICall(
    EndPoints.GetMTRRequestMasterList,
    headers,
    'Get MTR Master Details',
  );
};

export const apiMTRRequestDetails = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    MTRRequestMasterId: params.MTRRequestMasterId,
  };
  return await commonAPICall(
    EndPoints.GetMTRRequestDetails,
    headers,
    'Get MTR Request Details',
  );
};

export const apiMTRDocumentsList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    MasterId: params.MasterId,
  };
  return await commonAPICall(
    EndPoints.GetMTRDocumentsList,
    headers,
    'Get MTR Documents Details',
  );
};

export const apiDeleteMTRDocumentById = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    MasterId: params.MasterId,
    DocumentId: params.DocumentId,
  };
  return await commonAPICall(
    EndPoints.DeleteMTRDocumentById,
    headers,
    'Get MTR Documents Details',
  );
};

export const apiMTRDrops = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ConfigurationType: params.ConfigurationType,
    ConfigurationApplicable: 'Request',
  };
  return await commonAPICall(
    EndPoints.GetMTRPriorityandCategoryList,
    headers,
    'Get MTR Drop',
  );
};

export const apiMTRBillable = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(EndPoints.GetBillable, headers, 'Get Billable');
};

export const apiMTRPhotoDetails = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DocumentSource: params.DocumentSource,
    DocumentSourceId: params.DocumentSourceId,
    DocumentTypeId: params.DocumentTypeId,
    ReferenceId: params.ReferenceId,
    DocumentDescription: '',
    SPVisibility: 'True',
    DocumentFileName: params.DocumentFileName,
    IssueDate: params.IssueDate,
    AttachDate: params.AttachDate,
    FileSize: params.FileSize,
    FileType: params.FileType,
    MasterId: params.MasterId,
  };
  return await commonAPICall(
    EndPoints.SaveMTRRequestDocuments,
    headers,
    'MTR Request Documents details data',
  );
};

export const apiMTRMasterSave = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: 0,
    MaterialTRNo: params.MaterialTRNo,
    MaterialTRDate: params.MaterialTRDate,
    ToStoreId: params.ToStoreId,
    Remarks: params.Remarks,
    StatusId: params.StatusId,
    AttachedFiles: '',
    PriorityId: params.PriorityId,
    MTRCategory1Id: params.MTRCategory1Id,
    MTRCategory2Id: params.MTRCategory2Id,
    MTRCategory3Id: params.MTRCategory3Id,
    NetValue: params.NetValue,
    SupplyingStoreId: params.SupplyingStoreId,
  };
  return await commonAPICall(
    EndPoints.MTRRequestMasterSaveUpdate,
    headers,
    'Get MTR Master Save',
  );
};

export const apiMTRChildSave = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: 0,
    MasterId: params.MasterId,
    ItemId: params.ItemId,
    ReqQty: params.ReqQty,
    UnitId: params.UnitId,
    Rate: params.Rate,
    ToStoreId: params.ToStoreId,
    NetAmount: params.NetAmount,
    IsBillable: params.IsBillable,
    AvailableStock: params.AvailableStock,
  };
  return await commonAPICall(
    EndPoints.MTRRequestChildSaveUpdate,
    headers,
    'Get MTR Child Save',
  );
};

export const apiStockAcknowList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetStockAcknowledgementList,
    headers,
    'Get Stock Acknowledgement List',
  );
};

export const apiMTRTransferMasterList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: params.Id,
  };
  return await commonAPICall(
    EndPoints.GetMTRTransferMasterList,
    headers,
    'Get MTR Transfer Master List',
  );
};

export const apiMTRTransferChildList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: params.Id,
  };
  return await commonAPICall(
    EndPoints.GetMTRTransferChildList,
    headers,
    'Get MTR Transfer Child List',
  );
};

export const apiMTRStaff = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    StaffCode: params.StaffCode,
  };
  return await commonAPICall(
    EndPoints.GetMTRStaffList,
    headers,
    'Get MTR Transfer Child List',
  );
};

export const apiMTRStockMasterSaveUpdate = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: params.Id,
    MTRRequestId: params.MTRRequestId,
    MTRTransferId: params.MTRTransferId,
    StaffCode: params.StaffCode,
    Remarks: params.Remarks,
  };
  return await commonAPICall(
    EndPoints.MTRStockMasterSaveUpdate,
    headers,
    'Get MTR Stock Master List',
  );
};

export const apiMTRStockChildSaveUpdate = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: params.Id,
    StockAcknowledgementId: params.StockAcknowledgementId,
    MTRRequestChildId: params.MTRRequestChildId,
    AcceptedQty: params.AcceptedQty,
  };
  return await commonAPICall(
    EndPoints.MTRStockChildSaveUpdate,
    headers,
    'Get MTR Stock Child List',
  );
};

export const apiRequestingStoreList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetRequestingStoreList,
    headers,
    'Get Requesting Store List data',
  );
};

export const apiSupplyingStoreList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetSupplyingStoreList,
    headers,
    'Get Supplying Store List data',
  );
};

export const apiItemStoresList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SubGroupId: params.SubGroupId,
    ReqStoreId: params.ReqStoreId,
    SupStoreId: params.SupStoreId,
  };
  return await commonAPICall(
    EndPoints.GetItemListByReqStoreIdAndSupStoreId,
    headers,
    'Get Item List By ReqStoreId And SupStoreId data',
  );
};

export const apiWorkOrderRating = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetWorkOrderRating,
    headers,
    'Get WorkOrder Rating data',
  );
};

export const apiFaultCodeSearch = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientContractId: params.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.GetFaultCodeDetailsSearch,
    headers,
    'Get Fault Code Details Search data',
  );
};

export const apiCalendarTechnician = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetCalendarTechnician,
    headers,
    'Calendar Technician',
  );
};

export const apiCalendarSupervisor = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetCalendarSupervisor,
    headers,
    'Calendar Supervisor',
  );
};

export const apiStatusReason = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    StatusId: params.StatusId,
  };
  return await commonAPICall(
    EndPoints.GetStatusReason,
    headers,
    'Status Reason',
  );
};

export const apiRootCause = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SubTaskId: params.SubTaskId,
  };
  return await commonAPICall(
    EndPoints.GetRootCauseList,
    headers,
    'Root Cause List',
  );
};

export const apiResolution = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    RootCauseId: params.RootCauseId,
  };
  return await commonAPICall(
    EndPoints.GetResolutionList,
    headers,
    'Resolution List',
  );
};

export const apiWODetailsCount = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientContractId: params.ClientContractId,
    WorkOrderId: params.WorkOrderId,
    AssetId: params.AssetId,
    PhotoSource: params.PhotoSource,
  };
  return await commonAPICall(
    EndPoints.GetWODetailsCount,
    headers,
    'WO Details Count List',
  );
};

export const apiAdditionalDetails = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetAdditionalDetails,
    headers,
    'Additional Details List',
  );
};
export const apiActionMenuDetails = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetActionMenuDetails,
    headers,
    'Action Details List',
  );
};

export const apiWorkOrderType = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetWorkOrderType,
    headers,
    'WorkOrderType List',
  );
};

export const apiContractPendingVerify = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetContractListForPendingVerify,
    headers,
    'GetContractListForPendingVerify List',
  );
};

export const apiPropertyListForPV = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientContractId: params.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.GetPropertyListForPV,
    headers,
    'GetPropertyListForPV List',
  );
};

export const apiWOListForPV = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderTypeId: params.WorkOrderTypeId,
    PropertyId: params.PropertyId,
    ClientContractId: params.ClientContractId,
    ZoneId: params.ZoneId,
    SubZoneId: params.SubZoneId,
    BaseUnitId: params.BaseUnitId,
  };
  return await commonAPICall(
    EndPoints.GetWorkOrderListForPV,
    headers,
    'GetWorkOrderListForPV List',
  );
};

export const apiPVReOpenWorkOrder = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    Notes: params.Notes,
    AuditTrialId: '0',
  };
  return await commonAPICall(
    EndPoints.PVReOpenWorkOrder,
    headers,
    'PV ReOpen WorkOrder',
  );
};

export const apiPVCloseWorkOrder = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    AuditTrialId: '0',
  };
  return await commonAPICall(
    EndPoints.PVCloseWorkOrder,
    headers,
    'PV Close WorkOrder',
  );
};

export const apiFunctionalType = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    BaseUnitId: params.BaseUnitId,
  };
  return await commonAPICall(
    EndPoints.GetFunctionalType,
    headers,
    'Functional Type',
  );
};

export const apiUpdateBaseUnitCode = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    BaseUnitId: params.BaseUnitId,
    BaseUnitCode: params.BaseUnitCode,
    SubZoneId: params.SubZoneId,
    BusinessSubTypeId: params.BusinessSubTypeId,
    IsOccupied: params.IsOccupied,
    Notes: params.Notes,
    UnitSizeId: params.UnitSizeId,
    MakaniNo: params.MakaniNo,
    OccupancyTypeId: params.OccupancyTypeId,
    AreaId: params.AreaId,
    ZoneId: params.ZoneId,
    PropertyId: params.PropertyId,
    Latitude: params.Latitude,
    Longitude: params.Longitude,
    LandMark: params.LandMark,
  };
  return await commonAPICall(
    EndPoints.UpdateBaseUnitCode,
    headers,
    'Updated Base Unit Code',
  );
};

export const apiEditLocationUpdate = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    BaseUnitId: params.BaseUnitId,
    BaseUnitCode: params.BaseUnitCode,
    SubZoneId: params.SubZoneId,
    BusinessSubTypeId: params.BusinessSubTypeId,
    IsOccupied: params.IsOccupied,
    Notes: params.Notes,
    UnitSizeId: params.UnitSizeId,
    MakaniNo: params.MakaniNo,
    OccupancyTypeId: params.OccupancyTypeId,
    AreaId: params.AreaId,
    ZoneId: params.ZoneId,
    PropertyId: params.PropertyId,
    Latitude: params.Latitude,
    Longitude: params.Longitude,
    LandMark: params.LandMark,
  };
  return await commonAPICall(
    EndPoints.EditLocationUpdate,
    headers,
    'Edit Location',
  );
};

export const apiBaseUnitQRValidate = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SubZoneId: params.SubZoneId,
    IsHIM: params.IsHIM,
  };
  return await commonAPICall(
    EndPoints.GetBaseUnitQRValidate,
    headers,
    'BaseUnit QR Validation List data',
  );
};

export const apiAssetCategorySearch = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetAssetCategoryDetailsSearch,
    headers,
    'Asset Category Details Search data',
  );
};

export const apiUploadOfflineImage = async (
  file_path,
  file_name,
  file_Params,
) => {
  return await ReactNativeBlobUtil.fetch(
    'POST',
    Config.baseURLLocal + EndPoints.postImageAPI,
    {
      FileName: file_name,
      SessionId: Config.deviceID,
      Token: Config.Token,
      DeviceName: Config.DeviceName,
      IPAddress: Config.IpAddress,
      UniqueReferenceKey: Config.deviceID,
      Accept: 'application/json',
      'Content-Type': 'application/octet-stream',
    },
    ReactNativeBlobUtil.wrap(file_path),
  )
    .then(res => {
      const json1 = res.json();
      ZConsole('Submit Media ', json1);
      if (json1 && json1.Project?.Message === 'Recieved the image on server') {
        ZConsole('apiUploadOfflineImage Upload success');

        const params = {
          WorkOrderId: file_Params.WorkOrderId,
          DocumentTypeId: file_Params.DocumentTypeId,
          DocumentSource: 'Status Change',
          DocumentSourceId: '2',
          DocumentFileName: file_name,
          AttachedBy: Config.userInfo.ID,
          IssueDate: moment().format('yyyy-MM-DD'),
          AttachDate: moment().format('yyyy-MM-DD'),
          FileSize: '0',
          FileType: 'png',
          StatusId: '7',
          WOTaskId: '0',
        };
        ZConsole('Save Photo Data Offline Signature', params);

        //{"data":{"Error":null,"ImageDetails":{"Photo":[{"DocumentID":"228465"}]},"Message":"Success","Status":"1"}}
        const responseImg = apisavePhotoDetails(params);
        ZConsole('Successfully updated SavePhotosInfo Signature');

        return { Status: '1' };
      }
    })
    .catch(err => {
      ZConsole('apiUploadOfflineImage Submit Media Error', err);
    });
};

export const apiGetItemDetailsByItemCode = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    StoreId: params.StoreId,
    ItemCode: params.ItemCode,
  };
  return await commonAPICall(
    EndPoints.GetItemDetailsByItemCode,
    headers,
    'GetItemDetailsByItemCode List data',
  );
};

export const apiGetNextVoucherCode = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    TransactionType: 'CS_IssueReturn',
  };
  return await commonAPICall(
    EndPoints.GetNextVoucherCode,
    headers,
    'Get MTR Doc Details',
  );
};

export const apiGetAssetPhotoDetails = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AssetId: params.AssetId,
  };
  return await commonAPICall(
    EndPoints.GetAssetPhotoDetails,
    headers,
    'GetAssetPhotoDetails',
  );
};

export const apiZoneGroupList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    PropertyId: params.PropertyId,
  };
  return await commonAPICall(
    EndPoints.GetZoneGroupList,
    headers,
    'Zone Group List data',
  );
};

export const apiZoneByZoneGroupId = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SubCommunityId: params.SubCommunityId,
    ZoneGroupId: params.ZoneGroupId,
  };
  return await commonAPICall(
    EndPoints.GetZoneByZoneGroupId,
    headers,
    'Zone By Zone Group List data',
  );
};

export const apiSubBaseUnitList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    BaseUnitId: params.BaseUnitId,
  };
  return await commonAPICall(
    EndPoints.GetSubBaseUnitList,
    headers,
    'Sub Base Unit List data',
  );
};

export const apiLocationLevel = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    BaseUnitId: params.BaseUnitId,
  };
  return await commonAPICall(
    EndPoints.GetLocationLevel,
    headers,
    'Location level data',
  );
};

export const apiContactsList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SearchText: params.SearchText,
  };
  return await commonAPICall(
    EndPoints.GetContactsList,
    headers,
    'Contacts List data',
  );
};

export const apiGetCustomerContractNew = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    CustomerId: params.CustomerId,
  };
  return await commonAPICall(
    EndPoints.GetCustomerContractNew,
    headers,
    'GetCustomerContractNew',
  );
};
export const apiGetZoneGroupList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    PropertyId: params.PropertyId,
  };
  return await commonAPICall(
    EndPoints.GetZoneGroupList,
    headers,
    'Zone Group List',
  );
};

export const apiGetZoneByZoneGroupId = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SubCommunityId: params.SubCommunityId,
    ZoneGroupId: params.ZoneGroupId,
  };
  return await commonAPICall(
    EndPoints.GetZoneByZoneGroupId,
    headers,
    'By Zone Group Id data',
  );
};

export const apiGetSubBaseUnitList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    BaseUnitId: params.BaseUnitId,
    // ClientContarctId:params.ClientContarctId
  };
  return await commonAPICall(
    EndPoints.GetSubBaseUnitList,
    headers,
    'GetSubBaseUnitList',
  );
};

export const apiGetReasonForAssetTransfer = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetReasonForAssetTransfer,
    headers,
    'GetReasonForAssetTransfer',
  );
};

export const apiGetReasonForAssetReplacement = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetReasonForAssetReplacement,
    headers,
    'GetReasonForAssetReplacement',
  );
};

export const apiTagReplacementFMD = async params => {
  const headers = {
    AssetCode: params.AssetCode,
    AssetId: params.AssetId,
    Token: Config.Token,
    SessionId: Config.deviceID,
    ReasonId: params.ReasonId,
    Remarks: params.Remarks,
  };
  return await commonAPICall(
    EndPoints.TagReplacementFMD,
    headers,
    'Tag Replacement data',
  );
};

export const apiAssetTransferSave = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AssetId: params.AssetId,
    AuditTrialId: params.AuditTrialId,
    OldBaseUnitId: params.OldBaseUnitId,
    NewBaseUnitId: params.NewBaseUnitId,
    ZoneId: params.ZoneId,
    SubZoneId: params.SubZoneId,
    PPMSchedule: true,
    SCRSchedule: true,
    StatusId: params.StatusId,
    PropertyId: params.PropertyId,
    SubBaseUnitId: params.SubBaseUnitId,
    Id: params.Id,
    ReasonId: params.ReasonId,
    Remarks: params.Remarks,
    EffectiveTransferDate: params.EffectiveTransferDate,
    NextApproverId: params.NextApproverId,
  };
  return await commonAPICall(
    EndPoints.AssetTransferSave,
    headers,
    'Tag AssetTransferSave data',
  );
};

export const apiGetAssetLocationType = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetAssetLocationType,
    headers,
    'GetAssetLocationType data',
  );
};

export const apiGetAssetStore = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetAssetStore,
    headers,
    'GetAssetStore data',
  );
};
export const apiGetNewAssetReplacement = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetNewAssetReplacement,
    headers,
    'GetNewAssetReplacement data',
  );
};

export const apiAssetDecommissionSave = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: params.Id,
    AssetId: params.AssetId,
    Notes: params.Notes,
    ReasonId: params.ReasonId,
    salvageValue: params.salvageValue,
    StatusId: params.StatusId,
    AuditTrialId: params.AuditTrialId,
    EffectiveDisposalDate: params.EffectiveDisposalDate,
    NextApproverId: params.NextApproverId,
  };
  return await commonAPICall(
    EndPoints.AssetDecommissionSave,
    headers,
    'AssetDecommissionSave data',
  );
};

export const apiSaveAssetReplacement = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: params.Id,
    AssetId: params.AssetId,
    Notes: params.Notes,
    ReasonId: params.ReasonId,
    SerialNo: params.SerialNo,
    NewAssetId: params.NewAssetId,
    AuditTrialId: params.AuditTrialId,
  };
  return await commonAPICall(
    EndPoints.SaveAssetReplacement,
    headers,
    'SaveAssetReplacement data',
  );
};

export const apiGetPendingGatePassInList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetPendingGatePassInList,
    headers,
    'GetPendingGatePassInList data',
  );
};
export const apiGetGatePassInDetails = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: params.Id,
  };
  return await commonAPICall(
    EndPoints.GetGatePassInDetails,
    headers,
    'GetGatePassInDetails data',
  );
};

export const apiGetPendingGatePassOutList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetPendingGatePassOutList,
    headers,
    'GetPendingGatePassOutList data',
  );
};
export const apiGetGatePassOutDetails = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: params.Id,
  };
  return await commonAPICall(
    EndPoints.GetGatePassOutDetails,
    headers,
    'GetGatePassOutDetails data',
  );
};

export const apiGetNotesListByMMGPId = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    RequestId: params.RequestId,
    InOutId: params.InOutId,
  };
  return await commonAPICall(
    EndPoints.GetNotesListByMMGPId,
    headers,
    'GetNotesListByMMGPId data',
  );
};

export const apiSaveAssetMMGPGatePassIn = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    RequestID: params.RequestID,
    VehicleNumber: params.VehicleNumber,
    VehicleModel: params.VehicleModel,
    VehicleType: params.VehicleType,
    DriverName: params.DriverName,
    Company: params.Company,
    GetPassOutID: params.GetPassOutID,
    // DemandNumber: params.DemandNumber,
    SecurityId: params.SecurityId,
    SecurityName: params.SecurityName,
  };
  return await commonAPICall(
    EndPoints.SaveAssetMMGPGatePassIn,
    headers,
    'SaveAssetMMGPGatePassIn data',
  );
};

export const apiSaveAssetMMGPGatePassOut = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    RequestID: params.RequestID,
    VehicleNumber: params.VehicleNumber,
    VehicleModel: params.VehicleModel,
    VehicleType: params.VehicleType,
    DriverName: params.DriverName,
    Company: params.Company,
    GetPassOutID: params.GetPassOutID,
    // DemandNumber: params.DemandNumber,
    SecurityId: params.SecurityId,
    SecurityName: params.SecurityName,
  };
  return await commonAPICall(
    EndPoints.SaveAssetMMGPGatePassOut,
    headers,
    'SaveAssetMMGPGatePassOut data',
  );
};

export const apiSaveAssetMMGPInOutDetails = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    VehicledetId: params.VehicledetId,
    RequestItemDetailId: params.RequestItemDetailId,
    MovementTypeId: params.MovementTypeId,
    Requestqty: params.Requestqty,
    InOutqty: params.InOutqty,
    Balqty: params.Balqty,
  };
  return await commonAPICall(
    EndPoints.SaveAssetMMGPInOutDetails,
    headers,
    'SaveAssetMMGPInOutDetails data',
  );
};

export const apiGetLocationList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetLocationList,
    headers,
    'GetLocationList data',
  );
};

export const apiGetRequestTypeList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetRequestTypeList,
    headers,
    'GetRequestTypeList data',
  );
};

export const apiGetFromLocationType = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetFromLocationType,
    headers,
    'GetFromLocationType data',
  );
};

export const apiGetMMGPReasons = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetMMGPReasons,
    headers,
    'GetMMGPReasons data',
  );
};

export const apiGetMMGPItemType = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    FromLocationtype: params.FromLocationtype,
    ToLocationtype: params.ToLocationtype,
  };
  return await commonAPICall(
    EndPoints.GetMMGPItemType,
    headers,
    'GetMMGPItemType data',
  );
};

export const apiGetMMGPItemlist = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ItemTypeId: params.ItemTypeId,
    Type: params.Type,
    SearchText: params.SearchText,
  };
  return await commonAPICall(
    EndPoints.GetMMGPItemlist,
    headers,
    'GetMMGPItemlist data',
  );
};

export const apiGetVehicleType = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetVehicleType,
    headers,
    'GetVehicleType data',
  );
};

export const apiGetVehicleModelList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetVehicleModelList,
    headers,
    'GetVehicleModelList data',
  );
};

export const apiSaveBreakInOutDetails = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    TypeId: params.TypeId,
  };
  return await commonAPICall(
    EndPoints.SaveBreakInOutDetails,
    headers,
    'SaveBreakInOutDetails data',
  );
};

export const apiSaveRequestBooking = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    MMGPRef: params.MMGPRef,
    RequestedDate: params.RequestedDate,
    OtherReferences: params.OtherReferences,
    FromLocationtypeId: params.FromLocationtypeId,
    FromLocationId: params.FromLocationId,
    ToLocationTypeId: params.ToLocationTypeId,
    ToLocationId: params.ToLocationId,
    ExpectedMovingDateFrom: params.ExpectedMovingDateFrom,
    ExpectedMovingDateTo: params.ExpectedMovingDateTo,
    ExpectedReturnDateFrom: params.ExpectedReturnDateFrom,
    ExpectedReturnDateTo: params.ExpectedReturnDateTo,
    ReasonId: params.ReasonId,
    ReturnableId: params.ReturnableId,
    Remarks: params.Remarks,
    StatusId: params.StatusId,
    RequestTypeId: params.RequestTypeId,
  };
  return await commonAPICall(
    EndPoints.SaveRequestBooking,
    headers,
    'SaveRequestBooking data',
  );
};

export const apiGetRequestConcoleList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetRequestConcoleList,
    headers,
    'GetMMGPRequestHistory data',
  );
};

export const apiSaveAssetMMGBDocuments = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DocumentTypeId: params.DocumentTypeId,
    DocumentDescription: params.DocumentDescription,
    DocumentSource: params.DocumentSource,
    DocumentFileName: params.DocumentFileName,
    IssueDate: params.IssueDate,
    FileSize: params.FileSize,
    FileType: params.FileType,
    RETId: params.RETId,
    MMGPConsoleId: params.MMGPConsoleId,
    SPVisibility: params.SPVisibility,
  };
  return await commonAPICall(
    EndPoints.SaveAssetMMGBDocuments,
    headers,
    'SaveAssetMMGBDocuments data',
  );
};

export const apiAssetClass = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.AssetClassList,
    headers,
    'Asset Class data',
  );
};

export const apiAssetMasterCategory = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AssetClassId: params.AssetClassId,
  };
  return await commonAPICall(
    EndPoints.AssetMasterCategory,
    headers,
    'Asset Master Category data',
  );
};

export const apiAssetOwnType = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.AssetOwnType,
    headers,
    'Asset Own Type data',
  );
};

export const apiAssetCriticality = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.AssetCriticality,
    headers,
    'Asset Criticality data',
  );
};

export const apiParentAsset = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    BaseunitId: param.BaseunitId,
  };
  return await commonAPICall(
    EndPoints.ParentAsset,
    headers,
    'Asset Parent data',
  );
};

export const apiClientAsset = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.ClientAsset,
    headers,
    'client Asset data',
  );
};

export const apiClientContractAsset = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientId: param.ClientId,
  };
  return await commonAPICall(
    EndPoints.ClientContractAsset,
    headers,
    'client Contract Asset data',
  );
};

export const apiPropertyClientContract = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientContractId: param.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.PropertyClientContract,
    headers,
    'Property Asset data',
  );
};

export const apiFMDAssetCreate = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: params.Id,
    AssetName: params.AssetName,
    AssetSubCategoryId: params.AssetSubCategoryId,
    BaseUnitId: params.BaseUnitId,
    Brand: params.Brand,
    Model: params.Model,
    SerialNo: params.SerialNo,
    IsHired: params.IsHired,
    AssetBarCode: params.AssetBarCode,
    OEMDetailId: params.OEMDetailId,
    Notes: params.Notes,
    ManufacturingYear: params.ManufacturingYear,
    ModelId: params.ModelId,
    AssetConditionId: params.AssetConditionId,
    IsEssentialServiceAsset: params.IsEssentialServiceAsset,
    FunctionalStatusId: params.FunctionalStatusId,
    ClientContractId: params.ClientContractId,
    IsAccessible: params.IsAccessible,
    IsEnergyMeterAsset: params.IsEnergyMeterAsset,
    IsPermitRequired: params.IsPermitRequired,
    AssetCriticalityId: params.AssetCriticalityId,
    SubBaseUnitId: params.SubBaseUnitId,
    ScopeTypeId: params.ScopeTypeId,
    WarrantyDate: params.WarrantyDate,
    Obsolete: params.Obsolete,
    Capacity: params.Capacity,
    Quantity: params.Quantity,
    ReportingLevel: params.ReportingLevel,
    WarrantyStartDate: params.WarrantyStartDate,
    WarrantyEndDate: params.WarrantyEndDate,
    NextApproverId: params.NextApproverId,
  };
  return await commonAPICall(
    EndPoints.CreateAssetForFMDNew,
    headers,
    'Create Asset For FMD New List data',
  );
};

export const apiScopeType = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.ScopeType,
    headers,
    'Scope Type Asset data',
  );
};

export const apiEssentialServiceAsset = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AssetSubCategoryId: param.AssetSubCategoryId,
  };
  return await commonAPICall(
    EndPoints.EssentialServiceAsset,
    headers,
    'Essential Service Asset data',
  );
};

export const apiAssetNotes = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AssetId: param.AssetId,
  };
  return await commonAPICall(EndPoints.AssetNotes, headers, 'Notes Asset data');
};

export const apiLocationSearch = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    LocationTypeId: param.LocationTypeId,
    ClientContractId: param.ClientContractId,
    AreaId: param.AreaId,
  };
  return await commonAPICall(
    EndPoints.LocationSearch,
    headers,
    'Location Seach Details data',
  );
};
export const apiBaseUnitForFMD = async params => {
  const headers = {
    Baseunitid: params.Baseunitid,
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.BaseUnitForFMD,
    headers,
    'BaseUnit List data',
  );
};

export const apiAssetForFMD = async params => {
  const headers = {
    Token: Config.Token,
    AssetCode: params.AssetCode,
    TypeId: params.TypeId,
  };
  return await commonAPICall(
    EndPoints.AssetForFMD,
    headers,
    'Asset For FMD Scan',
  );
};

export const apiSaveAssetNotes = async params => {
  const headers = {
    Token: Config.Token,
    AssetId: params.AssetId,
    Id: '0',
    NoteTypeId: params.NoteTypeId,
    Description: params.Description,
  };
  return await commonAPICall(
    EndPoints.SaveAssetNotes,
    headers,
    'Asset For FMD Scan',
  );
};

export const apiPropertyForFMD = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientContractId: param.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.PropertyForFMD,
    headers,
    'Property Asset data',
  );
};

export const apiZoneGroupForFMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    PropertyId: params.PropertyId,
  };
  return await commonAPICall(
    EndPoints.ZoneGroupForFMD,
    headers,
    'Zone Group List',
  );
};

export const apiZoneForFMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SubCommunityId: params.SubCommunityId,
    ZoneGroupId: params.ZoneGroupId,
  };
  return await commonAPICall(
    EndPoints.ZoneForFMD,
    headers,
    'By Zone Group Id data',
  );
};

export const apiSubZoneForFMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ZoneId: params.ZoneId,
  };
  return await commonAPICall(
    EndPoints.SubZoneForFMD,
    headers,
    'SubZone List data',
  );
};

export const apiBaseUnitListForFMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SubZoneId: params.SubZoneId,
    IsHIM: params.IsHIM,
  };
  return await commonAPICall(
    EndPoints.BaseUnitListForFMD,
    headers,
    'BaseUnit List data',
  );
};

export const apiSubUnitForFMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    BaseUnitId: params.BaseUnitId,
  };
  return await commonAPICall(
    EndPoints.SubUnitForFMD,
    headers,
    'GetSubBaseUnitList',
  );
};

export const apiUpdateAssetForFMD = async params => {
  const headers = {
    Id: params.Id,
    AssetCode: params.AssetCode,
    AssetName: params.AssetName,
    AssetBarCode: params.AssetBarCode,
    AssetSubCategoryId: params.AssetSubCategoryId,
    BaseUnitId: params.BaseUnitId,
    BrandId: params.BrandId,
    Brand: params.Brand,
    Model: params.Model,
    ModelId: params.ModelId,
    OEMId: params.OEMId,
    OEMDetailId: params.OEMDetailId,
    SerialNo: params.SerialNo,
    IsHired: params.IsHired,
    ThirdPartyAssetCode: params.ThirdPartyAssetCode,
    AssetCrticality: params.AssetCrticality,
    ManufacturingYear: params.ManufacturingYear,
    IsEssentialServiceAsset: params.IsEssentialServiceAsset,
    ClientContractId: params.ClientContractId,
    FunctionalStatusId: params.FunctionalStatusId,
    AssetConditionId: params.AssetConditionId,
    Notes: params.Notes,
    Obsolete: params.Obsolete,
    WarrantyStartDate: params.WarrantyStartDate,
    WarrantyEndDate: params.WarrantyEndDate,
    IsAccessible: params.IsAccessible,
    IsEnergyMeterAsset: params.IsEnergyMeterAsset,
    IsPermitRequired: params.IsPermitRequired,
    AssetCriticalityId: params.AssetCriticalityId,
    IsHired: params.IsHired,
    NextApproverId: params.NextApproverId,
  };
  return await commonAPICall(
    EndPoints.UpdateAssetForFMD,
    headers,
    'Updated Asset FMD Details',
  );
};

export const apiPunchInClient = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.PunchInClient,
    headers,
    'Punch In Client',
  );
};

export const apiPunchInClientContract = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientId: params.ClientId,
  };
  return await commonAPICall(
    EndPoints.PunchInClientContract,
    headers,
    'Punch In Client Contract',
  );
};

export const apiPunchInAreaGroup = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientContractId: params.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.PunchInAreaGroup,
    headers,
    'Punch In Area Group',
  );
};

export const apiFMDReplacementAsset = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: '0',
    AssetId: params.AssetId,
    AssetOutwardId: params.AssetOutwardId,
    AssetInwardId: params.AssetInwardId,
    StoreId: params.StoreId,
    LocationId: params.LocationId,
    ReasonId: params.ReasonId,
    Remarks: params.Remarks,
    StatusId: params.StatusId,
    ScrapValue: params.ScrapValue,
    ExistingAssetId: params.ExistingAssetId,
    InwardActionId: params.InwardActionId,
    NextApproverId: params.NextApproverId,
  };
  return await commonAPICall(
    EndPoints.SaveFMDReplacementAsset,
    headers,
    'Save FMD Replacement Asset',
  );
};

export const apiUpdateReplacementAsset = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AssetId: params.AssetId,
    AssetReplacementId: params.AssetReplacementId,
  };
  return await commonAPICall(
    EndPoints.UpdateReplacementAsset,
    headers,
    'Update FMD Replacement Asset',
  );
};

export const apiSavePhotoDetailsForMMGP = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    DocumentTypeId: params.DocumentTypeId,
    DocumentSource: params.DocumentSource,
    DocumentFileName: params.DocumentFileName,
    IssueDate: params.IssueDate,
    FileSize: params.FileSize,
    FileType: params.FileType,
    DocumentDescription: params.DocumentDescription,
    SPVisibility: params.SPVisibility,
    MMGPConsoleId: params.MMGPConsoleId,
    InOutId: params.InOutId,
  };
  return await commonAPICall(
    EndPoints.SavePhotoDetailsForMMGP,
    headers,
    'SavePhotoDetailsForMMGP',
  );
};

export const apiUpdateGatePassOutStatus = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    RequestId: params.RequestId,
  };
  return await commonAPICall(
    EndPoints.UpdateGatePassOutStatus,
    headers,
    'UpdateGatePassOutStatus',
  );
};

export const apiGetDetailList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: params.Id,
  };
  return await commonAPICall(EndPoints.GetDetailList, headers, 'GetDetailList');
};

export const apiGetGatePassInListByMMGPId = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    RequestId: params.RequestId,
  };
  return await commonAPICall(
    EndPoints.GetGatePassInListByMMGPId,
    headers,
    'GetGatePassInListByMMGPId',
  );
};

export const apiGetGatePassOutListByMMGPId = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    RequestId: params.RequestId,
  };
  return await commonAPICall(
    EndPoints.GetGatePassOutListByMMGPId,
    headers,
    'GetGatePassOutListByMMGPId',
  );
};

export const apiReviewApproval = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetAsset_Review_Approval,
    headers,
    'Asset Review Approvals Details',
  );
};

export const apiFMDUpdateAsset = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: params.Id,
    AssetName: params.AssetName,
    AssetSubCategoryId: params.AssetSubCategoryId,
    BaseUnitId: params.BaseUnitId,
    Brand: params.Brand,
    Model: params.Model,
    SerialNo: params.SerialNo,
    IsHired: params.IsHired,
    AssetBarCode: params.AssetBarCode,
    OEMDetailId: params.OEMDetailId,
    Notes: params.Notes,
    ManufacturingYear: params.ManufacturingYear,
    ModelId: params.ModelId,
    AssetConditionId: params.AssetConditionId,
    IsEssentialServiceAsset: params.IsEssentialServiceAsset,
    FunctionalStatusId: params.FunctionalStatusId,
    ClientContractId: params.ClientContractId,
    IsAccessible: params.IsAccessible,
    IsEnergyMeterAsset: params.IsEnergyMeterAsset,
    IsPermitRequired: params.IsPermitRequired,
    AssetCriticalityId: params.AssetCriticalityId,
    SubBaseUnitId: params.SubBaseUnitId,
    ScopeTypeId: params.ScopeTypeId,
    WarrantyDate: params.WarrantyDate,
    Obsolete: params.Obsolete,
    Capacity: params.Capacity,
    ReportingLevel: params.ReportingLevel,
    WarrantyStartDate: params.WarrantyStartDate,
    WarrantyEndDate: params.WarrantyEndDate,
  };
  return await commonAPICall(
    EndPoints.UpdateAssetForFMDNew,
    headers,
    'Update Asset For FMD',
  );
};

export const apiFilter = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetWOFilterList,
    headers,
    'WO Filter Details',
  );
};

export const apiSupervisorMemberList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetSupervisorList,
    headers,
    'Supervisor List',
  );
};

export const apiSupervisorWorkOrder = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientContractId: params.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.GetPendingAllWOByCCID,
    headers,
    'Supervisor WO List',
  );
};

export const apiSaveVehicleModel = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Model: params.Model,
  };
  return await commonAPICall(
    EndPoints.SaveVehicleModel,
    headers,
    'SaveVehicleModel',
  );
};

export const apiUpdateGatePassInStatus = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    RequestId: params.RequestId,
  };
  return await commonAPICall(
    EndPoints.UpdateGatePassInStatus,
    headers,
    'UpdateGatePassInStatus',
  );
};

export const apiGetMMGPConsoleDocumentsDetails = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Id: params.Id,
    InOutId: params.InOutId,
  };
  return await commonAPICall(
    EndPoints.GetMMGPConsoleDocumentsDetails,
    headers,
    'GetMMGPConsoleDocumentsDetails',
  );
};

export const apiGetAssetMMGPNotes = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    RequestId: params.RequestId,
    Description: params.Description,
    InOutId: params.InOutId,
  };
  return await commonAPICall(
    EndPoints.GetAssetMMGPNotes,
    headers,
    'GetAssetMMGPNotes',
  );
};

export const apiSkipPayment = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(EndPoints.SkipPayment, headers, 'Skip Payment');
};

export const apiGetAssetLocationTypeNew = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetAssetLocationTypeNew,
    headers,
    'GetAssetLocationType data',
  );
};

export const apitAssetByStoreId = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AssetId: params.AssetId,
    ExistAssetId: params.ExistAssetId,
    StoreId: params.StoreId,
  };
  return await commonAPICall(
    EndPoints.GetAssetByStoreId,
    headers,
    'GetAssetLocationType data',
  );
};

export const apiAssetByExistAssetId = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AssetId: params.AssetId,
    ExistAssetId: params.ExistAssetId,
  };
  return await commonAPICall(
    EndPoints.GetAssetByExistAssetId,
    headers,
    'GetAssetLocationType data',
  );
};

export const apiFavoriteTeamMember = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    LeaderId: params.LeaderId,
    ClientContractId: params.ClientContractId,
    ClientId: params.ClientId,
  };
  return await commonAPICall(
    EndPoints.FavoriteTeamMemberList,
    headers,
    'Favorite Team Member List data',
  );
};

export const apiSaveFavorite = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    LeaderId: params.LeaderId,
    MemberId: params.MemberId,
    Id: params.Id,
  };
  return await commonAPICall(
    EndPoints.SaveFavoriteTeamMember,
    headers,
    'Save Favorite Team Member data',
  );
};

export const apiTypePunchs = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.TypePunchs,
    headers,
    'Punch In Punch Out data',
  );
};

export const apiExceptionPunchInPunchOut = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AreaGroupId: params.AreaGroupId,
    //  TypeId:params.TypeId,
  };
  return await commonAPICall(
    EndPoints.ExceptionPunchInPunchOut,
    headers,
    'Punch In Punch Out data',
  );
};

export const apiMMGPNotesList = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    RequestId: params.RequestId,
  };
  return await commonAPICall(EndPoints.MMGPNotesList, headers, 'Notes data');
};

export const apiContactsListFMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SearchText: params.SearchText,
    ClientContractId: params.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.GetContactsListForFMD,
    headers,
    'Contacts List data',
  );
};
export const apiRejectionAssetAction = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AssetId: params.AssetId,
    ActionTypeId: params.ActionTypeId,
  };
  return await commonAPICall(
    EndPoints.RejectionAssetAction,
    headers,
    'Rejection Asset Action data',
  );
};

export const apiWorkOrderByCCID = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientContractId: params.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.GetWorkOrderByCCID,
    headers,
    'Pending Dispatch data',
  );
};

export const apiClientContractByFacility = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientId: param.ClientId,
    FacilityDestinationType: param.FacilityDestinationType,
    ClientContractId: param.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.GetClientContractByFacility,
    headers,
    'client Contract Asset Facility data',
  );
};

export const apiPurchaseItemType = async () => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetPurchaseItemType,
    headers,
    'Purchase Item Type data',
  );
};
export const apiSaveAdhocPurchase = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    ItemName: params.ItemName,
    TypeId: params.TypeId,
    Amount: params.Amount,
    Remarks: params.Remarks,
    CurrencyType: params.CurrencyType,
    StatusId: params.StatusId,
  };
  return await commonAPICall(
    EndPoints.SaveAdhocPurchase,
    headers,
    'Save Adhoc Purchase data',
  );
};

export const apiApplicableforGroupingWO = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    StatusId: params.StatusId,
  };
  return await commonAPICall(
    EndPoints.GetPPMApplicableforGroupingWOList,
    headers,
    'PPM Applicable for Grouping WO List data',
  );
};

export const apiUnGroupingWorkOrder = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    WorkOrderIdList: params.WorkOrderIdList,
  };
  return await commonAPICall(
    EndPoints.UnGroupingWorkOrder,
    headers,
    'UnGrouping WorkOrder List data',
  );
};

export const apiGroupingWorkOrder = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    WorkOrderIdList: params.WorkOrderIdList,
  };
  return await commonAPICall(
    EndPoints.GroupingWorkOrder,
    headers,
    'UnGrouping WorkOrder List data',
  );
};

export const apiWorkorderEquipment = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetWorkorderEquipment,
    headers,
    'Get Workorder Equipment data',
  );
};

export const apiWorkorderManpower = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetWorkorderManpower,
    headers,
    'Get Workorder Man power data',
  );
};

export const apiWorkorderMaterials = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetWorkorderMaterials,
    headers,
    'Get Workorder Materials data',
  );
};

export const apiHelperAndSecondary = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetHelperAndSecondaryTechnicianList,
    headers,
    'Get Helper And Secondary Technician List data',
  );
};

export const apiClientQuotation = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetClientQuotationLinesByQuotationID,
    headers,
    'Get Client QuotationLines By QuotationID data',
  );
};

export const apiMergeWorkOrders = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetMergeWorkOrders,
    headers,
    'Get Merge WorkOrders data',
  );
};

export const apiLocationTypeForAsset = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetLocationTypeForAsset,
    headers,
    'Location Type For Asset data',
  );
};

export const apiStaffAttendanceCount = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientContractId: param.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.GetStaffAttendanceCount,
    headers,
    'Staff Attendance Count data',
  );
};

export const apiStaffAttendanceType = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetStaffAttendanceActionType,
    headers,
    'Staff Attendance Action Type data',
  );
};

export const apiStaffAttendanceReason = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ActionTypeId: param.ActionTypeId,
  };
  return await commonAPICall(
    EndPoints.GetStaffAttendanceReason,
    headers,
    'Staff Attendance Reason data',
  );
};

export const apiStaffAttendanceDetails = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AttendanceDate: param.AttendanceDate,
    ClientContractId: param.ClientContractId,
  };
  return await commonAPICall(
    EndPoints.GetStaffAttendanceDetails,
    headers,
    'Staff Attendance Details data',
  );
};

export const apiStaffAttendanceActionONType = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ActionTypeId: param.ActionTypeId,
  };
  return await commonAPICall(
    EndPoints.GetAttendanceActionONType,
    headers,
    'Attendance Action ON Type data',
  );
};

export const apiSaveStaffAttendance = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    StaffAttendanceDetailsId: param.StaffAttendanceDetailsId,
    ActionTypeId: param.ActionTypeId,
    ReasonId: param.ReasonId,
    Remarks: param.Remarks,
    ActionOnId: param.ActionOnId,
    ChangeDate: param.ChangeDate,
    ChangeTime: param.ChangeTime,
    StaffId: param.StaffId,
    StaffAttendanceId: param.StaffAttendanceId,
  };
  return await commonAPICall(
    EndPoints.SaveStaffAttendanceDetailsHistory,
    headers,
    'Save Staff Attendance Details History data',
  );
};

export const apiAttendanceDetailsByStaffId = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AttendanceDate: param.AttendanceDate,
    TechnicianId: param.TechnicianId,
  };
  return await commonAPICall(
    EndPoints.GetAttendanceDetailsByStaffId,
    headers,
    'Staff Attendance Details By StaffId data',
  );
};

export const apiDaySubmit = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AttendanceDate: param.AttendanceDate,
    ClientContractId: param.ClientContractId,
    StaffAttendanceId: param.StaffAttendanceId,
  };
  return await commonAPICall(
    EndPoints.DaySubmit,
    headers,
    'Day Submit Staff Attendance Details data',
  );
};

export const apiRangeAllowed = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    TechnicianId: param.TechnicianId,
    AttendanceDate: param.AttendanceDate,
    StaffAttendanceDetailId: param.StaffAttendanceDetailId,
    ActionTypeId: param.ActionTypeId,
  };
  return await commonAPICall(
    EndPoints.RangeAllowed,
    headers,
    'Staff Attendance Time Validation data',
  );
};

export const apiRemoveStaffAttendance = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    Remarks: param.Remarks,
    ReasonId: param.ReasonId,
    StaffAttendanceId: param.StaffAttendanceId,
    ActionTypeId: param.ActionTypeId,
  };
  return await commonAPICall(
    EndPoints.RemoveStaffAttendance,
    headers,
    'Remove Staff Attendance data',
  );
};

export const apiInfoForStaffAttendance = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ActionTypeId: param.ActionTypeId,
    StaffAttendanceId: param.StaffAttendanceId,
  };
  return await commonAPICall(
    EndPoints.GetInfoForStaffAttendance,
    headers,
    'Get Info For Staff Attendance data',
  );
};

export const apiSaveClusionStaffAttendance = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    MemberId: param.MemberId,
    MemberName: param.MemberName,
    WorkOrderId: param.WorkOrderId,
    ActionTypeId: param.ActionTypeId,
    ActionOnDate: param.ActionOnDate,
  };
  return await commonAPICall(
    EndPoints.SaveWOStaffExclusionAndInclusion,
    headers,
    'Save WO Staff Exclusion And Inclusion data',
  );
};

export const apiWorkOrderStaff = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: param.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetWorkOrderStaffsList,
    headers,
    'Get Work Order Staffs List data',
  );
};

export const apiGetAssetCheckForFMD = async params => {
  const headers = {
    Token: Config.Token,
    AssetCode: params.AssetCode,
    TypeId: params.TypeId,
  };
  return await commonAPICall(
    EndPoints.GetAssetCheckForFMD,
    headers,
    'GetAssetCheckForFMD',
  );
};

export const apiRemoveMemberCheck = async params => {
  const headers = {
    Token: Config.Token,
    AssetCode: params.AssetCode,
    MemberIds: params.MemberIds,
    SelectedMemberIds: params.SelectedMemberIds,
  };
  return await commonAPICall(
    EndPoints.RemoveMemberCheck,
    headers,
    'RemoveMemberCheck',
  );
};

export const apiCheckETagAvailability = async params => {
  const headers = {
    Token: Config.Token,
    SearchInput: params.SearchInput,
  };
  return await commonAPICall(
    EndPoints.CheckETagAvailability,
    headers,
    'CheckETagAvailability',
  );
};

export const apiSupervisorsListForAsset = async params => {
  const headers = {
    Token: Config.Token,
  };
  return await commonAPICall(
    EndPoints.GetSupervisorsListForAsset,
    headers,
    'GetSupervisorsListForAsset',
  );
};

export const apiVerifyUserOTP = async params => {
  const headers = {
    UserName: params.UserName,
    ConfirmPassword: params.ConfirmPassword,
    otp: params.otp,
  };
  return await commonAPICall(
    EndPoints.VerifyUserOTP,
    headers,
    'Verify User OTP',
  );
};

export const apiCheckLogOut = async () => {
  const headers = {
    Token: Config.Token,
  };
  return await commonAPICall(EndPoints.CheckLogOut, headers, 'Check Log Out');
};

export const apiEnforceChangePasswordOtp = async params => {
  const headers = {
    UserName: params.UserName,
    ConfirmPassword: params.ConfirmPassword,
    Token: moment().format('DDMMYYYYHHmmss'),
  };
  return await commonAPICall(
    EndPoints.EnforceChangePasswordOtp,
    headers,
    'Enforce Change Password OTP Details',
  );
};

export const apiUpdateAssetContionsFMC = async params => {
  const headers = {
    Token: Config.Token,
    WorkOrderId: params.WorkOrderId,
    AssetId: params.AssetId,
    AssetConditionId: params.AssetConditionId,
    FunctionalStatusId: params.FunctionalStatusId,
  };
  return await commonAPICall(
    EndPoints.UpdateAssetFMC,
    headers,
    'update Asset For FMC',
  );
};

export const apiGetServiceGroupNewEO = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ClientContractId: params.ClientContractId,
    ParentId: params.ParentId,
  };
  return await commonAPICall(
    EndPoints.GetServiceGroupNewEO,
    headers,
    'Service Group New EO data',
  );
};

export const apiCustomer_FMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AreaId: params.AreaId,
    WorkOrderId: params.WorkOrderId,
  };

  return await commonAPICallSecurity(
    'GetCustomer_FMD',
    headers,
    'GetCustomer_FMD',
    {},
  );
};

export const apiCustomerContractNew_FMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    CustomerId: params.CustomerId,
  };

  return await commonAPICallSecurity(
    'GetCustomerContractNew_FMD',
    headers,
    'GetCustomerContractNew_FMD',
    {},
  );
};

export const apiLocationLevel_FMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };

  return await commonAPICallSecurity(
    'GetLocationLevel_FMD',
    headers,
    'GetLocationLevel_FMD',
    {},
  );
};

export const apiLocationSearch_FMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    LocationTypeId: params.LocationTypeId,
    ClientContractId: params.ClientContractId,
    AreaId: params.AreaId,
  };

  return await commonAPICallSecurity(
    'GetLocationDetailsSearch_FMD',
    headers,
    'GetLocationDetailsSearch_FMD',
    {},
  );
};

export const apiPropertyNew_FMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    AreaId: params.AreaId,
    ClientId: params.ClientId,
    ClientContractId: params.ClientContractId,
    IsSelf: params.IsSelf,
  };

  return await commonAPICallSecurity(
    'GetPropertyNew_FMD',
    headers,
    'GetPropertyNew_FMD',
    {},
  );
};

export const apiZoneGroupList_FMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    PropertyId: params.PropertyId,
  };

  return await commonAPICallSecurity(
    'GetZoneGroupList_FMD',
    headers,
    'GetZoneGroupList_FMD',
    {},
  );
};

export const apiZoneByZoneGroupId_FMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SubCommunityId: params.SubCommunityId,
    ZoneGroupId: params.ZoneGroupId,
  };

  return await commonAPICallSecurity(
    'GetZoneByZoneGroupId_FMD',
    headers,
    'GetZoneByZoneGroupId_FMD',
    {},
  );
};

export const apiSubZone_FMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    ZoneId: params.ZoneId,
  };

  return await commonAPICallSecurity(
    'GetSubZone_FMD',
    headers,
    'GetSubZone_FMD',
    {},
  );
};

export const apiBaseUnit_FMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SubZoneId: params.SubZoneId,
  };

  return await commonAPICallSecurity(
    'GetBaseUnit_FMD',
    headers,
    'GetBaseUnit_FMD',
    {},
  );
};

export const apiSubBaseUnitList_FMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    BaseunitId: params.BaseunitId,
  };

  return await commonAPICallSecurity(
    'GetSubBaseUnitList_FMD',
    headers,
    'GetSubBaseUnitList_FMD',
    {},
  );
};

export const apiSaveInspectionFMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  const body = {
    Id: '0',
    IncidentDescription: params.IncidentDescription,
    IncidentTypeId: params.IncidentTypeId,
    MasterCommunityID: params.MasterCommunityID,
    SubCommunityID: params.SubCommunityID,
    UserId: Config.userInfo.ID,
    IncidentNo: params.IncidentNo,
    SevirityId: params.SevirityId,
    CausedById: params.CausedById,
    Baseunitid: params.Baseunitid,
    Subzone: params.Subzone,
    Location: params.Location,
    ClientContractId: params.ClientContractId,
  };
  return await commonAPICallSecurity(
    'SaveInspection_FMD',
    headers,
    'SaveInspection_FMD',
    body,
  );
};

export const apiGetAssetHistoryFMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.GetAssetHistorybyAssetIdFMD,
    headers,
    'Asset History  FMD',
  );
};

export const apiGetAttachementType = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
  };
  return await commonAPICall(
    EndPoints.GetAttachementType,
    headers,
    'Get Attachement Type For FMD',
  );
};

export const apiSavePhotoDetailsForFMD = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    WorkOrderId: params.WorkOrderId,
    DocumentTypeId: params.DocumentTypeId,
    DocumentSource: params.DocumentSource,
    DocumentSourceId: params.DocumentSourceId,
    DocumentFileName: params.DocumentFileName,
    AttachedBy: params.AttachedBy,
    IssueDate: params.IssueDate,
    AttachDate: params.AttachDate,
    FileSize: params.FileSize,
    FileType: params.FileType,
    StatusId: params.StatusId,
    WOTaskId: params.WOTaskId,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    AttachementTypeId: params.AttachementTypeId,
    DocIssueDate: params.DocIssueDate,
    DocExpiryDate: params.DocExpiryDate,
  };
  return await commonAPICall(
    EndPoints.SavePhotoDetailsForFMD,
    headers,
    'Save Photo Details For FMD',
  );
};

export const apiLocationLevelRAK = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    BaseUnitId: params.BaseUnitId,
  };
  return await commonAPICall(
    EndPoints.GetLocationLevelForRAK,
    headers,
    'Location level data',
  );
};

export const apiZoneForRAK = async params => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    SubCommunityId: params.SubCommunityId,
  };
  return await commonAPICall(EndPoints.ZoneForRAK, headers, 'By ZoneId data');
};

export const apiBaseUnitForRAK = async params => {
  const headers = {
    Baseunitid: params.Baseunitid,
    Token: Config.Token,
    SessionId: Config.deviceID,
    DeviceName: Config.DeviceName,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
  };
  return await commonAPICall(
    EndPoints.BaseUnitForRAK,
    headers,
    'BaseUnit List data',
  );
};

export const apiAssetForRAK = async params => {
  const headers = {
    Token: Config.Token,
    AssetCode: params.AssetCode,
    TypeId: params.TypeId,
  };
  return await commonAPICall(
    EndPoints.AssetForRAK,
    headers,
    'Asset For RAK Scan',
  );
};

export const apiCheckETagAvailabilityForRAK = async params => {
  const headers = {
    Token: Config.Token,
    SearchInput: params.SearchInput,
  };
  return await commonAPICall(
    EndPoints.CheckETagAvailabilityForRAK,
    headers,
    'CheckETagAvailabilityForRAK',
  );
};

export const apiLocationSearchRAK = async param => {
  const headers = {
    Token: Config.Token,
    SessionId: Config.deviceID,
    LocationTypeId: param.LocationTypeId,
    ClientContractId: param.ClientContractId,
    AreaId: param.AreaId,
  };
  return await commonAPICall(
    EndPoints.LocationSearchRAK,
    headers,
    'Location Seach Details data',
  );
};
