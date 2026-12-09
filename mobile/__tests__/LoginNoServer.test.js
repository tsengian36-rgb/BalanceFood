import { fireEvent, render, screen } from "@testing-library/react-native";
import LoginScreen from "../src/screens/LoginScreen";

// Simula una instalación nueva del APK sin dirección de servidor.
jest.mock("../src/config", () => ({
  getApiUrl: () => "",
  isDemoUrl: () => false,
  saveApiUrl: jest.fn(),
  DEMO_API_URL: "demo://balancefood",
}));
const mockLogin = jest.fn();
jest.mock("../src/auth/AuthContext", () => ({
  useAuth: () => ({ login: mockLogin, sessionExpired: false }),
}));
jest.mock("@react-navigation/native", () => ({
  useFocusEffect: (effect) => require("react").useEffect(effect, []),
}));
jest.mock("react-native-safe-area-context", () => {
  const { View } = require("react-native");
  return { SafeAreaView: View };
});

describe("<LoginScreen /> sin servidor configurado", () => {
  it("lo explica y al tocar Ingresar lleva a configurar el servidor en vez de llamar a la API", async () => {
    const navigate = jest.fn();
    await render(<LoginScreen navigation={{ navigate }} />);

    expect(screen.getByText("Primero conecta la app con la API")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("login-email"), "estudiante@balancefood.cl");
    await fireEvent.changeText(screen.getByTestId("login-password"), "Password123");
    await fireEvent.press(screen.getByRole("button", { name: "Ingresar" }));

    expect(mockLogin).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith("ServerSettings");
  });
});
