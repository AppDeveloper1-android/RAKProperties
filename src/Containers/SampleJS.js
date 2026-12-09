import React, { useState, useEffect, useRef } from "react";
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  Button,
  Alert,
  Dimensions,
} from "react-native";
import { Config, colors } from "@/Config";
import { Modal, Provider, Portal, RadioButton } from "react-native-paper";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZRow, ZText, ZScrollPage } from "@/Components/zComps";
import {
  ZConsole,
  ZCommon,
  requestCameraPermission,
  requestExternalWritePermission,
  mediaCamera,
} from "@/Services/zFunctions";

import { useCounter } from "@/Components/useCounter";
import {
  ZAppButton,
  ZAppButton2,
  ZSearchBar,
  ZFldDropDown,
  SeperatorLine,
  ZFldTextBox2,
} from "@/Components/appComps";
import SignatureScreens from "react-native-signature-canvas";
import { ScrollView } from "react-native-gesture-handler";
import ZPhotos from "@/Components/ZPhotos";
import dataTask from "./SampleJSON/dataTask";
//import { fox, cat, background, element, lion } from "../images";
import SwiperFlatList from "react-native-swiper-flatlist";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";


var signString = "";
var DelayTime = "850";
const { width, height } = Dimensions.get("window");
var indexValue = 0;

//Task Reated
let TaskId = 0;
//var TaskIndex = '0';

