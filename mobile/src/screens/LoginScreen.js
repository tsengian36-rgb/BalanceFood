import { useCallback, useRef, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { getApiUrl } from "../config";
import { useAuth } from "../auth/AuthContext";
import { FormScreen } from "../components/Screen";
import { Banner, Button, TextField } from "../components/ui";
import { messageFor } from "../lib/errors";
import { validateLogin } from "../lib/validation";
import { colors, spacing } from "../theme";

export default function LoginScreen({ navigation }) {
  const { login, sessionExpired } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const passwordRef = useRef(null);
  const [server, setServer] = useState(getApiUrl());

  // Al volver de la pantalla "Servidor" se muestra la dirección actualizada.
  useFocusEffect(useCallback(() => setServer(getApiUrl()), []));

  const submit = async () => {
    setFormError("");
    const found = validateLogin({ email, password });
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      // Al guardar el usuario en el contexto, el navegador cambia solo a las pestañas de la app.
      await login(email.trim(), password);
    } catch (err) {
      setFormError(messageFor(err));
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

      {sessionExpired && <Banner type="warning" text="Tu sesión expiró. Vuelve a ingresar." />}
      {formError ? <Banner type="danger" text={formError} /> : null}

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
      <View style={styles.footer}>
        <Text style={styles.muted}>¿Primera vez?</Text>
        <Button title="Crear cuenta" variant="ghost" onPress={() => navigation.navigate("Register")} />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Configurar servidor"
        onPress={() => navigation.navigate("ServerSettings")}
        style={styles.server}
      >
        <Ionicons name="server-outline" size={16} color={server ? colors.muted : colors.danger} />
        <Text style={[styles.serverText, !server && { color: colors.danger }]} numberOfLines={1}>
          {server ? `Servidor: ${server.replace(/^https?:\/\//, "")}` : "Configura el servidor para empezar"}
        </Text>
        <Text style={styles.serverLink}>Cambiar</Text>
      </Pressable>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", marginVertical: spacing.xl, gap: spacing.sm },
  logo: { width: 88, height: 88, borderRadius: 24 },
  title: { fontSize: 28, fontWeight: "800", color: colors.navy800 },
  subtitle: { color: colors.muted, fontSize: 16, textAlign: "center" },
  footer: { marginTop: spacing.xl, gap: spacing.sm, alignItems: "stretch" },
  muted: { color: colors.muted, textAlign: "center" },
  server: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: spacing.xl, alignSelf: "center", padding: spacing.sm },
  serverText: { color: colors.muted, fontSize: 13, flexShrink: 1 },
  serverLink: { color: colors.primary, fontWeight: "700", fontSize: 13 },
});
