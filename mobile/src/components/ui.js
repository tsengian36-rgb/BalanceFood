import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { isRetryable, isUnreachable, messageFor } from "../lib/errors";
import { clp, STATUS_LABELS } from "../lib/format";
import { colors, radius, spacing } from "../theme";

const BUTTON_TEXT_COLOR = { primary: "#fff", accent: colors.navy900, danger: colors.danger, ghost: colors.ink };

export function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  small = false,
  icon,
  accessibilityLabel,
}) {
  const isDisabled = disabled || loading;
  const textColor = BUTTON_TEXT_COLOR[variant] || "#fff";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        small && styles.buttonSmall,
        styles[`button_${variant}`],
        pressed && styles.buttonPressed,
        isDisabled && styles.buttonDisabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === "ghost" ? colors.primary : textColor} />
      ) : (
        <View style={styles.buttonContent}>
          {icon ? <Ionicons name={icon} size={small ? 16 : 20} color={textColor} /> : null}
          <Text style={[styles.buttonText, small && styles.buttonTextSmall, styles[`buttonText_${variant}`]]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

// Campo de texto con etiqueta y mensaje de error (422) debajo.
export function TextField({ label, error, hint, style, ...inputProps }) {
  return (
    <View style={[styles.field, style]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={[styles.input, error && styles.inputError]}
        {...inputProps}
      />
      {error ? (
        <Text style={styles.fieldError} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

export function Loading({ label = "Cargando…" }) {
  return (
    <View style={styles.center} accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

// Error de carga: mensaje claro + "Reintentar" (sin conexión) o "Volver" (403/404).
export function ErrorView({ error, onRetry, onBack, action }) {
  return (
    <View style={styles.center} accessibilityRole="alert">
      <Ionicons
        name={
          error?.code === "config"
            ? "server-outline"
            : isUnreachable(error)
              ? "cloud-offline"
              : error?.status === 403
                ? "lock-closed"
                : "alert-circle"
        }
        size={48}
        color={error?.status === 403 ? colors.danger : colors.navy700}
      />
      <Text style={styles.errorText}>{messageFor(error)}</Text>
      {onRetry && isRetryable(error) && <Button title="Reintentar" onPress={onRetry} />}
      {onBack && !isRetryable(error) && <Button title="Volver" variant="ghost" onPress={onBack} />}
      {action}
    </View>
  );
}

export function EmptyState({ title, text }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>{title}</Text>
      {text ? <Text style={styles.muted}>{text}</Text> : null}
    </View>
  );
}

const BANNER = {
  success: [colors.successBg, colors.success, "checkmark-circle"],
  ok: [colors.successBg, colors.success, "checkmark-circle"],
  warning: [colors.warningBg, colors.warning, "alert-circle"],
  danger: [colors.dangerBg, colors.danger, "alert-circle"],
  info: [colors.navy100, colors.navy700, "cloud-offline"],
};

export function Banner({ type = "success", text, icon }) {
  if (!text) return null;
  const [bg, fg, defaultIcon] = BANNER[type] || BANNER.success;
  return (
    <View style={[styles.banner, { backgroundColor: bg }]} accessibilityRole="alert">
      <Ionicons name={icon || defaultIcon} size={18} color={fg} />
      <Text style={{ color: fg, fontWeight: "600", flex: 1 }}>{text}</Text>
    </View>
  );
}

// Aviso de que se están mostrando datos guardados porque no hay conexión.
export function StaleBanner({ savedAt }) {
  if (!savedAt) return null;
  const d = new Date(savedAt);
  const pad = (n) => String(n).padStart(2, "0");
  const when = `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return <Banner type="info" text={`Sin conexión: mostrando datos guardados el ${when}.`} />;
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Money({ value, style }) {
  return <Text style={[styles.money, style]}>{clp(value)}</Text>;
}

const PILL = {
  critico: [colors.dangerBg, colors.danger],
  medio: [colors.warningBg, colors.warning],
  holgado: [colors.successBg, colors.success],
};

export function StatusPill({ status }) {
  const [bg, fg] = PILL[status] || PILL.medio;
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Text style={{ color: fg, fontWeight: "700", fontSize: 12 }}>{STATUS_LABELS[status] || status}</Text>
    </View>
  );
}

export function Tag({ text, tone = "default" }) {
  return (
    <View style={[styles.tag, tone === "warning" && { backgroundColor: colors.warningBg }]}>
      <Text style={[styles.tagText, tone === "warning" && { color: colors.warning }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonSmall: { minHeight: 36, paddingHorizontal: spacing.md, borderRadius: radius.sm },
  button_primary: { backgroundColor: colors.primary },
  button_accent: { backgroundColor: colors.amber },
  button_danger: { backgroundColor: colors.dangerBg, borderWidth: 1, borderColor: "#f3c3bf" },
  button_ghost: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  buttonPressed: { opacity: 0.85 },
  buttonDisabled: { opacity: 0.55 },
  buttonContent: { flexDirection: "row", alignItems: "center", gap: 8 },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  buttonTextSmall: { fontSize: 14 },
  buttonText_accent: { color: colors.navy900 },
  buttonText_danger: { color: colors.danger },
  buttonText_ghost: { color: colors.ink },
  field: { marginBottom: spacing.md },
  label: { fontWeight: "600", color: colors.ink, marginBottom: spacing.xs },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.ink,
  },
  inputError: { borderColor: colors.danger },
  fieldError: { color: colors.danger, marginTop: spacing.xs, fontWeight: "500" },
  hint: { color: colors.muted, marginTop: spacing.xs, fontSize: 13 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl, gap: spacing.md },
  muted: { color: colors.muted, textAlign: "center" },
  errorText: { color: colors.ink, fontSize: 16, textAlign: "center" },
  empty: { alignItems: "center", padding: spacing.xl, gap: spacing.xs },
  emptyTitle: { fontWeight: "700", fontSize: 16, color: colors.ink },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    marginBottom: spacing.md,
  },
  money: { fontWeight: "700", color: colors.primary, fontVariant: ["tabular-nums"] },
  pill: { alignSelf: "flex-start", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  tag: { alignSelf: "flex-start", backgroundColor: colors.navy100, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  tagText: { fontSize: 12, fontWeight: "600", color: colors.navy700 },
});
