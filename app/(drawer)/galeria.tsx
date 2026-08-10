import { MediaItem } from '@/types';
import { ensureMediaDir, mediaStorage } from '@/utils/storage';
import { Video as ExpoVideo, ResizeMode } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import {
  Camera,
  Image as ImageIcon,
  Play,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 3;
const GAP = 4;
const ITEM_SIZE = (width - 32 - GAP * (COLUMN_COUNT - 1)) / COLUMN_COUNT;

export default function GaleriaScreen() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [filter, setFilter] = useState<'all' | 'photo' | 'video'>('all');

  // Cargar media al montar
  useEffect(() => {
    loadMedia();
  }, []);

  const loadMedia = async () => {
    setLoading(true);
    try {
      await ensureMediaDir();
      const data = await mediaStorage.load();
      // Ordenar por más reciente primero
      data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setMedia(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const persist = async (list: MediaItem[]) => {
    setMedia(list);
    await mediaStorage.save(list);
  };

  // ---------- Helpers de archivo ----------
  const saveFileToApp = async (uri: string, type: 'photo' | 'video'): Promise<string> => {
    await ensureMediaDir();
    const extension = type === 'photo' ? 'jpg' : 'mp4';
    const fileName = `${type}_${Date.now()}.${extension}`;
    const newUri = FileSystem.documentDirectory + 'media/' + fileName;

    await FileSystem.copyAsync({
      from: uri,
      to: newUri,
    });

    return newUri;
  };

  // ---------- Seleccionar de galería ----------
  const pickFromLibrary = async (mediaType: 'photo' | 'video' | 'mixed') => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso necesario', 'Necesitamos acceso a tu galería');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes:
        mediaType === 'photo'
          ? ImagePicker.MediaTypeOptions.Images
          : mediaType === 'video'
          ? ImagePicker.MediaTypeOptions.Videos
          : ImagePicker.MediaTypeOptions.All,
      quality: 0.8,
      allowsEditing: false,
      videoMaxDuration: 60,
    });

    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      const type: 'photo' | 'video' = asset.type === 'video' ? 'video' : 'photo';

      try {
        const savedUri = await saveFileToApp(asset.uri, type);

        const newItem: MediaItem = {
          id: Date.now().toString(),
          type,
          title: type === 'photo' ? `Foto ${new Date().toLocaleString('es-AR')}` : `Video ${new Date().toLocaleString('es-AR')}`,
          uri: savedUri,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        await persist([newItem, ...media]);
      } catch (e) {
        Alert.alert('Error', 'No se pudo guardar el archivo');
        console.error(e);
      }
    }
  };

  // ---------- Cámara ----------
  const takePhotoOrVideo = async (mode: 'photo' | 'video') => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso necesario', 'Necesitamos acceso a la cámara');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes:
        mode === 'photo'
          ? ImagePicker.MediaTypeOptions.Images
          : ImagePicker.MediaTypeOptions.Videos,
      quality: 0.8,
      videoMaxDuration: 60,
      allowsEditing: false,
    });

    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      const type = mode;

      try {
        const savedUri = await saveFileToApp(asset.uri, type);

        const newItem: MediaItem = {
          id: Date.now().toString(),
          type,
          title:
            type === 'photo'
              ? `Foto ${new Date().toLocaleString('es-AR')}`
              : `Video ${new Date().toLocaleString('es-AR')}`,
          uri: savedUri,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        await persist([newItem, ...media]);
      } catch (e) {
        Alert.alert('Error', 'No se pudo guardar el archivo');
      }
    }
  };

  // ---------- Eliminar ----------
  const deleteItem = (item: MediaItem) => {
    Alert.alert('Eliminar', '¿Seguro que quieres eliminar este archivo?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            // Borrar archivo físico
            const info = await FileSystem.getInfoAsync(item.uri);
            if (info.exists) {
              await FileSystem.deleteAsync(item.uri, { idempotent: true });
            }
          } catch (e) {
            console.warn('No se pudo borrar el archivo físico', e);
          }

          const filtered = media.filter((m) => m.id !== item.id);
          await persist(filtered);
          setSelectedItem(null);
        },
      },
    ]);
  };

  // ---------- Filtro ----------
  const filteredMedia = media.filter((item) => {
    if (filter === 'all') return true;
    return item.type === filter;
  });

  // ---------- Render item del grid ----------
  const renderItem = useCallback(
    ({ item }: { item: MediaItem }) => (
      <TouchableOpacity
        style={styles.gridItem}
        onPress={() => setSelectedItem(item)}
        activeOpacity={0.8}
      >
        {item.type === 'photo' ? (
          <Image source={{ uri: item.uri }} style={styles.thumbnail} />
        ) : (
          <View style={[styles.thumbnail, styles.videoThumb]}>
            <Play color="#fff" size={28} fill="#fff" />
          </View>
        )}
        {item.type === 'video' && (
          <View style={styles.videoBadge}>
            <Video color="#fff" size={12} />
          </View>
        )}
      </TouchableOpacity>
    ),
    []
  );

  // ---------- UI ----------
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Galería</Text>
      </View>

      {/* Botones de acción */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => pickFromLibrary('mixed')}
        >
          <Upload color="#a5b4fc" size={20} />
          <Text style={styles.actionText}>Galería</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => takePhotoOrVideo('photo')}
        >
          <Camera color="#a5b4fc" size={20} />
          <Text style={styles.actionText}>Foto</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => takePhotoOrVideo('video')}
        >
          <Video color="#a5b4fc" size={20} />
          <Text style={styles.actionText}>Video</Text>
        </TouchableOpacity>
      </View>

      {/* Filtros */}
      <View style={styles.filters}>
        {(['all', 'photo', 'video'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text
              style={[
                styles.filterText,
                filter === f && styles.filterTextActive,
              ]}
            >
              {f === 'all' ? 'Todo' : f === 'photo' ? 'Fotos' : 'Videos'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Grid */}
      {loading ? (
        <ActivityIndicator size="large" color="#6366f1" style={{ marginTop: 40 }} />
      ) : filteredMedia.length === 0 ? (
        <View style={styles.emptyState}>
          <ImageIcon color="#475569" size={48} />
          <Text style={styles.emptyText}>No hay archivos aún</Text>
          <Text style={styles.emptySubtext}>
            Toma una foto o selecciona de tu galería
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredMedia}
          keyExtractor={(item) => item.id}
          numColumns={COLUMN_COUNT}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={{ gap: GAP }}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Modal de vista previa */}
      <Modal
        visible={!!selectedItem}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedItem(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle} numberOfLines={1}>
              {selectedItem?.title}
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => selectedItem && deleteItem(selectedItem)}
                style={styles.modalBtn}
              >
                <Trash2 color="#ef4444" size={22} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setSelectedItem(null)}
                style={styles.modalBtn}
              >
                <X color="#fff" size={24} />
              </TouchableOpacity>
            </View>
          </View>

          {selectedItem?.type === 'photo' ? (
            <Image
              source={{ uri: selectedItem.uri }}
              style={styles.fullImage}
              resizeMode="contain"
            />
          ) : selectedItem?.type === 'video' ? (
            <ExpoVideo
              source={{ uri: selectedItem.uri }}
              style={styles.fullVideo}
              useNativeControls
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay
            />
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

// ---------- Estilos ----------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    paddingTop: 16,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f8fafc',
  },

  // Acciones
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 16,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    gap: 6,
  },
  actionText: {
    color: '#a5b4fc',
    fontSize: 13,
    fontWeight: '600',
  },

  // Filtros
  filters: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
  },
  filterChipActive: {
    backgroundColor: '#4f46e5',
    borderColor: '#6366f1',
  },
  filterText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#fff',
  },

  // Grid
  grid: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  gridItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    marginBottom: GAP,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#1e293b',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  videoThumb: {
    backgroundColor: '#312e81',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 4,
    padding: 3,
  },

  // Empty
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80,
  },
  emptyText: {
    color: '#64748b',
    fontSize: 16,
    marginTop: 12,
  },
  emptySubtext: {
    color: '#475569',
    fontSize: 13,
    marginTop: 4,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
  },
  modalHeader: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 12,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 16,
  },
  modalBtn: {
    padding: 4,
  },
  fullImage: {
    width: '100%',
    height: '70%',
  },
  fullVideo: {
    width: '100%',
    height: 300,
  },
});