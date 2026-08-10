import { Drawer } from 'expo-router/drawer';
import 'react-native-reanimated';

export default function DrawerLayout() {

  return (
      <Drawer>
        <Drawer.Screen name="(tabs)" options={{ title: "Inicio", headerShown: true }} />
        <Drawer.Screen name="Galería" options={{ title: "Galería" }} />
        <Drawer.Screen name="audios" options={{ title: "Audios"}}/>
        <Drawer.Screen name="calendario" options={{ title: "Calendario" }} />
        <Drawer.Screen name="configuracion" options={{ title: "Configuración" }} />

      </Drawer>
 
  );
}
