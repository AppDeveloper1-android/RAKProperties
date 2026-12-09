import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default RFIDList = () => {
  return <View style={styles.container}></View>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    backgroundColor: "white",
  },
  partial: {
    flex: 1,
  },
  item: {
    height: 50,
    paddingHorizontal: 15,
    justifyContent: "center",
  },
  separator: {
    height: 1,
    backgroundColor: "#ccc",
  },
  text: {
    color: "#333",
  },
  title: {
    fontWeight: "bold",
    fontSize: 16,
    marginVertical: 5,
  },
});
