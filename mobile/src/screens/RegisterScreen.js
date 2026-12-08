import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../auth/AuthContext";
import { FormScreen } from "../components/Screen";
import { Banner, Button, TextField } from "../components/ui";
import { fieldErrorsFrom, messageFor } from "../lib/errors";
import { validateSignup } from "../lib/validation";
import { colors, radius, spacing } from "../theme";

const ROLES = [
  { value: "student", title: "Soy estudiante", text: "Controlo mi beca" },
  { value: "merchant", title: "Tengo un local", text: "Publico mi carta" },
];

export default function RegisterScreen() {
  const { signup } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", monthly_allowance: "", role: "student" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));

  const submit = async () => {
    setFormError("");
    const found = validateSignup(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        monthly_allowance: form.role === "student" ? Number(form.monthly_allowance || 0) : 0,
      });
    } catch (err) {
      setErrors(fieldErrorsFrom(err));
      setFormError(messageFor(err));
      setBusy(false);
    }
  };

  return (
    <FormScreen>
      {formError ? <Banner type="danger" text={formError} /> : null}

      <Text style={styles.label}>¿Cómo usarás BalanceFood?</Text>
      <View style={styles.roles} accessibilityRole="radiogroup">
        {ROLES.map((r) => {
          const selected = form.role === r.value;
          return (
            <Pressable
              key={r.value}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => set("role")(r.value)}
              style={[styles.role, selected && styles.roleSelected]}
            >
              <Text style={styles.roleTitle}>{r.title}</Text>
              <Text style={styles.roleText}>{r.text}</Text>
            </Pressable>
          );
        })}
      </View>

      <TextField label="Nombre" value={form.name} onChangeText={set("name")} error={errors.name} autoComplete="name" />
      <TextField
        label="Correo"
        value={form.email}
        onChangeText={set("email")}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <TextField
        label="Contraseña"
        value={form.password}
        onChangeText={set("password")}
        error={errors.password}
        hint="Mínimo 8 caracteres"
        secureTextEntry
        autoComplete="new-password"
      />
      {form.role === "student" && (
        <TextField
          label="Monto mensual de tu beca (CLP)"
          value={form.monthly_allowance}
          onChangeText={set("monthly_allowance")}
          error={errors.monthly_allowance}
          keyboardType="number-pad"
          placeholder="47000"
        />
      )}
      <Button title="Crear cuenta" icon="person-add-outline" onPress={submit} loading={busy} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  label: { fontWeight: "600", color: colors.ink, marginBottom: spacing.sm },
  roles: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg },
  role: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  roleSelected: { borderColor: colors.primary, backgroundColor: colors.navy100 },
  roleTitle: { fontWeight: "700", color: colors.ink },
  roleText: { color: colors.muted, fontSize: 13 },
});
