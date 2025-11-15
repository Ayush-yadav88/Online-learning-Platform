import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { BookOpen, Video, Users, DollarSign, TrendingUp, Award, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { useToast } from "@/hooks/use-toast";

interface TeacherStats {
  totalCourses: number;
  courseGrowth: number;
  totalStudents: number;
  studentGrowth: number;
  liveClasses: number;
  scheduledClasses: number;
  totalEarnings: number;
  monthlyEarnings: number;
}

interface RecentCourse {
  id: string;
  course_name: string;
  title: string;
  price: number;
  students: number;
  earnings: number;
  rating: number;
}

const TeacherDashboard = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<TeacherStats>({
    totalCourses: 0,
    courseGrowth: 0,
    totalStudents: 0,
    studentGrowth: 0,
    liveClasses: 0,
    scheduledClasses: 0,
    totalEarnings: 0,
    monthlyEarnings: 0,
  });
  const [recentCourses, setRecentCourses] = useState<RecentCourse[]>([]);
  const [teacherId, setTeacherId] = useState<string>("");

  useEffect(() => {
    fetchTeacherData();

    // Real-time subscriptions
    const coursesSubscription = supabase
      .channel('teacher-courses')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'courses' 
      }, () => {
        if (teacherId) fetchTeacherData();
      })
      .subscribe();

    const enrollmentsSubscription = supabase
      .channel('teacher-enrollments')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'enrollments' 
      }, () => {
        if (teacherId) fetchTeacherData();
      })
      .subscribe();

    return () => {
      coursesSubscription.unsubscribe();
      enrollmentsSubscription.unsubscribe();
    };
  }, [teacherId]);

  const fetchTeacherData = async () => {
    try {
      setLoading(true);

      // Get current teacher
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      setTeacherId(user.id);

      // 1. Fetch teacher's courses
      const { data: coursesData, error: coursesError } = await supabase
        .from('courses')
        .select('id, course_name, title, price, created_at, status')
        .eq('teacher_id', user.id);

      if (coursesError) throw coursesError;

      const totalCourses = coursesData?.length || 0;

      // Calculate course growth (courses created this month)
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

      const courseGrowth = coursesData?.filter(c => 
        new Date(c.created_at) >= oneMonthAgo
      ).length || 0;

      // Get published course IDs
      const publishedCourseIds = coursesData
        ?.filter(c => c.status === 'published')
        .map(c => c.id) || [];

      // 2. Fetch enrollments for teacher's courses
      let totalStudents = 0;
      let studentGrowth = 0;
      let totalEarnings = 0;
      let monthlyEarnings = 0;
      let coursesWithDetails: RecentCourse[] = [];

      if (publishedCourseIds.length > 0) {
        const { data: enrollmentsData, error: enrollError } = await supabase
          .from('enrollments')
          .select('course_id, student_id, amount, enrolled_at, status')
          .in('course_id', publishedCourseIds)
          .eq('status', 'completed');

        if (enrollError) throw enrollError;

        // Count unique students
        totalStudents = new Set(enrollmentsData?.map(e => e.student_id)).size;

        // Student growth (new students this month)
        studentGrowth = enrollmentsData?.filter(e => 
          new Date(e.enrolled_at) >= oneMonthAgo
        ).length || 0;

        // Calculate total earnings
        totalEarnings = enrollmentsData?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0;

        // Monthly earnings
        monthlyEarnings = enrollmentsData
          ?.filter(e => new Date(e.enrolled_at) >= oneMonthAgo)
          ?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0;

        // 3. Get recent courses with student count and earnings
        coursesWithDetails = await Promise.all(
          (coursesData?.slice(0, 5) || []).map(async (course) => {
            const courseEnrollments = enrollmentsData?.filter(e => e.course_id === course.id) || [];
            const students = new Set(courseEnrollments.map(e => e.student_id)).size;
            const earnings = courseEnrollments.reduce((sum, e) => sum + (e.amount || 0), 0);
            
            // Calculate average rating (mock for now, you can add ratings table)
            const rating = 4.5 + Math.random() * 0.5; // Random between 4.5-5.0

            return {
              id: course.id,
              course_name: course.course_name,
              title: course.title,
              price: parseFloat(course.price as any),
              students,
              earnings,
              rating: parseFloat(rating.toFixed(1)),
            };
          })
        );

        // Sort by students (most popular first)
        coursesWithDetails.sort((a, b) => b.students - a.students);
      }

      // 4. Mock live classes (you can add a separate table for this)
      const liveClasses = 0; // Implement when you add live classes feature
      const scheduledClasses = 0;

      setStats({
        totalCourses,
        courseGrowth,
        totalStudents,
        studentGrowth,
        liveClasses,
        scheduledClasses,
        totalEarnings,
        monthlyEarnings,
      });

      setRecentCourses(coursesWithDetails);
    } catch (error: any) {
      console.error('Error fetching teacher data:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const statsData = [
    {
      icon: BookOpen,
      label: "Total Courses",
      value: stats.totalCourses.toString(),
      change: `+${stats.courseGrowth} this month`,
      color: "text-sky-400",
      bgColor: "bg-sky-400/10",
    },
    {
      icon: Users,
      label: "Total Students",
      value: stats.totalStudents.toLocaleString(),
      change: `+${stats.studentGrowth} this month`,
      color: "text-violet-400",
      bgColor: "bg-violet-400/10",
    },
    {
      icon: Video,
      label: "Live Classes",
      value: stats.liveClasses.toString(),
      change: `${stats.scheduledClasses} scheduled`,
      color: "text-pink-400",
      bgColor: "bg-pink-400/10",
    },
    {
      icon: DollarSign,
      label: "Total Earnings",
      value: formatCurrency(stats.totalEarnings),
      change: `+${formatCurrency(stats.monthlyEarnings)} this month`,
      color: "text-green-400",
      bgColor: "bg-green-400/10",
    },
  ];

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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text mb-2">Teacher Dashboard</h1>
          <p className="text-muted-foreground">Manage your courses and track your performance</p>
        </div>
        <Link to="/teacher/create-course">
          <Button className="gap-2 bg-gradient-to-r from-sky-400 to-violet-500 hover:from-sky-500 hover:to-violet-600">
            <BookOpen className="w-4 h-4" />
            Create New Course
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card
              key={index}
              className="glass border-white/10 p-6 hover:border-primary/50 transition-all duration-300 hover-scale"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                {(index === 0 && stats.courseGrowth > 0) || 
                 (index === 1 && stats.studentGrowth > 0) || 
                 (index === 3 && stats.monthlyEarnings > 0) ? (
                  <TrendingUp className="w-4 h-4 text-green-400" />
                ) : null}
              </div>
              <h3 className="text-2xl font-bold mb-1">{stat.value}</h3>
              <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
              <p className="text-xs text-green-400">{stat.change}</p>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/teacher/create-course">
          <Card className="glass border-white/10 p-6 hover:border-primary/50 transition-all duration-300 hover-scale cursor-pointer group">
            <div className="p-3 rounded-xl bg-sky-400/10 w-fit mb-4 group-hover:bg-sky-400/20 transition-colors">
              <BookOpen className="w-6 h-6 text-sky-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Upload New Course</h3>
            <p className="text-sm text-muted-foreground">Create and upload a new course with videos</p>
          </Card>
        </Link>

        <Link to="/teacher/live-classes">
          <Card className="glass border-white/10 p-6 hover:border-primary/50 transition-all duration-300 hover-scale cursor-pointer group">
            <div className="p-3 rounded-xl bg-violet-400/10 w-fit mb-4 group-hover:bg-violet-400/20 transition-colors">
              <Video className="w-6 h-6 text-violet-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Start Live Class</h3>
            <p className="text-sm text-muted-foreground">Schedule or start a live class session</p>
          </Card>
        </Link>

        <Link to="/teacher/my-courses">
          <Card className="glass border-white/10 p-6 hover:border-primary/50 transition-all duration-300 hover-scale cursor-pointer group">
            <div className="p-3 rounded-xl bg-pink-400/10 w-fit mb-4 group-hover:bg-pink-400/20 transition-colors">
              <Award className="w-6 h-6 text-pink-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">My Courses</h3>
            <p className="text-sm text-muted-foreground">View and manage your uploaded courses</p>
          </Card>
        </Link>
      </div>

      {/* Recent Courses */}
      <Card className="glass border-white/10 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Recent Courses</h2>
          <Link to="/teacher/my-courses">
            <Button variant="ghost" size="sm">View All</Button>
          </Link>
        </div>
        
        {recentCourses.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg text-muted-foreground">No courses yet</p>
            <p className="text-sm text-muted-foreground mt-2">
              Create your first course to get started
            </p>
            <Link to="/teacher/create-course">
              <Button className="mt-4">Create Course</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentCourses.map((course) => (
              <div
                key={course.id}
                className="flex items-center justify-between p-4 glass rounded-xl border border-white/10 hover:border-primary/50 transition-all duration-300"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{course.course_name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {course.students} {course.students === 1 ? 'student' : 'students'} enrolled
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="font-semibold text-green-400">
                      {formatCurrency(course.earnings)}
                    </p>
                    <p className="text-sm text-muted-foreground">Earnings</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Award className="w-4 h-4 text-yellow-400" />
                    <span className="font-semibold">{course.rating}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default TeacherDashboard;