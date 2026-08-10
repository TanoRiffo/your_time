import { mediaStorage, routinesStorage } from '@/utils/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import {
  Bell,
  ChevronRight,
  Database,
  Info,
  Moon,
  RefreshCw,
  Trash2
} from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const SETTINGS_KEY = '@your_time/settings';

interface AppSettings {
  notifications: boolean;
  darkMode: boolean;
  autoBackup: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  notifications: true,
  darkMode: true,
  autoBackup: false,
};

export default function ConfiguracionScreen() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [stats, setStats] = useState({
    media: 0,
    routines: 0,
    storageUsed: '—',
  });
  const [loadingStats, setLoadingStats] = useState(false);

  // Cargar settings
  useEffect(() => {
    loadSettings();
    loadStats();
  }, []);

  const loadSettings = async () => {
    try {
      const raw = await AsyncStorage.getItem(SETTINGS_KEY);
      if (raw) {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
      }
    } catch (e) {
      console.warn(e);
    }
  };

  const saveSettings = async (next: AppSettings) => {
    setSettings(next);
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  };

  const toggle = (key: keyof AppSettings) => {
    const next = { ...settings, [key]: !settings[key] };
    saveSettings(next);
  };

  // Estadísticas de almacenamiento
  const loadStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const [media, routines] = await Promise.all([
        mediaStorage.load(),
        routinesStorage.load(),
      ]);

      // Calcular tamaño aproximado de la carpeta media
      let totalBytes = 0;
      const mediaDir = FileSystem.documentDirectory + 'media/';
      const dirInfo = await FileSystem.getInfoAsync(mediaDir);

      if (dirInfo.exists) {
        const files = await FileSystem.readDirectoryAsync(mediaDir);
        for (const file of files) {
          const info = await FileSystem.getInfoAsync(mediaDir + file);
          if (info.exists && !info.isDirectory && info.size) {
            totalBytes += info.size;
          }
        }
      }

      const mb = (totalBytes / (1024 * 1024)).toFixed(1);

      setStats({
        media: media.length,
        routines: routines.length,
        storageUsed: `${mb} MB`,
      });
    } catch (e) {
      console.warn(e);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  // Limpiar todos los datos
  const clearAllData = () => {
    Alert.alert(
      'Borrar todos los datos',
      'Esto eliminará notas, audios, fotos, videos y rutinas. No se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar todo',
          style: 'destructive',
          onPress: async () => {
            try {
              // Borrar AsyncStorage de datos
              await AsyncStorage.multiRemove([
                '@your_time/notes',
                '@your_time/audios',
                '@your_time/media',
                '@your_time/routines',
              ]);

              // Borrar carpeta de archivos
              const mediaDir = FileSystem.documentDirectory + 'media/';
              const info = await FileSystem.getInfoAsync(mediaDir);
              if (info.exists) {
                await FileSystem.deleteAsync(mediaDir, { idempotent: true });
              }

              await loadStats();
              Alert.alert('Listo', 'Todos los datos fueron eliminados.');
            } catch (e) {
              Alert.alert('Error', 'No se pudieron borrar todos los datos.');
              console.error(e);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Configuración</Text>

      {/* Preferencias */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferencias</Text>

        <View style={styles.rowBetween}>
          <View style={styles.rowLeft}>
            <Bell color="#94a3b8" size={20} />
            <Text style={styles.rowText}>Recordatorios y Notificaciones</Text>
          </View>
          <Switch
            value={settings.notifications}
            onValueChange={() => toggle('notifications')}
            trackColor={{ false: '#334155', true: '#4f46e5' }}
            thumbColor="#fff"
          />
        </View>

        <View style={[styles.rowBetween, { marginTop: 8 }]}>
          <View style={styles.rowLeft}>
            <Moon color="#94a3b8" size={20} />
            <Text style={styles.rowText}>Modo oscuro</Text>
          </View>
          <Switch
            value={settings.darkMode}
            onValueChange={() => toggle('darkMode')}
            trackColor={{ false: '#334155', true: '#4f46e5' }}
            thumbColor="#fff"
          />
        </View>
      </View>

      {/* Almacenamiento */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Almacenamiento</Text>

        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.media}</Text>
            <Text style={styles.statLabel}>Fotos / Videos</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.routines}</Text>
            <Text style={styles.statLabel}>Rutinas</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.storageUsed}</Text>
            <Text style={styles.statLabel}>Usado</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.row}
          onPress={loadStats}
          disabled={loadingStats}
        >
          <RefreshCw color="#94a3b8" size={20} />
          <Text style={styles.rowText}>
            {loadingStats ? 'Actualizando...' : 'Actualizar estadísticas'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.row} onPress={clearAllData}>
          <Trash2 color="#ef4444" size={20} />
          <Text style={[styles.rowText, { color: '#f87171' }]}>
            Borrar todos los datos
          </Text>
        </TouchableOpacity>
      </View>

      {/* Acerca de */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Acerca de</Text>

        <View style={styles.row}>
          <Info color="#94a3b8" size={20} />
          <View style={{ flex: 1 }}>
            <Text style={styles.rowText}>Your Time</Text>
            <Text style={styles.rowSubtext}>Versión 1.0.0</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.row}
          onPress={() =>
            Alert.alert(
              'Your Time',
              'App para guardar audios, fotos, videos, apuntes y rutinas de calendario.\n\nHecho con Expo + React Native.'
            )
          }
        >
          <Database color="#94a3b8" size={20} />
          <Text style={styles.rowText}>Información de la app</Text>
          <ChevronRight color="#64748b" size={18} />
        </TouchableOpacity>
      </View>

      {/* Espacio inferior */}
      <View style={{ height: 20 }} />
    </ScrollView>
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
    marginBottom: 24,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    color: '#64748b',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#1e293b',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1e293b',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  rowText: {
    color: '#f1f5f9',
    fontSize: 15,
    fontWeight: '500',
  },
  rowSubtext: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 2,
  },

  // Stats
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingVertical: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '700',
  },
  statLabel: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#334155',
  },
});