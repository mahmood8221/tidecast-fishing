import { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Waves, Clock, Fish, BookOpen,
  ClipboardList, MapPin, Settings, Menu, X, Anchor, Navigation, CloudSun, Moon,
} from 'lucide-react';
import { useLang } from '../../i18n/useLang.js';

const NAV_PATHS = [
  { path: '/',              icon: LayoutDashboard, key: 'dashboard', shortKey: 'home'    },
  { path: '/tide',          icon: Waves,           key: 'tide',      shortKey: 'tide'    },
  { path: '/fishing-times', icon: Clock,           key: 'times',     shortKey: 'times'   },
  { path: '/methods',       icon: Fish,            key: 'methods',   shortKey: 'methods' },
  { path: '/species',       icon: BookOpen,        key: 'species',   shortKey: 'species' },
  { path: '/log',           icon: ClipboardList,   key: 'log',       shortKey: 'log'     },
  { path: '/spots',         icon: MapPin,          key: 'spots',     shortKey: 'spots'   },
  { path: '/marine-gps',    icon: Navigation,      key: 'gps',       shortKey: 'gps'     },
  { path: '/weather',       icon: CloudSun,        key: 'weather',   shortKey: 'weather' },
  { path: '/solunar',       icon: Moon,            key: 'solunar',   shortKey: 'solunar' },
  { path: '/settings',      icon: Settings,        key: 'settings',  shortKey: 'settings'},
];

const BOTTOM_NAV = NAV_PATHS.slice(0, 5);

function SidebarLink({ path, icon: Icon, label }) {
  return (
    <NavLink
      to={path}
      end={path === '/'}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
          isActive
            ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25 shadow-sm shadow-cyan-500/10'
            : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
        }`
      }
    >
      <Icon size={18} className="flex-shrink-0" />
      <span className="text-sm font-medium">{label}</span>
    </NavLink>
  );
}

export default function Layout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { t, isRTL } = useLang();

  const navItems = NAV_PATHS.map(item => ({
    ...item,
    label: t.nav[item.key] ?? item.key,
    short: t.nav[item.shortKey] ?? t.nav[item.key] ?? item.shortKey,
  }));
  const bottomNav = navItems.slice(0, 5);

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col w-64 fixed h-full z-30 ${isRTL ? 'right-0 border-l' : 'left-0 border-r'} border-white/8`}
        style={{ background: 'rgba(6, 11, 23, 0.85)', backdropFilter: 'blur(20px)' }}
      >
        <div className="px-5 py-5 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <Anchor size={18} className="text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white leading-none tracking-tight">TideCast</h1>
              <p className="text-cyan-400 text-[11px] mt-0.5 font-medium tracking-wide">FISHING</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(item => (
            <SidebarLink key={item.path} {...item} />
          ))}
        </nav>

        <div className="px-5 py-4 border-t border-white/8">
          <p className="text-slate-700 text-xs">TideCast v1.0</p>
        </div>
      </aside>

      {/* Main */}
      <main className={`flex-1 ${isRTL ? 'lg:mr-64' : 'lg:ml-64'} min-h-screen pb-20 lg:pb-0`}>
        {/* Mobile header */}
        <div
          className="lg:hidden sticky top-0 z-20 px-4 py-3 flex items-center justify-between border-b border-white/8"
          style={{ background: 'rgba(6, 11, 23, 0.92)', backdropFilter: 'blur(20px)' }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
              <Anchor size={15} className="text-white" />
            </div>
            <div>
              <span className="font-bold text-white text-sm">TideCast</span>
              <span className="text-cyan-400 text-xs mx-1.5">Fishing</span>
            </div>
          </div>
          <button
            onClick={() => setDrawerOpen(true)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/8 transition-colors"
          >
            <Menu size={20} />
          </button>
        </div>

        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-20 border-t border-white/8"
        style={{ background: 'rgba(6, 11, 23, 0.95)', backdropFilter: 'blur(20px)' }}
      >
        <div className="flex items-center justify-around px-1 py-1 pb-safe">
          {bottomNav.map(({ path, icon: Icon, short }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-200 min-w-[60px] ${
                  isActive ? 'text-cyan-400' : 'text-slate-500 hover:text-slate-300'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className={`p-1 rounded-lg transition-colors ${isActive ? 'bg-cyan-500/15' : ''}`}>
                    <Icon size={20} />
                  </div>
                  <span className="text-[10px] font-medium">{short}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <div
            className={`relative ${isRTL ? 'mr-auto border-r' : 'ml-auto border-l'} w-72 h-full border-white/10 flex flex-col`}
            style={{ background: 'rgba(6, 11, 23, 0.97)', backdropFilter: 'blur(30px)' }}
          >
            <div className="px-5 py-4 flex items-center justify-between border-b border-white/8">
              <span className="font-bold text-white">{t.nav.navigation ?? 'Navigation'}</span>
              <button onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/8">
                <X size={18} />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
              {navItems.map(({ path, icon: Icon, label }) => (
                <NavLink
                  key={path}
                  to={path}
                  end={path === '/'}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`
                  }
                >
                  <Icon size={18} />
                  <span className="text-sm font-medium">{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
