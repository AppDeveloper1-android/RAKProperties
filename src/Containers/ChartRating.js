import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { Icon } from "react-native-elements";

const ChartRating = ({
  maxRating = 5,
  defaultRating = 0,
  iconSize = 30,
  iconColor = "#00838F",
}) => {
  const [rating, setRating] = useState(defaultRating);

  return (
    <View style={styles.ratingBarContainer}>
      {Array.from({ length: maxRating }).map((_, index) => (
        <View key={index}>
          <Icon
            name={index < rating ? "star" : "star-border"}
            type="material"
            size={iconSize}
            color={iconColor}
          />
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  ratingBarContainer: {
    flexDirection: "row",
    paddingVertical: 3,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default ChartRating;
