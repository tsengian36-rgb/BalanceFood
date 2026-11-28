import { fireEvent, render, screen } from "@testing-library/react-native";
import { ErrorView } from "../src/components/ui";

describe("<ErrorView />", () => {
  it("sin conexión ofrece Reintentar", async () => {
    const onRetry = jest.fn();
    await render(<ErrorView error={{ status: 0 }} onRetry={onRetry} onBack={jest.fn()} />);

    await fireEvent.press(screen.getByRole("button", { name: "Reintentar" }));
    expect(onRetry).toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Volver" })).toBeNull();
  });

  it("con 403 muestra acceso denegado y permite volver, no reintentar", async () => {
    const onBack = jest.fn();
    await render(<ErrorView error={{ status: 403 }} onRetry={jest.fn()} onBack={onBack} />);

    expect(screen.getByText("No tienes permisos para realizar esta acción.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Reintentar" })).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Volver" }));
    expect(onBack).toHaveBeenCalled();
  });
});
