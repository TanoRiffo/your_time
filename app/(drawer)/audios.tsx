import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { Mic, Play, Pause, UploadCloud, Music } from 'lucide-react-native';

export default function AudiosScreen() {
  const [isRecording, setIsRecording] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const [audios, setAudios] = useState([
    { id: '1', title: 'Clase Arquitectura de Computadoras', duration: '12:45', createdAt: '10 Ago 2026' },
    { id: '2', title: 'Ideas de diseño para your-time', duration: '03:20', createdAt: '08 Ago 2026' },
  ]);

  const togglePlay = (id: string) => {
    setPlayingId(playingId === id ? null : id);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notas de Audio</Text>
      
      {/* Botón Principal de Grabación / Carga */}
      <View style={styles.actionContainer}>
        <TouchableOpacity 
          style={[styles.recordBtn, isRecording && styles.recordingActive]} 
          onPress={() => setIsRecording(!isRecording)}
        >
          <Mic color="#fff" size={28} />
          <Text style={styles.btnText}>{isRecording ? 'Grabando...' : 'Grabar Audio'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.uploadBtn}>
          <UploadCloud color="#a5b4fc" size={24} />
          <Text style={styles.uploadText}>Subir Archivo</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de Audios */}
      <Text style={styles.subtitle}>Mis Grabaciones</Text>
      <FlatList
        data={audios}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.audioCard}>
            <TouchableOpacity onPress={() => togglePlay(item.id)} style={styles.playBtn}>
              {playingId === item.id ? <Pause color="#6366f1" size={20} /> : <Play color="#6366f1" size={20} />}
            </TouchableOpacity>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.audioTitle}>{item.title}</Text>
              <Text style={styles.audioMeta}>{item.duration} • {item.createdAt}</Text>
            </View>
            <Music color="#64748b" size={18} />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc', marginBottom: 20 },
  subtitle: { fontSize: 18, fontWeight: '600', color: '#cbd5e1', marginTop: 24, marginBottom: 12 },
  actionContainer: { flexDirection: 'row', gap: 12 },
  recordBtn: { flex: 1, backgroundColor: '#4f46e5', padding: 16, borderRadius: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 },
  recordingActive: { backgroundColor: '#ef4444' },
  uploadBtn: { backgroundColor: '#1e293b', padding: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#334155' },
  btnText: { color: '#fff', fontHeight: 'bold', fontWeight: '600' },
  uploadText: { color: '#a5b4fc', fontSize: 12, marginTop: 4 },
  audioCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e293b', padding: 14, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#334155' },
  playBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#312e81', alignItems: 'center', justifyContent: 'center' },
  audioTitle: { color: '#f8fafc', fontWeight: '600', fontSize: 15 },
  audioMeta: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
});