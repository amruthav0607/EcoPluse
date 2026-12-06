
import { useEffect, useState } from "react";
import {
  Leaf,
  Mail,
  Lock,
  User,
  LogIn,
  UserPlus,
  LogOut,
  Activity
} from "lucide-react";

import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import AirQuality from "./pages/AirQuality";
import WaterMonitoring from "./pages/WaterMonitoring";
import WeatherMonitoring from "./pages/WeatherMonitoring";
import CarbonMonitoring from "./pages/CarbonMonitoring";
import ForestMonitoring from "./pages/ForestMonitoring";
import WasteManagement from "./pages/WasteManagement";
import SolarMonitoring from "./pages/SolarMonitoring";
import OceanMonitoring from "./pages/OceanMonitoring";
import Sustainability from "./pages/Sustainability";
import AdminPanel from "./pages/AdminPanel";

import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000`;

function LoginPage({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const endpoint =
        mode === "register" ? "/api/register" : "/api/login";

      const payload =
        mode === "register"
          ? { username, email, password }
          : { email, password };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Authentication failed."
        );
      }

      const loggedIn = await onLogin();

      if (!loggedIn) {
        throw new Error("Login session could not be verified.");
      }
    } catch (error) {
      setMessage(error.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/demo-login`, {
        method: "POST",
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Demo login failed.");
      }

      const loggedIn = await onLogin();

      if (!loggedIn) {
        throw new Error("Demo session could not be verified.");
      }
    } catch (error) {
      setMessage(error.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-logo">
            <Leaf size={32} />
          </div>
          <h1>EcoPulse</h1>
          <p>Environmental Monitoring & Sustainability</p>
        </div>

        <div className="login-heading">
          <h2>{mode === "login" ? "Welcome Back" : "Create Account"}</h2>
          <p>
            {mode === "login"
              ? "Sign in to access your environmental dashboard."
              : "Register to start monitoring environmental data."}
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <div className="login-input-group">
              <label>Username</label>
              <div className="login-input-wrap">
                <User size={18} />
                <input
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <div className="login-input-group">
            <label>Email Address</label>
            <div className="login-input-wrap">
              <Mail size={18} />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="login-input-group">
            <label>Password</label>
            <div className="login-input-wrap">
              <Lock size={18} />
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
          </div>

          {message && <div className="login-message">{message}</div>}

          <button className="login-submit" type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign In"
                : "Create Account"}

            {!loading &&
              (mode === "login" ? (
                <LogIn size={18} />
              ) : (
                <UserPlus size={18} />
              ))}
          </button>
        </form>

        <div className="login-switch">
          {mode === "login"
            ? "Don't have an account?"
            : "Already have an account?"}

          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setMessage("");
            }}
          >
            {mode === "login" ? "Register" : "Sign In"}
          </button>
        </div>

        <div className="login-divider">
          <span>OR</span>
        </div>

        <button
          className="demo-login"
          type="button"
          onClick={handleDemoLogin}
          disabled={loading}
        >
          <Activity size={18} />
          Continue with Demo Account
        </button>

        <p className="login-footer">
          EcoPulse · Monitor Today, Sustain Tomorrow
        </p>
      </div>
    </div>
  );
}

function App() {
  const [activeModule, setActiveModule] = useState("Dashboard");
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const themeClasses = {
    Dashboard: "theme-dashboard",
    "Air Quality": "theme-air",
    "Water Monitoring": "theme-water",
    "Weather Monitoring": "theme-weather",
    "Carbon Monitoring": "theme-carbon",
    "Forest Monitoring": "theme-forest",
    "Waste Management": "theme-waste",
    "Solar Monitoring": "theme-solar",
    "Ocean Monitoring": "theme-ocean",
    Sustainability: "theme-sustainability",
    "Admin Panel": "theme-dashboard"
  };

  const loadUser = async () => {
    try {
      const response = await fetch(`${API_URL}/api/me`, {
        credentials: "include"
      });

      if (!response.ok) {
        setUser(null);
        return false;
      }

      const data = await response.json();
      const currentUser = data.user || data;

      setUser(currentUser);
      return true;
    } catch {
      setUser(null);
      return false;
    }
  };

  useEffect(() => {
    const checkSession = async () => {
      await loadUser();
      setCheckingSession(false);
    };

    checkSession();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/api/logout`, {
        method: "POST",
        credentials: "include"
      });
    } catch {
      // Return to login even if the server cannot be reached.
    }

    setUser(null);
    setActiveModule("Dashboard");
  };

  const renderModule = () => {
    if (activeModule === "Admin Panel") {
      if (user?.role !== "admin") {
        setActiveModule("Dashboard");
        return <Dashboard />;
      }

      return <AdminPanel />;
    }

    switch (activeModule) {
      case "Dashboard":
        return <Dashboard />;
      case "Air Quality":
        return <AirQuality />;
      case "Water Monitoring":
        return <WaterMonitoring />;
      case "Weather Monitoring":
        return <WeatherMonitoring />;
      case "Carbon Monitoring":
        return <CarbonMonitoring />;
      case "Forest Monitoring":
        return <ForestMonitoring />;
      case "Waste Management":
        return <WasteManagement />;
      case "Solar Monitoring":
        return <SolarMonitoring />;
      case "Ocean Monitoring":
        return <OceanMonitoring />;
      case "Sustainability":
        return <Sustainability />;
      default:
        return <Dashboard />;
    }
  };

  if (checkingSession) {
    return (
      <div className="login-loading">
        <Leaf size={34} />
        <p>Loading EcoPulse...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage onLogin={loadUser} />;
  }

  return (
    <div
      className={`app-container ${
        themeClasses[activeModule] || "theme-dashboard"
      }`}
    >
      <Sidebar
        activeModule={activeModule}
        onModuleChange={setActiveModule}
        user={user}
      />

      <main className="main-content">
        <header className="main-header">
          <div>
            <h1>{activeModule}</h1>
            <p>Environmental Monitoring & Sustainability</p>
          </div>

          <div className="header-user">
            <span>{user.username || user.email || "EcoPulse User"}</span>

            <button className="logout-button" onClick={handleLogout}>
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </header>

        <section className="module-content">
          {renderModule()}
        </section>
      </main>
    </div>
  );
}

export default App;
