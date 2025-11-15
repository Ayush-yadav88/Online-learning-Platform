import { useState, useEffect } from "react";
import { Clock, Award, Loader2, BookOpen } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface PurchasedCourse {
  enrollment_id: string;
  course_id: string;
  course_name: string;
  title: string;
  description: string;
  price: number;
  category: string;
  cover_image_url: string;
  teacher_name: string;
  teacher_email: string;
  paid_amount: number;
  enrolled_at: string;
  status: string;
}

const YourCourses = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [purchasedCourses, setPurchasedCourses] = useState<PurchasedCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchPurchasedCourses();
    }
  }, [user]);

  const fetchPurchasedCourses = async () => {
    try {
      setLoading(true);

      // Fetch purchased courses with course details
      const { data, error } = await supabase
        .from("enrollments")
        .select(`
          id,
          course_id,
          amount,
          enrolled_at,
          status,
          courses (
            id,
            course_name,
            title,
            description,
            price,
            category,
            cover_image_url,
            teacher_name,
            teacher_email
          )
        `)
        .eq("student_id", user?.id)
        .eq("status", "completed")
        .order("enrolled_at", { ascending: false });

      if (error) throw error;

      // Transform data
      const transformedData = data?.map((enrollment: any) => ({
        enrollment_id: enrollment.id,
        course_id: enrollment.courses.id,
        course_name: enrollment.courses.course_name,
        title: enrollment.courses.title,
        description: enrollment.courses.description,
        price: enrollment.courses.price,
        category: enrollment.courses.category,
        cover_image_url: enrollment.courses.cover_image_url,
        teacher_name: enrollment.courses.teacher_name,
        teacher_email: enrollment.courses.teacher_email,
        paid_amount: enrollment.amount,
        enrolled_at: enrollment.enrolled_at,
        status: enrollment.status,
      })) || [];

      setPurchasedCourses(transformedData);
    } catch (error: any) {
      console.error("Error fetching purchased courses:", error);
      toast({
        title: "Error",
        description: "Failed to load your courses",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(price);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-4xl font-bold mb-2">
          <span className="gradient-text">Your Courses</span>
        </h1>
        <p className="text-muted-foreground">
          Track your learning progress ({purchasedCourses.length} courses)
        </p>
      </div>

      <Tabs defaultValue="enrolled" className="w-full">
        <TabsList className="glass w-full md:w-auto">
          <TabsTrigger value="enrolled" className="flex-1 md:flex-none">
            Purchased Courses ({purchasedCourses.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="flex-1 md:flex-none">
            Completed (0)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="enrolled" className="mt-6">
          {purchasedCourses.length === 0 ? (
            <div className="text-center py-12 glass rounded-2xl">
              <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No courses yet</h3>
              <p className="text-muted-foreground mb-6">
                Start your learning journey by purchasing a course
              </p>
              <Link to="/dashboard/all-courses">
                <Button className="bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500">
                  Browse Courses
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {purchasedCourses.map((course) => (
                <div
                  key={course.enrollment_id}
                  className="glass rounded-2xl p-6 hover:scale-105 hover:glow-cyan transition-all duration-300"
                >
                  <div className="flex gap-6 flex-col md:flex-row">
                    <div className="w-full md:w-40 h-40 rounded-xl overflow-hidden flex-shrink-0">
                      {course.cover_image_url ? (
                        <img
                          src={course.cover_image_url}
                          alt={course.course_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center">
                          <BookOpen className="w-12 h-12 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-2xl font-bold mb-2">
                            {course.course_name}
                          </h3>
                          <p className="text-muted-foreground mb-2">
                            {course.teacher_name}
                          </p>
                          <div className="flex items-center gap-3">
                            {course.category && (
                              <span className="text-xs px-2 py-1 bg-primary/10 rounded-md">
                                {course.category}
                              </span>
                            )}
                            <span className="text-sm text-muted-foreground">
                              Purchased on {formatDate(course.enrolled_at)}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Paid</p>
                          <p className="text-lg font-bold text-green-400">
                            {formatPrice(course.paid_amount)}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="font-semibold">Progress</span>
                            <span className="text-primary">0% Complete</span>
                          </div>
                          <Progress value={0} className="h-2" />
                        </div>

                        <div className="flex items-center gap-6 text-sm text-muted-foreground">
                          <span className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            Start learning
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-3 mt-6">
                        <Link
                          to={`/course/${course.course_id}`}
                          className="flex-1"
                        >
                          <Button className="w-full bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500">
                            Start Learning
                          </Button>
                        </Link>
                        <Button variant="outline" className="glass">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="mt-6">
          <div className="text-center py-12 glass rounded-2xl">
            <Award className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No completed courses yet</h3>
            <p className="text-muted-foreground">
              Complete your courses to earn certificates
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default YourCourses;