import { useState } from "react";
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { catalogApi } from "../api/endpoints";
import { ListScreen } from "../components/Screen";
import { Banner, EmptyState, ErrorView, Loading, Money, Tag } from "../components/ui";
import { useApi } from "../hooks/useApi";
import { useCurrentLocation } from "../hooks/useCurrentLocation";
import { formatDistance } from "../lib/format";
import { colors, radius, spacing } from "../theme";

export default function RestaurantsScreen({ navigation }) {
  const [campusId, setCampusId] = useState(null);
  const location = useCurrentLocation();
  const campuses = useApi(() => catalogApi.campuses(), []);
  const restaurants = useApi(
    () => catalogApi.restaurants({ campus_id: campusId, lat: location.coords?.lat, lng: location.coords?.lng }),
    [campusId, location.coords]
  );

  const toggleNearby = () => (location.coords ? location.clear() : location.locate());

  const header = (
    <View style={styles.header}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip label={location.status === "locating" ? "Ubicando…" : "📍 Cerca de mí"} active={!!location.coords} onPress={toggleNearby} />
        <Chip label="Todos" active={campusId === null} onPress={() => setCampusId(null)} />
        {(campuses.data || []).map((c) => (
          <Chip key={c.id} label={c.name} active={campusId === c.id} onPress={() => setCampusId(c.id)} />
        ))}
      </ScrollView>
      {location.status === "denied" && (
        <Banner type="warning" text="Sin permiso de ubicación. Actívalo en Ajustes para ver los locales más cercanos." />
      )}
      {location.status === "error" && <Banner type="warning" text="No pudimos obtener tu ubicación. Revisa que el GPS esté activo." />}
      {location.coords && <Text style={styles.hint}>Ordenados por distancia desde tu ubicación.</Text>}
    </View>
  );

  if (restaurants.loading) return <Loading label="Cargando locales…" />;
  if (restaurants.error && !restaurants.data) return <ErrorView error={restaurants.error} onRetry={restaurants.reload} />;

  return (
    <ListScreen>
      <FlatList
        data={restaurants.data}
        keyExtractor={(r) => String(r.id)}
        ListHeaderComponent={header}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={restaurants.refreshing} onRefresh={restaurants.refresh} />}
        ListEmptyComponent={<EmptyState title="No hay locales" text="Prueba con otro campus." />}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${item.name}, ${item.campus.name}`}
            onPress={() => navigation.navigate("RestaurantDetail", { id: item.id, name: item.name })}
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
          >
            <View style={styles.cardTop}>
              <Tag text={item.category || "Local"} />
              {item.distance_km != null && <Text style={styles.distance}>{formatDistance(item.distance_km)}</Text>}
            </View>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>{item.campus.name}</Text>
            <View style={styles.cardBottom}>
              {item.cheapest_price ? (
                <Text style={styles.meta}>
                  Desde <Money value={item.cheapest_price} />
                </Text>
              ) : (
                <Text style={styles.meta}>Sin carta publicada</Text>
              )}
              <Text style={styles.link}>Ver carta ›</Text>
            </View>
          </Pressable>
        )}
      />
    </ListScreen>
  );
}

function Chip({ label, active, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  header: { marginBottom: spacing.sm },
  chips: { gap: spacing.sm, paddingBottom: spacing.md },
  chip: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  chipActive: { backgroundColor: colors.navy800, borderColor: colors.navy800 },
  chipText: { fontWeight: "600", color: colors.ink },
  chipTextActive: { color: "#fff" },
  hint: { color: colors.muted, marginBottom: spacing.sm },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: spacing.lg, marginBottom: spacing.md, gap: 4 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  distance: { fontWeight: "700", color: colors.amberDark },
  name: { fontSize: 18, fontWeight: "700", color: colors.ink },
  meta: { color: colors.muted },
  cardBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: spacing.sm },
  link: { color: colors.primary, fontWeight: "700" },
});
