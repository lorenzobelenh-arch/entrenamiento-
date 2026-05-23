import { Mistral } from "@mistralai/mistralai";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useState } from "react";
import { ActivityIndicator, Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

const API_KEY = "bSJ9FpFxEVb2R84Gwl7wra86l9x97nwO"; 
const client = new Mistral({ apiKey: API_KEY });

interface Plato {
  momento: string;
  nombrePlato: string;
  descripcion: string;
  macros: {
    calorias: number;
    proteinas: number;
    carbohidratos: number;
    grasas: number;
  };
  receta: string[];
}

export default function AlimentacionScreen() {
  const [quiere, setQuiere] = useState("");
  const [noQuiere, setNoQuiere] = useState("");
  const [momentos, setMomentos] = useState<string[]>([]);
  const [cargando, setCargando] = useState(false);
  const [menu, setMenu] = useState<any>(null);
  
  // Estados para el Modal de detalles
  const [modalVisible, setModalVisible] = useState(false);
  const [platoSeleccionado, setPlatoSeleccionado] = useState<Plato | null>(null);

  const toggleMomento = (m: string) => {
    if (momentos.includes(m)) {
      setMomentos(momentos.filter(item => item !== m));
    } else {
      setMomentos([...momentos, m]);
    }
  };

  const generarMenuConIA = async () => {
    if (!quiere.trim() || momentos.length === 0) return;
    
    if (API_KEY === "TU_API_KEY_MISTRAL_AQUÍ") {
      Alert.alert("Configuración Necesaria", "Por favor, introduce tu API Key de Mistral en la línea 7 para activar la IA.");
      return;
    }

    setCargando(true);
    setMenu(null);

    const exclusiones = noQuiere.trim() ? noQuiere : "ninguna";
    
    const prompt = `Actúa como un nutricionista deportivo expert de élite. Genera un plan de alimentación estructurado basándote estrictamente en las siguientes preferencias del usuario:
    - Alimentos que SÍ quiere incluir obligatoriamente: ${quiere}
    - Alimentos que NO quiere/puede comer (restricciones/alergias): ${exclusiones}
    - Comidas del día solicitadas: ${momentos.join(", ")}

    Debes proponer platos creativos, realistas y de alto valor nutricional.
    
    Devuelve la respuesta ÚNICAMENTE como un objeto JSON válido, sin textos introductorios, sin bloques de código Markdown (\`\`\`json), solo el objeto bruto con esta estructura exacta:
    {
      "platos": [
        {
          "momento": "Nombre de la comida (ej: Desayuno)",
          "nombrePlato": "Título creativo del plato",
          "descripcion": "Breve resumen de por qué este plato es ideal con los ingredientes elegidos.",
          "macros": {
            "calorias": 450,
            "proteinas": 35,
            "carbohidratos": 45,
            "grasas": 12
          },
          "receta": [
            "Paso 1: Explicación corta...",
            "Paso 2: Explicación corta..."
          ]
        }
      ]
    }`;

    try {
      // Usamos Mistral con su propiedad de responseFormat para obligarlo a escupir JSON limpio
      const response = await client.chat.complete({
        model: "mistral-large-latest",
        responseFormat: { type: "json_object" },
        messages: [
          { role: "user", content: prompt }
        ]
      });

      // Validamos que la respuesta contenga texto antes de procesar
      const contenidoText = response.choices?.[0]?.message?.content;
      if (typeof contenidoText === "string") {
        const textoLimpio = contenidoText.trim();
        const resultadoJson = JSON.parse(textoLimpio);

        setMenu({
          id: Date.now().toString(),
          tipo: "alimentacion",
          platos: resultadoJson.platos
        });
      } else {
        throw new Error("Respuesta inválida de Mistral");
      }

    } catch (error) {
      console.error(error);
      Alert.alert("Error de Conexión", "Hubo un problema al procesar el menú con Mistral. Verifica tu API Key o saldo.");
    } finally {
      setCargando(false);
    }
  };

  const guardarEnFavoritos = async () => {
    try {
      const favoritosPrevios = await AsyncStorage.getItem("favoritos");
      const favs = favoritosPrevios ? JSON.parse(favoritosPrevios) : [];
      
      if (favs.some((f: any) => f.id === menu.id)) {
        Alert.alert("Aviso", "Este menú ya está en tus favoritos.");
        return;
      }

      favs.push(menu);
      await AsyncStorage.setItem("favoritos", JSON.stringify(favs));
      Alert.alert("¡Éxito!", "🥗 Menú guardado en favoritos correctamente.");
    } catch (e) {
      Alert.alert("Error", "No se pudo guardar.");
    }
  };

  const verDetallesPlato = (plato: Plato) => {
    setPlatoSeleccionado(plato);
    setModalVisible(true);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.card}>
        <Text style={styles.label}>Alimentos que SÍ querés incluir</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Ej: palta, pollo, huevos, avena..." 
          placeholderTextColor="#94a3b8"
          value={quiere}
          onChangeText={setQuiere}
        />

        <Text style={styles.label}>Alimentos que NO querés ver (restricciones)</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Ej: lácteos, azúcar, harinas..." 
          placeholderTextColor="#94a3b8"
          value={noQuiere}
          onChangeText={setNoQuiere}
        />

        <Text style={styles.label}>Comidas a incluir en tu día</Text>
        <View style={styles.gridMomentos}>
          {["Desayuno", "Almuerzo", "Colaciones", "Cena"].map((m) => {
            const activo = momentos.includes(m);
            return (
              <TouchableOpacity 
                key={m} 
                style={[styles.btnMomento, activo && styles.btnActiveMomento]} 
                onPress={() => toggleMomento(m)}
              >
                <Text style={[styles.btnTextoMomento, activo && styles.textActive]}>{m}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity 
          style={[styles.btnGenerar, (!quiere.trim() || momentos.length === 0) && styles.btnDeshabilitado]} 
          onPress={generarMenuConIA}
          disabled={!quiere.trim() || momentos.length === 0 || cargando}
        >
          {cargando ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnGenerarTexto}>Generar con Mistral AI ⚡</Text>}
        </TouchableOpacity>
      </View>

      {menu && (
        <View style={styles.cardResultado}>
          <Text style={styles.resultadoTitle}>🥗 Menú Personalizado Inteligente</Text>
          <Text style={styles.ayudaSugerencia}>💡 Tocá cualquier plato para ver la receta y macros.</Text>
          {menu.platos.map((plato: Plato, i: number) => (
            <TouchableOpacity key={i} style={styles.platoBox} onPress={() => verDetallesPlato(plato)}>
              <View style={styles.platoHeaderRow}>
                <Text style={styles.platoMomento}>{plato.momento.toUpperCase()}</Text>
                <Text style={styles.kcalBadge}>{plato.macros.calorias} kcal</Text>
              </View>
              <Text style={styles.platoNombre}>{plato.nombrePlato}</Text>
              <Text style={styles.platoComida}>{plato.descripcion}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.btnFav} onPress={guardarEnFavoritos}>
            <Text style={styles.btnFavText}>⭐ Guardar Plan Completo</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* MODAL INTERACTIVO DE DETALLES: RECETA Y MACROS */}
      <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalCentrado}>
          <View style={styles.modalContenido}>
            {platoSeleccionado && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.modalMomento}>{platoSeleccionado.momento}</Text>
                <Text style={styles.modalTituloPlato}>{platoSeleccionado.nombrePlato}</Text>

                {/* Sección de Macros */}
                <Text style={styles.modalSubtitulo}>📊 Macronutrientes Estimados</Text>
                <View style={styles.macrosContainer}>
                  <View style={styles.macroFicha}><Text style={styles.macroVal}>{platoSeleccionado.macros.calorias}</Text><Text style={styles.macroLab}>Kcal</Text></View>
                  <View style={styles.macroFicha}><Text style={styles.macroVal}>{platoSeleccionado.macros.proteinas}g</Text><Text style={styles.macroLab}>Prot</Text></View>
                  <View style={styles.macroFicha}><Text style={styles.macroVal}>{platoSeleccionado.macros.carbohidratos}g</Text><Text style={styles.macroLab}>Carbs</Text></View>
                  <View style={styles.macroFicha}><Text style={styles.macroVal}>{platoSeleccionado.macros.grasas}g</Text><Text style={styles.macroLab}>Grasas</Text></View>
                </View>

                {/* Sección de Receta */}
                <Text style={styles.modalSubtitulo}>🍳 Preparación Paso a Paso</Text>
                {platoSeleccionado.receta.map((paso, idx) => (
                  <Text key={idx} style={styles.pasoTexto}>• {paso}</Text>
                ))}

                <TouchableOpacity style={styles.btnCerrarModal} onPress={() => setModalVisible(false)}>
                  <Text style={styles.btnCerrarTexto}>Entendido</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  contentContainer: { padding: 20 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 18, borderWidth: 1, borderColor: "#e2e8f0" },
  label: { fontSize: 15, fontWeight: "600", color: "#1e293b", marginBottom: 10, marginTop: 12 },
  input: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, padding: 12, backgroundColor: "#f8fafc", marginBottom: 15, color: "#1e293b" },
  gridMomentos: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginBottom: 20 },
  btnMomento: { width: "48%", paddingVertical: 12, borderRadius: 10, backgroundColor: "#f1f5f9", marginBottom: 10, alignItems: "center" },
  btnActiveMomento: { backgroundColor: "#10b981" },
  btnTextoMomento: { fontSize: 14, fontWeight: "600", color: "#475569" },
  textActive: { color: "#fff" },
  btnGenerar: { backgroundColor: "#10b981", borderRadius: 12, padding: 16, alignItems: "center" },
  btnDeshabilitado: { backgroundColor: "#cbd5e1" },
  btnGenerarTexto: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  cardResultado: { backgroundColor: "#fff", borderRadius: 16, padding: 20, marginTop: 20, borderWidth: 1, borderColor: "#e2e8f0", borderLeftWidth: 5, borderLeftColor: "#10b981" },
  resultadoTitle: { fontSize: 18, fontWeight: "bold", color: "#1e293b" },
  ayudaSugerencia: { fontSize: 12, color: "#64748b", fontStyle: "italic", marginBottom: 15 },
  platoBox: { backgroundColor: "#f8fafc", padding: 14, borderRadius: 10, marginBottom: 12, borderWidth: 1, borderColor: "#e2e8f0" },
  platoHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  platoMomento: { fontSize: 11, fontWeight: "bold", color: "#10b981" },
  kcalBadge: { fontSize: 12, color: "#475569", backgroundColor: "#e2e8f0", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, fontWeight: "600" },
  platoNombre: { fontSize: 16, fontWeight: "bold", color: "#0f172a", marginVertical: 4 },
  platoComida: { fontSize: 13, color: "#475569", lineHeight: 18 },
  btnFav: { backgroundColor: "#f1f5f9", borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, padding: 12, alignItems: "center", marginTop: 10 },
  btnFavText: { color: "#10b981", fontWeight: "bold" },
  
  modalCentrado: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" },
  modalContenido: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: "80%" },
  modalMomento: { fontSize: 12, fontWeight: "bold", color: "#10b981", textTransform: "uppercase" },
  modalTituloPlato: { fontSize: 22, fontWeight: "bold", color: "#0f172a", marginVertical: 6 },
  modalSubtitulo: { fontSize: 15, fontWeight: "bold", color: "#1e293b", marginTop: 20, marginBottom: 10, borderBottomWidth: 1, borderBottomColor: "#f1f5f9", paddingBottom: 4 },
  macrosContainer: { flexDirection: "row", justifyContent: "space-between", marginVertical: 5 },
  macroFicha: { backgroundColor: "#f8fafc", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 12, padding: 12, alignItems: "center", flex: 1, marginHorizontal: 4 },
  macroVal: { fontSize: 16, fontWeight: "bold", color: "#0f172a" },
  macroLab: { fontSize: 11, color: "#64748b", marginTop: 2 },
  pasoTexto: { fontSize: 14, color: "#334155", lineHeight: 22, marginBottom: 8, paddingLeft: 4 },
  btnCerrarModal: { backgroundColor: "#0f172a", borderRadius: 12, padding: 14, alignItems: "center", marginTop: 25 },
  btnCerrarTexto: { color: "#fff", fontWeight: "bold", fontSize: 15 }
});