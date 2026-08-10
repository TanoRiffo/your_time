import React from 'react';
import { View, Text, Switch, TouchableOpacity, StyleSheet } from 'react-native';
import { User, Bell, HardDrive, Shield, LogOut } from 'lucide-react-native';

export default function ConfiguracionScreen() {
  const [notifications, setNotifications] = React.useState(true);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Configuración</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cuenta y Perfil</Text>
        <TouchableOpacity style={styles.row}>
          <User color="#94a3b8" size={20} />
          <Text style={styles.rowText}>Perfil de Usuario</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferencias</Text>
        <View style={styles.rowBetween}>
          <View style={styles.rowLeft}>
            <Bell color="#94a3b8" size={20} />
            <Text style={styles.rowText}>Recordatorios y Notificaciones</Text>
          </View>
          <Switch 
            value={notifications} 
            onValueChange={setNotifications} 
            trackColor={{ false: '#334155', true: '#4f46e5' }}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Almacenamiento</Text>
        <TouchableOpacity style={styles.row}>
          <HardDrive color="#94a3b8" size={20} />
          <Text style={styles.rowText}>Sincronización de Fotos y Audios</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutBtn}>
        <LogOut color="#ef4444" size={20} />
        <Text style={styles.logoutText}>Cerrar Sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc', marginBottom: 20 },
  section: { marginBottom: 24 },
  sectionTitle: { color: '#64748b', fontSize: 13, fontWeight: 'bold', marginBottom: 8, uppercase: true },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#1e293b', padding: 14, borderRadius: 10, marginBottom: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#1e293b', padding: 14, borderRadius: 10 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { color: '#f1f5f9', fontSize: 15, fontWeight: '500' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 10, backgroundColor: '#451a1a', marginTop: 20 },
  logoutText: { color: '#f87171', fontWeight: 'bold' },
});