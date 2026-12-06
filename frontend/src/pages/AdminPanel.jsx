
import { useEffect, useState } from "react";
import {
  Users,
  LogIn,
  Activity,
  ShieldCheck,
  RefreshCw,
  Trash2
} from "lucide-react";

import "./AdminPanel.css";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  `http://${window.location.hostname}:5000`
).replace(/\/$/, "");

function AdminPanel() {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [loginHistory, setLoginHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadAdminData = async () => {
    setLoading(true);
    setError("");

    try {
      const options = { credentials: "include" };

      const [overviewResponse, usersResponse, historyResponse] =
        await Promise.all([
          fetch(`${API_URL}/api/admin/overview`, options),
          fetch(`${API_URL}/api/admin/users`, options),
          fetch(`${API_URL}/api/admin/login-history`, options)
        ]);

      if (
        !overviewResponse.ok ||
        !usersResponse.ok ||
        !historyResponse.ok
      ) {
        throw new Error("Unable to load admin data. Check admin access.");
      }

      const overviewData = await overviewResponse.json();
      const usersData = await usersResponse.json();
      const historyData = await historyResponse.json();

      setOverview(overviewData);
      setUsers(usersData.users || []);
      setLoginHistory(historyData.history || []);

    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleFreshStart = async () => {
    const confirmed = window.confirm(
      "Are you sure? This will permanently clear all monitoring records and login history. User accounts will remain safe."
    );

    if (!confirmed) return;

    setClearing(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/admin/clear-history`,
        {
          method: "DELETE",
          credentials: "include"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to clear records.");
      }

      setMessage(
        "Fresh start successful! All monitoring and login history has been cleared."
      );

      await loadAdminData();

    } catch (err) {
      setError(err.message || "Unable to clear records.");
    } finally {
      setClearing(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-loading">
        Loading admin dashboard...
      </div>
    );
  }

  if (error && !overview) {
    return (
      <div className="admin-error">
        <p>{error}</p>
        <button onClick={loadAdminData}>
          <RefreshCw size={16} /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="admin-panel">

      <div className="admin-welcome">
        <div>
          <h2>Admin Dashboard</h2>
          <p>Manage registered users and monitor login activity.</p>
        </div>

        <button
          className="admin-refresh"
          onClick={loadAdminData}
          disabled={clearing}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {message && (
        <div className="admin-success-message">
          {message}
        </div>
      )}

      {error && (
        <div className="admin-error">
          {error}
        </div>
      )}

      <div className="admin-stat-grid">

        <div className="admin-stat-card">
          <Users />
          <div>
            <span>Total Users</span>
            <h3>{overview?.total_users ?? 0}</h3>
          </div>
        </div>

        <div className="admin-stat-card">
          <ShieldCheck />
          <div>
            <span>Administrators</span>
            <h3>{overview?.total_admins ?? 0}</h3>
          </div>
        </div>

        <div className="admin-stat-card">
          <LogIn />
          <div>
            <span>Total Logins</span>
            <h3>{overview?.total_logins ?? 0}</h3>
          </div>
        </div>

        <div className="admin-stat-card">
          <Activity />
          <div>
            <span>Monitoring Records</span>
            <h3>{overview?.monitoring_records ?? 0}</h3>
          </div>
        </div>

      </div>

      <div className="admin-section">

        <div className="admin-section-heading">
          <h3>Registered Users</h3>
          <span>{users.length} accounts</span>
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Registered On</th>
              </tr>
            </thead>

            <tbody>
              {users.length > 0 ? (
                users.map((item) => (
                  <tr key={item.id}>
                    <td>#{item.id}</td>
                    <td>{item.username}</td>
                    <td>{item.email}</td>
                    <td>
                      <span className={`admin-role ${item.role}`}>
                        {item.role}
                      </span>
                    </td>
                    <td>{item.created_at || "—"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">No registered users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      <div className="admin-section">

        <div className="admin-section-heading">
          <h3>Login Activity</h3>
          <span>{loginHistory.length} login records</span>
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Login Date & Time</th>
                <th>IP Address</th>
              </tr>
            </thead>

            <tbody>
              {loginHistory.length > 0 ? (
                loginHistory.map((item) => (
                  <tr key={item.id}>
                    <td>{item.username}</td>
                    <td>{item.email}</td>
                    <td>{item.role}</td>
                    <td>{item.login_at}</td>
                    <td>{item.ip_address || "Unavailable"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">No login activity found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      <div className="admin-section fresh-start-section">
        <div>
          <h3>Database Management</h3>
          <p>
            Clear monitoring records and login history to start fresh.
            Registered user accounts will not be deleted.
          </p>
        </div>

        <button
          className="fresh-start-button"
          onClick={handleFreshStart}
          disabled={clearing}
        >
          <Trash2 size={17} />
          {clearing ? "Clearing Records..." : "Fresh Start"}
        </button>
      </div>

    </div>
  );
}

export default AdminPanel;
