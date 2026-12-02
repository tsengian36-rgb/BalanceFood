import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../auth/AuthContext";
import { Loading } from "../components/ui";
import { OfflineProvider } from "../offline/OfflineContext";
import ExpenseFormScreen from "../screens/ExpenseFormScreen";
import ExpensesScreen from "../screens/ExpensesScreen";
import HomeScreen from "../screens/HomeScreen";
import LoginScreen from "../screens/LoginScreen";
import MenuItemFormScreen from "../screens/MenuItemFormScreen";
import MenuManagerScreen from "../screens/MenuManagerScreen";
import MyRestaurantsScreen from "../screens/MyRestaurantsScreen";
import ProfileScreen from "../screens/ProfileScreen";
import RecommendationsScreen from "../screens/RecommendationsScreen";
import RegisterScreen from "../screens/RegisterScreen";
import RestaurantDetailScreen from "../screens/RestaurantDetailScreen";
import RestaurantsScreen from "../screens/RestaurantsScreen";
import ServerSettingsScreen from "../screens/ServerSettingsScreen";
import { colors } from "../theme";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const stackOptions = {
  headerStyle: { backgroundColor: colors.navy900 },
  headerTintColor: "#fff",
  headerTitleStyle: { fontWeight: "700" },
  contentStyle: { backgroundColor: colors.bg },
};

// Pantallas para administrar la carta: las usan comercio y admin desde dos pestañas distintas.
function menuManagementScreens() {
  return (
    <>
      <Stack.Screen
        name="MenuManager"
        component={MenuManagerScreen}
        options={({ route }) => ({ title: route.params?.name || "Carta" })}
      />
      <Stack.Screen name="MenuItemForm" component={MenuItemFormScreen} options={{ title: "Plato" }} />
    </>
  );
}

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: "Mi beca" }} />
      <Stack.Screen name="Recommendations" component={RecommendationsScreen} options={{ title: "¿Qué como hoy?" }} />
    </Stack.Navigator>
  );
}

function CatalogStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="Restaurants" component={RestaurantsScreen} options={{ title: "Locales" }} />
      <Stack.Screen
        name="RestaurantDetail"
        component={RestaurantDetailScreen}
        options={({ route }) => ({ title: route.params?.name || "Local" })}
      />
      {menuManagementScreens()}
    </Stack.Navigator>
  );
}

function ExpensesStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="Expenses" component={ExpensesScreen} options={{ title: "Mis gastos" }} />
      <Stack.Screen name="ExpenseForm" component={ExpenseFormScreen} options={{ title: "Gasto" }} />
    </Stack.Navigator>
  );
}

function MyRestaurantsStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="MyRestaurants" component={MyRestaurantsScreen} options={{ title: "Mis locales" }} />
      {menuManagementScreens()}
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: "Mi cuenta" }} />
      <Stack.Screen name="ServerSettings" component={ServerSettingsScreen} options={{ title: "Servidor" }} />
    </Stack.Navigator>
  );
}

// Pestañas visibles según el rol. Es solo UX: cada acción vuelve a ser autorizada por la API (403).
const TABS_BY_ROLE = {
  student: [
    { name: "HomeTab", component: HomeStack, label: "Inicio", icon: "home" },
    { name: "CatalogTab", component: CatalogStack, label: "Locales", icon: "restaurant" },
    { name: "ExpensesTab", component: ExpensesStack, label: "Gastos", icon: "receipt" },
    { name: "ProfileTab", component: ProfileStack, label: "Cuenta", icon: "person-circle" },
  ],
  merchant: [
    { name: "MyRestaurantsTab", component: MyRestaurantsStack, label: "Mis locales", icon: "storefront" },
    { name: "CatalogTab", component: CatalogStack, label: "Catálogo", icon: "restaurant" },
    { name: "ProfileTab", component: ProfileStack, label: "Cuenta", icon: "person-circle" },
  ],
  admin: [
    { name: "MyRestaurantsTab", component: MyRestaurantsStack, label: "Gestionar", icon: "storefront" },
    { name: "CatalogTab", component: CatalogStack, label: "Catálogo", icon: "restaurant" },
    { name: "ProfileTab", component: ProfileStack, label: "Cuenta", icon: "person-circle" },
  ],
};

function MainTabs({ role }) {
  const tabs = TABS_BY_ROLE[role] || TABS_BY_ROLE.student;
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.amberDark,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontWeight: "600" },
      }}
    >
      {tabs.map((tab) => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          component={tab.component}
          options={{
            title: tab.label,
            tabBarIcon: ({ color, focused, size }) => (
              <Ionicons name={focused ? tab.icon : `${tab.icon}-outline`} size={size} color={color} />
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
}

// Sin sesión: login y registro. Con sesión: pestañas del rol.
// Cuando la API responde 401, AuthContext borra el usuario y este navegador muestra el login.
export default function RootNavigator() {
  const { user, restoring, refreshUser } = useAuth();
  if (restoring) return <Loading label="Abriendo BalanceFood…" />;

  return (
    <Stack.Navigator screenOptions={stackOptions}>
      {user ? (
        <Stack.Screen name="Main" options={{ headerShown: false }}>
          {() => (
            // La cola de gastos sin conexión solo existe con sesión; al sincronizar se refresca el saldo.
            <OfflineProvider onSynced={refreshUser}>
              <MainTabs role={user.role} />
            </OfflineProvider>
          )}
        </Stack.Screen>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ title: "Crear cuenta" }} />
          <Stack.Screen name="ServerSettings" component={ServerSettingsScreen} options={{ title: "Servidor" }} />
        </>
      )}
    </Stack.Navigator>
  );
}
