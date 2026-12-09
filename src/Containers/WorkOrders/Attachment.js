import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Linking,
  SafeAreaView,
} from "react-native";
import { Modal, Provider, Portal, Card } from "react-native-paper";
import Ionicons from "react-native-vector-icons/Ionicons";
import { apiWOAttachment } from "@/Services/getDBData";
import { colors, Config } from "@/Config";
import { ZText } from "@/Components/zComps";
import { ZConsole, ZCommon, isNullOrEmpty } from "@/Services/zFunctions";

const Attachment = (props) => {
  const { navigation } = props;
  const { work_order_item } = props.route.params;

  const [attachement, setAttachement] = useState([]);
  const [attachementPDF, setAttachementPDF] = useState([]);
  const [showAttchement, setShowAttchement] = useState(false);
  const [selectedFile, setselectedFile] = useState("");

  const [rawData, setrawData] = useState([]);

  /*Attachment List*/
  const loadAttachment = async () => {
    ZCommon.ShowLoading(true);
  const params = {
      WorkOrderId: work_order_item.WOId,
      PhotoSource: Zbox.WorkOrder,
    };
    const response = await apiWOAttachment(params);
    let arrWebView = [];
    let arrAttchement = [];
    if (response && response.Status === '1') {
      if (response?.WorkOrderPhotos[0]?.WebViewer?.length) {
        const masterDataLinks = response?.WorkOrderPhotos[0]?.WebViewer;

        const arr = [...masterDataLinks]; // api data
        arrWebView = arr.map(ele => {
          const obj = {
            ...ele,
            DocumentSource: 'Web Link',
            DocumentVideoDestination: '',
            VideoPath: '',
            fromAttchements: 'WebViewer',
          };
          return obj;
        });

        ZConsole('arr WebView ', arrWebView);
        // setAttachementPDF(arr2)
      }

      if (response?.WorkOrderPhotos[0]?.WorkOrderPhoto?.length) {
        var masterData = response?.WorkOrderPhotos[0]?.WorkOrderPhoto;

        const arr = [...masterData]; // api data
        arrAttchement = arr.map(ele => {
          const obj = {
            ...ele,
            fromAttchements: 'Attchement',
          };
          return obj;
        });

        ZConsole('arr Attchement ', arrAttchement);

        const newarr = [...arrWebView, ...arrAttchement];

        ZConsole('New List Attchement ', newarr);

        setrawData(newarr);
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }
    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadAttachment();
  };

  const ItemRender = ({ icon, value }) => {
    return (
      <View
        style={{
          flexDirection: "row",
          paddingVertical: 2,
          alignItems: "center",
        }}
      >
        <Ionicons style={{}} name={icon} size={15} color={colors.text2} />
        <ZText
          style={{
            fontSize: 14,
            paddingLeft: 10,
            width: "70%",
          }}
        >
          {value}
        </ZText>
      </View>
    );
  };

  const CheckingFileType = (ele) => {
    props.navigation.navigate("AttachmentViewer", {
      document: ele,
    });
  };

  const renderAttached = ({ item, index }) => {
    return (
      <Card style={{ marginVertical: 5 }}>
        <TouchableOpacity
          onPress={() => {
            CheckingFileType(item);
          }}
          style={{ paddingHorizontal: 10, paddingVertical: 5 }}
        >
          <View style={{ marginVertical: 10 }}>
            <View style={{ flexDirection: "row" }}>
              <ZText
                style={{
                  flex: 1,
                  fontSize: 15,
                  fontFamily: Config.font.bold,
                  color: colors.button,
                }}
              >
                Attached By
              </ZText>
              <ZText
                style={{
                  fontSize: 13,
                  fontFamily: Config.font.bold,
                }}
              >
                {item.AttachedBy}
              </ZText>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <ZText
                style={{
                  flex: 1,
                  fontSize: 15,
                  fontFamily: Config.font.bold,
                  color: colors.button,
                }}
              >
                Attach Date
              </ZText>
              <ZText
                style={{
                  fontSize: 13,
                  fontFamily: Config.font.bold,
                }}
              >
                {item.AttachDate}
              </ZText>
            </View>

            <View style={{ flexDirection: "row", marginVertical: 2 }}>
              <View style={{ flex: 1 }}>
                <ItemRender
                  icon={"newspaper-outline"}
                  value={item.DocumentSource}
                />
                <ItemRender
                  icon={"folder-outline"}
                  value={item.DocumentFileName}
                />
                <ItemRender icon={"folder-outline"} value={item.FileType} />
              </View>
              <View style={{ justifyContent: "flex-end" }}>
                <Ionicons
                  style={{ color: colors.button }}
                  name={"document-outline"}
                  size={30}
                  color={colors.text2}
                />
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Card>
    );
  };

  const OpenWEB = (url) => {
    Linking.openURL(url);
  };

  const renderAttachedPDFandLinks = ({ item, index }) => {
    return (
      <Card style={{ marginVertical: 5 }}>
        <TouchableOpacity
          onPress={() => {
            //CheckingFileType(item)
            OpenWEB(item.DocumentDestination);
          }}
          style={{ paddingHorizontal: 10, paddingVertical: 5 }}
        >
          <View style={{ marginVertical: 10 }}>
            <View style={{ flexDirection: "row" }}>
              <ZText
                style={{
                  flex: 1,
                  fontSize: 15,
                  fontFamily: Config.font.bold,
                  color: colors.button,
                }}
              >
                Attached By
              </ZText>
              <ZText
                style={{
                  fontSize: 13,
                  fontFamily: Config.font.bold,
                }}
              >
                {item.AttachedBy}
              </ZText>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <ZText
                style={{
                  flex: 1,
                  fontSize: 15,
                  fontFamily: Config.font.bold,
                  color: colors.button,
                }}
              >
                Attach Date
              </ZText>
              <ZText
                style={{
                  fontSize: 13,
                  fontFamily: Config.font.bold,
                }}
              >
                {item.AttachDate}
              </ZText>
            </View>

            <View style={{ flexDirection: "row", marginVertical: 2 }}>
              <Ionicons
                style={{ justifyContent: "center" }}
                name={"link"}
                size={20}
                color={colors.text2}
              />
              <Text
                style={{
                  textDecorationLine: "underline",
                  textDecorationColor: colors.button,
                  fontSize: 14,
                  color: colors.button,
                  paddingLeft: 10,
                  fontFamily: Config.font.regular,
                  //  width: '70%',
                }}
              >
                {item.DocumentDestination}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </Card>
    );
  };



  const renderItem = ({ item, index }) => {
    return (
      <View
        style={{ marginVertical: 5, backgroundColor: 'white', borderRadius: 5 }}
      >
        <TouchableOpacity
          onPress={() => {
            if (item.fromAttchements === 'Attchement') {
              if (!isNullOrEmpty(item.DocumentVideoDestination)) {
                if (item.FileType === 'mp4') {
                  CheckingFileType(item);
                } else {
                  OpenWEB(item.DocumentVideoDestination);
                }
              } else {
                ZCommon.ShowSnack('Invaild File');
              }
            } else {
              if (!isNullOrEmpty(item.DocumentDestination)) {
                OpenWEB(item.DocumentDestination);
              } else {
                ZCommon.ShowSnack('Invaild File');
              }
            }
          }}
          style={{ paddingHorizontal: 10, paddingVertical: 5 }}
        >
          <View style={{ marginVertical: 10 }}>
            <View style={{ flexDirection: 'row' }}>
              <ZText
                style={{
                  flex: 1,
                  fontSize: 15,
                  fontFamily: Config.font.bold,
                  color: colors.button,
                }}
              >
                Attached By
              </ZText>
              <ZText
                style={{
                  fontSize: 13,
                  fontFamily: Config.font.bold,
                }}
              >
                {item.AttachedBy}
              </ZText>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <ZText
                style={{
                  flex: 1,
                  fontSize: 15,
                  fontFamily: Config.font.bold,
                  color: colors.button,
                }}
              >
                Attach Date
              </ZText>
              <ZText
                style={{
                  fontSize: 13,
                  fontFamily: Config.font.bold,
                }}
              >
                {item.AttachDate}
              </ZText>
            </View>

            {/*   {item.fromAttchements === 'Attchement' ? */}
            <View style={{ flexDirection: 'row', marginVertical: 2 }}>
              <View style={{ flex: 1 }}>
                <ItemRender
                  icon={'newspaper-outline'}
                  value={item.DocumentSource}
                />
                <ItemRender icon={'document-outline'} value={item.FileType} />
                <View style={{ flexDirection: 'row', marginVertical: 2 }}>
                  <Ionicons
                    style={{ justifyContent: 'center' }}
                    name={'link'}
                    size={15}
                    color={colors.text2}
                  />
                  <Text
                    style={{
                      flexShrink: 1,
                      textDecorationLine: 'underline',
                      textDecorationColor: colors.button,
                      fontSize: 14,
                      color: colors.button,
                      paddingLeft: 10,
                      fontFamily: Config.font.regular,
                      //  width: '70%',
                    }}
                  >
                    {/* {item.DocumentDestination} */}
                    Click here
                  </Text>
                </View>
              </View>
            </View>

            {/*     
              <View style={{ flexDirection: 'row', marginVertical: 2 }}>
              <ItemRender icon={'newspaper-outline'} value={item.DocumentSource} />
              <ItemRender icon={'folder-outline'} value={item.FileType} />
                <Ionicons
                  style={{ justifyContent: 'center' }}
                  name={'link'}
                  size={20}
                  color={colors.text2}
                />
                <Text
                  style={{
                    flexShrink: 1 ,
                    textDecorationLine: 'underline',
                    textDecorationColor: colors.button,
                    fontSize: 14,
                    color: colors.button,
                    paddingLeft: 10,
                    fontFamily: Config.font.regular
                    //  width: '70%',
                  }}
                >
                  {item.DocumentDestination}
                </Text>
              </View>
            } */}
          </View>
        </TouchableOpacity>
      </View>
    );
  };


  useEffect(() => {
    PageData();
  }, []);

  return (
    <Provider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.pagebackground,
          paddingHorizontal: 15,
          paddingVertical: 10,
        }}
      >
        <FlatList
          data={rawData}
          renderItem={renderItem}
          keyExtractor={(item) => "" + item.DocumentFileName}
        />
        {/*   <FlatList
          data={attachement}
          renderItem={renderAttached}
          keyExtractor={item => '' + item.DocumentFileName}
        /> */}
      </View>
      <Portal>
        <Modal style={{ flex: 1 }} visible={showAttchement}>
          <SafeAreaView style={{ flex: 1 }}>
            <TouchableOpacity
              style={{
                alignItems: "flex-end",
                marginBottom: 15,
                marginRight: 15,
              }}
              onPress={() => setShowAttchement(!showAttchement)}
            >
              <Ionicons name="close-circle" size={25} color={"red"} />
            </TouchableOpacity>

            {/* <WebView
              javaScriptEnabled={true}
              domStorageEnabled={true}
              startInLoadingState={true}
              
              source={{ uri: 'http://latticedxb.fortiddns.com:4089/WorkOrderDocuments/942024174028.png' }}
              style={{
                flex: 1, backgroundColor: 'red', width: Config.devWidth,
                height: Config.devHeight
              }} /> */}

            {/*  <Image
              style={{
                width: 500,
                height: 500,
                borderRadius: 5,
              }}
              source={{ uri: 'http://latticedxb.fortiddns.com:4089/WorkOrderDocuments/942024174028.png', }}
            /> */}
          </SafeAreaView>
        </Modal>
      </Portal>
    </Provider>
  );
};

export default Attachment;

const styles = StyleSheet.create({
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
