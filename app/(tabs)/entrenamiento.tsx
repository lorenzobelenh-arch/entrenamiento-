import AsyncStorage from "@react-native-async-storage/async-storage";
import { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function EntrenamientoScreen() {
  const [objetivo, setObjetivo] = useState("");
  const [dias, setDias] = useState<number | null>(null);
  const [nivel, setNivel] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [rutina, setRutina] = useState<any>(null);

  const generarRutinaConIA = () => {
    if (!objetivo.trim() || !dias || !nivel) return;
    setCargando(true);
    setRutina(null);
    
    setTimeout(() => {
      let ejercicios = [];
      if (nivel === "Principiante") {
        ejercicios = [
          { n: "Sentadillas libres", s: "3x10", d: `Enfocado en tu objetivo de: ${objetivo}` },
          { n: "Flexiones de brazos", s: "3x8", d: "Controlar la bajada" },
          { n: "Plancha tradicional", s: "3x30 seg", d: "Mantener abdomen firme" }
        ];
      } else {
        ejercicios = [
          { n: "Sentadilla con peso compuesto", s: "4x10", d: `Rutina de fuerza orientada a: ${objetivo}` },
          { n: "Press militar con mancuernas", s: "4x8", d: "Empuje vertical limpio" },
          { n: "Remo inclinado", s: "4x10", d: "Espalda recta" }
        ];
      }
      setRutina({ id: Date.now().toString(), tipo: "entrenamiento", dias, nivel, objetivo, ejercicios });
      setCargando(false);
    }, 1200);
  };

  const guardarEnFavoritos = async () => {
    try {
      const favoritosPrevios = await AsyncStorage.getItem("favoritos");
      const favs = favoritosPrevios ? JSON.parse(favoritosPrevios) : [];
      
      // Evitar duplicados
      if (favs.some((f: any) => f.id === rutina.id)) {
        Alert.alert("Aviso", "Este plan ya está en tus favoritos.");
        return;
      }

      favs.push(rutina);
      await AsyncStorage.setItem("favoritos", JSON.stringify(favs));
      Alert.alert("¡Éxito!", "💪 Rutina guardada en favoritos correctamente.");
    } catch (e) {
      Alert.alert("Error", "No se pudo guardar la rutina.");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.card}>
        <Text style={styles.label}>¿Cuál es tu objetivo fitness?</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Ej: Perder grasa, ganar masa muscular..." 
          placeholderTextColor="#94a3b8"
          value={objetivo}
          onChangeText={setObjetivo}
        />

        <Text style={styles.label}>¿Cuántos días vas a entrenar?</Text>
        <View style={styles.gridDias}>
          {[1, 2, 3, 4, 5, 6, 7].map((d) => (
            <TouchableOpacity 
              key={d} 
              style={[styles.btnDia, dias === d && styles.btnActive]} 
              onPress={() => setDias(d)}
            >
              <Text style={[styles.btnTexto, dias === d && styles.textActive]}>{d}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Nivel de dificultad</Text>
        <View style={styles.rowNivel}>
          {["Principiante", "Intermedio", "Avanzado"].map((n) => (
            <TouchableOpacity 
              key={n} 
              style={[styles.btnNivel, nivel === n && styles.btnActiveNivel]} 
              onPress={() => setNivel(n)}
            >
              <Text style={[styles.btnTextoNivel, nivel === n && styles.textActive]}>{n}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity 
          style={[styles.btnGenerar, (!objetivo.trim() || !dias || !nivel) && styles.btnDeshabilitado]} 
          onPress={generarRutinaConIA}
          disabled={!objetivo.trim() || !dias || !nivel || cargando}
        >
          {cargando ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnGenerarTexto}>Generar con IA ⚡</Text>}
        </TouchableOpacity>
      </View>

      {rutina && (
        <View style={styles.cardResultado}>
          <Text style={styles.resultadoTitle}>💪 Plan IA ({rutina.dias} días - {rutina.nivel})</Text>
          <Text style={styles.resultadoMeta}>🎯 Meta: {rutina.objetivo}</Text>
          {rutina.ejercicios.map((ej: any, i: number) => (
            <View key={i} style={styles.ejercicioItem}>
              <View style={styles.ejercicioHeader}>
                <Text style={styles.ejercicioNombre}>{ej.n}</Text>
                <Text style={styles.ejercicioSeries}>{ej.s}</Text>
              </View>
              <Text style={styles.ejercicioDesc}>{ej.d}</Text>
            </View>
          ))}
          <TouchableOpacity style={styles.btnFav} onPress={guardarEnFavoritos}>
            <Text style={styles.btnFavText}>⭐ Guardar en Favoritos</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  contentContainer: { padding: 20 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 20, borderWidth: 1, borderColor: "#e2e8f0" },
  label: { fontSize: 15, fontWeight: "600", color: "#1e293b", marginBottom: 10, marginTop: 12 },
  input: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, padding: 12, backgroundColor: "#f8fafc", marginBottom: 15, color: "#1e293b" },
  gridDias: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
  btnDia: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#f1f5f9", alignItems: "center", justifyContent: "center" },
  btnNivel: { flex: 1, paddingVertical: 12, borderRadius: 10, backgroundColor: "#f1f5f9", alignItems: "center", marginHorizontal: 4 },
  rowNivel: { flexDirection: "row", justifyContent: "space-between", marginBottom: 25 },
  btnActive: { backgroundColor: "#4f46e5" },
  btnActiveNivel: { backgroundColor: "#4f46e5" },
  btnTexto: { fontWeight: "bold", color: "#475569" },
  btnTextoNivel: { fontWeight: "600", color: "#475569", fontSize: 13 },
  textActive: { color: "#fff" },
  btnGenerar: { backgroundColor: "#4f46e5", borderRadius: 12, padding: 16, alignItems: "center" },
  btnDeshabilitado: { backgroundColor: "#cbd5e1" },
  btnGenerarTexto: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  cardResultado: { backgroundColor: "#fff", borderRadius: 16, padding: 20, marginTop: 20, borderWidth: 1, borderColor: "#e2e8f0", borderLeftWidth: 5, borderLeftColor: "#4f46e5" },
  resultadoTitle: { fontSize: 18, fontWeight: "bold", color: "#1e293b" },
  resultadoMeta: { fontSize: 13, color: "#64748b", marginBottom: 15, fontStyle: "italic" },
  ejercicioItem: { backgroundColor: "#f8fafc", padding: 12, borderRadius: 10, marginBottom: 10 },
  ejercicioHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  ejercicioNombre: { fontWeight: "bold", color: "#1e293b" },
  ejercicioSeries: { color: "#4f46e5", fontWeight: "bold" },
  ejercicioDesc: { fontSize: 13, color: "#64748b" },
  btnFav: { backgroundColor: "#f1f5f9", borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, padding: 12, alignItems: "center", marginTop: 15 },
  btnFavText: { color: "#4f46e5", fontWeight: "bold" }
});