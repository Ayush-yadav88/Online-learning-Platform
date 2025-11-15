import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, BookOpen, Video, Library, Settings, LogOut, GraduationCap, Award, TrendingUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/lib/supabaseClient";

interface StudentStats {
  fullName: string;
  email: string;
  totalCourses: number;
  liveCourses: number;
  enrolledCourses: number;
  completedCourses: number;
  averageProgress: number;
  learningStreak: number;
}

const DashboardSidebar = () => {
  const location = useLocation();
  const [stats, setStats] = useState<StudentStats>({
    fullName: "Loading...",
    email: "",
    totalCourses: 0,
    liveCourses: 0,
    enrolledCourses: 0,
    completedCourses: 0,
    averageProgress: 0,
    learningStreak: 0,
  });
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUserAndStats = async () => {
      try {
        // Get current user
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);

        if (!user) return;

        // Fetch user profile
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', user.id)
          .single();

        if (profileError) throw profileError;

        // Fetch all stats
        await fetchStats(user.id, profile);
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    fetchUserAndStats();

    // Real-time subscriptions
    const enrollmentsSubscription = supabase
      .channel('enrollments-changes')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'enrollments' 
      }, () => {
        if (user) {
          fetchStats(user.id, { full_name: stats.fullName, email: stats.email });
        }
      })
      .subscribe();

    return () => {
      enrollmentsSubscription.unsubscribe();
    };
  }, []);

  const fetchStats = async (userId: string, profile: any) => {
    try {
      setLoading(true);

      // 1. Fetch all courses (total available)
      const { data: allCoursesData, error: coursesError } = await supabase
        .from('courses')
        .select('id')
        .eq('status', 'published');

      if (coursesError) throw coursesError;

      const totalCourses = allCoursesData?.length || 0;

      // 2. Fetch student's enrollments
      const { data: enrollmentsData, error: enrollmentsError } = await supabase
        .from('enrollments')
        .select('course_id, status, progress, enrolled_at')
        .eq('student_id', userId);

      if (enrollmentsError) throw enrollmentsError;

      const enrolledCourses = enrollmentsData?.length || 0;
      
      // Completed courses (progress = 100)
      const completedCourses = enrollmentsData?.filter(e => e.progress === 100).length || 0;

      // Calculate average progress
      let averageProgress = 0;
      if (enrollmentsData && enrollmentsData.length > 0) {
        const totalProgress = enrollmentsData.reduce((sum, e) => sum + (e.progress || 0), 0);
        averageProgress = Math.round(totalProgress / enrollmentsData.length);
      }

      // 3. Calculate learning streak (days with activity)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const recentEnrollments = enrollmentsData?.filter(e => 
        new Date(e.enrolled_at) >= thirtyDaysAgo
      ) || [];

      const learningStreak = Math.min(recentEnrollments.length, 30);

      // 4. "Live courses" - courses with recent enrollments (last 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const { data: recentCoursesData, error: recentError } = await supabase
        .from('enrollments')
        .select('course_id')
        .gte('enrolled_at', sevenDaysAgo.toISOString());

      const liveCourses = recentCoursesData 
        ? new Set(recentCoursesData.map(e => e.course_id)).size 
        : 0;

      // Update stats
      setStats({
        fullName: profile.full_name || "Student",
        email: profile.email || "",
        totalCourses,
        liveCourses,
        enrolledCourses,
        completedCourses,
        averageProgress,
        learningStreak,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { 
      icon: LayoutDashboard, 
      label: "Dashboard", 
      path: "/dashboard", 
      badge: null 
    },
    { 
      icon: BookOpen, 
      label: "All Courses", 
      path: "/dashboard/all-courses", 
      badge: stats.totalCourses > 0 ? stats.totalCourses.toString() : null 
    },
    { 
      icon: Video, 
      label: "Live Courses", 
      path: "/dashboard/live-courses", 
      badge: stats.liveCourses > 0 ? stats.liveCourses.toString() : null 
    },
    { 
      icon: Library, 
      label: "Your Courses", 
      path: "/dashboard/your-courses", 
      badge: stats.enrolledCourses > 0 ? stats.enrolledCourses.toString() : null 
    },
    { 
      icon: Settings, 
      label: "Settings", 
      path: "/dashboard/settings", 
      badge: null 
    },
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <aside className="w-72 h-screen sticky top-0 glass border-r border-white/10 flex flex-col relative overflow-hidden">
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-violet-500/5 pointer-events-none" />
      
      <div className="relative z-10 flex flex-col h-full p-6 overflow-y-auto">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 mb-8 group">
          <div className="p-2 rounded-xl bg-gradient-to-br from-sky-400/20 to-violet-500/20 group-hover:from-sky-400/30 group-hover:to-violet-500/30 transition-all duration-300">
            <GraduationCap className="w-7 h-7 text-primary group-hover:glow-cyan transition-all duration-300" />
          </div>
          <span className="text-2xl font-bold gradient-text">EduVerse</span>
        </Link>

        {/* User Profile Card */}
        <div className="glass rounded-2xl p-4 mb-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="h-12 w-12 border-2 border-primary/30">
              <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=Student" />
              <AvatarFallback className="bg-gradient-to-br from-sky-400 to-violet-500 text-white font-bold">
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
                  <p className="text-xs text-muted-foreground">Student Account</p>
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
                <Award className="w-4 h-4 text-primary mx-auto mb-1" />
                <p className="text-xs font-bold text-foreground">{stats.completedCourses}</p>
                <p className="text-[10px] text-muted-foreground">Completed</p>
              </div>
              <div className="glass rounded-lg p-2">
                <TrendingUp className="w-4 h-4 text-green-400 mx-auto mb-1" />
                <p className="text-xs font-bold text-foreground">{stats.averageProgress}%</p>
                <p className="text-[10px] text-muted-foreground">Progress</p>
              </div>
              <div className="glass rounded-lg p-2">
                <BookOpen className="w-4 h-4 text-violet-400 mx-auto mb-1" />
                <p className="text-xs font-bold text-foreground">{stats.enrolledCourses}</p>
                <p className="text-[10px] text-muted-foreground">Enrolled</p>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Label */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Navigation</span>
          <div className="flex-1 h-px bg-gradient-to-r from-white/20 to-transparent" />
        </div>

        {/* Menu Items */}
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

        {/* Bottom Section */}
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
                <span className="text-xs font-semibold">Learning Activity</span>
              </div>
              <div className="flex items-end gap-1">
                <span className="text-2xl font-bold gradient-text">{stats.learningStreak}</span>
                <span className="text-xs text-muted-foreground mb-1">courses</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full mt-2 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-sky-400 to-violet-500 rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min((stats.learningStreak / 30) * 100, 100)}%` }} 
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

export default DashboardSidebar;