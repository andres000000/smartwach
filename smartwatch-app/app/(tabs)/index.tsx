import React, { useState, useEffect, useRef } from "react";
import { View, Text, Button, ActivityIndicator, Alert, StyleSheet } from "react-native";
import { BleManager, Device } from "react-native-ble-plx";

const App = () => {
  const [buscando, setBuscando] = useState(false);
  const [relojDetectado, setRelojDetectado] = useState<Device | null>(null);
  const managerRef = useRef(new BleManager());
  const scanningRef = useRef(false);

  const buscarReloj = async () => {
    if (scanningRef.current) return;

    try {
      setBuscando(true);
      setRelojDetectado(null);
      scanningRef.current = true;

      managerRef.current.startDeviceScan(null, null, (error, device) => {
        if (error) {
          Alert.alert("Error", "No se pudo iniciar la búsqueda.");
          setBuscando(false);
          scanningRef.current = false;
          return;
        }

        if (!device) return;

        // ✔ Validación segura (sin error "null")
        const nombre = device.name ?? device.localName ?? "";

        if (nombre.toLowerCase().includes("smartwatch 7")) {
          setRelojDetectado(device);
          setBuscando(false);
          scanningRef.current = false;
          managerRef.current.stopDeviceScan();
        }
      });

      // Detener búsqueda después de 10 seg si no encontró nada
      setTimeout(() => {
        if (!relojDetectado) {
          managerRef.current.stopDeviceScan();
          scanningRef.current = false;
          setBuscando(false);
        }
      }, 10000);

    } catch (e) {
      Alert.alert("Error", "Ocurrió un problema al buscar el dispositivo.");
      setBuscando(false);
      scanningRef.current = false;
    }
  };

  const enlazarReloj = () => {
    Alert.alert(
      "Enlazar Smartwatch",
      `Intentando enlazar con: ${relojDetectado?.name}\n\n*(Simulación, no conexión real)*`
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Monitoreo Salud – Smartwatch 7</Text>

      {!buscando && !relojDetectado && (
        <Button title="Buscar Smartwatch 7" onPress={buscarReloj} />
      )}

      {buscando && (
        <View style={styles.centrado}>
          <ActivityIndicator size="large" />
          <Text style={styles.texto}>Buscando dispositivos...</Text>
        </View>
      )}

      {relojDetectado && (
        <View style={styles.centrado}>
          <Text style={styles.detectado}>
            ✔ Dispositivo encontrado: {relojDetectado.name}
          </Text>
          <Button title="Enlazar" onPress={enlazarReloj} />
        </View>
      )}

      {!buscando && !relojDetectado && (
        <Text style={styles.textoSecundario}>Ningún Smartwatch 7 detectado.</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "white",
  },
  titulo: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
  },
  centrado: {
    alignItems: "center",
    marginVertical: 20,
  },
  texto: {
    marginTop: 10,
    fontSize: 16,
  },
  textoSecundario: {
    marginTop: 20,
    textAlign: "center",
    color: "gray",
  },
  detectado: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "green",
    textAlign: "center",
  },
});

export default App;