export default SampleJS = (props) => {
  const scrollRef = React.useRef(null);

  const swiperRef = React.useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [count, setCount] = useState(0);
  const [taskIndex, SetTaskIndex] = useState(0);

  // const newImage = [lion, fox, cat, background, element];
  //const image = (index) => ({ image: newImage[index % newImage.length] });
  const [showTask, setShowTask] = useState(false);
  //const items = Array.from(Array(5)).map((_, index) => image(index));

  //Task State
  const [taskLine, setTaskLine] = React.useState(
    dataTask.WorkOrders[0].PPMPendingWorkOrderView,
  );

  const [taskLines, setTaskLines] = React.useState([]);
  /* Options save state */
  const [value, setValue] = useState("");
  // const [selectedValues, setSelectedValues] = useState([]);

  const [selectedValues, setSelectedValues] = useState({});
  const [remarks, setRemarks] = useState([]);

  const [inputValues, setInputValues] = useState([]);

  const inputRef = useRef(null);

  const openCamera = async () => {
    ZConsole("Open Camera", TaskId);
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];
      //   if (imgList.find(ele => ele.uri === img.uri)) {
      //       ZCommon.ShowSnack('it seems image already exists')
      //       return
      //    }
      //    const arr = [...imgList]
      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        id: Math.floor(Math.random() * 10 + 1),
        isExit: 0,
      };
      //  arr.push(new_Item)
      //   setIMGList(arr)

      addPhoto(TaskId, new_Item);
    }
  };

  const deleteAlert = (name) => {
    Alert.alert("Warning!", "Are you sure want to delete photo!", [
      {
        text: "No",
        onPress: () => ZConsole("Cancel Pressed"),
        style: "cancel",
      },
      { text: "Yes", onPress: () => delete2(name) },
    ]);
  };

  const delete2 = (name) => {
    const temparr = imgList.slice();
    const index = temparr.findIndex((ele) => ele.fileName === name);
    ZConsole("File Name  " + name + " " + index);
    temparr.splice(index, 1);
    setIMGList(temparr);
    //setCount(temparr.length)
  };

  const goToNext = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    }
  };

  const goToPrevious = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollToIndex({ index: currentIndex - 1 });
      setCurrentIndex(currentIndex - 1);
    }
  };

  React.useEffect(() => {
    /*     taskLine.forEach((obj) => {
                if (obj.Photo === null) {
                    obj.Photo = [];
                }
            });
            setTaskLines([...taskLine])
     */
    /*   setTaskLines(taskLine.map((ele) => {
              let Obj = { ...ele }
              if (!Obj.Photo) {
                  Obj.Photo = []
              }
              return Obj
          })) */

    /* 
         
        
        */
    //  ZConsole('Current Index', TaskIndex)

    let counter = 0;
    /*  for (let i = 0; i < taskLine.length; i++) {
           if (taskLine[i].IsCompleted === 'True') counter++;
         } */

    taskLine.forEach((item) => {
      item.IsCompleted === "True" ? counter++ : "";
    });
    ZConsole("Count", counter);

    ZConsole("Current Index", taskLine[0].WorkDescription);
    const obj = {};

    setTaskLines(
      taskLine.map((ele) => {
        // obj[ele.Id] = ele.LOV.find(lov => lov.SelectedStatus === "1")?.LovDesc || ''
        return { ...ele, Photo: ele.Photo ? ele.Photo : [] };
      }),
    );
    setSelectedValues(obj);
  }, []);

  const removeSubitem = (itemId, subitemId) => {
    ZConsole("itemId ", itemId, " subitemId ", subitemId);
    // Clone the items array
    const updatedItems = [...taskLines];

    ZConsole("updatedItems ", JSON.stringify(updatedItems));

    // Locate the item that needs to be updated
    const item = updatedItems.find((item) => item.Id === itemId);

    ZConsole(item);
    // const item = updatedItems[itemIndex];

    // Locate the subitem that needs to be updated
    const subitemIndex = item.Photo.findIndex(
      (Photo) => Photo.id === subitemId,
    );

    // Replace the old subitem with the updated subitem
    item.Photo.splice(subitemIndex, 1);

    // Update the state with the modified array
    setTaskLines(updatedItems);
  };

  const getSubitem = (itemIndex) => {
    const updatedItems = [...taskLines];
    ZConsole(JSON.stringify(updatedItems[itemIndex].Photo));
    const item = updatedItems[itemIndex];
    const subitemIndex = item.Photo.map((ele) => ({
      ...ele,
      isExit: ele.isExit === 0 ? 1 : ele.isExit,
    }));
    ZConsole(subitemIndex);
  };

  const addPhoto = (itemId, newPhotoitem) => {
    //  ZConsole("Item Id ", typeof itemId)
    // ZConsole("File Name ", typeof newSubitem)

    // Create a new copy of the items array
    const updatedItems = [...taskLines];

    // Find the item that needs to be updated
    const itemIndex = updatedItems.findIndex((item) => item.Id === itemId);

    // Add the new subitem to the item's subitems array
    updatedItems[itemIndex].Photo.push(newPhotoitem);

    // Update the state variable with the modified array
    setTaskLines(updatedItems);
  };

  const handleSelection = (value, groupIndex, gId) => {
    ZConsole("value ", value);
    ZConsole("groupIndex ", groupIndex);
    ZConsole("Task ID ", gId);

    /*  const newSelectedValues = [...selectedValues];
         newSelectedValues[groupIndex] = value;
         setSelectedValues(newSelectedValues); */

    const obj = { ...selectedValues };
    obj[gId] = value;
    setSelectedValues(obj);

    // Create a copy of the original array
    const updatedArray = [...taskLines];

    // Update the nested array of objects

    /*
                updatedArray.map((item) => {
                    if (item.TaskId === gId) {
                        const updatedNestedArray = [...item.LOV];
                        const updatedObject = updatedNestedArray.find((obj) => obj.LovDesc === value);
                        ZConsole('updatedObject ', updatedObject)
                        updatedObject.SelectedStatus = 1;
                        return { ...item, nestedArray: updatedNestedArray };
                    }
                    return item;
                });
        
                ZConsole("Array ", JSON.stringify(updatedArray))
        */

    const item = updatedArray.find((ele) => ele.TaskId === gId);
    ZConsole("item before", JSON.stringify(item));

    item.LOV.forEach((ele) => {
      ele.SelectedStatus = ele.LovDesc === value ? "1" : "0";
    });

    ZConsole("item after", JSON.stringify(item));

    // Set the state with the updated array of objects
    setTaskLines(updatedArray);
  };

  const handleButtonPress = () => {
    const inputText = inputRef.current.value;
    ZConsole(inputText);
  };

  const handleRemarks = (value, index) => {
    ZConsole("Remarks ", value);
    ZConsole("index ", index);

    //  const originalArray = [...taskLines];
    // originalArray[index] = {...originalArray[index], Remarks: value};
    //  setTaskLines(originalArray);
  };
  const handleInputChange = (text, index) => {
    ZConsole("Remarks ", text);
    ZConsole("index ", index);
    // const newInputValues = [...inputValues];
    // newInputValues[index] = text;
    //  setInputValues(newInputValues);

    const originalArray = [...taskLines];
    originalArray[index] = { ...originalArray[index], Remarks: text };
    setTaskLines(originalArray);
  };

  const handleInputReading = (text, index) => {
    ZConsole("Reading ", text);
    ZConsole("index ", index);
    // const newInputValues = [...inputValues];
    // newInputValues[index] = text;
    //  setInputValues(newInputValues);

    const originalArray = [...taskLines];
    originalArray[index] = { ...originalArray[index], Reading: text };
    setTaskLines(originalArray);
  };

  const handleInputCheckBox = (text, index) => {
    ZConsole("Check ", text);
    ZConsole("index ", index);

    const originalArray = [...taskLines];
    originalArray[index] = { ...originalArray[index], IsCompleted: text };
    setTaskLines(originalArray);
  };

  return (
    <Provider>
      <View
        style={{
          flex: 1,
        }}
      >
        <Portal>
          <Modal
            style={{ justifyContent: "flex-end", flex: 1 }}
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
                  alignItems: "flex-end",
                  marginBottom: 15,
                  marginRight: 15,
                }}
                onPress={() => {
                  //  Reload = '0'
                  setShowTask(!showTask);
                  //  ReloadTask()
                }}
              >
                <Ionicons name="close-circle" size={25} color={"white"} />
              </TouchableOpacity>

              <View
                style={{
                  marginTop: 10,
                  backgroundColor: "white",
                  borderTopRightRadius: 20,
                  borderTopLeftRadius: 20,
                  paddingHorizontal: 10,
                }}
              >
                <ZText
                  style={{
                    color: colors.text1,
                    fontSize: 18,
                    fontWeight: "bold",
                    paddingVertical: 10,
                    marginTop: 10,
                  }}
                >
                  Tasks Lines
                </ZText>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    paddingVertical: 15,
                  }}
                >
                  <TouchableOpacity
                    ref={scrollRef}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      flex: 1,
                    }}
                    onPress={goToPrevious}
                    // disabled={currentIndex === 0}
                  >
                    <Ionicons
                      name="chevron-back-outline"
                      size={23}
                      color={colors.button}
                    />
                    <Text style={{ fontSize: 16, color: colors.button }}>
                      Previous
                    </Text>
                  </TouchableOpacity>

                  <View style={{ flex: 1, alignItems: "center" }}>
                    {/*   <Text style={{ fontSize: 16, fontWeight: 'bold', }}>{currentIndex + 1} of {taskAllcount}</Text> */}
                  </View>
                  <TouchableOpacity
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      flex: 1,
                    }}
                    onPress={goToNext}
                    disabled={currentIndex === taskLines.length - 1}
                  >
                    <Text
                      style={{
                        fontSize: 16,
                        color:
                          currentIndex === taskLines.length - 1
                            ? colors.bgColor
                            : colors.button,
                      }}
                    >
                      Next
                    </Text>
                    <Ionicons
                      name="chevron-forward-outline"
                      size={23}
                      color={
                        currentIndex === taskLines.length - 1
                          ? colors.bgColor
                          : colors.button
                      }
                    />
                  </TouchableOpacity>
                </View>

                <View>
                  <SwiperFlatList
                    ref={scrollRef}
                    onChangeIndex={({ index, prevIndex }) => {
                      // SetTaskIndex(index)
                      // setCurrentIndex(index)

                      ZConsole({ index, prevIndex });
                      //   getSubitem(prevIndex)

                      // const originalArray = [...taskLines];
                      //  originalArray[index] = { ...originalArray[index], Remarks: value };
                      //  setTaskLines(originalArray);
                    }}
                    index={currentIndex}
                    initialIndex={currentIndex}
                    data={taskLines}
                    renderItem={({ item, index }) => (
                      /* {  <Image style={styles.image} source={item.image} />} */
                      <View style={styles.image}>
                        <Text style={{ fontSize: 30, color: "green" }}>
                          {item.TaskName}
                        </Text>

                        {/*  <View>
                            <Button
                                title="Submit"
                                onPress={() =>  taskIndex ? ZConsole('yes'): 0}
                            />
                        </View> */}

                        <View
                          style={{
                            alignContent: "center",
                            justifyContent: "center",
                            paddingHorizontal: 15,
                            paddingTop: 10,
                          }}
                        >
                          {/*     <RadioButton.Group
                                                        key={item.Id}
                                                        onValueChange={(value) => handleSelection(value, index, item.Id)}
                                                        value={selectedValues[item.Id]}>
                                                        {item.LOV.map((option, index) => (

                                                            <TouchableOpacity
                                                                key={index}
                                                                style={{ alignItems: 'center', flexDirection: 'row' }}>
                                                                <RadioButton.Android value={option.LovDesc} color={colors.button} />
                                                                <Text style={{ marginLeft: 5, fontSize: 16 }} key={index}>{option.LovDesc}</Text>
                                                            </TouchableOpacity>

                                                          
                                                        ))}
                                                    </RadioButton.Group> */}

                          {/*     {taskLines.map((group, index) => (
                                <View key={index}>
                                    <Text>{group.TaskId}</Text>

                                </View>
                            ))} */}

                          {/*  <RadioButton.Group
                                key={item.id}
                            //  onValueChange={(newValue) => setValue(newValue)}
                            //   value={value}
                            >
                                <View>
                                    {item.LOV.map((text, index) => (
                                        <TouchableOpacity
                                            key={index.LovId}
                                            //  disabled={text.disable}

                                            style={{ alignItems: 'center', flexDirection: 'row' }}
                                            onPress={() => { }

                                            }
                                        >
                                            <RadioButton.Android value={text.LovDesc} color={colors.button}
                                            //disabled={text.disable}
                                            />
                                            <Text style={{ marginLeft: 5 }} key={index}>{text.LovDesc}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>


                            </RadioButton.Group> */}
                        </View>

                        <View
                          style={{
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <TouchableOpacity
                            key={item.Id + "check"}
                            style={{ marginTop: 5 }}
                            onPress={() =>
                              item.IsCompleted === "True"
                                ? handleInputCheckBox("False", index)
                                : handleInputCheckBox("True", index)
                            }
                          >
                            <View
                              style={{
                                flexDirection: "row",
                                alignItems: "center",
                              }}
                            >
                              <Icon
                                name={
                                  item.IsCompleted === "True"
                                    ? "checkbox-marked-outline"
                                    : "checkbox-blank-outline"
                                }
                                size={25}
                                color={
                                  item.IsCompleted === "True" ? "green" : "gray"
                                }
                              />
                              <Text>
                                {" "}
                                {item.IsCompleted === "True"
                                  ? "DONE"
                                  : "NOT DONE"}{" "}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        </View>
                        <View
                          style={{
                            flexDirection: "row",
                            borderWidth: 0.5,
                            borderColor: "silver",
                            borderRadius: 5,
                          }}
                        >
                          <TextInput
                            style={{
                              flex: 5,
                              backgroundColor: colors.textbackgroundclr,
                              height: Config.devHeight * 0.05,
                              fontFamily: Config.font.regular,
                            }}
                            onChangeText={(text) =>
                              handleInputReading(text, index)
                            }
                            value={item.Reading === "0.00" ? "0" : item.Reading}
                            keyboardType="number-pad"
                            maxLength={10}
                          />
                          <View
                            style={{
                              justifyContent: "center",
                              alignItems: "center",
                              flex: 1,
                              backgroundColor: "gray",
                            }}
                          >
                            <Text
                              style={{
                                justifyContent: "center",
                                alignItems: "center",
                                fontSize: 16,
                              }}
                            >
                              Unit
                            </Text>
                          </View>
                        </View>

                        <ZFldTextBox2
                          key={item.Id}
                          label={"Remarks"}
                          mandatory={false}
                          onChangeText={(text) =>
                            handleInputChange(text, index)
                          }
                          value={item.Remarks}
                          placeholder={"Write Remarks"}
                          style={{
                            backgroundColor: colors.textbackgroundclr,
                            // paddingVertical: -10
                            height: 35,
                          }}
                        />

                        <ZFldTextBox2
                          key={item.Id}
                          label={"Remarks"}
                          mandatory={false}
                          onChangeText={(text) =>
                            handleInputChange(text, index)
                          }
                          value={item.Remarks}
                          placeholder={"Write Remarks"}
                          style={{
                            backgroundColor: colors.textbackgroundclr,
                            // paddingVertical: -10
                          }}
                        />
                        <View
                          style={{
                            flexDirection: "row",
                            paddingHorizontal: 20,
                          }}
                        >
                          <TouchableOpacity
                            onPress={() => {
                              TaskId = item.Id;
                              openCamera();
                            }}
                            style={{
                              paddingVertical: 20,
                              marginVertical: 20,
                              alignItems: "center",
                            }}
                          >
                            <Ionicons
                              name="camera-outline"
                              size={30}
                              color={colors.button}
                            />
                          </TouchableOpacity>
                          {item.Photo.map((Photo) => (
                            <View
                              style={{
                                marginRight: 5,
                                marginTop: 5,
                                marginLeft: 10,
                                flexDirection: "row",
                              }}
                            >
                              <View>
                                <TouchableOpacity key={Photo.id}>
                                  <Image
                                    style={{
                                      width: Config.devWidth * 0.2,
                                      height: Config.devWidth * 0.25,
                                      borderWidth: 5,
                                      borderRadius: 1,
                                    }}
                                    source={{ uri: Photo.uri }}
                                  />
                                </TouchableOpacity>
                              </View>
                              <View
                                style={{
                                  alignItems: "flex-end",
                                  alignContent: "flex-end",
                                  justifyContent: "flex-end",
                                  position: "absolute",
                                  marginLeft: 20,
                                }}
                              >
                                <TouchableOpacity
                                  style={{ bottom: 8, left: 24 }}
                                  key={Photo.id}
                                  onPress={() =>
                                    removeSubitem(item.Id, Photo.id)
                                  }
                                >
                                  <Image
                                    style={{
                                      marginLeft: 25,
                                      height: 20,
                                      width: 20,
                                    }}
                                    source={require("@/Assets/Images/close.png")}
                                  />
                                </TouchableOpacity>
                              </View>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                  />
                </View>

                <ZAppButton
                  onPress={() => {
                    Reload = "1";
                    // getUpdateTask(currentIndex)
                  }}
                  caption={"Submit"}
                />
              </View>
            </ScrollView>
          </Modal>
        </Portal>

        <Text>{currentIndex + 1}</Text>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Button title="Open" onPress={() => setShowTask(!showTask)} />
          <Button
            title="Previous"
            onPress={goToPrevious}
            disabled={currentIndex === 0}
          />
          <Button
            title="Next"
            onPress={goToNext}
            disabled={currentIndex === taskLine.length - 1}
          />
        </View>
      </View>
    </Provider>
  );
};

const styles = StyleSheet.create({
  image: {
    height: height * 0.5,
    width,
    // backgroundColor:'red'
  },
});
