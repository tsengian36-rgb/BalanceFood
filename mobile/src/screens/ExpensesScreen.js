import { useEffect, useState } from "react";
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { expensesApi } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";
import { ListScreen } from "../components/Screen";
import { Ionicons } from "@expo/vector-icons";
import { Banner, Button, EmptyState, ErrorView, Loading, Money, StaleBanner } from "../components/ui";
import { useOffline } from "../offline/OfflineContext";
import { useApi } from "../hooks/useApi";
import { messageFor } from "../lib/errors";
import { clp, isoDate, shortDate } from "../lib/format";
import { colors, radius, spacing } from "../theme";

// Listado de gastos del mes; se recarga solo al volver del formulario (useApi usa el foco de la pantalla).
export default function ExpensesScreen({ navigation, route }) {
  const { refreshUser } = useAuth();
  const month = isoDate(new Date()).slice(0, 7);
  const { data, setData, error, stale, loading, refreshing, refresh, reload } = useApi(
    () => expensesApi.list({ month }),
    [month],
    {
      cacheKey: `expenses:${month}`,
    },
  );
  const { pending, syncing, syncNow, discard, lastResult } = useOffline();
  const [notice, setNotice] = useState(null);

  // Cuando la cola se sincroniza sola (al volver internet) se recarga el listado.
  useEffect(() => {
    if (lastResult?.synced > 0) {
      setNotice({ type: "success", text: `Conexión recuperada: ${lastResult.synced} gasto(s) sincronizado(s).` });
      reload();
    }
  }, [lastResult]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sincronización manual; el aviso de éxito y la recarga los hace el efecto de arriba.
  const sync = async () => {
    const result = await syncNow();
    if (result?.offline) setNotice({ type: "info", text: "Sigues sin conexión. Se reintentará automáticamente." });
  };

  const flash = route.params?.flash;

  // Mensaje de confirmación que envía el formulario al guardar: se muestra una vez y se limpia.
  useEffect(() => {
    if (!flash) return;
    setNotice({ type: flash.startsWith("Sin conexión") ? "info" : "success", text: flash });
    navigation.setParams({ flash: undefined });
  }, [flash, navigation]);

  const confirmDelete = (expense) => {
    Alert.alert("Eliminar gasto", `¿Eliminar "${expense.description}"? El monto vuelve a tu saldo.`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          try {
            await expensesApi.remove(expense.id);
            setData((list) => list.filter((x) => x.id !== expense.id));
            setNotice({ type: "success", text: "Gasto eliminado." });
            refreshUser();
          } catch (err) {
            setNotice({ type: "danger", text: messageFor(err) });
          }
        },
      },
    ]);
  };

  if (loading) return <Loading label="Cargando gastos…" />;
  if (error && !data) return <ErrorView error={error} onRetry={reload} />;

  const total = (data || []).reduce((sum, x) => sum + x.amount, 0);

  return (
    <ListScreen>
      <FlatList
        data={data}
        keyExtractor={(x) => String(x.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <StaleBanner savedAt={stale} />
            {notice ? <Banner type={notice.type} text={notice.text} /> : null}
            {pending.length > 0 && (
              <View style={styles.pendingBox}>
                <View style={styles.pendingHead}>
                  <Ionicons name="cloud-upload-outline" size={20} color={colors.navy700} />
                  <Text style={styles.pendingTitle}>Pendientes de sincronizar ({pending.length})</Text>
                </View>
                {pending.map((p) => (
                  <View key={p.localId} style={styles.pendingItem}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.description}>{p.label}</Text>
                      {p.amount != null && <Money value={p.amount} />}
                      {p.error ? <Text style={styles.pendingError}>Rechazado: {p.error}</Text> : null}
                    </View>
                    {p.error ? <Button title="Descartar" variant="danger" small onPress={() => discard(p.localId)} /> : null}
                  </View>
                ))}
                <Button title="Sincronizar ahora" icon="sync" variant="ghost" small loading={syncing} onPress={sync} />
              </View>
            )}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total del mes</Text>
              <Text style={styles.total}>{clp(total)}</Text>
            </View>
            <Button title="Nuevo gasto" icon="add-circle" onPress={() => navigation.navigate("ExpenseForm")} />
          </View>
        }
        ListEmptyComponent={<EmptyState title="Sin gastos este mes" text="Registra lo que comes para controlar tu beca." />}
        renderItem={({ item }) => (
          // El área tocable (editar) y el botón Eliminar son hermanos: así cada uno es accesible por separado.
          <View style={styles.item}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.description}, ${clp(item.amount)}. Tocar para editar`}
              onPress={() => navigation.navigate("ExpenseForm", { id: item.id })}
              style={({ pressed }) => [styles.itemMain, pressed && { opacity: 0.7 }]}
            >
              <View style={styles.date}>
                <Text style={styles.dateText}>{shortDate(item.spent_on)}</Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.description} numberOfLines={2}>
                  {item.description}
                </Text>
                <Money value={item.amount} />
              </View>
            </Pressable>
            <Button
              title="Eliminar"
              icon="trash-outline"
              variant="danger"
              small
              accessibilityLabel={`Eliminar ${item.description}`}
              onPress={() => confirmDelete(item)}
            />
          </View>
        )}
      />
    </ListScreen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  header: { gap: spacing.md, marginBottom: spacing.md },
  totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  totalLabel: { color: colors.muted, fontWeight: "600" },
  total: { fontSize: 24, fontWeight: "800", color: colors.navy800 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  itemMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.md },
  date: {
    backgroundColor: colors.amberSoft,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 6,
    minWidth: 56,
    alignItems: "center",
  },
  dateText: { fontWeight: "700", color: "#8a5300" },
  info: { flex: 1, gap: 2 },
  description: { color: colors.ink, fontWeight: "600" },
  pendingBox: { backgroundColor: colors.navy100, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm },
  pendingHead: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  pendingTitle: { fontWeight: "700", color: colors.navy700 },
  pendingItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  pendingError: { color: colors.danger, fontSize: 12 },
});
