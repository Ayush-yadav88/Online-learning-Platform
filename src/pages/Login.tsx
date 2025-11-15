import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { User, GraduationCap, Shield, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/lib/supabaseClient";

const roleConfig = {
  student: { icon: User, title: "Student Login", color: "sky" },
  teacher: { icon: GraduationCap, title: "Teacher Login", color: "indigo" },
  admin: { icon: Shield, title: "Admin Login", color: "violet" },
};

const Login = () => {
  const { role = "student" } = useParams<{ role: string }>();
  const navigate = useNavigate();
  const config = roleConfig[role as keyof typeof roleConfig] || roleConfig.student;
  const Icon = config.icon;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsPending(false);
    setLoading(true);

    try {
      // Login with Supabase
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      if (authData.user) {
        // Check user profile from profiles table
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role, is_approved, approval_status, is_blocked")
          .eq("id", authData.user.id)
          .single();

        if (profileError) throw profileError;

        // Check if user is blocked
        if (profile.is_blocked) {
          await supabase.auth.signOut();
          throw new Error("Your account has been blocked. Please contact administrator.");
        }

        // Verify role matches
        if (profile.role !== role) {
          await supabase.auth.signOut();
          throw new Error(`This account is not registered as a ${role}. Please login with the correct role.`);
        }

        // Check approval status for teachers
        if (role === "teacher" && !profile.is_approved) {
          await supabase.auth.signOut();
          
          if (profile.approval_status === "pending") {
            setIsPending(true);
            throw new Error("Your teacher application is pending approval. Please wait for admin approval.");
          } else if (profile.approval_status === "rejected") {
            throw new Error("Your teacher application has been rejected. Please contact support for more information.");
          } else {
            throw new Error("Your account is not approved yet. Please contact support.");
          }
        }

        // Success - navigate to dashboard
        navigate("/dashboard");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred during login");
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-sky-500/20 via-indigo-500/20 to-violet-500/20" />
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-sky-400/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-violet-500/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-md mx-auto">
          <div className="bg-white/10 backdrop-blur-lg p-8 rounded-3xl shadow-2xl border border-white/20">
            {/* Header */}
            <div className="text-center mb-8">
              <div className={`w-20 h-20 bg-gradient-to-br from-${config.color}-400 to-${config.color}-600 rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                <Icon className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500 bg-clip-text text-transparent mb-2">
                {config.title}
              </h1>
              <p className="text-gray-300">Welcome back! Please login to continue</p>
            </div>

            {/* Pending Approval Alert */}
            {isPending && (
              <Alert className="mb-6 bg-yellow-500/20 border-yellow-500/50">
                <AlertCircle className="h-4 w-4 text-yellow-400" />
                <AlertDescription className="text-yellow-200">
                  Your teacher application is under review. You'll receive an email once approved.
                </AlertDescription>
              </Alert>
            )}

            {/* Error Message */}
            {error && !isPending && (
              <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-200">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white/10 border-white/20 focus:border-indigo-400 text-white placeholder:text-gray-400"
                  required
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-200">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-white/10 border-white/20 focus:border-indigo-400 text-white placeholder:text-gray-400"
                  required
                  disabled={loading}
                />
              </div>

              <div className="flex items-center justify-between">
                <Link
                  to="/forgot-password"
                  className="text-sm text-indigo-400 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500 hover:shadow-lg hover:shadow-indigo-500/50 hover:scale-105 transition-all duration-300 text-lg py-6 text-white font-semibold"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  "Login"
                )}
              </Button>
            </form>

            {/* Footer */}
            <div className="mt-6 text-center text-sm">
              <p className="text-gray-300">
                Don't have an account?{" "}
                <Link
                  to={`/signup/${role}`}
                  className="text-indigo-400 hover:underline font-semibold"
                >
                  Sign up here
                </Link>
              </p>
            </div>

            {/* Role Switcher */}
            <div className="mt-6 pt-6 border-t border-white/10">
              <p className="text-center text-sm text-gray-300 mb-3">Login as:</p>
              <div className="flex gap-2">
                <Link to="/login/student" className="flex-1">
                  <Button
                    variant={role === "student" ? "default" : "outline"}
                    className="w-full"
                    size="sm"
                    disabled={loading}
                  >
                    Student
                  </Button>
                </Link>
                <Link to="/login/teacher" className="flex-1">
                  <Button
                    variant={role === "teacher" ? "default" : "outline"}
                    className="w-full"
                    size="sm"
                    disabled={loading}
                  >
                    Teacher
                  </Button>
                </Link>
                <Link to="/login/admin" className="flex-1">
                  <Button
                    variant={role === "admin" ? "default" : "outline"}
                    className="w-full"
                    size="sm"
                    disabled={loading}
                  >
                    Admin
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          <div className="text-center mt-6">
            <Link to="/" className="text-gray-300 hover:text-indigo-400 transition-colors">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;