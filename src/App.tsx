import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";

// Public Pages
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import Quiz from "./pages/Quiz";
import Certificate from "./pages/Certificate";
import Contact from "./pages/Contact";
import Career from "./pages/Career";
import MyTeam from "./pages/MyTeam";
import NotFound from "./pages/NotFound";

// Student Dashboard
import DashboardLayout from "./components/dashboard/DashboardLayout";
import DashboardHome from "./pages/dashboard/DashboardHome";
import AllCourses from "./pages/dashboard/AllCourses";
import LiveCourses from "./pages/dashboard/LiveCourses";
import YourCourses from "./pages/dashboard/YourCourses";
import DashboardSettings from "./pages/dashboard/DashboardSettings";
import CoursePurchase from "./pages/CoursePurchase";

// Teacher Dashboard
import TeacherLayout from "./components/teacher/TeacherLayout";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import CreateCourse from "./pages/teacher/CreateCourse";
import MyCourses from "./pages/teacher/MyCourses";
import LiveClasses from "./pages/teacher/LiveClasses";
import LiveClassRoom from "./pages/teacher/LiveClassRoom";
import EditCourse from "./pages/teacher/EditCourse";

// Admin Dashboard
import AdminLayout from "./components/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ApproveTeachers from "./pages/admin/ApproveTeachers";
import AdminTodo from "./pages/admin/AdminTodo";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminSettings from "./pages/admin/AdminSettings";


const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* ========== PUBLIC ROUTES ========== */}
            <Route path="/" element={<Index />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/career" element={<Career />} />
            <Route path="/my-team" element={<MyTeam />} />
            
            {/* ========== AUTH ROUTES ========== */}
            <Route path="/login/:role" element={<Login />} />
            <Route path="/signup/:role" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            
            {/* ========== STUDENT DASHBOARD ROUTES (Protected) ========== */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <DashboardLayout>
                    <DashboardHome />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/course/:id"
              element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <CourseDetail />
                </ProtectedRoute>
              }
            />
            <Route
  path="/purchase/:courseId"
  element={
    <ProtectedRoute allowedRoles={["student"]}>
      <CoursePurchase />
    </ProtectedRoute>
  }
/>
            <Route
              path="/dashboard/all-courses"
              element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <DashboardLayout>
                    <AllCourses />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/live-courses"
              element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <DashboardLayout>
                    <LiveCourses />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/your-courses"
              element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <DashboardLayout>
                    <YourCourses />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/settings"
              element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <DashboardLayout>
                    <DashboardSettings />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            
            {/* ========== QUIZ & CERTIFICATE (Protected - Student Only) ========== */}
            <Route
              path="/quiz/:id"
              element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <Quiz />
                </ProtectedRoute>
              }
            />
            <Route
              path="/certificate"
              element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <Certificate />
                </ProtectedRoute>
              }
            />
            
            {/* ========== TEACHER DASHBOARD ROUTES (Protected) ========== */}
            <Route
              path="/teacher"
              element={
                <ProtectedRoute allowedRoles={["teacher"]}>
                  <TeacherLayout>
                    <TeacherDashboard />
                  </TeacherLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/create-course"
              element={
                <ProtectedRoute allowedRoles={["teacher"]}>
                  <TeacherLayout>
                    <CreateCourse />
                  </TeacherLayout>
                </ProtectedRoute>
              }
            />
             <Route
             path="/teacher/edit-course/:id"
              element={
                <ProtectedRoute allowedRoles={["teacher"]}>
                  <TeacherLayout>
                    <EditCourse />
                  </TeacherLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/my-courses"
              element={
                <ProtectedRoute allowedRoles={["teacher"]}>
                  <TeacherLayout>
                    <MyCourses />
                  </TeacherLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/live-classes"
              element={
                <ProtectedRoute allowedRoles={["teacher"]}>
                  <TeacherLayout>
                    <LiveClasses />
                  </TeacherLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher/live-class/:classId"
              element={
                <ProtectedRoute allowedRoles={["teacher"]}>
                  <TeacherLayout>
                    <LiveClassRoom />
                  </TeacherLayout>
                </ProtectedRoute>
              }
            />
            
            {/* ========== ADMIN DASHBOARD ROUTES (Protected) ========== */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminLayout>
                    <AdminDashboard />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminLayout>
                    <AdminUsers />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/approve-teachers"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminLayout>
                    <ApproveTeachers />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/todo"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminLayout>
                    <AdminTodo />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminLayout>
                    <AdminSettings />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            
            {/* ========== CATCH-ALL & ERROR ROUTES ========== */}
            {/* ADD ALL CUSTOM ROUTES ABOVE THIS LINE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;