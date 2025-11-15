import { useState, useEffect } from "react";
import { BookOpen, TrendingUp, Award, Clock, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabaseClient";
import { useToast } from "@/hooks/use-toast";

interface Course {
  id: string;
  course_name: string;
  title: string;
  description: string;
  price: number;
  category: string;
  cover_image_url: string;
  teacher_name: string;
  status: string;
}

const DashboardHome = () => {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [recommendedCourses, setRecommendedCourses] = useState<Course[]>([]);
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      console.log("Starting to fetch courses...");

      // First, try to fetch ALL courses (without status filter)
      const { data: allCoursesData, error: allCoursesError } = await supabase
        .from("courses")
        .select("*");

      console.log("All courses (no filter):", allCoursesData);
      console.log("All courses error:", allCoursesError);

      // Then fetch published courses
      const { data: coursesData, error: coursesError } = await supabase
        .from("courses")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(6);

      console.log("Published courses:", coursesData);
      console.log("Published courses error:", coursesError);

      if (coursesError) {
        console.error("Courses fetch error:", coursesError);
        throw coursesError;
      }
      
      setRecommendedCourses(coursesData || []);

      // Fetch recent courses for "continue learning"
      const { data: continueData, error: continueError } = await supabase
        .from("courses")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(2);

      console.log("Continue learning courses:", continueData);
      console.log("Continue learning error:", continueError);

      if (continueError) throw continueError;
      setEnrolledCourses(continueData || []);
    } catch (error: any) {
      console.error("Error fetching dashboard data:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getFirstName = () => {
    if (!userProfile?.full_name) return "Student";
    return userProfile.full_name.split(" ")[0];
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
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
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Section */}
      <div>
        <h1 className="text-4xl font-bold mb-2">
          Welcome back, <span className="gradient-text">{getFirstName()}!</span>
        </h1>
        <p className="text-muted-foreground">Continue your learning journey</p>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="glass border-white/10">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Available Courses</CardTitle>
            <BookOpen className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{recommendedCourses.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Ready to enroll</p>
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Average Progress</CardTitle>
            <TrendingUp className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">0%</div>
            <Progress value={0} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Learning Hours</CardTitle>
            <Clock className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">0</div>
            <p className="text-xs text-muted-foreground mt-1">This month</p>
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Certificates</CardTitle>
            <Award className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">0</div>
            <p className="text-xs text-muted-foreground mt-1">View certificates</p>
          </CardContent>
        </Card>
      </div>

      {/* Continue Learning Section */}
      {enrolledCourses.length > 0 && (
        <div className="glass rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Continue Learning</h2>
            <Link to="/dashboard/your-courses">
              <Button variant="outline" className="glass">
                View All
              </Button>
            </Link>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {enrolledCourses.map((course) => (
              <Link key={course.id} to={`/course/${course.id}`}>
                <div className="glass rounded-xl p-6 hover:scale-105 hover:glow-cyan transition-all duration-300">
                  <div className="flex gap-4">
                    <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                      {course.cover_image_url ? (
                        <img
                          src={course.cover_image_url}
                          alt={course.course_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center">
                          <BookOpen className="w-8 h-8 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold mb-2 line-clamp-1">
                        {course.course_name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {course.teacher_name}
                      </p>
                      <p className="text-sm text-primary font-semibold">
                        {formatPrice(course.price)}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Courses */}
      <div className="glass rounded-2xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Recommended for You</h2>
          <Link to="/dashboard/all-courses">
            <Button variant="outline" className="glass">
              Browse More
            </Button>
          </Link>
        </div>

        {recommendedCourses.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No courses available yet</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {recommendedCourses.slice(0, 3).map((course) => (
              <div
                key={course.id}
                className="glass rounded-xl overflow-hidden hover:scale-105 hover:glow-purple transition-all duration-300"
              >
                <div className="h-40 overflow-hidden">
                  {course.cover_image_url ? (
                    <img
                      src={course.cover_image_url}
                      alt={course.course_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center">
                      <BookOpen className="w-12 h-12 text-white" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-bold mb-1 line-clamp-1">{course.course_name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {course.teacher_name}
                  </p>
                  <p className="text-sm text-primary font-semibold mb-4">
                    {formatPrice(course.price)}
                  </p>
                  <Link to={`/course/${course.id}`}>
                    <Button
                      size="sm"
                      className="w-full bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500"
                    >
                      View Course
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* More Courses */}
      {recommendedCourses.length > 3 && (
        <div className="glass rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">More Courses</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {recommendedCourses.slice(3, 6).map((course) => (
              <div
                key={course.id}
                className="glass rounded-xl overflow-hidden hover:scale-105 transition-all duration-300"
              >
                <div className="h-40 overflow-hidden">
                  {course.cover_image_url ? (
                    <img
                      src={course.cover_image_url}
                      alt={course.course_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-sky-400 to-violet-500 flex items-center justify-center">
                      <BookOpen className="w-12 h-12 text-white" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-bold mb-1 line-clamp-1">{course.course_name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {course.teacher_name}
                  </p>
                  <p className="text-sm text-primary font-semibold mb-4">
                    {formatPrice(course.price)}
                  </p>
                  <Link to={`/course/${course.id}`}>
                    <Button
                      size="sm"
                      className="w-full bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500"
                    >
                      View Course
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardHome;