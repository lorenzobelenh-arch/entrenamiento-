import { Tabs } from "expo-router";
import React from "react";
import { Text } from "react-native";

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ 
      tabBarActiveTintColor: "#4f46e5",
      tabBarInactiveTintColor: "#64748b",
      headerShown: true,
      tabBarStyle: { height: 60, paddingBottom: 8 }
    }}>
      <Tabs.Screen
        name="index"
        options={{
          title: "Inicio",
          headerTitle: "🏠 Panel de Control",
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>🏠</Text>,
        }}
      />
      <Tabs.Screen
        name="entrenamiento"
        options={{
          title: "Entrenamiento",
          headerTitle: "🏋️‍♂️ Rutinas IA",
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>🏋️‍♂️</Text>,
        }}
      />
      <Tabs.Screen
        name="alimentacion"
        options={{
          title: "Alimentación",
          headerTitle: "🥗 Menú Inteligente",
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>🥗</Text>,
        }}
      />
      <Tabs.Screen
        name="favoritos"
        options={{
          title: "Favoritos",
          headerTitle: "⭐ Mis Guardados",
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>⭐</Text>,
        }}
      />
    </Tabs>
  );
}