import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { AudioNote } from '@/types';
import { audiosStorage } from '@/utils/storage';
import { Audio } from 'expo-av';
import { Mic, Music, Pause, Play, Trash2 } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function AudiosScreen() {
  const [audios, setAudios] = useState<AudioNote[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const { isRecording, start, stop } = useAudioRecorder();

  useEffect(() => {
    audiosStorage.load().then(setAudios);
  }, []);

  // Limpiar el sound al desmontar
  useEffect(() => {
    return () => {
      soundRef.current?.unloadAsync();
    };
  }, []);

  const persist = async (list: AudioNote[]) => {
    setAudios(list);
    await audiosStorage.save(list);
  };

  const handleRecord = async () => {
    if (isRecording) {
      const result = await stop();
      if (result) {
        const newAudio: AudioNote = {
          id: Date.now().toString(),
          type: 'audio',
          title: `Grabación ${new Date().toLocaleString('es-AR')}`,
          uri: result.uri,
          durationMs: result.durationMs,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await persist([newAudio, ...audios]);
      }
    } else {
      await start();
    }
  };

  const togglePlay = async (item: AudioNote) => {
    try {
      // Si ya está reproduciendo este, pausar
      if (playingId === item.id) {
        await soundRef.current?.stopAsync();
        setPlayingId(null);
        return;
      }

      // Detener el anterior si existe
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: item.uri },
        { shouldPlay: true }
      );

      soundRef.current = sound;
      setPlayingId(item.id);

      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setPlayingId(null);
        }
      });
    } catch (e) {
      console.error('Error al reproducir:', e);
      Alert.alert('Error', 'No se pudo reproducir el audio');
      setPlayingId(null);
    }
  };

  const deleteAudio = (item: AudioNote) => {
    Alert.alert('Eliminar', '¿Seguro que quieres eliminar esta grabación?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          // Si estaba reproduciendo, detener
          if (playingId === item.id) {
            await soundRef.current?.stopAsync();
            setPlayingId(null);
          }

          const filtered = audios.filter((a) => a.id !== item.id);
          await persist(filtered);
        },
      },
    ]);
  };

  const formatDuration = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notas de Audio</Text>

      {/* Botón de grabación */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={[styles.recordBtn, isRecording && styles.recordingActive]}
          onPress={handleRecord}
          activeOpacity={0.8}
        >
          <Mic color="#fff" size={26} />
          <Text style={styles.btnText}>
            {isRecording ? 'Detener grabación' : 'Grabar Audio'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.subtitle}>Mis Grabaciones</Text>

      {audios.length === 0 ? (
        <View style={styles.emptyState}>
          <Music color="#475569" size={48} />
          <Text style={styles.emptyText}>No hay grabaciones aún</Text>
          <Text style={styles.emptySubtext}>
            Toca el botón de arriba para grabar tu primera nota de voz
          </Text>
        </View>
      ) : (
        <FlatList
          data={audios}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.audioCard}>
              <TouchableOpacity
                onPress={() => togglePlay(item)}
                style={styles.playBtn}
              >
                {playingId === item.id ? (
                  <Pause color="#6366f1" size={20} />
                ) : (
                  <Play color="#6366f1" size={20} />
                )}
              </TouchableOpacity>

              <View style={styles.audioInfo}>
                <Text style={styles.audioTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.audioMeta}>
                  {formatDuration(item.durationMs)} •{' '}
                  {new Date(item.createdAt).toLocaleDateString('es-AR')}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => deleteAudio(item)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Trash2 color="#ef4444" size={18} />
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#cbd5e1',
    marginTop: 24,
    marginBottom: 12,
  },

  // Botón grabar
  actionContainer: {
    flexDirection: 'row',
  },
  recordBtn: {
    flex: 1,
    backgroundColor: '#4f46e5',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  recordingActive: {
    backgroundColor: '#ef4444',
  },
  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },

  // Lista
  audioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#312e81',
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioInfo: {
    flex: 1,
    marginLeft: 14,
    marginRight: 10,
  },
  audioTitle: {
    color: '#f8fafc',
    fontWeight: '600',
    fontSize: 15,
  },
  audioMeta: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 3,
  },

  // Empty
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 60,
  },
  emptyText: {
    color: '#64748b',
    fontSize: 16,
    marginTop: 14,
  },
  emptySubtext: {
    color: '#475569',
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
    paddingHorizontal: 30,
  },
});