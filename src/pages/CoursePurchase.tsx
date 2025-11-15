import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  BookOpen,
  User,
  DollarSign,
  Clock,
  CheckCircle,
  ArrowLeft,
  Loader2,
  Shield,
} from "lucide-react";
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
  teacher_name: string;
  teacher_email: string;
  status: string;
}

// Razorpay types
declare global {
  interface Window {
    Razorpay: any;
  }
}

const CoursePurchase = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user, userProfile } = useAuth();
  const { toast } = useToast();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (courseId) {
      fetchCourseDetails();
    }
  }, [courseId]);

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("id", courseId)
        .eq("status", "published")
        .single();

      if (error) throw error;

      setCourse(data);
    } catch (error: any) {
      console.error("Error fetching course:", error);
      toast({
        title: "Error",
        description: "Failed to load course details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!course || !user || !userProfile) {
      toast({
        title: "Authentication required",
        description: "Please login to purchase this course",
        variant: "destructive",
      });
      return;
    }

    // Check if Razorpay is loaded
    if (!window.Razorpay) {
      toast({
        title: "Payment Error",
        description: "Payment system is not loaded. Please refresh the page.",
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);

    try {
      // Create Razorpay order options
      const options = {
        key: "rzp_test_RbC52nSeeHMNAJ", // Your Razorpay Test Key
        amount: Math.round(paymentBreakdown.total * 100), // Total amount in paise (including gateway fee)
        currency: "INR",
        name: "EduVerse",
        description: course.course_name,
        image: "https://your-logo-url.com/logo.png", // Optional: Your logo URL
        handler: async function (response: any) {
          // Payment success callback
          console.log("Payment Success Response:", response);
          
          setProcessing(true);
          
          // Save enrollment to database
          await saveEnrollment(response);
          
          setProcessing(false);
          
          toast({
            title: "Payment Successful! 🎉",
            description: "You have successfully enrolled in the course",
          });

          // Small delay before redirect
          setTimeout(() => {
            navigate(`/course`);
          }, 1000);
        },
        prefill: {
          name: userProfile.full_name,
          email: userProfile.email,
          contact: "", // Optional: Add phone if available
        },
        notes: {
          course_id: course.id,
          course_name: course.course_name,
          student_id: user.id,
          student_name: userProfile.full_name,
        },
        theme: {
          color: "#6366f1", // Indigo color
        },
        modal: {
          ondismiss: function () {
            setProcessing(false);
            toast({
              title: "Payment Cancelled",
              description: "You have cancelled the payment",
              variant: "destructive",
            });
          },
        },
      };

      console.log("Opening Razorpay with options:", options);
      
      const razorpay = new window.Razorpay(options);
      razorpay.open();
      
      // Reset processing state after opening
      setTimeout(() => {
        setProcessing(false);
      }, 500);
      
    } catch (error: any) {
      console.error("Payment error:", error);
      toast({
        title: "Payment Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
      setProcessing(false);
    }
  };

  const saveEnrollment = async (paymentResponse: any) => {
    try {
      // Save enrollment to database
      const { error } = await supabase.from("enrollments").insert([
        {
          student_id: user?.id,
          course_id: courseId,
          payment_id: paymentResponse.razorpay_payment_id,
          order_id: paymentResponse.razorpay_order_id,
          signature: paymentResponse.razorpay_signature,
          amount: paymentBreakdown.total, // Total amount including gateway fee
          status: "completed",
          enrolled_at: new Date().toISOString(),
        },
      ]);

      if (error) throw error;
    } catch (error: any) {
      console.error("Error saving enrollment:", error);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(price);
  };

  // Calculate payment breakdown
  const calculatePaymentBreakdown = () => {
    if (!course) return { basePrice: 0, gatewayFee: 0, total: 0 };
    
    const basePrice = course.price;
    const gatewayFee = basePrice * 0.02; // 2% gateway fee
    const total = basePrice + gatewayFee;
    
    return {
      basePrice,
      gatewayFee,
      total,
    };
  };

  const paymentBreakdown = calculatePaymentBreakdown();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading course details...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="glass border-white/10 p-8 text-center">
          <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Course Not Found</h2>
          <p className="text-muted-foreground mb-6">
            The course you're looking for doesn't exist or is no longer available.
          </p>
          <Button onClick={() => navigate("/dashboard/all-courses")}>
            Browse Courses
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-500/10 via-indigo-500/10 to-violet-500/10 py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Course Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="glass border-white/10 overflow-hidden">
              {/* Course Image */}
              <div className="h-64 overflow-hidden">
                {course.cover_image_url ? (
                  <img
                    src={course.cover_image_url}
                    alt={course.course_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-sky-400 to-violet-500 flex items-center justify-center">
                    <BookOpen className="w-20 h-20 text-white" />
                  </div>
                )}
              </div>

              {/* Course Info */}
              <div className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <Badge className="bg-primary/20 text-primary border-primary/50">
                    {course.category}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="border-green-500/50 text-green-400"
                  >
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Published
                  </Badge>
                </div>

                <h1 className="text-3xl font-bold mb-4 gradient-text">
                  {course.course_name}
                </h1>

                <p className="text-lg text-muted-foreground mb-6">
                  {course.title}
                </p>

                <Separator className="my-6 bg-white/10" />

                <div className="space-y-4">
                  <h2 className="text-xl font-semibold">Course Description</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {course.description || "No description available."}
                  </p>
                </div>

                <Separator className="my-6 bg-white/10" />

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Instructor
                      </p>
                      <p className="font-semibold">{course.teacher_name}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* What You'll Learn */}
            <Card className="glass border-white/10 p-8">
              <h2 className="text-2xl font-bold mb-6">What You'll Get</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold">Full Lifetime Access</p>
                    <p className="text-sm text-muted-foreground">
                      Access course content anytime, anywhere
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold">Certificate of Completion</p>
                    <p className="text-sm text-muted-foreground">
                      Get certified after completing the course
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold">Expert Instructor</p>
                    <p className="text-sm text-muted-foreground">
                      Learn from industry professionals
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold">Quiz & Assessments</p>
                    <p className="text-sm text-muted-foreground">
                      Test your knowledge with quizzes
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Purchase Card */}
          <div className="lg:col-span-1">
            <Card className="glass border-white/10 p-6 sticky top-6">
              <div className="space-y-6">
                {/* Price Breakdown */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Payment Summary</h3>
                  
                  {/* Base Price */}
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Course Price</span>
                    <span className="font-semibold">
                      {formatPrice(paymentBreakdown.basePrice)}
                    </span>
                  </div>
                  
                  {/* Gateway Fee */}
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground text-sm">
                      Payment Gateway Fee (2%)
                    </span>
                    <span className="text-sm font-medium text-orange-400">
                      + {formatPrice(paymentBreakdown.gatewayFee)}
                    </span>
                  </div>
                  
                  <Separator className="bg-white/10" />
                  
                  {/* Total */}
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-lg">Total Amount</span>
                    <span className="text-2xl font-bold gradient-text">
                      {formatPrice(paymentBreakdown.total)}
                    </span>
                  </div>
                </div>

                <Separator className="bg-white/10" />

                {/* Purchase Button */}
                <Button
                  onClick={handlePurchase}
                  disabled={processing}
                  className="w-full bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500 hover:from-sky-500 hover:to-violet-600 text-lg py-6"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <DollarSign className="w-5 h-5 mr-2" />
                      Continue to Purchase
                    </>
                  )}
                </Button>

                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  {/* <Shield className="w-4 h-4" /> */}
                  {/* <span>Secure payment via Razorpay</span> */}
                </div>

                <Separator className="bg-white/10" />

                {/* Course Includes */}
                <div className="space-y-3">
                  <p className="font-semibold">This course includes:</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-primary" />
                      <span>Video lectures</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-primary" />
                      <span>Quiz assessments</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      <span>Lifetime access</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursePurchase;