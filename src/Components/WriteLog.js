import RNFS from "react-native-fs";
import moment from "moment";
var path = RNFS.DownloadDirectoryPath + "/techApp.log";

export const writeFileRnfs = async (text = "") => {
  const text2 = "\n\n" + moment().format("D-MMM-YYYY_h:ss a") + " " + text;
  RNFS.appendFile(path, text2, "utf8")
    .then((success) => {
      // console.log('FILE appendFile done! ', path);
    })
    .catch((err) => {
      console.log(err.message);
    });
};
