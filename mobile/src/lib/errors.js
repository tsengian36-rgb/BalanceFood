// Mensajes para la persona usuaria según el código HTTP. Nunca se muestran trazas ni JSON crudo.
export function messageFor(error) {
  if (!error) return "";
  if (error.code === "config") return error.message;
  switch (error.status) {
    case 0:
      return "No pudimos conectar con el servidor. Revisa tu conexión a internet.";
    case 401:
      return error.message || "Tu sesión expiró. Vuelve a ingresar.";
    case 403:
      return "No tienes permisos para realizar esta acción.";
    case 404:
      return "No encontramos lo que buscabas. Puede que haya sido eliminado.";
    case 422:
      return error.message || "Revisa los datos ingresados.";
    case 429:
      return "Demasiados intentos. Espera un minuto e inténtalo de nuevo.";
    default:
      if (error.status >= 500) return "El servidor tuvo un problema. Inténtalo más tarde.";
      return error.message || "Ocurrió un error inesperado.";
  }
}

// { price: ["debe ser mayor que 0"] } -> { price: "debe ser mayor que 0" }
export function fieldErrorsFrom(error) {
  if (error?.status !== 422 || !error.details) return {};
  return Object.fromEntries(Object.entries(error.details).map(([k, v]) => [k, [].concat(v).join(", ")]));
}

// Errores en que tiene sentido ofrecer "Reintentar".
export function isRetryable(error) {
  return error?.status === 0 || error?.status >= 500 || error?.status === 429;
}
