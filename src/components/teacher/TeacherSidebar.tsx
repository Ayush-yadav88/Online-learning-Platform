import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Upload, Video, BookOpen, Settings, LogOut, GraduationCap, TrendingUp, DollarSign, Users, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/lib/supabaseClient";

interface TeacherSidebarStats {
  fullName: string;
  email: string;
  totalCourses: number;
  totalStudents: number;
  totalEarnings: number;
  monthlyEarnings: number;
  liveClasses: number;
  earningsGrowth: number;
}

const TeacherSidebar = () => {
  const location = useLocation();
  const [stats, setStats] = useState<TeacherSidebarStats>({
    fullName: "Loading...",
    email: "",
    totalCourses: 0,
    totalStudents: 0,
    totalEarnings: 0,
    monthlyEarnings: 0,
    liveClasses: 0,
    earningsGrowth: 0,
  });
  const [loading, setLoading] = useState(true);
  const [teacherId, setTeacherId] = useState<string>("");

  useEffect(() => {
    fetchTeacherStats();

    // Real-time subscriptions
    const coursesSubscription = supabase
      .channel('teacher-sidebar-courses')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'courses' 
      }, () => {
        if (teacherId) fetchTeacherStats();
      })
      .subscribe();

    const enrollmentsSubscription = supabase
      .channel('teacher-sidebar-enrollments')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'enrollments' 
      }, () => {
        if (teacherId) fetchTeacherStats();
      })
      .subscribe();

    return () => {
      coursesSubscription.unsubscribe();
      enrollmentsSubscription.unsubscribe();
    };
  }, [teacherId]);

  const fetchTeacherStats = async () => {
    try {
      setLoading(true);

      // Get current teacher
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      setTeacherId(user.id);

      // Fetch teacher profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', user.id)
        .single();

      if (profileError) throw profileError;

      // Fetch teacher's courses
      const { data: coursesData, error: coursesError } = await supabase
        .from('courses')
        .select('id, status')
        .eq('teacher_id', user.id);

      if (coursesError) throw coursesError;

      const totalCourses = coursesData?.length || 0;
      const publishedCourseIds = coursesData
        ?.filter(c => c.status === 'published')
        .map(c => c.id) || [];

      // Fetch enrollments for teacher's courses
      let totalStudents = 0;
      let totalEarnings = 0;
      let monthlyEarnings = 0;
      let earningsGrowth = 0;

      if (publishedCourseIds.length > 0) {
        const { data: enrollmentsData, error: enrollError } = await supabase
          .from('enrollments')
          .select('student_id, amount, enrolled_at, status')
          .in('course_id', publishedCourseIds)
          .eq('status', 'completed');

        if (enrollError) throw enrollError;

        // Count unique students
        totalStudents = new Set(enrollmentsData?.map(e => e.student_id)).size;

        // Calculate total earnings
        totalEarnings = enrollmentsData?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0;

        // Calculate monthly earnings (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const monthlyEnrollments = enrollmentsData?.filter(e => 
          new Date(e.enrolled_at) >= thirtyDaysAgo
        ) || [];

        monthlyEarnings = monthlyEnrollments.reduce((sum, e) => sum + (e.amount || 0), 0);

        // Calculate earnings growth percentage
        if (totalEarnings > 0 && monthlyEarnings > 0) {
          const avgMonthlyEarnings = totalEarnings / 12; // Assume 12 months
          earningsGrowth = Math.round(((monthlyEarnings - avgMonthlyEarnings) / avgMonthlyEarnings) * 100);
        }
      }

      // Mock live classes (implement when feature is added)
      const liveClasses = 0;

      setStats({
        fullName: profile.full_name || "Teacher",
        email: profile.email || "",
        totalCourses,
        totalStudents,
        totalEarnings,
        monthlyEarnings,
        liveClasses,
        earningsGrowth,
      });
    } catch (error) {
      console.error('Error fetching teacher stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    // Convert to thousands with one decimal
    if (amount >= 1000) {
      return `₹${(amount / 1000).toFixed(1)}k`;
    }
    return `₹${amount}`;
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const menuItems = [
    { 
      icon: LayoutDashboard, 
      label: "Dashboard", 
      path: "/teacher", 
      badge: null 
    },
    { 
      icon: Upload, 
      label: "Add Course", 
      path: "/teacher/create-course", 
      badge: null 
    },
    { 
      icon: BookOpen, 
      label: "My Courses", 
      path: "/teacher/my-courses", 
      badge: stats.totalCourses > 0 ? stats.totalCourses.toString() : null 
    },
    { 
      icon: Video, 
      label: "Live Classes", 
      path: "/teacher/live-classes", 
      badge: stats.liveClasses > 0 ? stats.liveClasses.toString() : null 
    },
    { 
      icon: Settings, 
      label: "Settings", 
      path: "/teacher/settings", 
      badge: null 
    },
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <aside className="w-72 h-screen sticky top-0 glass border-r border-white/10 flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-violet-500/5 pointer-events-none" />
      
      <div className="relative z-10 flex flex-col h-full p-6 overflow-y-auto">
        <Link to="/" className="flex items-center gap-3 mb-8 group">
          <div className="p-2 rounded-xl bg-gradient-to-br from-sky-400/20 to-violet-500/20 group-hover:from-sky-400/30 group-hover:to-violet-500/30 transition-all duration-300">
            <GraduationCap className="w-7 h-7 text-primary group-hover:glow-cyan transition-all duration-300" />
          </div>
          <span className="text-2xl font-bold gradient-text">EduVerse</span>
        </Link>

        <div className="glass rounded-2xl p-4 mb-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="h-12 w-12 border-2 border-primary/30">
              <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=Teacher" />
              <AvatarFallback>
                {loading ? "..." : getInitials(stats.fullName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              {loading ? (
                <div className="space-y-2">
                  <div className="h-4 bg-white/10 rounded animate-pulse w-24" />
                  <div className="h-3 bg-white/10 rounded animate-pulse w-20" />
                </div>
              ) : (
                <>
                  <h3 className="font-semibold text-sm text-foreground truncate">
                    {stats.fullName}
                  </h3>
                  <p className="text-xs text-muted-foreground">Teacher Account</p>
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
                <BookOpen className="w-4 h-4 text-primary mx-auto mb-1" />
                <p className="text-xs font-bold text-foreground">{stats.totalCourses}</p>
                <p className="text-[10px] text-muted-foreground">Courses</p>
              </div>
              <div className="glass rounded-lg p-2">
                <Users className="w-4 h-4 text-green-400 mx-auto mb-1" />
                <p className="text-xs font-bold text-foreground">{stats.totalStudents}</p>
                <p className="text-[10px] text-muted-foreground">Students</p>
              </div>
              <div className="glass rounded-lg p-2">
                <DollarSign className="w-4 h-4 text-violet-400 mx-auto mb-1" />
                <p className="text-xs font-bold text-foreground">{formatCurrency(stats.totalEarnings)}</p>
                <p className="text-[10px] text-muted-foreground">Earned</p>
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
            <div className="glass rounded-xl p-3 border border-primary/20 flex items-center justify-center h-[100px]">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="glass rounded-xl p-3 border border-primary/20">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded-lg bg-primary/20">
                  <TrendingUp className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-xs font-semibold">Monthly Earnings</span>
              </div>
              <div className="flex items-end gap-1">
                <span className="text-2xl font-bold gradient-text">
                  {formatCurrency(stats.monthlyEarnings)}
                </span>
                {stats.earningsGrowth !== 0 && (
                  <span className={`text-xs mb-1 ${stats.earningsGrowth > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {stats.earningsGrowth > 0 ? '+' : ''}{stats.earningsGrowth}%
                  </span>
                )}
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full mt-2 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-sky-400 to-violet-500 rounded-full transition-all duration-500" 
                  style={{ 
                    width: `${Math.min((stats.monthlyEarnings / (stats.totalEarnings || 1)) * 100, 100)}%` 
                  }} 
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

export default TeacherSidebar;