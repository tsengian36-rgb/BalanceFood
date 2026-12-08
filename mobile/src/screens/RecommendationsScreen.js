import { useState } from "react";
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { budgetApi, catalogApi } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";
import { ListScreen } from "../components/Screen";
import { EmptyState, ErrorView, Loading, Money, StaleBanner, StatusPill } from "../components/ui";
import { useApi } from "../hooks/useApi";
import { clp } from "../lib/format";
import { colors, radius, spacing } from "../theme";

// "¿Qué como hoy?": la API divide el saldo del mes por los días hábiles que quedan
// y devuelve los platos disponibles que caben en ese presupuesto, del que mejor lo aprovecha al más barato.
export default function RecommendationsScreen({ navigation }) {
  const { user } = useAuth();
  const [campusId, setCampusId] = useState(null);
  const campuses = useApi(() => catalogApi.campuses(), [], { cacheKey: "campuses" });
  const reco = useApi(() => budgetApi.recommendations({ campus_id: campusId }), [campusId], {
    cacheKey: `recommendations:${campusId ?? "all"}`,
  });

  if (reco.loading) return <Loading label="Buscando qué te alcanza…" />;
  if (reco.error && !reco.data) return <ErrorView error={reco.error} onRetry={reco.reload} />;

  const r = reco.data;
  return (
    <ListScreen>
      <FlatList
        data={r.recommendations}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={reco.refreshing} onRefresh={reco.refresh} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <StaleBanner savedAt={reco.stale} />
            <View style={styles.budget} accessible accessibilityLabel={`Hoy puedes gastar ${clp(r.daily_budget)}`}>
              <Text style={styles.budgetLabel}>HOY PUEDES GASTAR</Text>
              <Text style={styles.budgetValue}>{clp(r.daily_budget)}</Text>
              <View style={styles.row}>
                <StatusPill status={r.status} />
                <Text style={styles.budgetHint}>
                  {clp(user.balance)} ÷ {r.remaining_days} días hábiles
                </Text>
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {[{ id: null, name: "Todos los campus" }, ...(campuses.data || [])].map((c) => {
                const active = campusId === c.id;
                return (
                  <Pressable
                    key={String(c.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setCampusId(c.id)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{c.name}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          <EmptyState title="Nada cabe en tu presupuesto de hoy" text="Prueba otro campus o revisa tu monto mensual en Cuenta." />
        }
        renderItem={({ item, index }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${index + 1}. ${item.name} en ${item.restaurant_name}, ${clp(item.price)}`}
            onPress={() =>
              navigation.navigate("CatalogTab", {
                screen: "RestaurantDetail",
                params: { id: item.restaurant_id, name: item.restaurant_name },
                initial: false,
              })
            }
            style={({ pressed }) => [styles.item, pressed && { opacity: 0.8 }]}
          >
            <View style={[styles.rank, index === 0 && styles.rankFirst]}>
              <Text style={styles.rankText}>{index + 1}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>
                {item.restaurant_name} · {item.campus_name}
              </Text>
            </View>
            <Money value={item.price} />
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
        )}
      />
    </ListScreen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  header: { marginBottom: spacing.sm },
  budget: {
    backgroundColor: colors.navy800,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  budgetLabel: { color: "#c7d2ea", fontWeight: "700", fontSize: 12, letterSpacing: 0.5 },
  budgetValue: { color: "#fff", fontSize: 36, fontWeight: "800" },
  budgetHint: { color: "#c7d2ea" },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  chips: { gap: spacing.sm, paddingBottom: spacing.md },
  chip: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: colors.navy800, borderColor: colors.navy800 },
  chipText: { fontWeight: "600", color: colors.ink },
  chipTextActive: { color: "#fff" },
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
  rank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.amberSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  rankFirst: { backgroundColor: colors.amber },
  rankText: { fontWeight: "800", color: colors.navy900 },
  info: { flex: 1 },
  name: { fontWeight: "700", color: colors.ink, fontSize: 16 },
  meta: { color: colors.muted },
});
