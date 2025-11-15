import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Play, CheckCircle, Clock, Star, Award, Loader2, FileVideo, BookOpen, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import Footer from "@/components/Footer";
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
  video_urls: string[]; // ✅ Changed from video_zip_url to video_urls array
  video_count: number;   // ✅ Added video count
  teacher_name: string;
}

interface Question {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  explanation: string;
  difficulty: string;
}

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [course, setCourse] = useState<Course | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0); // ✅ Track current video
  const [watchedVideos, setWatchedVideos] = useState<number[]>([]); // ✅ Track watched videos

  useEffect(() => {
    if (id && user) {
      checkAccessAndFetchData();
    }
  }, [id, user]);

  const checkAccessAndFetchData = async () => {
    try {
      setLoading(true);

      // Check if user purchased this course
      const { data: enrollment, error: enrollError } = await supabase
        .from("enrollments")
        .select("*")
        .eq("student_id", user?.id)
        .eq("course_id", id)
        .eq("status", "completed")
        .single();

      if (enrollError || !enrollment) {
        toast({
          title: "Access Denied",
          description: "Please purchase this course to access the content",
          variant: "destructive",
        });
        navigate("/dashboard/all-courses");
        return;
      }

      setHasAccess(true);

      // Fetch course details
      const { data: courseData, error: courseError } = await supabase
        .from("courses")
        .select("*")
        .eq("id", id)
        .single();

      if (courseError) throw courseError;
      
      console.log("✅ Course data:", courseData);
      console.log("📹 Video URLs:", courseData.video_urls);
      console.log("🔢 Video count:", courseData.video_count);
      
      setCourse(courseData);

      // Fetch quiz questions for this course
      const { data: questionsData, error: questionsError } = await supabase
        .from("course_questions")
        .select("*")
        .eq("course_id", id)
        .order("created_at", { ascending: true });

      if (questionsError) throw questionsError;
      setQuestions(questionsData || []);

    } catch (error: any) {
      console.error("Error:", error);
      toast({
        title: "Error",
        description: "Failed to load course details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleMarkComplete = async () => {
    if (!course || !user) return;

    try {
      // Update enrollment progress
      const { error } = await supabase
        .from("enrollments")
        .update({
          progress: 100,
          completed_at: new Date().toISOString(),
        })
        .eq("student_id", user.id)
        .eq("course_id", course.id);

      if (error) throw error;

      toast({
        title: "Course Completed! 🎉",
        description: "Congratulations! You can now download your certificate.",
      });

      // Redirect to certificate page
      setTimeout(() => {
        navigate(`/certificate?courseId=${course.id}`);
      }, 1500);
    } catch (error: any) {
      console.error("Error marking complete:", error);
      toast({
        title: "Error",
        description: "Failed to mark course as complete",
        variant: "destructive",
      });
    }
  };

  // ✅ Mark video as watched when it ends
  const handleVideoEnd = () => {
    if (!watchedVideos.includes(currentVideoIndex)) {
      setWatchedVideos([...watchedVideos, currentVideoIndex]);
      
      toast({
        title: "Video Completed! ✅",
        description: `Lesson ${currentVideoIndex + 1} marked as complete`,
      });

      // Auto-play next video if available
      if (course && currentVideoIndex < course.video_urls.length - 1) {
        setTimeout(() => {
          setCurrentVideoIndex(currentVideoIndex + 1);
        }, 1000);
      }
    }
  };

  // ✅ Calculate progress based on watched videos
  const calculateProgress = () => {
    if (!course || course.video_count === 0) return 0;
    return Math.round((watchedVideos.length / course.video_count) * 100);
  };

  // ✅ Get video filename from URL
  const getVideoName = (url: string, index: number) => {
    try {
      const filename = url.split('/').pop()?.split('?')[0] || '';
      // Remove timestamp and sanitized prefix
      const cleanName = filename
        .replace(/video_\d+_\d+_/g, '')
        .replace(/_/g, ' ')
        .replace(/\.[^/.]+$/, ''); // Remove extension
      return cleanName || `Lesson ${index + 1}`;
    } catch {
      return `Lesson ${index + 1}`;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading course...</p>
        </div>
      </div>
    );
  }

  if (!hasAccess || !course) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">No Access</h2>
          <p className="text-muted-foreground mb-6">
            You need to purchase this course to access the content.
          </p>
          <Link to="/dashboard/all-courses">
            <Button className="bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500">
              Browse Courses
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const progress = calculateProgress();
  const hasVideos = course.video_urls && course.video_urls.length > 0;

  return (
    <div className="min-h-screen">
      <div className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Video Player */}
              <div className="glass rounded-2xl overflow-hidden">
                {hasVideos ? (
                  <div className="space-y-4">
                    {/* Video Player */}
                    <video
                      key={currentVideoIndex} // Force re-render on video change
                      className="w-full aspect-video bg-black"
                      controls
                      controlsList="nodownload" // Optional: prevent download
                      onEnded={handleVideoEnd}
                      autoPlay
                    >
                      <source src={course.video_urls[currentVideoIndex]} type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>

                    {/* Video Info Bar */}
                    <div className="px-6 pb-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-lg">
                            Lesson {currentVideoIndex + 1}: {getVideoName(course.video_urls[currentVideoIndex], currentVideoIndex)}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Video {currentVideoIndex + 1} of {course.video_count}
                          </p>
                        </div>
                        {watchedVideos.includes(currentVideoIndex) && (
                          <div className="flex items-center gap-2 text-green-400">
                            <CheckCircle className="w-5 h-5" />
                            <span className="text-sm font-medium">Completed</span>
                          </div>
                        )}
                      </div>

                      {/* Navigation Buttons */}
                      <div className="flex gap-3 mt-4">
                        <Button
                          variant="outline"
                          disabled={currentVideoIndex === 0}
                          onClick={() => setCurrentVideoIndex(currentVideoIndex - 1)}
                          className="flex-1"
                        >
                          ← Previous Lesson
                        </Button>
                        <Button
                          variant="outline"
                          disabled={currentVideoIndex === course.video_urls.length - 1}
                          onClick={() => setCurrentVideoIndex(currentVideoIndex + 1)}
                          className="flex-1"
                        >
                          Next Lesson →
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-video bg-gradient-to-br from-sky-500/20 to-violet-500/20 flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto">
                        <FileVideo className="w-10 h-10 text-primary" />
                      </div>
                      <p className="text-muted-foreground">No videos available for this course</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Course Info */}
              <div className="glass p-6 rounded-2xl">
                <h1 className="text-3xl font-bold mb-4">{course.course_name}</h1>
                <p className="text-muted-foreground mb-6">{course.title}</p>
                <div className="flex items-center gap-6 text-sm mb-6">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-muted-foreground" />
                    <span>{course.teacher_name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileVideo className="w-5 h-5 text-muted-foreground" />
                    <span>{course.video_count} Videos</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-muted-foreground" />
                    <span>Certificate Available</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-semibold">Your Progress</span>
                      <span className="text-sm text-muted-foreground">
                        {watchedVideos.length} / {course.video_count} videos watched ({progress}%)
                      </span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <Tabs defaultValue="description" className="glass rounded-2xl p-6">
                <TabsList className="glass w-full">
                  <TabsTrigger value="description" className="flex-1">Description</TabsTrigger>
                  <TabsTrigger value="quiz" className="flex-1">
                    Quiz ({questions.length})
                  </TabsTrigger>
                  <TabsTrigger value="progress" className="flex-1">Progress</TabsTrigger>
                </TabsList>
                <TabsContent value="description" className="mt-6 space-y-4">
                  <h3 className="text-xl font-bold">About This Course</h3>
                  <p className="text-muted-foreground">
                    {course.description || "No description available."}
                  </p>
                  <h4 className="text-lg font-semibold mt-6">Course Details</h4>
                  <ul className="space-y-2 text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
                      <span>Instructor: {course.teacher_name}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
                      <span>Category: {course.category}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
                      <span>Total Videos: {course.video_count}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
                      <span>Quiz Questions: {questions.length}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
                      <span>Lifetime Access</span>
                    </li>
                  </ul>
                </TabsContent>
                <TabsContent value="quiz" className="mt-6">
                  {questions.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground mb-4">
                        No quiz available for this course yet.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <p className="text-muted-foreground mb-4">
                        Test your knowledge with {questions.length} quiz questions
                      </p>
                      <Link to={`/quiz/${id}`}>
                        <Button className="w-full bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500">
                          Start Quiz ({questions.length} Questions)
                        </Button>
                      </Link>
                    </div>
                  )}
                </TabsContent>
                <TabsContent value="progress" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Course Videos</span>
                      <span className="text-muted-foreground">
                        {watchedVideos.length} of {course.video_count} watched
                      </span>
                    </div>
                    <Progress value={progress} className="h-2" />
                    
                    {progress === 100 && (
                      <div className="mt-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg">
                        <p className="text-green-400 font-semibold mb-2">
                          🎉 Course Completed!
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Congratulations! You can now get your certificate.
                        </p>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Sidebar - Video Playlist */}
            <div className="lg:col-span-1">
              <div className="glass rounded-2xl p-6 sticky top-24 space-y-6">
                {/* Video Playlist */}
                {hasVideos && (
                  <div>
                    <h2 className="text-xl font-bold mb-4">
                      Course Videos ({course.video_count})
                    </h2>
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                      {course.video_urls.map((videoUrl, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentVideoIndex(index)}
                          className={`w-full text-left p-4 rounded-xl transition-all ${
                            currentVideoIndex === index
                              ? 'bg-primary/20 border-2 border-primary'
                              : 'glass hover:bg-white/10'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                              watchedVideos.includes(index)
                                ? 'bg-green-500/20'
                                : currentVideoIndex === index
                                ? 'bg-primary/30'
                                : 'bg-primary/10'
                            }`}>
                              {watchedVideos.includes(index) ? (
                                <CheckCircle className="w-4 h-4 text-green-400" />
                              ) : (
                                <Play className="w-4 h-4 text-primary" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-sm mb-1">
                                Lesson {index + 1}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {getVideoName(videoUrl, index)}
                              </p>
                            </div>
                            {currentVideoIndex === index && (
                              <ChevronRight className="w-5 h-5 text-primary flex-shrink-0" />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quiz Section */}
                {questions.length > 0 && (
                  <div>
                    <h2 className="text-xl font-bold mb-4">
                      Quiz Questions ({questions.length})
                    </h2>
                    <Link to={`/quiz/${id}`}>
                      <Button className="w-full bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500">
                        Start Quiz
                      </Button>
                    </Link>
                  </div>
                )}
                
                {progress === 100 && (
                  <Button 
                    onClick={handleMarkComplete}
                    className="w-full bg-gradient-to-r from-green-400 to-emerald-500 hover:shadow-lg"
                  >
                    Get Certificate
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default CourseDetail;