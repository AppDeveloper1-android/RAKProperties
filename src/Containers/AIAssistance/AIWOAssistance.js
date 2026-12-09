import React, { useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Keyboard,
  FlatList,
} from "react-native";
import axios from "axios";
import { Config, colors } from "@/Config";
import { ZCommon, ZConsole,decryptData } from "@/Services/zFunctions";
import { ZText } from "@/Components/zComps";

var chatDis =
  "In Holmeswood, Dubai, at a Common Areas Office, a user reported a problem related to PPM Jobs stating that PPM. The tenant described it as Fresh Air Handling Unit (FAHU) Maintanance for Quarterly. It is a minor issue at the moment.";
let msg = "";
const AIWOAssistance = (props) => {
  const { work_order_item } = props.route.params;
  const flatListRef = useRef(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);


  useEffect(() => {
    /*    setMessages([
      {
        text: 'How may help You !',
        user: false,
      },
    ]) */
    ZConsole("FaultDescription", work_order_item.FaultDescription);
    // if (work_order_item.FaultDescription) {
    ZConsole("FaultDescription data have");
    ZConsole(
      "work_order_item.ChatGPTHelpText " + work_order_item.ChatGPTHelpText
    );
    ZConsole("work_order_item.ChatGPTWODesc " + work_order_item.ChatGPTWODesc);
    //Need to change hard coded data
    //msg = work_order_item.ChatGPTHelpText + '\n' + work_order_item.ChatGPTWODesc;
    msg = work_order_item.ChatGPTHelpText + "\n" + chatDis;
    initialMessage();
    /*   } else {
        ZConsole('FaultDescription no data')
        setMessages([
          {
            text: 'How can i help You !',
            user: false,
          },
        ])
      } */

    /*  setMessages([
       {
         text: 'Youll be presented with a situation. Provide the answer in 4 sections, Namely: 1. if applicable Self-help (The action the non-technical tenant can take before the technician arrive on the site), 2. The list of spare parts the technician should ideally carry, 3. the suggested actions and check for the technician once he arrives on the site, 4. The possible underlying root cause for the issue the technician should verify so that the issue doesnt reoccur. Be precise in your answer.In The Cherries, Dubai, at a Service Area LV ROOM , a user reported a problem related to PPM Jobs stating that PPM. The tenant described it as Quarterly maintenance for Automatic transfer switch. It is a minor issue at the moment.',
         user: false,
       },
       {
         text: 'Youll be presented with a situation. Provide the answer in 4 sections, Namely: 1. if applicable Self-help (The action the non-technical tenant can take before the technician arrive on the site), 2. The list of spare parts the technician should ideally carry, 3. the suggested actions and check for the technician once he arrives on the site, 4. The possible underlying root cause for the issue the technician should verify so that the issue doesnt reoccur. Be precise in your answer.In The Cherries, Dubai, at a Service Area LV ROOM , a user reported a problem related to PPM Jobs stating that PPM. The tenant described it as Quarterly maintenance for Automatic transfer switch. It is a minor issue at the moment.',
         user: true,
       },
     ]) */
  }, []);

  const initialMessage = async () => {
    ZCommon.ShowLoading(true);
    const response = await axios.post(
      // 'https://api.openai.com/v1/engines/davinci-codex/completions',
      "https://api.openai.com/v1/engines/text-davinci-003/completions",
      {
        prompt: msg,
        max_tokens: 1000,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${decryptData(Config.IsAIKey)}`,
        },
      }
    );
    ZCommon.ShowLoading(false);
    setMessages([
      ...messages,
      { text: msg, user: true },
      { text: response.data.choices[0].text, user: false },
    ]);
  };

  const sendMessage = async () => {
    if (!input) return;
    //  ZCommon.ShowLoading(true)
    // ZCommon.ShowSnack()
    Keyboard.dismiss();
    const response = await axios.post(
      // 'https://api.openai.com/v1/engines/davinci-codex/completions',
      "https://api.openai.com/v1/engines/text-davinci-003/completions",
      {
        prompt: input,
        max_tokens: 1000,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${decryptData(Config.IsAIKey)}`,
        },
      }
    );
    //ZCommon.ShowLoading(false)
    setMessages([
      ...messages,
      { text: input, user: true },
      { text: response.data.choices[0].text, user: false },
    ]);
    setInput("");

    ZConsole("Response messages ", [
      ...messages,
      { text: response.data.choices[0].text, user: false },
    ]);

    ZConsole("Response ", response.data.choices[0].text);
  };

  const scrollToBottom = () => {
    if (flatListRef.current) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  };

  const renderAIChat = ({ item, index }) => {
    return (
      <View key={index} style={{ marginVertical: 5, paddingHorizontal: 5 }}>
        {item.user ? (
          <View style={{ alignItems: "flex-end", marginLeft: 12 }}>
            <ZText
              style={{
                backgroundColor: colors.button,
                borderRadius: 5,
                paddingHorizontal: 7,
                paddingVertical: 5,
                color: "white",

                fontSize: 13,
                fontFamily: Config.font.regular,
              }}
            >
              {item.text}
            </ZText>
          </View>
        ) : (
          <View style={{ alignItems: "flex-start", marginRight: 12 }}>
            <ZText
              style={{
                backgroundColor: colors.card,
                borderRadius: 5,
                paddingHorizontal: 7,
                paddingVertical: 5,

                fontSize: 13,
              }}
            >
              {item.text}
            </ZText>
          </View>
        )}
      </View>
    );
  };
  return (
    <View style={{ flex: 1, backgroundColor: "lightgray" }}>
      <View style={{ flex: 1, padding: 5 }}>
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderAIChat}
          keyExtractor={(item) => "ai" + item.text}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={scrollToBottom}
        />

        {/* {messages.map((message, index) => (
          <View key={index} style={{ marginVertical: 5 }}>
            {message.user ? (
              <View style={{ alignItems: 'flex-end' }}>
                <ZText
                  style={{
                    backgroundColor: colors.button,
                    borderRadius: 5,
                    paddingHorizontal: 10,
                    color: 'white',
                    paddingVertical: 5,
                    fontFamily: Config.font.regular,
                  }}
                >
                  {message.text}
                </ZText>
              </View>
            ) : (
              <View style={{ alignItems: 'flex-start' }}>
                <ZText
                  style={{
                    backgroundColor: colors.card,
                    borderRadius: 5,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                  }}
                >
                  {message.text}
                </ZText>
              </View>
            )}
          </View>
        ))} */}
      </View>
      <View style={{ flexDirection: "row", padding: 5 }}>
        <TextInput
          style={{
            flex: 1,
            paddingHorizontal: 20,
            backgroundColor: colors.card,
            borderTopLeftRadius: 5,
            borderBottomLeftRadius: 5,
            fontFamily: Config.font.regular,
            color: colors.black,
          }}
          value={input}
          onChangeText={(text) => setInput(text)}
          placeholder=" Type a message..."
          placeholderTextColor={"gray"}
        />
        <TouchableOpacity
          style={{
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 20,
            backgroundColor: colors.button,
            borderTopRightRadius: 5,
            borderBottomRightRadius: 5,
          }}
          onPress={sendMessage}
        >
          <ZText style={{ color: colors.white }}>Send</ZText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default AIWOAssistance;

const styles = StyleSheet.create({});
