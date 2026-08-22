import React, { useState } from 'react';
import {
  LayoutDashboard,
  Briefcase,
  Search,
  Sparkles,
  BarChart3,
  FileCode,
  Users,
  Layers,
  Settings,
  HelpCircle,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, mobileOpen, setMobileOpen }) => {
  const [collapsed, setCollapsed] = useState(false);

  const navSections = [
    {
      title: 'MAIN',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'cases', label: 'Cases', icon: Briefcase },
        { id: 'search', label: 'Legal Search', icon: Search },
        { id: 'smart-review', label: 'Smart Review', icon: Sparkles },
      ]
    },
    {
      title: 'ANALYTICS',
      items: [
        { id: 'compliance', label: 'Compliance View', icon: BarChart3 },
        { id: 'forms', label: 'Legal Forms', icon: FileCode },
      ]
    },
    {
      title: 'MANAGEMENT',
      items: [
        { id: 'team', label: 'Team', icon: Users },
        { id: 'integrations', label: 'Integrations', icon: Layers },
      ]
    },
    {
      title: 'OTHER',
      items: [
        { id: 'settings', label: 'Settings', icon: Settings },
        { id: 'support', label: 'Support Center', icon: HelpCircle },
      ]
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 flex flex-col bg-[#0B0F19] text-slate-300 border-r border-slate-800/80 transition-all duration-300 ease-in-out ${
          collapsed ? 'w-20' : 'w-64'
        } ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/60">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 via-blue-600 to-indigo-400 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            {!collapsed && (
              <span className="font-bold text-lg tracking-tight text-white font-sans whitespace-nowrap">
                LegalInspect
              </span>
            )}
          </div>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex w-7 h-7 rounded-full border border-slate-700/80 bg-slate-800/40 text-slate-400 hover:text-white hover:bg-slate-700/60 items-center justify-center transition-all cursor-pointer"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
          {navSections.map((section, idx) => (
            <div key={idx} className="space-y-1.5">
              {!collapsed && (
                <h3 className="px-3 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  {section.title}
                </h3>
              )}
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      if (mobileOpen) setMobileOpen(false);
                    }}
                    className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-white text-slate-950 font-semibold shadow-md shadow-slate-900/10'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                    }`}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                    {!collapsed && <span>{item.label}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Logout Footer */}
        <div className="p-3 border-t border-slate-800/60">
          <button
            onClick={() => console.log('Logout clicked')}
            className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
            title={collapsed ? "Logout" : undefined}
          >
            <LogOut className="w-4 h-4 shrink-0 text-slate-400" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
