
import {
  LayoutDashboard,
  Wind,
  Droplets,
  CloudSun,
  Factory,
  Trees,
  Recycle,
  Sun,
  Waves,
  Leaf,
  ShieldCheck
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Air Quality", icon: Wind },
  { name: "Water Monitoring", icon: Droplets },
  { name: "Weather Monitoring", icon: CloudSun },
  { name: "Carbon Monitoring", icon: Factory },
  { name: "Forest Monitoring", icon: Trees },
  { name: "Waste Management", icon: Recycle },
  { name: "Solar Monitoring", icon: Sun },
  { name: "Ocean Monitoring", icon: Waves },
  { name: "Sustainability", icon: Leaf }
];

function Sidebar({ activeModule, onModuleChange, user }) {
  const adminMenu = {
    name: "Admin Panel",
    icon: ShieldCheck
  };

  const items =
    user?.role === "admin"
      ? [...menuItems, adminMenu]
      : menuItems;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <Leaf size={27} />
        <h2>EcoPulse</h2>
      </div>

      <p className="sidebar-label">MONITORING MODULES</p>

      <nav className="sidebar-nav">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`sidebar-item ${
                activeModule === item.name ? "active" : ""
              }`}
              onClick={() => onModuleChange(item.name)}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <span>Environmental Monitoring</span>
        <small>EcoPulse v1.0</small>
      </div>
    </aside>
  );
}

export default Sidebar;
