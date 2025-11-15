import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { user, userRole, loading } = useAuth();

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-500/20 via-indigo-500/20 to-violet-500/20">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-indigo-500 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // Not logged in - redirect to login
  if (!user) {
    return <Navigate to="/login/student" replace />;
  }

  // Check role authorization
  if (allowedRoles && userRole && !allowedRoles.includes(userRole)) {
    // Redirect to appropriate dashboard based on user's actual role
    if (userRole === "admin") {
      return <Navigate to="/admin" replace />;
    } else if (userRole === "teacher") {
      return <Navigate to="/teacher" replace />;
    } else if (userRole === "student") {
      return <Navigate to="/dashboard" replace />;
    }
    
    // If no matching role, show unauthorized
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-500/20 via-indigo-500/20 to-violet-500/20">
        <div className="text-center bg-white/10 backdrop-blur-lg p-8 rounded-3xl border border-white/20">
          <h1 className="text-3xl font-bold text-red-500 mb-4">Unauthorized</h1>
          <p className="text-gray-300 mb-6">
            You don't have permission to access this page.
          </p>
          <a
            href="/"
            className="inline-block bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
          >
            Go to Home
          </a>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};