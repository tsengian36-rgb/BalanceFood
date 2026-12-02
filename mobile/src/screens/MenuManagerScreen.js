import { useEffect, useState } from "react";
import { Alert, FlatList, RefreshControl, StyleSheet, Switch, Text, View } from "react-native";
import { catalogApi } from "../api/endpoints";
import { ListScreen } from "../components/Screen";
import { Banner, Button, EmptyState, ErrorView, Loading, Money } from "../components/ui";
import { useApi } from "../hooks/useApi";
import { messageFor } from "../lib/errors";
import { colors, radius, spacing } from "../theme";

// Carta de un local: listar, marcar disponible, editar y eliminar platos.
// Si el local no es del usuario, la API responde 403 y se muestra "Acceso denegado".
export default function MenuManagerScreen({ route, navigation }) {
  const { restaurantId, flash } = route.params;
  const {
    data: restaurant,
    setData,
    error,
    loading,
    refreshing,
    refresh,
    reload,
  } = useApi(() => catalogApi.restaurant(restaurantId), [restaurantId]);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!flash) return;
    setNotice({ type: "success", text: flash });
    navigation.setParams({ flash: undefined });
  }, [flash, navigation]);

  const patchItem = (itemId, changes) =>
    setData((r) => ({ ...r, menu_items: r.menu_items.map((m) => (m.id === itemId ? { ...m, ...changes } : m)) }));

  const toggleAvailable = async (item) => {
    patchItem(item.id, { available: !item.available }); // actualización optimista
    try {
      await catalogApi.updateMenuItem(item.id, { available: !item.available });
    } catch (err) {
      patchItem(item.id, { available: item.available });
      setNotice({ type: "danger", text: messageFor(err) });
    }
  };

  const confirmDelete = (item) => {
    Alert.alert("Eliminar plato", `¿Quitar "${item.name}" de la carta?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          try {
            await catalogApi.deleteMenuItem(item.id);
            setData((r) => ({ ...r, menu_items: r.menu_items.filter((m) => m.id !== item.id) }));
            setNotice({ type: "success", text: "Plato eliminado." });
          } catch (err) {
            setNotice({ type: "danger", text: messageFor(err) });
          }
        },
      },
    ]);
  };

  if (loading) return <Loading label="Cargando carta…" />;
  if (error && !restaurant) return <ErrorView error={error} onRetry={reload} onBack={() => navigation.goBack()} />;
  if (!restaurant.permissions.manage_menu) {
    return <ErrorView error={{ status: 403 }} onBack={() => navigation.goBack()} />;
  }

  return (
    <ListScreen>
      <FlatList
        data={restaurant.menu_items}
        keyExtractor={(m) => String(m.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListHeaderComponent={
          <View style={styles.header}>
            {notice ? <Banner type={notice.type} text={notice.text} /> : null}
            <Text style={styles.meta}>
              {restaurant.campus.name} · {restaurant.menu_items.length} platos
            </Text>
            <Button
              title="Agregar plato"
              icon="add-circle"
              onPress={() => navigation.navigate("MenuItemForm", { restaurantId })}
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState title="La carta está vacía" text="Agrega el primer plato para que los estudiantes lo vean." />
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>{item.category || "Sin categoría"}</Text>
              <Money value={item.price} />
            </View>
            <View style={styles.side}>
              <View style={styles.switchRow}>
                <Text style={styles.small}>{item.available ? "Disponible" : "Agotado"}</Text>
                <Switch
                  accessibilityLabel={`Disponible ${item.name}`}
                  value={item.available}
                  onValueChange={() => toggleAvailable(item)}
                  trackColor={{ true: colors.success, false: colors.line }}
                />
              </View>
              <View style={styles.buttons}>
                <Button
                  title="Editar"
                  icon="create-outline"
                  variant="ghost"
                  small
                  accessibilityLabel={`Editar ${item.name}`}
                  onPress={() => navigation.navigate("MenuItemForm", { restaurantId, item })}
                />
                <Button
                  title="Eliminar"
                  icon="trash-outline"
                  variant="danger"
                  small
                  accessibilityLabel={`Eliminar ${item.name}`}
                  onPress={() => confirmDelete(item)}
                />
              </View>
            </View>
          </View>
        )}
      />
    </ListScreen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  header: { gap: spacing.md, marginBottom: spacing.md },
  meta: { color: colors.muted },
  item: {
    flexDirection: "row",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  info: { flex: 1, gap: 2 },
  name: { fontWeight: "700", fontSize: 16, color: colors.ink },
  side: { alignItems: "flex-end", justifyContent: "space-between", gap: spacing.sm },
  switchRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  small: { fontSize: 12, color: colors.muted },
  buttons: { flexDirection: "row", gap: spacing.xs },
});
