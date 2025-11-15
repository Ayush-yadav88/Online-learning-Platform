import { Award, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState, useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const Certificate = () => {
  const [userName, setUserName] = useState("");
  const [courseName, setCourseName] = useState("");
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const certificateRef = useRef(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        console.log("🔍 Starting fetchUserData...");
        
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        console.log("Session:", session);
        console.log("Session error:", sessionError);
        
        if (session?.user) {
          setIsAuthenticated(true);
          console.log("✅ User authenticated:", session.user.id);
          
          // Fetch profile
          console.log("🔍 Fetching profile...");
          const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('full_name, email')
            .eq('id', session.user.id)
            .single();

          console.log("Profile data:", profile);
          console.log("Profile error:", profileError);
          
          if (profileError) {
            console.error("❌ Profile fetch error:", profileError);
            setUserName(session.user.email?.split('@')[0] || 'Student');
          } else if (profile) {
            console.log("✅ Profile found:", profile.full_name);
            setUserName(profile.full_name || session.user.email?.split('@')[0] || 'Student');
          }

          // Fetch course name
          await fetchCourseName(session.user.id);
        } else {
          console.log("❌ No session found");
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('❌ Error in fetchUserData:', error);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    const fetchCourseName = async (userId: string) => {
      try {
        console.log("🔍 Fetching course for user:", userId);
        
        // Method 1: Check enrollments
        const { data: enrollments, error: enrollError } = await supabase
          .from('enrollments')
          .select('course_id')
          .eq('student_id', userId)
          .order('enrolled_at', { ascending: false })
          .limit(1);

        console.log("Enrollments:", enrollments);
        console.log("Enrollment error:", enrollError);

        if (enrollments && enrollments.length > 0) {
          const courseId = enrollments[0].course_id;
          console.log("✅ Found enrollment with course ID:", courseId);
          
          const { data: course, error: courseError } = await supabase
            .from('courses')
            .select('course_name, title')
            .eq('id', courseId)
            .single();

          console.log("Course data:", course);
          console.log("Course error:", courseError);

          if (course) {
            const nameToShow = course.course_name || course.title;
            console.log("✅ Course found:", nameToShow);
            setCourseName(nameToShow);
            return;
          }
        }

        // Method 2: Get any published course
        console.log("🔍 Trying to get any published course...");
        const { data: anyCourse, error: anyCourseError } = await supabase
          .from('courses')
          .select('course_name, title')
          .eq('status', 'published')
          .limit(1)
          .single();

        console.log("Any course:", anyCourse);
        
        if (anyCourse) {
          setCourseName(anyCourse.course_name || anyCourse.title);
        } else {
          setCourseName("Complete Web Development Bootcamp");
        }

      } catch (error) {
        console.error('❌ Error in fetchCourseName:', error);
        setCourseName("Complete Web Development Bootcamp");
      }
    };

    fetchUserData();

    // Auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log("Auth state changed:", event, session);
        if (session?.user) {
          setIsAuthenticated(true);
          await fetchUserData();
        } else {
          setIsAuthenticated(false);
          setUserName("");
          setCourseName("");
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Download Certificate as PDF - HIGH QUALITY
  const downloadCertificate = async () => {
    if (!certificateRef.current) return;

    setDownloading(true);
    try {
      const certificateElement = certificateRef.current;
      
      // Hide download button temporarily during capture
      const downloadButtons = certificateElement.querySelectorAll('button');
      downloadButtons.forEach(btn => {
        btn.style.visibility = 'hidden';
      });

      // Create high quality canvas
      const canvas = await html2canvas(certificateElement, {
        scale: 3, // High resolution
        useCORS: true,
        logging: false,
        backgroundColor: null,
        width: certificateElement.scrollWidth,
        height: certificateElement.scrollHeight,
        scrollX: 0,
        scrollY: 0,
        windowWidth: certificateElement.scrollWidth,
        windowHeight: certificateElement.scrollHeight
      });

      // Show download buttons again
      downloadButtons.forEach(btn => {
        btn.style.visibility = 'visible';
      });

      // Convert canvas to image
      const imgData = canvas.toDataURL('image/png', 1.0);
      
      // Create PDF in landscape mode
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      // Calculate aspect ratio to fit image properly
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = (pdfHeight - imgHeight * ratio) / 2;
      
      // Add image to PDF with proper scaling
      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      
      // Generate professional filename
      const fileName = `Certificate_${userName.replace(/\s+/g, '_')}_${courseName.replace(/\s+/g, '_')}.pdf`;
      
      // Download PDF
      pdf.save(fileName);

    } catch (error) {
      console.error('Error downloading certificate:', error);
      alert('Error downloading certificate. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  // Alternative: Download as High Quality PNG
  const downloadAsImage = async () => {
    if (!certificateRef.current) return;

    setDownloading(true);
    try {
      const certificateElement = certificateRef.current;
      
      // Hide download buttons temporarily
      const downloadButtons = certificateElement.querySelectorAll('button');
      downloadButtons.forEach(btn => {
        btn.style.visibility = 'hidden';
      });

      const canvas = await html2canvas(certificateElement, {
        scale: 3, // High resolution
        useCORS: true,
        logging: false,
        backgroundColor: null
      });

      // Show download buttons again
      downloadButtons.forEach(btn => {
        btn.style.visibility = 'visible';
      });

      // Convert to high quality image and download
      const link = document.createElement('a');
      link.download = `Certificate_${userName.replace(/\s+/g, '_')}_${courseName.replace(/\s+/g, '_')}.png`;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();

    } catch (error) {
      console.error('Error downloading image:', error);
      alert('Error downloading certificate. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg">Loading your certificate...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please Login to View Certificate</h1>
          <p className="text-muted-foreground mb-4">
            You need to be logged in to access your certificate.
          </p>
          <Button 
            onClick={() => window.location.href = '/login'}
            className="bg-primary text-primary-foreground"
          >
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12 animate-fade-in">
              <h1 className="text-5xl font-bold mb-4">
                Your <span className="gradient-text">Certificate</span>
              </h1>
              <p className="text-xl text-muted-foreground">
                Congratulations on completing the course!
              </p>
            </div>

            {/* Certificate - with ref for download */}
            <div ref={certificateRef} className="relative animate-fade-in">
              <div className="glass-strong p-12 rounded-3xl border-2 border-primary/30 shadow-2xl">
                {/* Decorative corners */}
                <div className="absolute top-4 left-4 w-16 h-16 border-t-4 border-l-4 border-primary rounded-tl-3xl" />
                <div className="absolute top-4 right-4 w-16 h-16 border-t-4 border-r-4 border-primary rounded-tr-3xl" />
                <div className="absolute bottom-4 left-4 w-16 h-16 border-b-4 border-l-4 border-primary rounded-bl-3xl" />
                <div className="absolute bottom-4 right-4 w-16 h-16 border-b-4 border-r-4 border-primary rounded-br-3xl" />

                <div className="text-center space-y-8">
                  <div className="w-24 h-24 bg-gradient-to-br from-sky-400 to-violet-500 rounded-full flex items-center justify-center mx-auto animate-float">
                    <Award className="w-12 h-12 text-white" />
                  </div>

                  <div>
                    <h2 className="text-3xl font-bold text-muted-foreground mb-2">
                      Certificate of Completion
                    </h2>
                    <p className="text-muted-foreground">This is to certify that</p>
                  </div>

                  <h3 className="text-5xl font-bold gradient-text">
                    {userName || "Loading..."}
                  </h3>

                  <div className="space-y-2">
                    <p className="text-muted-foreground">has successfully completed</p>
                    <h4 className="text-3xl font-bold">
                      {courseName || "Course Name Loading..."}
                    </h4>
                  </div>

                  <div className="flex justify-center gap-16 pt-8">
                    <div>
                      <div className="h-px w-48 bg-gradient-to-r from-transparent via-primary to-transparent mb-2" />
                      <p className="text-sm text-muted-foreground">Instructor Signature</p>
                      <p className="font-semibold">Sarah Johnson</p>
                    </div>
                    <div>
                      <div className="h-px w-48 bg-gradient-to-r from-transparent via-primary to-transparent mb-2" />
                      <p className="text-sm text-muted-foreground">Date</p>
                      <p className="font-semibold">
                        {new Date().toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4">
                    <p className="text-sm text-muted-foreground">
                      Certificate ID: EDU-{new Date().getFullYear()}-{Math.random().toString(36).substr(2, 9).toUpperCase()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Download Buttons */}
              <div className="text-center mt-8 space-x-4">
                <Button
                  size="lg"
                  onClick={downloadCertificate}
                  disabled={downloading}
                  className="bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500 hover:shadow-lg hover:shadow-primary/50 hover:scale-105 transition-all duration-300"
                >
                  <Download className="w-5 h-5 mr-2" />
                  {downloading ? "Downloading..." : "Download as PDF"}
                </Button>
                
                <Button
                  size="lg"
                  variant="outline"
                  onClick={downloadAsImage}
                  disabled={downloading}
                  className="border-primary text-primary hover:bg-primary hover:text-white"
                >
                  <Download className="w-5 h-5 mr-2" />
                  {downloading ? "Downloading..." : "Download as Image"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* <Footer /> */}
    </div>
  );
};

export default Certificate;