import { Note } from '@/types';
import { notesStorage } from '@/utils/storage';
import { BookOpen, Plus, Tag, Trash2, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const CATEGORIES = ['Universidad', 'Proyectos', 'Personal', 'Ideas', 'Otros'];

export default function ApuntesScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [filter, setFilter] = useState<string | 'all'>('all');

  // Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Personal');

  useEffect(() => {
    notesStorage.load().then(setNotes);
  }, []);

  const persist = async (list: Note[]) => {
    // Ordenar por más reciente
    const sorted = [...list].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    setNotes(sorted);
    await notesStorage.save(sorted);
  };

  const filteredNotes = useMemo(() => {
    if (filter === 'all') return notes;
    return notes.filter((n) => n.category === filter);
  }, [notes, filter]);

  // ---------- Abrir modal (crear / editar) ----------
  const openCreate = () => {
    setEditingNote(null);
    setTitle('');
    setContent('');
    setCategory('Personal');
    setModalVisible(true);
  };

  const openEdit = (note: Note) => {
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category || 'Personal');
    setModalVisible(true);
  };

  // ---------- Guardar ----------
  const saveNote = async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      Alert.alert('Título requerido', 'Escribe un título para el apunte');
      return;
    }

    const now = new Date().toISOString();

    if (editingNote) {
      // Editar existente
      const updated = notes.map((n) =>
        n.id === editingNote.id
          ? {
              ...n,
              title: trimmedTitle,
              content: content.trim(),
              category,
              updatedAt: now,
            }
          : n
      );
      await persist(updated);
    } else {
      // Crear nuevo
      const newNote: Note = {
        id: Date.now().toString(),
        type: 'note',
        title: trimmedTitle,
        content: content.trim(),
        category,
        createdAt: now,
        updatedAt: now,
      };
      await persist([newNote, ...notes]);
    }

    setModalVisible(false);
  };

  // ---------- Eliminar ----------
  const deleteNote = (note: Note) => {
    Alert.alert('Eliminar apunte', `¿Eliminar "${note.title}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          const filtered = notes.filter((n) => n.id !== note.id);
          await persist(filtered);
          if (editingNote?.id === note.id) {
            setModalVisible(false);
          }
        },
      },
    ]);
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Apuntes y Notas</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openCreate}>
          <Plus color="#fff" size={22} />
        </TouchableOpacity>
      </View>

      {/* Filtros por categoría */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        <TouchableOpacity
          style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
          onPress={() => setFilter('all')}
        >
          <Text
            style={[
              styles.filterText,
              filter === 'all' && styles.filterTextActive,
            ]}
          >
            Todos
          </Text>
        </TouchableOpacity>

        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.filterChip, filter === cat && styles.filterChipActive]}
            onPress={() => setFilter(cat)}
          >
            <Text
              style={[
                styles.filterText,
                filter === cat && styles.filterTextActive,
              ]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Lista */}
      {filteredNotes.length === 0 ? (
        <View style={styles.emptyState}>
          <BookOpen color="#475569" size={48} />
          <Text style={styles.emptyText}>No hay apuntes</Text>
          <Text style={styles.emptySubtext}>
            Toca el + para crear tu primer apunte
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredNotes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.noteCard}
              onPress={() => openEdit(item)}
              activeOpacity={0.75}
            >
              <View style={styles.noteHeader}>
                <View style={styles.categoryBadge}>
                  <Tag color="#a5b4fc" size={12} />
                  <Text style={styles.categoryText}>{item.category}</Text>
                </View>

                <TouchableOpacity
                  onPress={() => deleteNote(item)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Trash2 color="#ef4444" size={16} />
                </TouchableOpacity>
              </View>

              <Text style={styles.noteTitle} numberOfLines={2}>
                {item.title}
              </Text>

              {item.content ? (
                <Text style={styles.notePreview} numberOfLines={2}>
                  {item.content}
                </Text>
              ) : null}

              <Text style={styles.noteDate}>{formatDate(item.updatedAt)}</Text>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Modal crear / editar */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingNote ? 'Editar apunte' : 'Nuevo apunte'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X color="#94a3b8" size={24} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Título"
              placeholderTextColor="#64748b"
              value={title}
              onChangeText={setTitle}
              autoFocus
            />

            {/* Selector de categoría */}
            <Text style={styles.label}>Categoría</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 14 }}
            >
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catChip,
                    category === cat && styles.catChipActive,
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      category === cat && styles.catChipTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TextInput
              style={[styles.input, styles.contentInput]}
              placeholder="Escribe tu apunte aquí..."
              placeholderTextColor="#64748b"
              value={content}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
            />

            <View style={styles.modalActions}>
              {editingNote && (
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => deleteNote(editingNote)}
                >
                  <Trash2 color="#ef4444" size={18} />
                  <Text style={styles.deleteBtnText}>Eliminar</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity style={styles.saveBtn} onPress={saveNote}>
                <Text style={styles.saveBtnText}>
                  {editingNote ? 'Guardar cambios' : 'Crear apunte'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    paddingTop: 16,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  addBtn: {
    backgroundColor: '#4f46e5',
    padding: 10,
    borderRadius: 10,
  },

  // Filtros
  filters: {
    gap: 8,
    marginBottom: 16,
    paddingHorizontal: 4,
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

  // Card
  noteCard: {
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#312e81',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryText: {
    color: '#c7d2fe',
    fontSize: 11,
    fontWeight: '600',
  },
  noteTitle: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '600',
  },
  notePreview: {
    color: '#94a3b8',
    fontSize: 13,
    marginTop: 6,
    lineHeight: 18,
  },
  noteDate: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 10,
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
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1e293b',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 14,
    color: '#f1f5f9',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 14,
  },
  contentInput: {
    minHeight: 140,
    maxHeight: 220,
  },
  label: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
    marginRight: 8,
  },
  catChipActive: {
    backgroundColor: '#4f46e5',
    borderColor: '#6366f1',
  },
  catChipText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '600',
  },
  catChipTextActive: {
    color: '#fff',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: '#4f46e5',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#451a1a',
  },
  deleteBtnText: {
    color: '#f87171',
    fontWeight: '600',
  },
});