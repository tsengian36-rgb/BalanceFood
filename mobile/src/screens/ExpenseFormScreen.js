import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { expensesApi } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";
import { FormScreen } from "../components/Screen";
import { Banner, Button, ErrorView, Loading, TextField } from "../components/ui";
import { fieldErrorsFrom, isUnreachable, messageFor } from "../lib/errors";
import { daysAgoISO, isoDate } from "../lib/format";
import { validateExpense } from "../lib/validation";
import { useOffline } from "../offline/OfflineContext";
import { colors, spacing } from "../theme";

const QUICK_DATES = [
  { label: "Hoy", days: 0 },
  { label: "Ayer", days: 1 },
  { label: "Anteayer", days: 2 },
];

// Crear (sin id) o editar (con id) un gasto. Al guardar vuelve al listado con un mensaje de confirmación.
export default function ExpenseFormScreen({ route, navigation }) {
  const id = route.params?.id;
  const { refreshUser } = useAuth();
  const offline = useOffline();
  const [form, setForm] = useState({ description: "", amount: "", spent_on: isoDate(new Date()) });
  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: id ? "Editar gasto" : "Nuevo gasto" });
  }, [id, navigation]);

  const load = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const expense = await expensesApi.get(id);
      setForm({ description: expense.description, amount: String(expense.amount), spent_on: expense.spent_on });
    } catch (err) {
      setLoadError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) load();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));

  const submit = async () => {
    setFormError("");
    const found = validateExpense(form, isoDate(new Date()));
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    const payload = { description: form.description.trim(), amount: Number(form.amount), spent_on: form.spent_on };
    try {
      if (id) await expensesApi.update(id, payload);
      else await expensesApi.create(payload);
      refreshUser();
      // popTo vuelve al listado existente (no apila uno nuevo) y le pasa el mensaje de confirmación.
      navigation.popTo("Expenses", { flash: id ? "Gasto actualizado." : "Gasto registrado." }, { merge: true });
    } catch (err) {
      if (!id && isUnreachable(err)) {
        // Sin conexión con la API: el gasto nuevo queda en la cola y se envía solo al reconectar.
        await offline.enqueue(payload, { label: payload.description, amount: payload.amount });
        navigation.popTo(
          "Expenses",
          { flash: "Sin conexión con el servidor: el gasto se guardó y se enviará solo al reconectar." },
          { merge: true },
        );
        return;
      }
      setErrors(fieldErrorsFrom(err));
      setFormError(messageFor(err));
      setSaving(false);
    }
  };

  if (loading) return <Loading label="Cargando gasto…" />;
  if (loadError) return <ErrorView error={loadError} onRetry={load} onBack={() => navigation.goBack()} />;

  return (
    <FormScreen>
      {formError ? <Banner type="danger" text={formError} /> : null}
      <TextField
        label="Descripción"
        value={form.description}
        onChangeText={set("description")}
        error={errors.description}
        placeholder="Almuerzo en el casino"
        maxLength={200}
        testID="expense-description"
      />
      <TextField
        label="Monto (CLP)"
        value={form.amount}
        onChangeText={(v) => set("amount")(v.replace(/[^0-9]/g, ""))}
        error={errors.amount}
        keyboardType="number-pad"
        placeholder="3500"
        testID="expense-amount"
      />
      <TextField
        label="Fecha (AAAA-MM-DD)"
        value={form.spent_on}
        onChangeText={set("spent_on")}
        error={errors.spent_on}
        autoCapitalize="none"
        testID="expense-date"
      />
      <View style={styles.quick}>
        {QUICK_DATES.map((q) => {
          const value = daysAgoISO(q.days);
          const active = form.spent_on === value;
          return (
            <Pressable
              key={q.label}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => set("spent_on")(value)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{q.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Button title={id ? "Guardar cambios" : "Registrar gasto"} icon="checkmark-circle" onPress={submit} loading={saving} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  quick: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg },
  chip: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.navy800, borderColor: colors.navy800 },
  chipText: { fontWeight: "600", color: colors.ink },
  chipTextActive: { color: "#fff" },
});
