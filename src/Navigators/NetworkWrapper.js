import React, { useEffect, useState } from "react";
import { View, Text, Modal, StyleSheet } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { useDispatch, useSelector } from "react-redux";
import { ZText } from "@/Components/zComps";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { colors } from "@/Config";
import { setCheckInternet } from "@/Store/globalReducer";

const NetworkWrapper = ({ children }) => {
  const dispatch = useDispatch();
  const { checkInternet } = useSelector((state) => state.global);
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    if (checkInternet) {
      // Subscribe to network state updates
      const unsubscribe = NetInfo.addEventListener((state) => {
        setIsConnected(state.isConnected);
      });

      return () => {
        // Unsubscribe to prevent memory leaks
        unsubscribe();
      };
    }
  }, [checkInternet]);

  return (
    <View style={{ flex: 1 }}>
      {children}
      {/* Display modal when there’s no internet connection */}
      <Modal visible={!isConnected} transparent={true} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Icon
              name={"network-strength-1-alert"}
              size={30}
              color={colors.button}
            />
            <ZText
              style={{
                marginTop: 10,
                // color: 'black',
                fontSize: 16,
                fontWeight: "600",
              }}
            >
              No internet connection.
            </ZText>
            <ZText
              style={{
                //   marginTop: 10,
                // color: 'black',
                fontSize: 14,
                // fontWeight: "600",
              }}
            >
              Please check your connection.
            </ZText>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 8,
    alignItems: "center",
  },
  warningText: {
    color: "red",
    fontSize: 16,
    textAlign: "center",
  },
});

export default NetworkWrapper;
