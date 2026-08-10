import { ensureMediaDir } from '@/utils/storage';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';
import { useRef, useState } from 'react';

export function useAudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const startTime = useRef<number>(0);

  async function start() {
    await Audio.requestPermissionsAsync();
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    });

    const { recording } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.HIGH_QUALITY
    );
    setRecording(recording);
    setIsRecording(true);
    startTime.current = Date.now();
  }

  async function stop(): Promise<{ uri: string; durationMs: number } | null> {
    if (!recording) return null;

    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    const durationMs = Date.now() - startTime.current;
    setIsRecording(false);
    setRecording(null);

    if (!uri) return null;

    await ensureMediaDir();
    const newUri = FileSystem.documentDirectory + `media/audio_${Date.now()}.m4a`;
    await FileSystem.moveAsync({ from: uri, to: newUri });

    return { uri: newUri, durationMs };
  }

  return { isRecording, start, stop };
}