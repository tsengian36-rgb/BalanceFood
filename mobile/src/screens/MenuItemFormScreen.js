import { useEffect, useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import { catalogApi } from "../api/endpoints";
import { FormScreen } from "../components/Screen";
import { Banner, Button, TextField } from "../components/ui";
import { fieldErrorsFrom, messageFor } from "../lib/errors";
import { validateMenuItem } from "../lib/validation";
import { colors, spacing } from "../theme";

// Crear o editar un plato de la carta (solo dueño del local o admin; la API lo verifica).
export default function MenuItemFormScreen({ route, navigation }) {
  const { restaurantId, item } = route.params;
  const [form, setForm] = useState({
    name: item?.name || "",
    price: item ? String(item.price) : "",
    category: item?.category || "",
    description: item?.description || "",
    available: item?.available ?? true,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: item ? "Editar plato" : "Nuevo plato" });
  }, [item, navigation]);

  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));

  const submit = async () => {
    setFormError("");
    const found = validateMenuItem(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    const payload = { ...form, name: form.name.trim(), price: Number(form.price), restaurant_id: restaurantId };
    setSaving(true);
    try {
      if (item) await catalogApi.updateMenuItem(item.id, payload);
      else await catalogApi.createMenuItem(payload);
      navigation.popTo(
        "MenuManager",
        { restaurantId, flash: item ? "Plato actualizado." : "Plato agregado a la carta." },
        { merge: true },
      );
    } catch (err) {
      setErrors(fieldErrorsFrom(err));
      setFormError(messageFor(err));
      setSaving(false);
    }
  };

  return (
    <FormScreen>
      {formError ? <Banner type="danger" text={formError} /> : null}
      <TextField label="Nombre" value={form.name} onChangeText={set("name")} error={errors.name} maxLength={120} />
      <TextField
        label="Precio (CLP)"
        value={form.price}
        onChangeText={(v) => set("price")(v.replace(/[^0-9]/g, ""))}
        error={errors.price}
        keyboardType="number-pad"
        placeholder="3500"
      />
      <TextField
        label="Categoría"
        value={form.category}
        onChangeText={set("category")}
        error={errors.category}
        hint="Almuerzo, desayuno, snack…"
      />
      <TextField
        label="Descripción"
        value={form.description}
        onChangeText={set("description")}
        error={errors.description}
        multiline
      />
      <View style={styles.switchRow}>
        <Text style={styles.label}>Disponible hoy</Text>
        <Switch
          accessibilityLabel="Disponible hoy"
          value={form.available}
          onValueChange={set("available")}
          trackColor={{ true: colors.success, false: colors.line }}
        />
      </View>
      <Button title={item ? "Guardar cambios" : "Agregar plato"} icon="checkmark-circle" onPress={submit} loading={saving} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  switchRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.lg },
  label: { fontWeight: "600", color: colors.ink },
});
