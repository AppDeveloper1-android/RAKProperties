import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Button,
} from "react-native";
import { Canvas } from "react-native-canvas";

const CanvasComponent = ({ imagePath, text, onSave }) => {
  const canvasRef = useRef(null);

  const drawImageWithText = async (canvas) => {
    const ctx = canvas.getContext("2d");

    // Draw the image
    const image = new Image();
    image.src = imagePath;
    await image.decode();
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    // Draw the text
    ctx.font = "30px Arial";
    ctx.fillStyle = "white";
    ctx.fillText(text, 50, 50);

    // Save the canvas as an image
    const dataURL = canvas.toDataURL("image/png");
    onSave(dataURL);
  };

  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      drawImageWithText(canvas);
    }
  }, [imagePath, text]);

  return <View>{/*  <Canvas ref={canvasRef} /> */}</View>;
};

export default CanvasComponent;
