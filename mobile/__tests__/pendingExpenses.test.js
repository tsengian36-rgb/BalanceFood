import AsyncStorage from "@react-native-async-storage/async-storage";
import { enqueueExpense, listPending, syncPending } from "../src/offline/pendingExpenses";

const offlineError = Object.assign(new Error("Sin conexión"), { status: 0 });
const invalidError = Object.assign(new Error("Revisa los datos ingresados"), { status: 422 });
const gatewayError = Object.assign(new Error("Bad Gateway"), { status: 502 });

describe("cola de gastos sin conexión", () => {
  beforeEach(() => AsyncStorage.clear());

  it("guarda el gasto tal como se enviaría a la API", async () => {
    await enqueueExpense({ menu_item_id: 7, spent_on: "2026-12-02" }, { label: "Cazuela — Casino", amount: 3600 });
    const [item] = await listPending();
    expect(item.payload).toEqual({ menu_item_id: 7, spent_on: "2026-12-02" });
    expect(item.label).toBe("Cazuela — Casino");
    expect(item.amount).toBe(3600);
  });

  it("al volver la conexión envía la cola en orden y la vacía", async () => {
    await enqueueExpense({ description: "Café", amount: 1000, spent_on: "2026-12-01" });
    await enqueueExpense({ description: "Almuerzo", amount: 3500, spent_on: "2026-12-02" });
    const create = jest.fn().mockResolvedValue({});

    const result = await syncPending({ create });

    expect(create.mock.calls.map(([p]) => p.description)).toEqual(["Café", "Almuerzo"]);
    expect(result).toEqual({ synced: 2, rejected: 0, offline: false, pending: 0 });
    expect(await listPending()).toEqual([]);
  });

  it("si sigue sin conexión se detiene y conserva los pendientes", async () => {
    await enqueueExpense({ description: "A", amount: 1, spent_on: "2026-12-01" });
    await enqueueExpense({ description: "B", amount: 2, spent_on: "2026-12-01" });
    const create = jest.fn().mockRejectedValue(offlineError);

    const result = await syncPending({ create });

    expect(create).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({ synced: 0, offline: true, pending: 2 });
  });

  it("si la API rechaza un gasto (422) lo marca con el motivo y sigue con los demás", async () => {
    await enqueueExpense({ description: "Malo", amount: 0, spent_on: "2026-12-01" });
    await enqueueExpense({ description: "Bueno", amount: 2000, spent_on: "2026-12-01" });
    const create = jest.fn().mockRejectedValueOnce(invalidError).mockResolvedValueOnce({});

    const result = await syncPending({ create });

    expect(result).toMatchObject({ synced: 1, rejected: 1, pending: 1 });
    const [left] = await listPending();
    expect(left.payload.description).toBe("Malo");
    expect(left.error).toBe("Revisa los datos ingresados");
  });

  it("si el servidor está caído o reiniciándose (502) conserva los gastos para reintentar, sin marcarlos como rechazados", async () => {
    await enqueueExpense({ description: "Almuerzo", amount: 3500, spent_on: "2026-12-02" });
    const create = jest.fn().mockRejectedValue(gatewayError);

    const result = await syncPending({ create });

    expect(result).toMatchObject({ synced: 0, rejected: 0, offline: true, pending: 1 });
    const [left] = await listPending();
    expect(left.error).toBeFalsy();
  });
});
