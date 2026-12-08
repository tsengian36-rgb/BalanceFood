import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { serverApi } from "../api/endpoints";
import { FormScreen } from "../components/Screen";
import { Banner, Button, Card, TextField } from "../components/ui";
import { DEFAULT_API_URL, getApiUrl, normalizeApiUrl, saveApiUrl } from "../config";
import { messageFor } from "../lib/errors";
import { colors, spacing } from "../theme";

// Permite elegir a qué API conectarse sin recompilar el APK:
// la desplegada (HTTPS, por ejemplo en Render) o la que corre en un computador de la misma red Wi‑Fi.
export default function ServerSettingsScreen({ navigation }) {
  const [url, setUrl] = useState(getApiUrl());
  const [status, setStatus] = useState(null); // { type, text }
  const [testing, setTesting] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!testing) {
      setSlow(false);
      return undefined;
    }
    const t = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(t);
  }, [testing]);

  const test = async () => {
    const normalized = normalizeApiUrl(url);
    if (!normalized) {
      setStatus({ type: "warning", text: "El campo está vacío: escribe la dirección (el texto gris es solo un ejemplo)." });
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
          err.status === 0
            ? "No hubo respuesta. Revisa la dirección; si es tu computador, que la API esté corriendo y el teléfono en la misma Wi‑Fi."
            : messageFor(err),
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

  const resetToDefault = async () => {
    await saveApiUrl("");
    setUrl(DEFAULT_API_URL);
    setStatus({ type: "success", text: "Se usará la dirección por defecto." });
  };

  return (
    <FormScreen>
      <Text style={styles.intro}>Escribe dónde está la API de BalanceFood. La app agrega «http://» y «/api/v1» por ti.</Text>
      {status ? <Banner type={status.type} text={status.text} /> : null}
      {slow && (
        <Banner
          type="info"
          icon="time-outline"
          text="Esperando respuesta… un servidor gratuito de Render puede tardar hasta un minuto en despertar."
        />
      )}
      <TextField
        label="Dirección de la API"
        value={url}
        onChangeText={setUrl}
        placeholder="Ej.: balancefood-api.onrender.com"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        hint={`Se usará: ${normalizeApiUrl(url) || "— (campo vacío)"}`}
        testID="server-url"
      />
      <View style={styles.buttons}>
        <Button title="Probar conexión" icon="wifi" variant="ghost" onPress={test} loading={testing} />
        <Button title="Guardar y volver" icon="checkmark-circle" onPress={saveAndBack} disabled={testing} />
      </View>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>¿Qué dirección escribo?</Text>
        <Text style={styles.item}>
          <Text style={styles.bold}>API en Render:</Text> la URL del servicio, por ejemplo{" "}
          <Text style={styles.code}>https://balancefood-api.onrender.com</Text>
        </Text>
        <Text style={styles.item}>
          <Text style={styles.bold}>API en tu computador:</Text> su IP en la Wi‑Fi y el puerto, por ejemplo{" "}
          <Text style={styles.code}>192.168.0.15:3000</Text>. Levanta la API con{" "}
          <Text style={styles.code}>bin/rails s -b 0.0.0.0</Text>.
        </Text>
        <Text style={styles.item}>
          <Text style={styles.bold}>Emulador de Android Studio:</Text> <Text style={styles.code}>10.0.2.2:3000</Text>
        </Text>
      </Card>

      {DEFAULT_API_URL ? (
        <Card style={styles.card}>
          <Text style={styles.muted}>Dirección por defecto de esta versión:</Text>
          <Text style={styles.code}>{DEFAULT_API_URL}</Text>
          <Button title="Usar la dirección por defecto" variant="ghost" small onPress={resetToDefault} />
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
  cardTitle: { fontWeight: "800", color: colors.ink, fontSize: 16 },
  item: { color: colors.ink, lineHeight: 20 },
  bold: { fontWeight: "700" },
  muted: { color: colors.muted },
});
