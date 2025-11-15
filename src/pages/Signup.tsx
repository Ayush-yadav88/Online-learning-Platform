import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { User, GraduationCap, Shield, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabaseClient";

const roleConfig = {
  student: { icon: User, title: "Student Signup", color: "sky" },
  teacher: { icon: GraduationCap, title: "Teacher Signup", color: "indigo" },
  admin: { icon: Shield, title: "Admin Signup", color: "violet" },
};

const Signup = () => {
  const { role = "student" } = useParams<{ role: string }>();
  const navigate = useNavigate();
  const config = roleConfig[role as keyof typeof roleConfig] || roleConfig.student;
  const Icon = config.icon;

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords don't match!");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);

    try {
      // Sign up with Supabase
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.name,
            role: role,
          },
        },
      });

      if (authError) throw authError;

      if (authData.user) {
        // Insert user profile in profiles table
        const { error: profileError } = await supabase
          .from("profiles")
          .insert([
            {
              id: authData.user.id,
              full_name: formData.name,
              email: formData.email,
              role: role,
              created_at: new Date().toISOString(),
            },
          ]);

        if (profileError) throw profileError;

        alert("Registration successful! Please check your email to verify your account.");
        navigate(`/login/${role}`);
      }
    } catch (err: any) {
      setError(err.message || "An error occurred during signup");
      console.error("Signup error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden py-12">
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
              <p className="text-gray-300">Create your account to get started</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-gray-200">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-white/10 border-white/20 focus:border-indigo-400 text-white placeholder:text-gray-400"
                  required
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-200">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="bg-white/10 border-white/20 focus:border-indigo-400 text-white placeholder:text-gray-400"
                  required
                  disabled={loading}
                  minLength={6}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-gray-200">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="bg-white/10 border-white/20 focus:border-indigo-400 text-white placeholder:text-gray-400"
                  required
                  disabled={loading}
                  minLength={6}
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500 hover:shadow-lg hover:shadow-indigo-500/50 hover:scale-105 transition-all duration-300 text-lg py-6 text-white font-semibold"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>
            </form>

            {/* Footer */}
            <div className="mt-6 text-center text-sm">
              <p className="text-gray-300">
                Already have an account?{" "}
                <Link
                  to={`/login/${role}`}
                  className="text-indigo-400 hover:underline font-semibold"
                >
                  Login here
                </Link>
              </p>
            </div>

            {/* Role Switcher */}
            <div className="mt-6 pt-6 border-t border-white/10">
              <p className="text-center text-sm text-gray-300 mb-3">Sign up as:</p>
              <div className="flex gap-2">
                <Link to="/signup/student" className="flex-1">
                  <Button
                    variant={role === "student" ? "default" : "outline"}
                    className="w-full"
                    size="sm"
                    disabled={loading}
                  >
                    Student
                  </Button>
                </Link>
                <Link to="/signup/teacher" className="flex-1">
                  <Button
                    variant={role === "teacher" ? "default" : "outline"}
                    className="w-full"
                    size="sm"
                    disabled={loading}
                  >
                    Teacher
                  </Button>
                </Link>
                <Link to="/signup/admin" className="flex-1">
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

export default Signup;