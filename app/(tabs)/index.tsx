import React from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { router } from "expo-router";

export default function HomeScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.mainTitle}>Mi Asistente de Entrenamiento</Text>
      
      <TouchableOpacity style={styles.menuCard} onPress={() => router.push("/entrenamiento")}>
        <Text style={styles.cardEmoji}>🏋️‍♂️</Text>
        <View style={styles.cardTextContainer}>
          <Text style={styles.cardTitle}>Plan de Entrenamiento</Text>
          <Text style={styles.cardDesc}>Configurá tus días y nivel para armar tu rutina con IA.</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.menuCard, { borderLeftColor: "#10b981" }]} onPress={() => router.push("/alimentacion")}>
        <Text style={styles.cardEmoji}>🥗</Text>
        <View style={styles.cardTextContainer}>
          <Text style={styles.cardTitle}>Plan de Alimentación</Text>
          <Text style={styles.cardDesc}>Elegí tus comidas y preferencias para tu menú inteligente.</Text>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  contentContainer: { padding: 20, paddingTop: 30 },
  mainTitle: { fontSize: 24, fontWeight: "bold", color: "#0f172a", marginBottom: 30, textAlign: "center" },
  menuCard: { flexDirection: "row", backgroundColor: "#fff", padding: 20, borderRadius: 16, marginBottom: 20, borderLeftWidth: 5, borderLeftColor: "#4f46e5", borderWidth: 1, borderColor: "#e2e8f0", alignItems: "center" },
  cardEmoji: { fontSize: 32, marginRight: 15 },
  cardTextContainer: { flex: 1 },
  cardTitle: { fontSize: 18, fontWeight: "bold", color: "#1e293b" },
  cardDesc: { fontSize: 14, color: "#64748b", marginTop: 4 }
});