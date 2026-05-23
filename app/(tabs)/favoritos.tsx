import React, { useState, useCallback } from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";

export default function FavoritosScreen() {
  const [items, setItems] = useState<any[]>([]);

  const cargarFavoritos = async () => {
    try {
      const data = await AsyncStorage.getItem("favoritos");
      setItems(data ? JSON.parse(data) : []);
    } catch (e) {
      console.log("Error al cargar favoritos", e);
    }
  };

  // Este hook se ejecuta CADA VEZ que el usuario entra a la pestaña de Favoritos
  useFocusEffect(
    useCallback(() => {
      cargarFavoritos();
    }, [])
  );

  const eliminarFavorito = async (id: string) => {
    try {
      const filtrados = items.filter(item => item.id !== id);
      setItems(filtrados);
      await AsyncStorage.setItem("favoritos", JSON.stringify(filtrados));
    } catch (e) {
      Alert.alert("Error", "No se pudo borrar.");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {items.length === 0 ? (
        <View style={styles.vacioBox}>
          <Text style={styles.vacioTexto}>⭐ No tenés planes guardados todavía.</Text>
        </View>
      ) : (
        items.map((item) => (
          <View key={item.id} style={[styles.card, item.tipo === "entrenamiento" ? styles.borderEntrenar : styles.borderComida]}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>
                {item.tipo === "entrenamiento" ? `🏋️‍♂️ Rutina (${item.dias} días - ${item.nivel})` : "🥗 Menú Inteligente"}
              </Text>
              <TouchableOpacity onPress={() => eliminarFavorito(item.id)}>
                <Text style={styles.btnEliminar}>🗑️</Text>
              </TouchableOpacity>
            </View>

            {item.tipo === "entrenamiento" ? (
              <>
                <Text style={styles.metaText}>🎯 Meta: {item.objetivo}</Text>
                {item.ejercicios.map((ej: any, i: number) => (
                  <Text key={i} style={styles.itemDetalle}>• {ej.n} ({ej.s})</Text>
                ))}
              </>
            ) : (
              item.platos.map((plato: any, i: number) => (
                <View key={i} style={styles.platoBox}>
                  <Text style={styles.platoTitle}>{plato.t}</Text>
                  <Text style={styles.platoDesc}>{plato.d}</Text>
                </View>
              ))
            )}
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  contentContainer: { padding: 20 },
  vacioBox: { alignItems: "center", marginTop: 40 },
  vacioTexto: { color: "#64748b", fontSize: 16, fontWeight: "500" },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 15, borderWidth: 1, borderColor: "#e2e8f0", borderLeftWidth: 5 },
  borderEntrenar: { borderLeftColor: "#4f46e5" },
  borderComida: { borderLeftColor: "#10b981" },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#1e293b" },
  metaText: { fontSize: 13, fontStyle: "italic", color: "#64748b", marginBottom: 10 },
  itemDetalle: { fontSize: 14, color: "#334155", marginVertical: 2 },
  platoBox: { marginTop: 6 },
  platoTitle: { fontSize: 13, fontWeight: "bold", color: "#334155" },
  platoDesc: { fontSize: 13, color: "#64748b", marginBottom: 6 },
  btnEliminar: { fontSize: 18, padding: 4 }
});