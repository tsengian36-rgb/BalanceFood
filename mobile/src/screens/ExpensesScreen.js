import { useEffect, useState } from "react";
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { expensesApi } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";
import { ListScreen } from "../components/Screen";
import { Banner, Button, EmptyState, ErrorView, Loading, Money } from "../components/ui";
import { useApi } from "../hooks/useApi";
import { messageFor } from "../lib/errors";
import { clp, isoDate, shortDate } from "../lib/format";
import { colors, radius, spacing } from "../theme";

// Listado de gastos del mes; se recarga solo al volver del formulario (useApi usa el foco de la pantalla).
export default function ExpensesScreen({ navigation, route }) {
  const { refreshUser } = useAuth();
  const month = isoDate(new Date()).slice(0, 7);
  const { data, setData, error, loading, refreshing, refresh, reload } = useApi(() => expensesApi.list({ month }), [month]);
  const [notice, setNotice] = useState(null);
  const flash = route.params?.flash;

  // Mensaje de confirmación que envía el formulario al guardar: se muestra una vez y se limpia.
  useEffect(() => {
    if (!flash) return;
    setNotice({ type: "success", text: flash });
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
            {notice ? <Banner type={notice.type} text={notice.text} /> : null}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total del mes</Text>
              <Text style={styles.total}>{clp(total)}</Text>
            </View>
            <Button title="+ Nuevo gasto" onPress={() => navigation.navigate("ExpenseForm")} />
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
            <Button title="Eliminar" variant="danger" small onPress={() => confirmDelete(item)} />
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
  date: { backgroundColor: colors.amberSoft, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 6, minWidth: 56, alignItems: "center" },
  dateText: { fontWeight: "700", color: "#8a5300" },
  info: { flex: 1, gap: 2 },
  description: { color: colors.ink, fontWeight: "600" },
});
