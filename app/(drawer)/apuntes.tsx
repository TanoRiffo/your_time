import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Plus, BookOpen, Tag } from 'lucide-react-native';

export default function ApuntesScreen() {
  const [notes, setNotes] = useState([
    { id: '1', title: 'Resumen RISC-V y Formatos I/R/S', category: 'Universidad', date: '09 Ago 2026' },
    { id: '2', title: 'Estructura Backend Next.js API', category: 'Proyectos', date: '05 Ago 2026' },
  ]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Apuntes y Notas</Text>
        <TouchableOpacity style={styles.addBtn}>
          <Plus color="#fff" size={20} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.noteCard}>
            <View style={styles.categoryBadge}>
              <Tag color="#a5b4fc" size={12} />
              <Text style={styles.categoryText}>{item.category}</Text>
            </View>
            <Text style={styles.noteTitle}>{item.title}</Text>
            <Text style={styles.noteDate}>{item.date}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc' },
  addBtn: { backgroundColor: '#4f46e5', padding: 10, borderRadius: 10 },
  noteCard: { backgroundColor: '#1e293b', padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#334155' },
  categoryBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: '#312e81', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginBottom: 8 },
  categoryText: { color: '#c7d2fe', fontSize: 11, fontWeight: '600' },
  noteTitle: { color: '#f8fafc', fontSize: 16, fontWeight: '600' },
  noteDate: { color: '#64748b', fontSize: 12, marginTop: 8 },
});