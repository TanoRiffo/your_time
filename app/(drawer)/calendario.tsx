import { ChecklistItem, Routine } from '@/types';
import { routinesStorage } from '@/utils/storage';
import {
  Calendar as CalendarIcon,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Plus,
  Square,
  Trash2,
  X,
} from 'lucide-react-native';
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

// ---------- Helpers de fecha ----------
function formatDate(date: Date): string {
  return date.toISOString().split('T')[0]; // YYYY-MM-DD
}

function formatDisplayDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function getWeekDays(baseDate: Date) {
  const day = baseDate.getDay(); // 0 = domingo
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = addDays(baseDate, mondayOffset);

  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(monday, i);
    return {
      date: d,
      dateStr: formatDate(d),
      dayName: d.toLocaleDateString('es-AR', { weekday: 'short' }),
      dayNumber: d.getDate(),
      isToday: formatDate(d) === formatDate(new Date()),
    };
  });
}

// ---------- Componente principal ----------
export default function CalendarioScreen() {
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [weekBase, setWeekBase] = useState(new Date());

  // Modal de creación
  const [modalVisible, setModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newItems, setNewItems] = useState<string[]>(['']);

  // Cargar rutinas
  useEffect(() => {
    routinesStorage.load().then(setRoutines);
  }, []);

  const persist = async (list: Routine[]) => {
    setRoutines(list);
    await routinesStorage.save(list);
  };

  // Rutinas del día seleccionado
  const dayRoutines = useMemo(
    () => routines.filter((r) => r.date === selectedDate),
    [routines, selectedDate]
  );

  const weekDays = useMemo(() => getWeekDays(weekBase), [weekBase]);

  // ---------- Acciones ----------
  const toggleItem = (routineId: string, itemId: string) => {
    const updated = routines.map((r) => {
      if (r.id !== routineId) return r;
      const items = r.items.map((i) =>
        i.id === itemId ? { ...i, done: !i.done } : i
      );
      const completed = items.every((i) => i.done);
      return { ...r, items, completed };
    });
    persist(updated);
  };

  const deleteRoutine = (id: string) => {
    Alert.alert('Eliminar rutina', '¿Seguro que quieres eliminarla?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => persist(routines.filter((r) => r.id !== id)),
      },
    ]);
  };

  const openCreateModal = () => {
    setNewTitle('');
    setNewItems(['']);
    setModalVisible(true);
  };

  const addItemField = () => {
    setNewItems([...newItems, '']);
  };

  const updateItemField = (index: number, text: string) => {
    const copy = [...newItems];
    copy[index] = text;
    setNewItems(copy);
  };

  const removeItemField = (index: number) => {
    if (newItems.length <= 1) return;
    setNewItems(newItems.filter((_, i) => i !== index));
  };

  const createRoutine = async () => {
    const title = newTitle.trim();
    if (!title) {
      Alert.alert('Título requerido', 'Escribe un nombre para la rutina');
      return;
    }

    const items: ChecklistItem[] = newItems
      .map((t) => t.trim())
      .filter(Boolean)
      .map((text) => ({
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        text,
        done: false,
      }));

    if (items.length === 0) {
      Alert.alert('Items requeridos', 'Agrega al menos una tarea');
      return;
    }

    const newRoutine: Routine = {
      id: Date.now().toString(),
      title,
      date: selectedDate,
      items,
      completed: false,
    };

    await persist([newRoutine, ...routines]);
    setModalVisible(false);
  };

  // ---------- Render ----------
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Calendario</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openCreateModal}>
          <Plus color="#fff" size={22} />
        </TouchableOpacity>
      </View>

      {/* Navegación de semana */}
      <View style={styles.weekNav}>
        <TouchableOpacity onPress={() => setWeekBase(addDays(weekBase, -7))}>
          <ChevronLeft color="#94a3b8" size={24} />
        </TouchableOpacity>

        <Text style={styles.weekLabel}>
          {weekDays[0].date.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })}
        </Text>

        <TouchableOpacity onPress={() => setWeekBase(addDays(weekBase, 7))}>
          <ChevronRight color="#94a3b8" size={24} />
        </TouchableOpacity>
      </View>

      {/* Días de la semana */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.daysContainer}
      >
        {weekDays.map((day) => {
          const isSelected = day.dateStr === selectedDate;
          const hasRoutines = routines.some((r) => r.date === day.dateStr);

          return (
            <TouchableOpacity
              key={day.dateStr}
              style={[
                styles.dayCard,
                isSelected && styles.dayCardSelected,
                day.isToday && !isSelected && styles.dayCardToday,
              ]}
              onPress={() => setSelectedDate(day.dateStr)}
            >
              <Text style={[styles.dayName, isSelected && styles.dayTextSelected]}>
                {day.dayName}
              </Text>
              <Text style={[styles.dayNumber, isSelected && styles.dayTextSelected]}>
                {day.dayNumber}
              </Text>
              {hasRoutines && <View style={styles.dot} />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Fecha seleccionada */}
      <Text style={styles.selectedDateLabel}>
        {formatDisplayDate(selectedDate)}
      </Text>

      {/* Lista de rutinas */}
      {dayRoutines.length === 0 ? (
        <View style={styles.emptyState}>
          <CalendarIcon color="#475569" size={48} />
          <Text style={styles.emptyText}>No hay rutinas para este día</Text>
          <TouchableOpacity style={styles.emptyBtn} onPress={openCreateModal}>
            <Plus color="#fff" size={18} />
            <Text style={styles.emptyBtnText}>Crear rutina</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={dayRoutines}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 40 }}
          renderItem={({ item: routine }) => (
            <View style={styles.routineCard}>
              <View style={styles.routineHeader}>
                <Text style={styles.routineTitle}>{routine.title}</Text>
                <TouchableOpacity onPress={() => deleteRoutine(routine.id)}>
                  <Trash2 color="#ef4444" size={18} />
                </TouchableOpacity>
              </View>

              {routine.items.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.checkItem}
                  onPress={() => toggleItem(routine.id, item.id)}
                  activeOpacity={0.7}
                >
                  {item.done ? (
                    <CheckSquare color="#22c55e" size={22} />
                  ) : (
                    <Square color="#64748b" size={22} />
                  )}
                  <Text
                    style={[
                      styles.checkText,
                      item.done && styles.checkTextDone,
                    ]}
                  >
                    {item.text}
                  </Text>
                </TouchableOpacity>
              ))}

              {routine.completed && (
                <Text style={styles.completedBadge}>✓ Completada</Text>
              )}
            </View>
          )}
        />
      )}

      {/* Modal crear rutina */}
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
              <Text style={styles.modalTitle}>Nueva Rutina</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X color="#94a3b8" size={24} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalDate}>
              Para: {formatDisplayDate(selectedDate)}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Título de la rutina"
              placeholderTextColor="#64748b"
              value={newTitle}
              onChangeText={setNewTitle}
            />

            <Text style={styles.itemsLabel}>Tareas</Text>
            {newItems.map((text, index) => (
              <View key={index} style={styles.itemRow}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder={`Tarea ${index + 1}`}
                  placeholderTextColor="#64748b"
                  value={text}
                  onChangeText={(t) => updateItemField(index, t)}
                />
                {newItems.length > 1 && (
                  <TouchableOpacity
                    onPress={() => removeItemField(index)}
                    style={styles.removeItemBtn}
                  >
                    <X color="#ef4444" size={18} />
                  </TouchableOpacity>
                )}
              </View>
            ))}

            <TouchableOpacity style={styles.addItemBtn} onPress={addItemField}>
              <Plus color="#a5b4fc" size={18} />
              <Text style={styles.addItemText}>Agregar tarea</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.createBtn} onPress={createRoutine}>
              <Text style={styles.createBtnText}>Crear Rutina</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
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

  // Semana
  weekNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  weekLabel: {
    color: '#cbd5e1',
    fontSize: 15,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  daysContainer: {
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: 20,
  },
  dayCard: {
    width: 52,
    height: 68,
    borderRadius: 12,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  dayCardSelected: {
    backgroundColor: '#4f46e5',
    borderColor: '#6366f1',
  },
  dayCardToday: {
    borderColor: '#6366f1',
  },
  dayName: {
    color: '#94a3b8',
    fontSize: 12,
    textTransform: 'capitalize',
  },
  dayNumber: {
    color: '#f1f5f9',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
  dayTextSelected: {
    color: '#fff',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#22c55e',
    marginTop: 4,
  },

  selectedDateLabel: {
    color: '#94a3b8',
    fontSize: 14,
    paddingHorizontal: 20,
    marginBottom: 12,
    textTransform: 'capitalize',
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
    marginBottom: 20,
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#4f46e5',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  emptyBtnText: {
    color: '#fff',
    fontWeight: '600',
  },

  // Rutina
  routineCard: {
    backgroundColor: '#1e293b',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  routineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  routineTitle: {
    color: '#f8fafc',
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  checkText: {
    color: '#e2e8f0',
    fontSize: 15,
    flex: 1,
  },
  checkTextDone: {
    color: '#64748b',
    textDecorationLine: 'line-through',
  },
  completedBadge: {
    marginTop: 10,
    color: '#22c55e',
    fontSize: 13,
    fontWeight: '600',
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
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalDate: {
    color: '#94a3b8',
    fontSize: 14,
    marginBottom: 20,
    textTransform: 'capitalize',
  },
  input: {
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 14,
    color: '#f1f5f9',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 12,
  },
  itemsLabel: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 4,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  removeItemBtn: {
    padding: 8,
  },
  addItemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 24,
    paddingVertical: 8,
  },
  addItemText: {
    color: '#a5b4fc',
    fontSize: 14,
    fontWeight: '600',
  },
  createBtn: {
    backgroundColor: '#4f46e5',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  createBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});