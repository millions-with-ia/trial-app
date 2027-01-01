import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { BackHandler } from "react-native";
import { DetailsScreen } from "./src/DetailsScreen";
import { HomeScreen } from "./src/HomeScreen";

export default function App() {
  const [isDetails, setIsDetails] = useState(false);

  useEffect(() => {
    if (!isDetails) return;
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      setIsDetails(false);
      return true;
    });
    return () => back.remove();
  }, [isDetails]);

  return (
    <>
      <StatusBar style="dark" />
      {isDetails ? (
        <DetailsScreen onBack={() => setIsDetails(false)} />
      ) : (
        <HomeScreen onOpenDetails={() => setIsDetails(true)} />
      )}
    </>
  );
}
