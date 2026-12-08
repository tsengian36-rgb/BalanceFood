import { useMemo, useState } from "react";
import { Alert, Linking, Platform, RefreshControl, SectionList, StyleSheet, Text, View } from "react-native";
import { catalogApi, expensesApi } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";
import { ListScreen } from "../components/Screen";
import { Banner, Button, ErrorView, Loading, Money, StaleBanner, Tag } from "../components/ui";
import { useOffline } from "../offline/OfflineContext";
import { useApi } from "../hooks/useApi";
import { messageFor } from "../lib/errors";
import { clp, isoDate } from "../lib/format";
import { colors, radius, spacing } from "../theme";

export default function RestaurantDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { user, refreshUser } = useAuth();
  const {
    data: restaurant,
    error,
    stale,
    loading,
    refreshing,
    refresh,
    reload,
  } = useApi(() => catalogApi.restaurant(id), [id], {
    cacheKey: `restaurant:${id}`,
  });
  const offline = useOffline();
  const [savingId, setSavingId] = useState(null);
  const [notice, setNotice] = useState(null);

  const sections = useMemo(() => {
    const groups = {};
    (restaurant?.menu_items || []).forEach((item) => {
      (groups[item.category || "Otros"] ||= []).push(item);
    });
    return Object.keys(groups)
      .sort((a, b) => a.localeCompare(b, "es"))
      .map((title) => ({ title, data: groups[title] }));
  }, [restaurant]);

  // Paso "crear" del flujo: confirmación -> POST /expenses -> aviso de éxito.
  const confirmConsumption = (item) => {
    Alert.alert("Registrar consumo", `¿Registrar ${item.name} por ${clp(item.price)} en tus gastos de hoy?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Registrar", onPress: () => registerConsumption(item) },
    ]);
  };

  const registerConsumption = async (item) => {
    setSavingId(item.id);
    setNotice(null);
    const payload = { menu_item_id: item.id, spent_on: isoDate(new Date()) };
    try {
      await expensesApi.create(payload);
      await refreshUser();
      setNotice({ type: "success", text: `Listo: ${item.name} quedó registrado en tus gastos.` });
    } catch (err) {
      if (err?.status === 0 && err.code !== "config") {
        // Sin conexión: se guarda en la cola y se envía a la API cuando vuelva internet.
        await offline.enqueue(payload, { label: `${item.name} — ${restaurant.name}`, amount: item.price });
        setNotice({ type: "info", text: `Sin conexión: ${item.name} se registrará automáticamente al recuperar internet.` });
      } else {
        setNotice({ type: "danger", text: messageFor(err) });
      }
    } finally {
      setSavingId(null);
    }
  };

  const openMaps = () => {
    const { latitude: lat, longitude: lng, name } = restaurant;
    const label = encodeURIComponent(name);
    const url = Platform.select({
      ios: `maps:0,0?q=${label}&ll=${lat},${lng}`,
      default: `geo:${lat},${lng}?q=${lat},${lng}(${label})`,
    });
    Linking.openURL(url).catch(() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`));
  };

  if (loading) return <Loading label="Cargando carta…" />;
  if (error && !restaurant) return <ErrorView error={error} onRetry={reload} onBack={() => navigation.goBack()} />;

  const isStudent = user?.role === "student";

  const header = (
    <View style={styles.header}>
      <Text style={styles.title}>{restaurant.name}</Text>
      <Text style={styles.meta}>
        {[restaurant.category, restaurant.campus.name, restaurant.address].filter(Boolean).join(" · ")}
      </Text>
      {restaurant.description ? <Text style={styles.description}>{restaurant.description}</Text> : null}
      <View style={styles.headerActions}>
        {restaurant.latitude != null && (
          <Button title="Cómo llegar" icon="map-outline" variant="ghost" small onPress={openMaps} />
        )}
        {restaurant.permissions.manage_menu && (
          <Button
            title="Administrar carta"
            icon="create-outline"
            small
            onPress={() => navigation.navigate("MenuManager", { restaurantId: restaurant.id, name: restaurant.name })}
          />
        )}
      </View>
      <StaleBanner savedAt={stale} />
      {isStudent && (
        <View style={styles.callout}>
          <Text>
            Tu saldo del mes: <Text style={styles.bold}>{clp(user.balance)}</Text>
          </Text>
        </View>
      )}
      {notice && (
        <View>
          <Banner type={notice.type} text={notice.text} />
          {notice.type !== "danger" && (
            <Button
              title="Ver mis gastos"
              icon="receipt-outline"
              variant="ghost"
              small
              onPress={() => navigation.navigate("ExpensesTab", { screen: "Expenses" })}
            />
          )}
        </View>
      )}
      {sections.length === 0 && <Text style={styles.meta}>Este local aún no publica su carta.</Text>}
    </View>
  );

  return (
    <ListScreen>
      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={header}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => <Text style={styles.section}>{section.title}</Text>}
        renderItem={({ item }) => {
          const overBudget = isStudent && item.price > (user.balance ?? 0);
          return (
            <View style={[styles.item, !item.available && styles.unavailable]}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                {item.description ? <Text style={styles.meta}>{item.description}</Text> : null}
                {!item.available && <Tag text="No disponible hoy" />}
                {overBudget && <Tag text="Supera tu saldo" tone="warning" />}
              </View>
              <View style={styles.itemSide}>
                <Money value={item.price} style={styles.price} />
                {isStudent && (
                  <Button
                    title="Lo comí"
                    variant="accent"
                    small
                    accessibilityLabel={`Registrar consumo de ${item.name}`}
                    disabled={!item.available}
                    loading={savingId === item.id}
                    onPress={() => confirmConsumption(item)}
                  />
                )}
              </View>
            </View>
          );
        }}
      />
    </ListScreen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  header: { gap: spacing.sm, marginBottom: spacing.sm },
  title: { fontSize: 24, fontWeight: "800", color: colors.navy800 },
  meta: { color: colors.muted },
  description: { color: colors.ink, fontSize: 15 },
  headerActions: { flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" },
  callout: {
    backgroundColor: colors.amberSoft,
    borderLeftWidth: 4,
    borderLeftColor: colors.amber,
    padding: spacing.md,
    borderRadius: radius.sm,
  },
  bold: { fontWeight: "800" },
  section: { fontSize: 17, fontWeight: "700", color: colors.ink, marginTop: spacing.lg, marginBottom: spacing.sm },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  unavailable: { opacity: 0.6 },
  itemInfo: { flex: 1, gap: 4 },
  itemName: { fontWeight: "700", fontSize: 16, color: colors.ink },
  itemSide: { alignItems: "flex-end", gap: spacing.sm },
  price: { fontSize: 16 },
});
