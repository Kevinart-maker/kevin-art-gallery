"use client";

import Link from "@tachy/shims/link";
import { usePathname, useRouter } from "@tachy/shims/navigation";
import { motion, AnimatePresence } from "motion/react";
import { FiHome, FiFileText, FiSettings, FiUser, FiBell } from "react-icons/fi";
import { useEffect, useState, useRef } from "react";
import { createClient } from "@tachy/utils/supabase/client";
import NotificationList, { type Notification } from "./NotificationList";

const navItems = [
  { href: "/dashboard", label: "Home", icon: FiHome },
  { href: "/invoices", label: "Invoices", icon: FiFileText },
  { href: "/clients", label: "Clients", icon: FiUser },
  { href: "/settings", label: "Settings", icon: FiSettings },
];


export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchNotifications = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) return;

      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userData.user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (data) setNotifications(data);

      const channel = supabase.channel(`user-notifications-${userData.user.id}`)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userData.user.id}` }, (payload) => {
          setNotifications(prev => [payload.new as Notification, ...prev]);
        })
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'notifications', filter: `user_id=eq.${userData.user.id}` }, (payload) => {
          setNotifications(prev => prev.map(n => n.id === payload.new.id ? payload.new as Notification : n));
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    };

    fetchNotifications();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAsRead = async (id: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAllAsRead = async () => {
    const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id);
    if (unreadIds.length === 0) return;
    
    await supabase.from('notifications').update({ is_read: true }).in('id', unreadIds);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const desktopTopItems = navItems.filter(item => item.href !== "/settings");
  const activeIndex = desktopTopItems.findIndex(item => pathname === item.href);
  const isSettingsActive = pathname === "/settings";

  const ITEM_HEIGHT = 36;
  const GAP = 10;
  const STEP = ITEM_HEIGHT + GAP;

  return (
    <>
      {/* Mobile Top Logo & Notifications */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-[60px] bg-transparent px-6 flex items-center justify-between z-[50]">
        <span className="display flex gap-1">
          <img src="/Tachy_Favicon.svg" alt="tachy_logo" width={16}/>
          <span className="font-geist tracking-[-1px] text-[16px]">Tachy</span>
        </span>
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-10 h-10 rounded-full bg-white border border-black/10 flex items-center justify-center relative cursor-pointer"
          >
            <FiBell size={18} color="#000" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-black rounded-full border-2 border-white" />
            )}
          </button>
          
          {/* Mobile Notifications Popover */}
          <AnimatePresence>
            {showNotifications && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute top-full right-0 mt-2 w-[300px] bg-white border border-black/10 rounded-xl shadow-lg z-50 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-black/5 flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-black">Notifications</span>
                  {unreadCount > 0 && (
                    <button onClick={markAllAsRead} className="text-[12px] text-black/45 hover:text-black transition-colors">Mark all read</button>
                  )}
                </div>
                <div className="max-h-[300px] overflow-y-auto">
                  <NotificationList notifications={notifications} onRead={markAsRead} onNavigate={() => setShowNotifications(false)} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile Bottom Floating Pill Nav */}
      <div className="lg:hidden fixed bottom-6 left-0 right-0 flex justify-center z-[1000] px-6 pointer-events-none">
        <nav className="bg-[#1D1E22] rounded-full px-4 py-2 flex items-center gap-1 shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/10 backdrop-blur-lg bg-opacity-90 pointer-events-auto">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link 
                key={item.href}
                href={item.href}
                onMouseEnter={() => router.prefetch(item.href)}
                className="relative flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300"
              >
                {active && (
                  <motion.div 
                    layoutId="active-pill"
                    className="absolute inset-0 bg-white rounded-full"
                    transition={{ type: "spring", duration: 0.5, bounce: 0.2 }}
                  />
                )}
                <div className="relative z-10 flex items-center gap-2">
                  <Icon 
                    size={18}
                    className="transition-colors duration-300"
                    color={active ? '#000' : '#fff'}
                    style={{ opacity: active ? 1 : 0.6 }}
                  />
                  {active && (
                    <motion.span 
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="text-black font-instrument-sans text-sm font-medium"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[66px] flex-col gap-4 justify-between shrink-0 h-full relative z-[100]">
        {/* Top Box */}
        <div className="bg-white rounded-[15px] shadow-[0px_4px_18.6px_0px_rgba(0,0,0,0.18)] w-[66px] h-[60%] p-2 flex flex-col items-center shrink-0">
          <div className="bg-[#353535] w-[50px] h-[300px] flex flex-col items-center py-5 rounded-[8px] border-t-[2px] border-x-[1px] border-b-[1px] border-white/10 shadow-[1px_3px_11.8px_1px_rgba(0,0,0,0.4)] gap-8 relative overflow-hidden">
            <div className="w-full flex items-center justify-center shrink-0">
              <img src="/Tachy_light_logo.svg" alt="tachy-light_logo" />
            </div>
            
            <div className="relative flex flex-col items-center">
              {activeIndex !== -1 && (
                <motion.div 
                  layoutId="active-box"
                  className="absolute left-0 w-9 h-9 bg-white rounded-[5px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] border border-[rgba(57,57,57,0.1)] pointer-events-none"
                  style={{ top: activeIndex * STEP }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}

              <nav className="flex flex-col gap-[10px]">
                {desktopTopItems.map((item) => {
                  const active = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link 
                      key={item.href}
                      href={item.href} 
                      onMouseEnter={() => router.prefetch(item.href)}
                      className="relative w-9 h-9 flex items-center justify-center rounded-[5px] group outline-none"
                    >
                      {!active && (
                        <div className="absolute inset-0 rounded-[5px] transition-colors duration-100 group-hover:bg-white/10" />
                      )}
                      <div className="relative z-10">
                        <Icon 
                          size={18}
                          color={active ? '#000' : '#fff'}
                          style={{ opacity: active ? 0.6 : 1 }}
                        />
                      </div>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>

        {/* Bottom Box */}
        <div className="bg-white rounded-[15px] shadow-[0px_4px_18.6px_0px_rgba(0,0,0,0.18)] w-[66px] h-[172px] p-2 flex flex-col items-center justify-end shrink-0 relative" ref={dropdownRef}>
          {/* Notifications Popover */}
          <AnimatePresence>
            {showNotifications && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="absolute bottom-0 left-[80px] w-[320px] bg-white border border-black/10 rounded-xl shadow-xl z-50 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-black/5 flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-black">Notifications</span>
                  {unreadCount > 0 && (
                    <button onClick={markAllAsRead} className="text-[12px] text-black/45 hover:text-black transition-colors">Mark all read</button>
                  )}
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                  <NotificationList notifications={notifications} onRead={markAsRead} onNavigate={() => setShowNotifications(false)} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="bg-[#353535] w-[50px] py-4 flex flex-col items-center rounded-[8px] border-t-[2px] border-x-[1px] border-b-[1px] border-white/10 shadow-[1px_3px_11.8px_1px_rgba(0,0,0,0.4)] relative overflow-hidden">
            <div className="relative flex flex-col items-center gap-[10px]">
              {/* Active Highlight for bottom items */}
              {(showNotifications || isSettingsActive) && (
                <motion.div 
                  layoutId="active-box-bottom"
                  className="absolute left-0 w-9 h-9 bg-white rounded-[5px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] border border-[rgba(57,57,57,0.1)] pointer-events-none"
                  style={{ top: showNotifications ? 0 : STEP }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}

              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative w-9 h-9 flex items-center justify-center rounded-[5px] group outline-none"
              >
                {!showNotifications && (
                  <div className="absolute inset-0 rounded-[5px] transition-colors duration-100 group-hover:bg-white/10" />
                )}
                <div className="relative z-10 flex items-center justify-center">
                  <FiBell 
                    size={18} 
                    color={showNotifications ? '#000' : '#fff'}
                    style={{ opacity: showNotifications ? 0.6 : 1 }}
                  />
                  {unreadCount > 0 && (
                    <span className="absolute -top-[2px] -right-[2px] w-[6px] h-[6px] bg-white rounded-full border-[1px] border-[#353535]" />
                  )}
                </div>
              </button>

              <Link 
                href="/settings" 
                onMouseEnter={() => router.prefetch('/settings')}
                className="relative w-9 h-9 flex items-center justify-center rounded-[5px] group outline-none"
              >
                {!isSettingsActive && (
                  <div className="absolute inset-0 rounded-[5px] transition-colors duration-100 group-hover:bg-white/10" />
                )}
                <div className="relative z-10">
                  <FiSettings 
                    size={18} 
                    color={isSettingsActive ? '#000' : '#fff'}
                    style={{ opacity: isSettingsActive ? 0.6 : 1 }}
                  />
                </div>
              </Link>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}