import { fireEvent, render, screen } from "@testing-library/react-native";
import LoginScreen from "../src/screens/LoginScreen";

const mockLogin = jest.fn();
jest.mock("../src/auth/AuthContext", () => ({
  useAuth: () => ({ login: mockLogin, sessionExpired: false }),
}));
// La pantalla relee la URL del servidor al recibir el foco; aquí basta con ejecutarlo una vez.
jest.mock("@react-navigation/native", () => ({
  useFocusEffect: (effect) => require("react").useEffect(effect, []),
}));
jest.mock("react-native-safe-area-context", () => {
  const { View } = require("react-native");
  return { SafeAreaView: View };
});

describe("<LoginScreen />", () => {
  beforeEach(() => mockLogin.mockReset());

  it("muestra errores junto a cada campo y no llama a la API si faltan datos", async () => {
    await render(<LoginScreen navigation={{ navigate: jest.fn() }} />);

    await fireEvent.press(screen.getByRole("button", { name: "Ingresar" }));

    expect(screen.getByText("Ingresa tu correo")).toBeTruthy();
    expect(screen.getByText("Ingresa tu contraseña")).toBeTruthy();
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it("envía el correo sin espacios y la contraseña al iniciar sesión", async () => {
    mockLogin.mockResolvedValue(undefined);
    await render(<LoginScreen navigation={{ navigate: jest.fn() }} />);

    await fireEvent.changeText(screen.getByTestId("login-email"), "  estudiante@balancefood.cl ");
    await fireEvent.changeText(screen.getByTestId("login-password"), "Password123");
    await fireEvent.press(screen.getByRole("button", { name: "Ingresar" }));

    expect(mockLogin).toHaveBeenCalledWith("estudiante@balancefood.cl", "Password123");
  });

  it("muestra un mensaje entendible si las credenciales son incorrectas", async () => {
    mockLogin.mockRejectedValue({ status: 401, message: "Correo o contraseña incorrectos" });
    await render(<LoginScreen navigation={{ navigate: jest.fn() }} />);

    await fireEvent.changeText(screen.getByTestId("login-email"), "a@b.cl");
    await fireEvent.changeText(screen.getByTestId("login-password"), "malaclave");
    await fireEvent.press(screen.getByRole("button", { name: "Ingresar" }));

    expect(await screen.findByText("Correo o contraseña incorrectos")).toBeTruthy();
  });
});

describe("<LoginScreen /> · usuarios de prueba", () => {
  beforeEach(() => mockLogin.mockReset());

  it("al tocar una cuenta de prueba completa correo y contraseña", async () => {
    mockLogin.mockResolvedValue(undefined);
    await render(<LoginScreen navigation={{ navigate: jest.fn() }} />);

    await fireEvent.press(screen.getByRole("button", { name: "Usar la cuenta de prueba Comercio" }));
    await fireEvent.press(screen.getByRole("button", { name: "Ingresar" }));

    expect(mockLogin).toHaveBeenCalledWith("comercio@balancefood.cl", "Password123");
  });
});
