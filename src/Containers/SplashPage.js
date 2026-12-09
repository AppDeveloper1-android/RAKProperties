import React from "react";
import { View, StyleSheet, Image } from "react-native";

import { colors } from "@/Config";

const url = "https://www.emrill.com/wp-content/uploads/2019/07/Emrill.png";
// 'https://res.cloudinary.com/crunchbase-production/image/upload/c_lpad,f_auto,q_auto:eco,dpr_1/v1470643743/qiifshwnnt4y5o5zkdog.jpg'

const url2 =
  "https://cdn.britannica.com/10/189710-050-33B20BCF/Front-Sheikh-Zayid-ibn-Sultan-Al-Nahyan.jpg";

export default SplashPage = (props) => {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.mainBackground,
      }}
    >
      {/*   <Image
        resizeMode={'contain'}
        style={{
          backgroundColor: '#00838F',
          height: '100%',
          width: '100%',
          position: 'absolute',
          //  opacity: 0.1,
        }}
        source={{
          uri: url,
        }}
      /> */}
      {/*    <Image
        resizeMode={'contain'}
        style={{ width: 300, height: 300 }}
        source={require('../Assets/Images/emrill_logo.png')}
      /> */}

      <Image
        resizeMode={"contain"}
        style={{ width: 300, height: 300 }}
        source={require("../Assets/Images/logo_full_new.png")}
      />

      {/*   <View>
        <Text style={{ fontSize: 40, color: 'snow', fontWeight: 'bold' }}>
          mPLUS
        </Text>
        <Text style={{ fontSize: 50, color: 'snow', fontWeight: 'bold' }}>
          Customer
        </Text>
      </View> */}
    </View>
  );
};

const styles = StyleSheet.create({});
