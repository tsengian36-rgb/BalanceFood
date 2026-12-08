import { useEffect } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { budgetApi } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";
import { ListScreen } from "../components/Screen";
import { Banner, Card, ErrorView, Loading, Money, StaleBanner, StatusPill } from "../components/ui";
import { useApi } from "../hooks/useApi";
import { clp, shortDate } from "../lib/format";
import { useOffline } from "../offline/OfflineContext";
import { colors, radius, spacing } from "../theme";

// Inicio del estudiante: el resumen lo calcula la API (/summary); la app solo lo muestra.
export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { pending, lastResult } = useOffline();
  const {
    data: s,
    error,
    stale,
    loading,
    refreshing,
    refresh,
    reload,
  } = useApi(() => budgetApi.summary(), [], {
    cacheKey: "summary",
  });

  // Tras sincronizar gastos hechos sin conexión, el resumen se vuelve a pedir a la API.
  useEffect(() => {
    if (lastResult?.synced > 0) reload();
  }, [lastResult]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <Loading label="Calculando tu mes…" />;
  if (error && !s) return <ErrorView error={error} onRetry={reload} />;

  const pct = s.monthly_allowance > 0 ? Math.min(100, Math.round((s.spent / s.monthly_allowance) * 100)) : 0;
  const actions = [
    { icon: "sparkles", label: "¿Qué como hoy?", onPress: () => navigation.navigate("Recommendations") },
    {
      icon: "navigate",
      label: "Locales cerca",
      onPress: () => navigation.navigate("CatalogTab", { screen: "Restaurants", params: { nearby: true } }),
    },
    {
      icon: "add-circle",
      label: "Registrar gasto",
      onPress: () => navigation.navigate("ExpensesTab", { screen: "ExpenseForm", initial: false }),
    },
  ];

  return (
    <ListScreen>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      >
        <Text style={styles.greeting}>Hola, {user.name.split(" ")[0]}</Text>
        <StaleBanner savedAt={stale} />
        {pending.length > 0 && (
          <Banner type="info" icon="sync" text={`${pending.length} gasto(s) se enviarán cuando vuelva la conexión.`} />
        )}
        {!stale && <Banner type={s.alert.level} text={s.alert.message} />}

        <View style={styles.hero} accessible accessibilityLabel={`Saldo disponible ${clp(s.balance)}`}>
          <View style={styles.heroTop}>
            <Text style={styles.heroLabel}>SALDO DISPONIBLE</Text>
            <Ionicons name="wallet-outline" size={20} color="#c7d2ea" />
          </View>
          <Text style={[styles.heroValue, s.balance < 0 && { color: "#ffb4ab" }]}>{clp(s.balance)}</Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${pct}%` }, pct >= 90 && { backgroundColor: "#e05a4f" }]} />
          </View>
          <Text style={styles.heroHint}>
            Gastaste {clp(s.spent)} de {clp(s.monthly_allowance)} ({pct}%)
          </Text>
        </View>

        <View style={styles.actions}>
          {actions.map((a) => (
            <Pressable
              key={a.label}
              accessibilityRole="button"
              accessibilityLabel={a.label}
              onPress={a.onPress}
              style={({ pressed }) => [styles.action, pressed && { opacity: 0.8 }]}
            >
              <View style={styles.actionIcon}>
                <Ionicons name={a.icon} size={22} color={colors.navy900} />
              </View>
              <Text style={styles.actionText}>{a.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.row}>
          <Card style={styles.stat}>
            <Text style={styles.statLabel}>HOY PUEDES GASTAR</Text>
            <Money value={s.daily_budget} style={styles.statValue} />
            <StatusPill status={s.status} />
          </Card>
          <Card style={styles.stat}>
            <Text style={styles.statLabel}>DÍAS HÁBILES</Text>
            <Text style={styles.statValue}>{s.remaining_business_days}</Text>
            <Text style={styles.muted}>restantes este mes</Text>
          </Card>
        </View>

        <Card>
          <View style={styles.cardTitle}>
            <Ionicons name="calendar-outline" size={18} color={colors.navy700} />
            <Text style={styles.statLabel}>PROYECCIÓN A FIN DE MES</Text>
          </View>
          <Money
            value={s.projected_end_balance}
            style={[styles.statValue, s.projected_end_balance < 0 && { color: colors.danger }]}
          />
          <Text style={styles.muted}>
            {s.runs_out_on
              ? `Al ritmo actual se agotaría el ${shortDate(s.runs_out_on)}`
              : `Gasto promedio por día hábil: ${clp(s.average_daily_spend)}`}
          </Text>
        </Card>

        {s.last_days?.length > 0 && <WeekChart days={s.last_days} />}
      </ScrollView>
    </ListScreen>
  );
}

// Gráfico de barras simple de los últimos 7 días (datos entregados por la API).
function WeekChart({ days }) {
  const max = Math.max(1, ...days.map((d) => d.total));
  return (
    <Card>
      <View style={styles.cardTitle}>
        <Ionicons name="time-outline" size={18} color={colors.navy700} />
        <Text style={styles.statLabel}>ÚLTIMOS 7 DÍAS</Text>
      </View>
      <View
        style={styles.chart}
        accessible
        accessibilityLabel={days.map((d) => `${shortDate(d.date)}: ${clp(d.total)}`).join(", ")}
      >
        {days.map((d) => (
          <View key={d.date} style={styles.barCol}>
            <View
              style={[
                styles.bar,
                { height: `${Math.max(3, Math.round((d.total / max) * 100))}%` },
                d.total === 0 && styles.barEmpty,
              ]}
            />
            <Text style={styles.barLabel}>{shortDate(d.date).split(" ")[0]}</Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  greeting: { fontSize: 26, fontWeight: "800", color: colors.navy800, marginBottom: spacing.md },
  hero: {
    backgroundColor: colors.navy800,
    borderRadius: radius.lg,
    padding: spacing.xl,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  heroLabel: { color: "#c7d2ea", fontWeight: "700", fontSize: 12, letterSpacing: 0.5 },
  heroValue: { color: "#fff", fontSize: 38, fontWeight: "800" },
  heroHint: { color: "#c7d2ea" },
  track: { height: 10, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.18)", overflow: "hidden" },
  fill: { height: "100%", borderRadius: 999, backgroundColor: "#3aa57c" },
  actions: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.md },
  action: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: spacing.md,
    alignItems: "center",
    gap: spacing.xs,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.amber,
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: { fontWeight: "600", color: colors.ink, fontSize: 12, textAlign: "center" },
  row: { flexDirection: "row", gap: spacing.md },
  stat: { flex: 1, gap: spacing.xs },
  statLabel: { color: colors.muted, fontWeight: "700", fontSize: 12, letterSpacing: 0.5 },
  statValue: { fontSize: 24, fontWeight: "800", color: colors.navy800 },
  muted: { color: colors.muted },
  cardTitle: { flexDirection: "row", alignItems: "center", gap: spacing.xs, marginBottom: spacing.xs },
  chart: { flexDirection: "row", alignItems: "flex-end", height: 120, gap: spacing.sm, marginTop: spacing.sm },
  barCol: { flex: 1, height: "100%", alignItems: "center", justifyContent: "flex-end", gap: 4 },
  bar: { width: "70%", borderRadius: 6, backgroundColor: colors.amber },
  barEmpty: { backgroundColor: colors.line },
  barLabel: { fontSize: 11, color: colors.muted },
});
