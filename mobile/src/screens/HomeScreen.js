import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { budgetApi } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";
import { ListScreen } from "../components/Screen";
import { Banner, Button, Card, ErrorView, Loading, Money, StatusPill } from "../components/ui";
import { useApi } from "../hooks/useApi";
import { clp, shortDate } from "../lib/format";
import { colors, radius, spacing } from "../theme";

// Inicio del estudiante: el resumen lo calcula la API (/summary); la app solo lo muestra.
export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { data: s, error, loading, refreshing, refresh, reload } = useApi(() => budgetApi.summary(), []);

  if (loading) return <Loading label="Calculando tu mes…" />;
  if (error && !s) return <ErrorView error={error} onRetry={reload} />;

  const pct = s.monthly_allowance > 0 ? Math.min(100, Math.round((s.spent / s.monthly_allowance) * 100)) : 0;

  return (
    <ListScreen>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      >
        <Text style={styles.greeting}>Hola, {user.name.split(" ")[0]} 👋</Text>
        <Banner type={s.alert.level} text={s.alert.message} />

        <View style={styles.hero} accessible accessibilityLabel={`Saldo disponible ${clp(s.balance)}`}>
          <Text style={styles.heroLabel}>SALDO DISPONIBLE</Text>
          <Text style={[styles.heroValue, s.balance < 0 && { color: "#ffb4ab" }]}>{clp(s.balance)}</Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${pct}%` }, pct >= 90 && { backgroundColor: "#e05a4f" }]} />
          </View>
          <Text style={styles.heroHint}>
            Gastaste {clp(s.spent)} de {clp(s.monthly_allowance)}
          </Text>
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
            <Text style={styles.muted}>restantes</Text>
          </Card>
        </View>

        <Card>
          <Text style={styles.statLabel}>PROYECCIÓN A FIN DE MES</Text>
          <Money value={s.projected_end_balance} style={[styles.statValue, s.projected_end_balance < 0 && { color: colors.danger }]} />
          <Text style={styles.muted}>
            {s.runs_out_on ? `Al ritmo actual se agotaría el ${shortDate(s.runs_out_on)}` : `Gasto promedio diario: ${clp(s.average_daily_spend)}`}
          </Text>
        </Card>

        <View style={styles.actions}>
          <Button title="Ver locales" variant="accent" onPress={() => navigation.navigate("CatalogTab")} />
          <Button title="Registrar gasto" variant="ghost" onPress={() => navigation.navigate("ExpensesTab", { screen: "ExpenseForm", initial: false })} />
        </View>
      </ScrollView>
    </ListScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  greeting: { fontSize: 24, fontWeight: "800", color: colors.navy800, marginBottom: spacing.md },
  hero: { backgroundColor: colors.navy800, borderRadius: radius.lg, padding: spacing.xl, marginBottom: spacing.md, gap: spacing.sm },
  heroLabel: { color: "#c7d2ea", fontWeight: "700", fontSize: 12, letterSpacing: 0.5 },
  heroValue: { color: "#fff", fontSize: 38, fontWeight: "800" },
  heroHint: { color: "#c7d2ea" },
  track: { height: 10, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.18)", overflow: "hidden" },
  fill: { height: "100%", borderRadius: 999, backgroundColor: "#3aa57c" },
  row: { flexDirection: "row", gap: spacing.md },
  stat: { flex: 1, gap: spacing.xs },
  statLabel: { color: colors.muted, fontWeight: "700", fontSize: 12, letterSpacing: 0.5 },
  statValue: { fontSize: 24, fontWeight: "800", color: colors.navy800 },
  muted: { color: colors.muted },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
});
