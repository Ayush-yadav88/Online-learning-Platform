import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, GraduationCap, TrendingUp, Activity, Loader2, BookOpen, DollarSign } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { supabase } from "@/lib/supabaseClient";
import { useToast } from "@/hooks/use-toast";

interface Stats {
  totalUsers: number;
  totalStudents: number;
  totalTeachers: number;
  totalAdmins: number;
  totalCourses: number;
  publishedCourses: number;
  totalEnrollments: number;
  totalRevenue: number;
  pendingApprovals: number;
}

interface MonthlyData {
  month: string;
  users: number;
  teachers: number;
  enrollments: number;
}

const AdminDashboard = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalStudents: 0,
    totalTeachers: 0,
    totalAdmins: 0,
    totalCourses: 0,
    publishedCourses: 0,
    totalEnrollments: 0,
    totalRevenue: 0,
    pendingApprovals: 0,
  });
  const [monthlyGrowth, setMonthlyGrowth] = useState<MonthlyData[]>([]);
  const [coursesByCategory, setCoursesByCategory] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch all profiles to count users by role
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("role, created_at");

      if (profilesError) throw profilesError;

      const totalUsers = profiles?.length || 0;
      const totalStudents = profiles?.filter(p => p.role === "student").length || 0;
      const totalTeachers = profiles?.filter(p => p.role === "teacher").length || 0;
      const totalAdmins = profiles?.filter(p => p.role === "admin").length || 0;

      // Fetch courses
      const { data: courses, error: coursesError } = await supabase
        .from("courses")
        .select("status, category, price, created_at");

      if (coursesError) throw coursesError;

      const totalCourses = courses?.length || 0;
      const publishedCourses = courses?.filter(c => c.status === "published").length || 0;
      const pendingApprovals = courses?.filter(c => c.status === "draft").length || 0;

      // Fetch enrollments
      const { data: enrollments, error: enrollmentsError } = await supabase
        .from("enrollments")
        .select("amount, status, enrolled_at");

      if (enrollmentsError) throw enrollmentsError;

      const totalEnrollments = enrollments?.length || 0;
      const totalRevenue = enrollments
        ?.filter(e => e.status === "completed")
        ?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0;

      // Calculate monthly growth (last 6 months)
      const monthlyData = calculateMonthlyGrowth(profiles, enrollments);

      // Calculate courses by category
      const categoryData = calculateCoursesByCategory(courses);

      setStats({
        totalUsers,
        totalStudents,
        totalTeachers,
        totalAdmins,
        totalCourses,
        publishedCourses,
        totalEnrollments,
        totalRevenue,
        pendingApprovals,
      });

      setMonthlyGrowth(monthlyData);
      setCoursesByCategory(categoryData);

    } catch (error: any) {
      console.error("Error fetching dashboard data:", error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateMonthlyGrowth = (profiles: any[], enrollments: any[]) => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const currentMonth = new Date().getMonth();
    const monthlyData: MonthlyData[] = [];

    // Get last 6 months
    for (let i = 5; i >= 0; i--) {
      const monthIndex = (currentMonth - i + 12) % 12;
      const monthName = months[monthIndex];

      // Count users registered in this month
      const usersCount = profiles?.filter(p => {
        const createdDate = new Date(p.created_at);
        return createdDate.getMonth() === monthIndex;
      }).length || 0;

      // Count teachers registered in this month
      const teachersCount = profiles?.filter(p => {
        const createdDate = new Date(p.created_at);
        return createdDate.getMonth() === monthIndex && p.role === "teacher";
      }).length || 0;

      // Count enrollments in this month
      const enrollmentsCount = enrollments?.filter(e => {
        const enrolledDate = new Date(e.enrolled_at);
        return enrolledDate.getMonth() === monthIndex;
      }).length || 0;

      monthlyData.push({
        month: monthName,
        users: usersCount,
        teachers: teachersCount,
        enrollments: enrollmentsCount,
      });
    }

    return monthlyData;
  };

  const calculateCoursesByCategory = (courses: any[]) => {
    const categoryMap: { [key: string]: number } = {};

    courses?.forEach(course => {
      const category = course.category || "Uncategorized";
      categoryMap[category] = (categoryMap[category] || 0) + 1;
    });

    return Object.entries(categoryMap).map(([category, count]) => ({
      category,
      count,
    }));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const calculateGrowth = (current: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((current / total) * 100);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold gradient-text mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Monitor platform statistics and manage users</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="glass border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <div className="p-2 rounded-lg bg-primary/20">
              <Users className="w-4 h-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold gradient-text">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Students: {stats.totalStudents} | Teachers: {stats.totalTeachers}
            </p>
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
            <div className="p-2 rounded-lg bg-secondary/20">
              <BookOpen className="w-4 h-4 text-secondary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold gradient-text">{stats.totalCourses}</div>
            <p className="text-xs text-green-400 flex items-center gap-1 mt-1">
              {stats.publishedCourses} Published | {stats.pendingApprovals} Draft
            </p>
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Enrollments</CardTitle>
            <div className="p-2 rounded-lg bg-yellow-500/20">
              <GraduationCap className="w-4 h-4 text-yellow-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold gradient-text">{stats.totalEnrollments}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Course purchases completed
            </p>
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <div className="p-2 rounded-lg bg-green-500/20">
              <DollarSign className="w-4 h-4 text-green-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold gradient-text">
              {formatCurrency(stats.totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              From {stats.totalEnrollments} enrollments
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass border-white/10">
          <CardHeader>
            <CardTitle>User Growth (Last 6 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            {monthlyGrowth.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyGrowth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="users"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    name="Total Users"
                  />
                  <Line
                    type="monotone"
                    dataKey="teachers"
                    stroke="hsl(var(--secondary))"
                    strokeWidth={2}
                    name="Teachers"
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardHeader>
            <CardTitle>Enrollments by Month</CardTitle>
          </CardHeader>
          <CardContent>
            {monthlyGrowth.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyGrowth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar 
                    dataKey="enrollments" 
                    fill="hsl(var(--primary))" 
                    radius={[8, 8, 0, 0]} 
                    name="Enrollments"
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Courses by Category */}
      <Card className="glass border-white/10">
        <CardHeader>
          <CardTitle>Courses by Category</CardTitle>
        </CardHeader>
        <CardContent>
          {coursesByCategory.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No courses available
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {coursesByCategory.map((item) => (
                <div key={item.category} className="glass p-4 rounded-xl text-center">
                  <div className="text-2xl font-bold gradient-text mb-1">
                    {item.count}
                  </div>
                  <p className="text-sm text-muted-foreground">{item.category}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;