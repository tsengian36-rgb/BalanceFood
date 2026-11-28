import { useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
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
        <View style={styles.logo}>
          <Text style={styles.logoText}>B</Text>
        </View>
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
      <Button title="Ingresar" onPress={submit} loading={busy} />
      <View style={styles.footer}>
        <Text style={styles.muted}>¿Primera vez?</Text>
        <Button title="Crear cuenta" variant="ghost" onPress={() => navigation.navigate("Register")} />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", marginVertical: spacing.xl, gap: spacing.sm },
  logo: { width: 64, height: 64, borderRadius: 18, backgroundColor: colors.amber, alignItems: "center", justifyContent: "center" },
  logoText: { fontSize: 34, fontWeight: "800", color: colors.navy900 },
  title: { fontSize: 28, fontWeight: "800", color: colors.navy800 },
  subtitle: { color: colors.muted, fontSize: 16, textAlign: "center" },
  footer: { marginTop: spacing.xl, gap: spacing.sm, alignItems: "stretch" },
  muted: { color: colors.muted, textAlign: "center" },
});
