import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { authApi } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";
import { FormScreen } from "../components/Screen";
import { Banner, Button, Card, TextField } from "../components/ui";
import { fieldErrorsFrom, messageFor } from "../lib/errors";
import { clp, ROLE_LABELS } from "../lib/format";
import { colors, spacing } from "../theme";

const ROLE_COLORS = { student: ["#dbe7ff", "#1d3f91"], merchant: [colors.amberSoft, "#8a5300"], admin: ["#f3defa", "#6c2387"] };

export default function ProfileScreen() {
  const { user, setUser, logout } = useAuth();
  const [allowance, setAllowance] = useState(String(user.monthly_allowance ?? 0));
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [bg, fg] = ROLE_COLORS[user.role];

  const save = async () => {
    setError("");
    setNotice("");
    setSaving(true);
    try {
      setUser(await authApi.updateProfile({ monthly_allowance: Number(allowance || 0) }));
      setNotice("Monto mensual actualizado.");
    } catch (err) {
      setError(fieldErrorsFrom(err).monthly_allowance || messageFor(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmLogout = () =>
    Alert.alert("Cerrar sesión", "¿Quieres salir de BalanceFood en este teléfono?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Cerrar sesión", style: "destructive", onPress: logout },
    ]);

  return (
    <FormScreen>
      <Card>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <View style={[styles.badge, { backgroundColor: bg }]}>
          <Text style={[styles.badgeText, { color: fg }]}>{ROLE_LABELS[user.role]}</Text>
        </View>
      </Card>

      {user.role === "student" && (
        <Card>
          <Text style={styles.section}>Tu beca</Text>
          <Text style={styles.muted}>Saldo disponible este mes: {clp(user.balance)}</Text>
          {notice ? <Banner type="success" text={notice} /> : null}
          <TextField
            label="Monto mensual de la beca (CLP)"
            value={allowance}
            onChangeText={(v) => setAllowance(v.replace(/[^0-9]/g, ""))}
            keyboardType="number-pad"
            error={error}
            style={{ marginTop: spacing.md }}
          />
          <Button title="Guardar monto" variant="ghost" onPress={save} loading={saving} />
        </Card>
      )}

      {user.role === "admin" && (
        <Card>
          <Text style={styles.section}>Administración</Text>
          <Text style={styles.muted}>La gestión de campus y roles de usuarios está disponible en la versión web.</Text>
        </Card>
      )}

      <Button title="Cerrar sesión" variant="danger" onPress={confirmLogout} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  name: { fontSize: 20, fontWeight: "800", color: colors.navy800 },
  email: { color: colors.muted, marginBottom: spacing.sm },
  badge: { alignSelf: "flex-start", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontWeight: "800", fontSize: 12, letterSpacing: 0.5, textTransform: "uppercase" },
  section: { fontSize: 17, fontWeight: "700", color: colors.ink, marginBottom: spacing.xs },
  muted: { color: colors.muted, marginBottom: spacing.sm },
});
