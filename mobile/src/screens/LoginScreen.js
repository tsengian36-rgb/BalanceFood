import { useCallback, useEffect, useRef, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { DEMO_API_URL, getApiUrl, isDemoUrl, saveApiUrl } from "../config";
import { useAuth } from "../auth/AuthContext";
import { FormScreen } from "../components/Screen";
import { Banner, Button, Card, TextField } from "../components/ui";
import { isUnreachable, messageFor } from "../lib/errors";
import { validateLogin } from "../lib/validation";
import { colors, radius, spacing } from "../theme";

// Cuentas creadas por `bin/rails db:seed` en la API (una por rol), para la demostración.
export const DEMO_ACCOUNTS = [
  { label: "Estudiante", email: "estudiante@balancefood.cl" },
  { label: "Comercio", email: "comercio@balancefood.cl" },
  { label: "Admin", email: "admin@balancefood.cl" },
];
export const DEMO_PASSWORD = "Password123";

export default function LoginScreen({ navigation }) {
  const { login, sessionExpired } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [serverDown, setServerDown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const passwordRef = useRef(null);
  const [server, setServer] = useState(getApiUrl());

  // Al volver de la pantalla "Servidor" se muestra la dirección actualizada.
  useFocusEffect(
    useCallback(() => {
      setServer(getApiUrl());
      setFormError("");
      setServerDown(false);
    }, []),
  );

  // Si el servidor tarda (estaba dormido), se avisa en vez de dejar el botón girando sin explicación.
  useEffect(() => {
    if (!busy) {
      setSlow(false);
      return undefined;
    }
    const t = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(t);
  }, [busy]);

  const goToServer = () => navigation.navigate("ServerSettings");

  // Modo demo: la app funciona con datos de ejemplo aunque el servidor no esté disponible.
  const startDemo = async () => {
    setServer(await saveApiUrl(DEMO_API_URL));
    setFormError("");
    setServerDown(false);
  };

  const fillDemoAccount = (account) => {
    setEmail(account.email);
    setPassword(DEMO_PASSWORD);
    setErrors({});
    setFormError("");
  };

  const submit = async () => {
    setFormError("");
    setServerDown(false);
    // Sin servidor no hay a quién preguntar: se lleva a la pantalla para configurarlo.
    if (!server) {
      goToServer();
      return;
    }
    const found = validateLogin({ email, password });
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      // Al guardar el usuario en el contexto, el navegador cambia solo a las pestañas de la app.
      await login(email.trim(), password);
    } catch (err) {
      setFormError(messageFor(err));
      setServerDown(isUnreachable(err));
      setBusy(false);
    }
  };

  return (
    <FormScreen>
      <View style={styles.hero}>
        <Image source={require("../../assets/icon.png")} style={styles.logo} accessibilityIgnoresInvertColors />
        <Text style={styles.title}>BalanceFood</Text>
        <Text style={styles.subtitle}>Que tu beca JUNAEB llegue a fin de mes.</Text>
      </View>

      {!server && (
        <Card style={styles.setup}>
          <View style={styles.setupHead}>
            <Ionicons name="server-outline" size={22} color={colors.warning} />
            <Text style={styles.setupTitle}>Primero conecta la app con la API</Text>
          </View>
          <Text style={styles.setupText}>Indica la dirección del servidor de BalanceFood (la publicada o la de tu computador).</Text>
          <Button title="Configurar servidor" icon="settings-outline" onPress={goToServer} />
        </Card>
      )}

      {sessionExpired && <Banner type="warning" text="Tu sesión expiró. Vuelve a ingresar." />}
      {formError ? <Banner type="danger" text={formError} /> : null}
      {serverDown && !isDemoUrl(server) ? (
        <Button title="Probar en modo demo (sin servidor)" icon="play-circle-outline" variant="ghost" onPress={startDemo} />
      ) : null}
      {slow && (
        <Banner
          type="info"
          icon="time-outline"
          text="Conectando con el servidor… está tardando más de lo normal."
        />
      )}

      <TextField
        label="Correo"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        placeholder="nombre@utem.cl"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        testID="login-email"
      />
      <TextField
        ref={passwordRef}
        label="Contraseña"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
        testID="login-password"
      />
      <Button title="Ingresar" icon="log-in-outline" onPress={submit} loading={busy} />

      <View style={styles.demo}>
        <Text style={styles.demoTitle}>Usuarios de prueba (contraseña {DEMO_PASSWORD})</Text>
        <View style={styles.demoRow}>
          {DEMO_ACCOUNTS.map((a) => (
            <Pressable
              key={a.email}
              accessibilityRole="button"
              accessibilityLabel={`Usar la cuenta de prueba ${a.label}`}
              onPress={() => fillDemoAccount(a)}
              style={({ pressed }) => [styles.demoChip, email === a.email && styles.demoChipActive, pressed && { opacity: 0.8 }]}
            >
              <Text style={[styles.demoChipText, email === a.email && styles.demoChipTextActive]}>{a.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.muted}>¿Primera vez?</Text>
        <Button title="Crear cuenta" variant="ghost" onPress={() => navigation.navigate("Register")} />
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Configurar servidor" onPress={goToServer} style={styles.server}>
        <Ionicons name="server-outline" size={16} color={server ? colors.muted : colors.danger} />
        <Text style={[styles.serverText, !server && { color: colors.danger }]} numberOfLines={1}>
          {isDemoUrl(server)
            ? "Modo demo (sin servidor)"
            : server
              ? `Servidor: ${server.replace(/^https?:\/\//, "")}`
              : "Sin servidor configurado"}
        </Text>
        <Text style={styles.serverLink}>Cambiar</Text>
      </Pressable>
      {!isDemoUrl(server) && (
        <Pressable accessibilityRole="button" accessibilityLabel="Usar modo demo" onPress={startDemo} style={styles.demoLink}>
          <Text style={styles.serverText}>¿Sin servidor? </Text>
          <Text style={styles.serverLink}>Usar modo demo</Text>
        </Pressable>
      )}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", marginVertical: spacing.xl, gap: spacing.sm },
  logo: { width: 88, height: 88, borderRadius: 24 },
  title: { fontSize: 28, fontWeight: "800", color: colors.navy800 },
  subtitle: { color: colors.muted, fontSize: 16, textAlign: "center" },
  setup: { backgroundColor: colors.warningBg, borderColor: "#f6dca6", gap: spacing.sm },
  setupHead: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  setupTitle: { fontWeight: "800", color: colors.warning, fontSize: 16, flexShrink: 1 },
  setupText: { color: colors.ink },
  demo: { marginTop: spacing.lg, gap: spacing.sm },
  demoTitle: { color: colors.muted, fontSize: 13, textAlign: "center" },
  demoRow: { flexDirection: "row", gap: spacing.sm, justifyContent: "center" },
  demoChip: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  demoChipActive: { backgroundColor: colors.navy800, borderColor: colors.navy800 },
  demoChipText: { fontWeight: "700", color: colors.ink },
  demoChipTextActive: { color: "#fff" },
  footer: { marginTop: spacing.xl, gap: spacing.sm, alignItems: "stretch" },
  muted: { color: colors.muted, textAlign: "center" },
  server: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: spacing.xl, alignSelf: "center", padding: spacing.sm },
  serverText: { color: colors.muted, fontSize: 13, flexShrink: 1 },
  serverLink: { color: colors.primary, fontWeight: "700", fontSize: 13 },
  demoLink: { flexDirection: "row", alignItems: "center", alignSelf: "center", padding: spacing.xs },
});
