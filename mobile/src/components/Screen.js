import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getApiUrl, isDemoUrl } from "../config";
import { useIsOffline } from "../hooks/useNetworkStatus";
import { colors, spacing } from "../theme";

// Aviso persistente cuando el teléfono no tiene internet.
export function OfflineBanner() {
  const offline = useIsOffline();
  if (isDemoUrl(getApiUrl())) {
    return (
      <View style={styles.demo} accessibilityRole="text">
        <Text style={styles.demoText}>Modo demo · datos de ejemplo guardados en este teléfono</Text>
      </View>
    );
  }
  if (!offline) return null;
  return (
    <View style={styles.offline} accessibilityRole="alert">
      <Text style={styles.offlineText}>Sin conexión. Los datos pueden no estar actualizados.</Text>
    </View>
  );
}

// Contenedor de formularios: respeta las zonas seguras y evita que el teclado tape los campos.
export function FormScreen({ children }) {
  return (
    <SafeAreaView style={styles.safe} edges={["bottom", "left", "right"]}>
      <OfflineBanner />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Contenedor de listados (el FlatList se encarga del scroll).
export function ListScreen({ children }) {
  return (
    <SafeAreaView style={styles.safe} edges={["left", "right"]}>
      <OfflineBanner />
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  demo: { backgroundColor: "#fff3d6", paddingVertical: 5, paddingHorizontal: spacing.lg },
  demoText: { color: "#7a4b00", fontSize: 12, textAlign: "center", fontWeight: "600" },
  offline: { backgroundColor: colors.navy800, paddingVertical: 6, paddingHorizontal: spacing.lg },
  offlineText: { color: "#fff", fontSize: 13, textAlign: "center" },
});
