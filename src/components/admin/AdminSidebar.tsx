import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, GraduationCap, CheckSquare, Settings, LogOut, Shield, TrendingUp, Activity, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/lib/supabaseClient";

interface SidebarStats {
  totalUsers: number;
  totalTeachers: number;
  pendingTeachers: number;
  pendingTodos: number;
  activePercentage: number;
  monthlyGrowth: number;
}

interface AdminProfile {
  id: string;
  full_name: string;
  email: string;
  role: string;
  avatar_url?: string;
}

const AdminSidebar = () => {
  const location = useLocation();
  const [stats, setStats] = useState<SidebarStats>({
    totalUsers: 0,
    totalTeachers: 0,
    pendingTeachers: 0,
    pendingTodos: 0,
    activePercentage: 0,
    monthlyGrowth: 0,
  });
  const [loading, setLoading] = useState(true);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);

  useEffect(() => {
    // Get current admin profile
    const getAdminProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          // Fetch admin profile from profiles table
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('id, full_name, email, role, avatar_url')
            .eq('id', user.id)
            .single();

          if (error) {
            console.error('Error fetching admin profile:', error);
          } else {
            setAdminProfile(profile);
          }
        }
      } catch (error) {
        console.error('Error getting admin profile:', error);
      }
    };
    
    getAdminProfile();
    fetchStats();

    // Real-time subscriptions for live updates
    const profilesSubscription = supabase
      .channel('profiles-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        fetchStats();
      })
      .subscribe();

    const todosSubscription = supabase
      .channel('todos-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'admin_todos' }, () => {
        fetchStats();
      })
      .subscribe();

    return () => {
      profilesSubscription.unsubscribe();
      todosSubscription.unsubscribe();
    };
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);

      // Fetch total users
      const { data: usersData, error: usersError } = await supabase
        .from('profiles')
        .select('id, role, is_blocked, created_at, approval_status');

      if (usersError) throw usersError;

      const totalUsers = usersData?.length || 0;
      const activeUsers = usersData?.filter(u => !u.is_blocked).length || 0;
      const totalTeachers = usersData?.filter(u => u.role === 'teacher' && u.is_blocked === false).length || 0;

      // Fetch pending teachers
      const { data: pendingData, error: pendingError } = await supabase
        .from('profiles')
        .select('id')
        .eq('role', 'teacher')
        .eq('approval_status', 'pending');

      if (pendingError) throw pendingError;

      const pendingTeachers = pendingData?.length || 0;

      // Fetch pending todos (for current user)
      const { data: { user } } = await supabase.auth.getUser();
      let pendingTodos = 0;
      
      if (user) {
        const { data: todosData, error: todosError } = await supabase
          .from('admin_todos')
          .select('id')
          .eq('admin_id', user.id)
          .eq('completed', false);

        if (!todosError) {
          pendingTodos = todosData?.length || 0;
        }
      }

      // Calculate monthly growth
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
      
      const newUsersThisMonth = usersData?.filter(u => 
        new Date(u.created_at) >= oneMonthAgo
      ).length || 0;

      const monthlyGrowth = totalUsers > 0 
        ? Math.round((newUsersThisMonth / totalUsers) * 100)
        : 0;

      // Calculate active percentage
      const activePercentage = totalUsers > 0
        ? Math.round((activeUsers / totalUsers) * 100)
        : 0;

      setStats({
        totalUsers,
        totalTeachers,
        pendingTeachers,
        pendingTodos,
        activePercentage,
        monthlyGrowth,
      });
    } catch (error) {
      console.error('Error fetching sidebar stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/admin", badge: null },
    { icon: Users, label: "All Users", path: "/admin/users", badge: stats.totalUsers > 0 ? stats.totalUsers.toString() : null },
    { icon: GraduationCap, label: "Approve Teachers", path: "/admin/approve-teachers", badge: stats.pendingTeachers > 0 ? stats.pendingTeachers.toString() : null },
    { icon: CheckSquare, label: "Todo List", path: "/admin/todo", badge: stats.pendingTodos > 0 ? stats.pendingTodos.toString() : null },
    { icon: Settings, label: "Settings", path: "/admin/settings", badge: null },
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  // Helper function to get initials from name
  const getInitials = (name: string) => {
    if (!name) return "AD";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <aside className="w-72 h-screen sticky top-0 glass border-r border-white/10 flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-violet-500/5 pointer-events-none" />
      
      <div className="relative z-10 flex flex-col h-full p-6 overflow-y-auto">
        <Link to="/" className="flex items-center gap-3 mb-8 group">
          <div className="p-2 rounded-xl bg-gradient-to-br from-sky-400/20 to-violet-500/20 group-hover:from-sky-400/30 group-hover:to-violet-500/30 transition-all duration-300">
            <Shield className="w-7 h-7 text-primary group-hover:glow-cyan transition-all duration-300" />
          </div>
          <span className="text-2xl font-bold gradient-text">EduVerse Admin</span>
        </Link>

        <div className="glass rounded-2xl p-4 mb-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="h-12 w-12 border-2 border-primary/30">
              <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" />
              <AvatarFallback className="bg-gradient-to-br from-sky-400 to-violet-500 text-white font-semibold">
                {adminProfile ? getInitials(adminProfile.full_name) : "AD"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              {loading && !adminProfile ? (
                <>
                  <div className="h-4 bg-white/10 rounded animate-pulse mb-1" />
                  <div className="h-3 bg-white/10 rounded animate-pulse w-2/3" />
                </>
              ) : (
                <>
                  <h3 className="font-semibold text-sm text-foreground truncate">
                    {adminProfile?.full_name || "Admin User"}
                  </h3>
                  <p className="text-xs text-muted-foreground truncate">
                    {adminProfile?.email || "admin@eduverse.com"}
                  </p>
                </>
              )}
            </div>
          </div>
          
          <Separator className="my-3 bg-white/10" />
          
          {loading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="glass rounded-lg p-2">
                <Users className="w-4 h-4 text-primary mx-auto mb-1" />
                <p className="text-xs font-bold text-foreground">{stats.totalUsers}</p>
                <p className="text-[10px] text-muted-foreground">Users</p>
              </div>
              <div className="glass rounded-lg p-2">
                <GraduationCap className="w-4 h-4 text-green-400 mx-auto mb-1" />
                <p className="text-xs font-bold text-foreground">{stats.totalTeachers}</p>
                <p className="text-[10px] text-muted-foreground">Teachers</p>
              </div>
              <div className="glass rounded-lg p-2">
                <Activity className="w-4 h-4 text-violet-400 mx-auto mb-1" />
                <p className="text-xs font-bold text-foreground">{stats.activePercentage}%</p>
                <p className="text-[10px] text-muted-foreground">Active</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Navigation</span>
          <div className="flex-1 h-px bg-gradient-to-r from-white/20 to-transparent" />
        </div>

        <nav className="flex-1 space-y-1 mb-6">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link key={item.path} to={item.path}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  className={`w-full justify-start gap-3 h-11 transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-r from-sky-400/20 via-indigo-400/20 to-violet-500/20 border border-primary shadow-lg shadow-primary/20"
                      : "hover:bg-white/5 hover:translate-x-1"
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${isActive ? "bg-primary/20" : "bg-white/5"}`}>
                    <Icon className={`w-4 h-4 ${isActive ? "text-primary" : ""}`} />
                  </div>
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-5">
                      {item.badge}
                    </Badge>
                  )}
                </Button>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2">
          {loading ? (
            <div className="glass rounded-xl p-3 border border-primary/20 flex items-center justify-center h-[120px]">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="glass rounded-xl p-3 border border-primary/20">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded-lg bg-primary/20">
                  <TrendingUp className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-xs font-semibold">Platform Growth</span>
              </div>
              <div className="flex items-end gap-1">
                <span className="text-2xl font-bold gradient-text">+{stats.monthlyGrowth}%</span>
                <span className="text-xs text-green-400 mb-1">this month</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full mt-2 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-sky-400 to-violet-500 rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(stats.monthlyGrowth * 3, 100)}%` }} 
                />
              </div>
            </div>
          )}

          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full justify-start gap-3 h-11 glass border-destructive/30 hover:border-destructive hover:bg-destructive/10 transition-all duration-300"
          >
            <div className="p-1.5 rounded-lg bg-destructive/10">
              <LogOut className="w-4 h-4" />
            </div>
            <span>Logout</span>
          </Button>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;