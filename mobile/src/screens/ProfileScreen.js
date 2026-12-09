import { useCallback, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { expo as appConfig } from "../../app.json";
import { getApiUrl, isDemoUrl } from "../config";
import { authApi } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";
import { FormScreen } from "../components/Screen";
import { Banner, Button, Card, TextField } from "../components/ui";
import { fieldErrorsFrom, messageFor } from "../lib/errors";
import { clp, ROLE_LABELS } from "../lib/format";
import { colors, spacing } from "../theme";

const ROLE_COLORS = { student: ["#dbe7ff", "#1d3f91"], merchant: [colors.amberSoft, "#8a5300"], admin: ["#f3defa", "#6c2387"] };

export default function ProfileScreen({ navigation }) {
  const { user, setUser, logout } = useAuth();
  const [server, setServer] = useState(getApiUrl());
  useFocusEffect(useCallback(() => setServer(getApiUrl()), []));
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
          <Button title="Guardar monto" icon="wallet-outline" variant="ghost" onPress={save} loading={saving} />
        </Card>
      )}

      {user.role === "admin" && (
        <Card>
          <Text style={styles.section}>Administración</Text>
          <Text style={styles.muted}>La gestión de campus y roles de usuarios está disponible en la versión web.</Text>
        </Card>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Configurar servidor"
        onPress={() => navigation.navigate("ServerSettings")}
        style={({ pressed }) => [styles.row, pressed && { opacity: 0.8 }]}
      >
        <Ionicons name="server-outline" size={22} color={colors.navy700} />
        <View style={{ flex: 1 }}>
          <Text style={styles.rowTitle}>Servidor</Text>
          <Text style={styles.rowText} numberOfLines={1}>
            {isDemoUrl(server) ? "Modo demo (sin servidor)" : server || "Sin configurar"}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.muted} />
      </Pressable>

      <Button title="Cerrar sesión" icon="log-out-outline" variant="danger" onPress={confirmLogout} />
      <Text style={styles.version}>BalanceFood {appConfig.version} · UTEM INFO8</Text>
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  rowTitle: { fontWeight: "700", color: colors.ink },
  rowText: { color: colors.muted, fontSize: 13 },
  version: { textAlign: "center", color: colors.muted, fontSize: 12, marginTop: spacing.lg },
});
