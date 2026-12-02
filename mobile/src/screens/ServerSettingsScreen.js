import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { serverApi } from "../api/endpoints";
import { FormScreen } from "../components/Screen";
import { Banner, Button, Card, TextField } from "../components/ui";
import { DEFAULT_API_URL, getApiUrl, normalizeApiUrl, saveApiUrl } from "../config";
import { messageFor } from "../lib/errors";
import { colors, spacing } from "../theme";

// Permite elegir a qué API conectarse sin recompilar el APK:
// la desplegada (HTTPS) o la que corre en el computador de la red local para la demostración.
export default function ServerSettingsScreen({ navigation }) {
  const [url, setUrl] = useState(getApiUrl());
  const [status, setStatus] = useState(null); // { type, text }
  const [testing, setTesting] = useState(false);

  const test = async () => {
    const normalized = normalizeApiUrl(url);
    if (!normalized) {
      setStatus({ type: "warning", text: "Escribe la dirección del servidor." });
      return null;
    }
    setTesting(true);
    setStatus(null);
    try {
      const campuses = await serverApi.ping(normalized);
      setStatus({ type: "success", text: `Conectado: la API respondió con ${campuses.length} campus.` });
      return normalized;
    } catch (err) {
      setStatus({
        type: "danger",
        text:
          err.status === 0 ? "No hubo respuesta. Revisa la dirección y que el teléfono esté en la misma red." : messageFor(err),
      });
      return null;
    } finally {
      setTesting(false);
    }
  };

  const saveAndBack = async () => {
    const ok = await test();
    if (!ok) return;
    await saveApiUrl(ok);
    navigation.goBack();
  };

  const useDefault = async () => {
    await saveApiUrl("");
    setUrl(DEFAULT_API_URL);
    setStatus({ type: "success", text: "Se usará la dirección por defecto." });
  };

  return (
    <FormScreen>
      <Text style={styles.intro}>
        BalanceFood se conecta a la API REST del proyecto. Puedes usar la URL desplegada o la del computador donde corre la API (
        <Text style={styles.code}>bin/rails s -b 0.0.0.0</Text>).
      </Text>
      {status ? <Banner type={status.type} text={status.text} /> : null}
      <TextField
        label="Dirección de la API"
        value={url}
        onChangeText={setUrl}
        placeholder="http://192.168.1.20:3000"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        hint={`Se completa con /api/v1 automáticamente. Quedará: ${normalizeApiUrl(url) || "—"}`}
        testID="server-url"
      />
      <View style={styles.buttons}>
        <Button title="Probar conexión" icon="wifi" variant="ghost" onPress={test} loading={testing} />
        <Button title="Guardar y volver" icon="checkmark-circle" onPress={saveAndBack} disabled={testing} />
      </View>
      {DEFAULT_API_URL ? (
        <Card style={styles.card}>
          <Text style={styles.muted}>Dirección por defecto (EXPO_PUBLIC_API_URL):</Text>
          <Text style={styles.code}>{DEFAULT_API_URL}</Text>
          <Button title="Usar la dirección por defecto" variant="ghost" small onPress={useDefault} />
        </Card>
      ) : null}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  intro: { color: colors.muted, marginBottom: spacing.lg, lineHeight: 20 },
  code: { fontFamily: "monospace", color: colors.navy700 },
  buttons: { gap: spacing.sm },
  card: { marginTop: spacing.xl, gap: spacing.sm },
  muted: { color: colors.muted },
});
