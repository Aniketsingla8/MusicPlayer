import { useEffect } from "react";
import { Audio } from "expo-av";
import { InterruptionModeIOS, InterruptionModeAndroid } from "expo-av/build/Audio.types";
import { NavigationContainer } from "@react-navigation/native";
import AppNavigator from "./src/navigation/AppNavigator";
import { loadQueue } from "./src/utils/storage";
import { usePlayerStore } from "./src/store/playerStore";


export default function App() {
  useEffect(() => {
    (async () => {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: false,
        playThroughEarpieceAndroid: false,
        interruptionModeIOS: InterruptionModeIOS.DoNotMix,
        interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
      });

      loadQueue().then((savedQueue) => {
        if (savedQueue.length > 0) {
          usePlayerStore.setState({ queue: savedQueue });
        }
      });
    })();
  }, []);

  return (
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
  );
}
