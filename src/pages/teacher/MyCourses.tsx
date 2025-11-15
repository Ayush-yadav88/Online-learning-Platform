import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Users, DollarSign, Edit, Trash2, Eye, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface Course {
  id: string;
  course_name: string;
  title: string;
  description: string;
  price: number;
  category: string;
  cover_image_url: string;
  video_zip_url: string;
  teacher_id: string;
  teacher_name: string;
  teacher_email: string;
  status: string;
  created_at: string;
  updated_at: string;
}

const MyCourses = () => {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Fetch teacher's courses
  useEffect(() => {
    if (user) {
      fetchMyCourses();
    }
  }, [user]);

  const fetchMyCourses = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('teacher_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setCourses(data || []);
    } catch (error: any) {
      console.error('Error fetching courses:', error);
      toast({
        title: "Error",
        description: "Failed to load your courses",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      return;
    }

    try {
      setDeletingId(courseId);

      // Get course details to delete files from storage
      const course = courses.find(c => c.id === courseId);
      
      if (course) {
        // Delete cover image from storage
        if (course.cover_image_url) {
          const coverPath = course.cover_image_url.split('/').slice(-2).join('/');
          await supabase.storage.from('courses').remove([coverPath]);
        }

        // Delete video zip from storage
        if (course.video_zip_url) {
          const videoPath = course.video_zip_url.split('/').slice(-2).join('/');
          await supabase.storage.from('courses').remove([videoPath]);
        }
      }

      // Delete course from database
      const { error } = await supabase
        .from('courses')
        .delete()
        .eq('id', courseId);

      if (error) throw error;

      toast({
        title: "Course deleted",
        description: "Your course has been successfully deleted",
      });

      // Refresh courses list
      fetchMyCourses();
    } catch (error: any) {
      console.error('Error deleting course:', error);
      toast({
        title: "Error",
        description: "Failed to delete course. Please try again.",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'published':
        return 'bg-green-500/20 text-green-400 border-green-500/50';
      case 'draft':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
      case 'archived':
        return 'bg-gray-500/20 text-gray-400 border-gray-500/50';
      default:
        return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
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
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text mb-2">My Courses</h1>
          <p className="text-muted-foreground">
            Manage and track your uploaded courses ({courses.length} total)
          </p>
        </div>
        <Link to="/teacher/create-course">
          <Button className="gap-2 bg-gradient-to-r from-sky-400 to-violet-500 hover:from-sky-500 hover:to-violet-600">
            <BookOpen className="w-4 h-4" />
            Create New Course
          </Button>
        </Link>
      </div>

      {courses.length === 0 ? (
        <Card className="glass border-white/10 p-12 text-center">
          <div className="max-w-md mx-auto space-y-4">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
              <BookOpen className="w-10 h-10 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">No courses yet</h3>
            <p className="text-muted-foreground">
              Start creating your first course and share your knowledge with students worldwide.
            </p>
            <Link to="/teacher/create-course">
              <Button className="gap-2 bg-gradient-to-r from-sky-400 to-violet-500">
                <BookOpen className="w-4 h-4" />
                Create Your First Course
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {courses.map((course) => (
            <Card
              key={course.id}
              className="glass border-white/10 overflow-hidden hover:border-primary/50 transition-all duration-300"
            >
              <div className="relative h-48 overflow-hidden">
                {course.cover_image_url ? (
                  <img
                    src={course.cover_image_url}
                    alt={course.course_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-sky-400/20 to-violet-500/20 flex items-center justify-center">
                    <BookOpen className="w-16 h-16 text-muted-foreground" />
                  </div>
                )}
                <div className="absolute top-4 right-4">
                  <Badge className={`backdrop-blur-sm border ${getStatusColor(course.status)}`}>
                    {course.status.charAt(0).toUpperCase() + course.status.slice(1)}
                  </Badge>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <h3 className="text-xl font-semibold mb-2">{course.course_name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                    {course.title}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4" />
                      {formatPrice(course.price)}
                    </span>
                    {course.category && (
                      <span className="px-2 py-1 bg-primary/10 rounded-md text-xs">
                        {course.category}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <div>
                    <p className="text-xs text-muted-foreground">Created</p>
                    <p className="font-semibold text-sm">{formatDate(course.created_at)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Updated</p>
                    <p className="font-semibold text-sm">{formatDate(course.updated_at)}</p>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 gap-2"
                    asChild
                  >
                    <Link to={`/course/${course.id}`}>
                      <Eye className="w-4 h-4" />
                      View
                    </Link>
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 gap-2"
                    asChild
                  >
                    <Link to={`/teacher/edit-course/${course.id}`}>
                      <Edit className="w-4 h-4" />
                      Edit
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 border-destructive/50 text-destructive hover:bg-destructive/10"
                    onClick={() => handleDeleteCourse(course.id)}
                    disabled={deletingId === course.id}
                  >
                    {deletingId === course.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCourses;