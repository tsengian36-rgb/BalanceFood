import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { catalogApi } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";
import { ListScreen } from "../components/Screen";
import { EmptyState, ErrorView, Loading, Money, StaleBanner, Tag } from "../components/ui";
import { useApi } from "../hooks/useApi";
import { colors, radius, spacing } from "../theme";

// Comercio: sus locales (GET /restaurants/mine). Administrador: todos.
// Crear o eliminar locales se hace en la web; en el teléfono el flujo útil es mantener la carta al día.
export default function MyRestaurantsScreen({ navigation }) {
  const { user } = useAuth();
  const { data, error, stale, loading, refreshing, refresh, reload } = useApi(() => catalogApi.myRestaurants(), [], {
    cacheKey: "my-restaurants",
  });

  if (loading) return <Loading label="Cargando tus locales…" />;
  if (error && !data) return <ErrorView error={error} onRetry={reload} />;

  return (
    <ListScreen>
      <FlatList
        data={data}
        keyExtractor={(r) => String(r.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListHeaderComponent={
          <>
            <StaleBanner savedAt={stale} />
            <Text style={styles.intro}>
              {user.role === "admin"
                ? "Como administrador puedes editar la carta de cualquier local."
                : "Toca un local para actualizar su carta y sus precios."}
            </Text>
          </>
        }
        ListEmptyComponent={<EmptyState title="Aún no tienes locales" text="Crea tu primer local desde la web de BalanceFood." />}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Administrar carta de ${item.name}`}
            onPress={() => navigation.navigate("MenuManager", { restaurantId: item.id, name: item.name })}
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
          >
            <View style={styles.row}>
              <Tag text={item.category || "Local"} />
              <Text style={styles.meta}>{item.campus.name}</Text>
            </View>
            <Text style={styles.name}>{item.name}</Text>
            <View style={styles.row}>
              {item.cheapest_price ? (
                <Text style={styles.meta}>
                  Carta desde <Money value={item.cheapest_price} />
                </Text>
              ) : (
                <Text style={styles.meta}>Sin platos publicados</Text>
              )}
              <Text style={styles.link}>Administrar carta ›</Text>
            </View>
          </Pressable>
        )}
      />
    </ListScreen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  intro: { color: colors.muted, marginBottom: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: 6,
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  name: { fontSize: 18, fontWeight: "700", color: colors.ink },
  meta: { color: colors.muted },
  link: { color: colors.primary, fontWeight: "700" },
});
