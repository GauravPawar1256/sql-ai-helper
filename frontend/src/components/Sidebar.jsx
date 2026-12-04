
import {
  LayoutDashboard,
  Code,
  Database,
  History,
  Settings,
  Bot,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "SQL Generator", icon: Code },
  { name: "Database Explorer", icon: Database },
  { name: "Query History", icon: History },
  { name: "Settings", icon: Settings },
];

function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="w-64 min-h-screen bg-[#0b1220] border-r border-slate-800 p-5 text-white">

      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="bg-cyan-500 p-2 rounded-lg">
          <Bot size={24} />
        </div>

        <div>
          <h2 className="text-xl font-bold">QueryAI</h2>
          <p className="text-xs text-slate-400">
            Intelligent Database Assistant
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.name;

          return (
            <button
              key={item.name}
              onClick={() => setActivePage(item.name)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                isActive
                  ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/20"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="absolute bottom-5 left-5 text-xs text-slate-500">
        QueryAI v1.0.0
      </div>

    </aside>
  );
}

export default Sidebar;
