import { useState, useEffect } from "react";
import { Search, MoreVertical, Ban, CheckCircle, Eye, ShoppingCart, BookOpen, Activity, Loader2, Users, GraduationCap, Shield, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/lib/supabaseClient";
import { useToast } from "@/hooks/use-toast";

interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: string;
  is_blocked: boolean;
  created_at: string;
  updated_at: string;
}

interface UserActivity {
  enrollments: number;
  totalSpent: number;
  completedCourses: number;
  coursesCreated?: number;
  totalRevenue?: number;
  totalStudents?: number;
}

const AdminUsers = () => {
  const { toast } = useToast();
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [teachers, setTeachers] = useState<UserProfile[]>([]);
  const [admins, setAdmins] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [userActivity, setUserActivity] = useState<UserActivity | null>(null);
  const [showActivityDialog, setShowActivityDialog] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const usersData = data || [];
      setAllUsers(usersData);
      
      // Separate users by role
      setStudents(usersData.filter(u => u.role === "student"));
      setTeachers(usersData.filter(u => u.role === "teacher"));
      setAdmins(usersData.filter(u => u.role === "admin"));
      
    } catch (error: any) {
      console.error("Error fetching users:", error);
      toast({
        title: "Error",
        description: "Failed to load users",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentActivity = async (userId: string) => {
    try {
      const { data: enrollments, error } = await supabase
        .from("enrollments")
        .select("amount, status, progress")
        .eq("student_id", userId);

      if (error) throw error;

      const totalEnrollments = enrollments?.length || 0;
      const totalSpent = enrollments
        ?.filter(e => e.status === "completed")
        ?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0;
      const completedCourses = enrollments?.filter(e => e.progress === 100).length || 0;

      setUserActivity({
        enrollments: totalEnrollments,
        totalSpent,
        completedCourses,
      });
    } catch (error: any) {
      console.error("Error fetching student activity:", error);
      toast({
        title: "Error",
        description: "Failed to load student activity",
        variant: "destructive",
      });
    }
  };

  const fetchTeacherActivity = async (userId: string) => {
    try {
      // Fetch courses created by teacher
      const { data: courses, error: coursesError } = await supabase
        .from("courses")
        .select("id, price")
        .eq("teacher_id", userId);

      if (coursesError) throw coursesError;

      const coursesCreated = courses?.length || 0;
      const courseIds = courses?.map(c => c.id) || [];

      // Fetch enrollments for teacher's courses
      let totalRevenue = 0;
      let totalStudents = 0;

      if (courseIds.length > 0) {
        const { data: enrollments, error: enrollError } = await supabase
          .from("enrollments")
          .select("amount, status, student_id")
          .in("course_id", courseIds)
          .eq("status", "completed");

        if (enrollError) throw enrollError;

        totalRevenue = enrollments?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0;
        totalStudents = new Set(enrollments?.map(e => e.student_id)).size;
      }

      setUserActivity({
        enrollments: 0,
        totalSpent: 0,
        completedCourses: 0,
        coursesCreated,
        totalRevenue,
        totalStudents,
      });
    } catch (error: any) {
      console.error("Error fetching teacher activity:", error);
      toast({
        title: "Error",
        description: "Failed to load teacher activity",
        variant: "destructive",
      });
    }
  };

  const fetchAdminActivity = async (userId: string) => {
    try {
      // For admin, we can show overall system stats or admin-specific actions
      setUserActivity({
        enrollments: 0,
        totalSpent: 0,
        completedCourses: 0,
      });
    } catch (error: any) {
      console.error("Error fetching admin activity:", error);
    }
  };

  const handleBlockUser = async (userId: string, currentStatus: boolean) => {
    try {
      setActionLoading(userId);

      const { error } = await supabase
        .from("profiles")
        .update({ is_blocked: !currentStatus })
        .eq("id", userId);

      if (error) throw error;

      // Update local state for all lists
      const updateUser = (user: UserProfile) => 
        user.id === userId ? { ...user, is_blocked: !currentStatus } : user;

      setAllUsers(prev => prev.map(updateUser));
      setStudents(prev => prev.map(updateUser));
      setTeachers(prev => prev.map(updateUser));
      setAdmins(prev => prev.map(updateUser));

      toast({
        title: "Success",
        description: `User ${!currentStatus ? "blocked" : "unblocked"} successfully`,
      });
    } catch (error: any) {
      console.error("Error updating user status:", error);
      toast({
        title: "Error",
        description: "Failed to update user status",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleViewActivity = async (user: UserProfile) => {
    setSelectedUser(user);
    setShowActivityDialog(true);
    setUserActivity(null);

    // Fetch activity based on role
    if (user.role === "student") {
      await fetchStudentActivity(user.id);
    } else if (user.role === "teacher") {
      await fetchTeacherActivity(user.id);
    } else if (user.role === "admin") {
      await fetchAdminActivity(user.id);
    }
  };

  const getFilteredUsers = (userList: UserProfile[]) => {
    return userList.filter(user =>
      user.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const getStatusColor = (isBlocked: boolean) => {
    return isBlocked 
      ? "bg-red-500/20 text-red-400 border-red-500/50" 
      : "bg-green-500/20 text-green-400 border-green-500/50";
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-violet-500/20 text-violet-400 border-violet-500/50";
      case "teacher":
        return "bg-blue-500/20 text-blue-400 border-blue-500/50";
      case "student":
        return "bg-green-500/20 text-green-400 border-green-500/50";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/50";
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const renderUserCard = (user: UserProfile) => (
    <Card key={user.id} className="glass border-white/10">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 flex-1">
            <Avatar className="h-12 w-12 border-2 border-primary/30 bg-gradient-to-br from-sky-400 to-violet-500">
              <AvatarFallback className="bg-transparent text-white font-bold">
                {getInitials(user.full_name)}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h3 className="font-semibold text-foreground truncate">
                  {user.full_name}
                </h3>
                <Badge 
                  variant="outline" 
                  className={`text-xs ${getRoleBadgeColor(user.role)}`}
                >
                  {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                </Badge>
                <Badge className={`text-xs ${getStatusColor(user.is_blocked)}`}>
                  {user.is_blocked ? "Blocked" : "Active"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground truncate">{user.email}</p>
              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  Joined {formatDate(user.created_at)}
                </span>
              </div>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="glass"
                disabled={actionLoading === user.id}
              >
                {actionLoading === user.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <MoreVertical className="w-4 h-4" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              align="end" 
              className="glass border-white/10 bg-background/95 backdrop-blur-xl z-50"
            >
              <DropdownMenuItem onClick={() => handleViewActivity(user)}>
                <Eye className="w-4 h-4 mr-2" />
                View Activity
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => handleBlockUser(user.id, user.is_blocked)}
                className={user.is_blocked ? "text-green-400" : "text-red-400"}
              >
                {user.is_blocked ? (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Unblock User
                  </>
                ) : (
                  <>
                    <Ban className="w-4 h-4 mr-2" />
                    Block User
                  </>
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );

  const renderUserList = (userList: UserProfile[], emptyMessage: string) => {
    const filteredList = getFilteredUsers(userList);
    
    if (filteredList.length === 0) {
      return (
        <div className="text-center py-12">
          <p className="text-muted-foreground">{emptyMessage}</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {filteredList.map(user => renderUserCard(user))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-4xl font-bold gradient-text mb-2">User Management</h1>
        <p className="text-muted-foreground">Manage users, view activity, and control access</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/20">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{allUsers.length}</p>
                <p className="text-xs text-muted-foreground">Total Users</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/20">
                <GraduationCap className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{students.length}</p>
                <p className="text-xs text-muted-foreground">Students</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/20">
                <BookOpen className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{teachers.length}</p>
                <p className="text-xs text-muted-foreground">Teachers</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-violet-500/20">
                <Shield className="w-5 h-5 text-violet-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{admins.length}</p>
                <p className="text-xs text-muted-foreground">Admins</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="glass border-white/10">
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <CardTitle>User Directory</CardTitle>
              <CardDescription>Browse and manage all users by role</CardDescription>
            </div>
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 glass"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 glass">
              <TabsTrigger value="all" className="data-[state=active]:bg-primary/20">
                All ({allUsers.length})
              </TabsTrigger>
              <TabsTrigger value="students" className="data-[state=active]:bg-green-500/20">
                Students ({students.length})
              </TabsTrigger>
              <TabsTrigger value="teachers" className="data-[state=active]:bg-blue-500/20">
                Teachers ({teachers.length})
              </TabsTrigger>
              <TabsTrigger value="admins" className="data-[state=active]:bg-violet-500/20">
                Admins ({admins.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-6">
              {renderUserList(allUsers, "No users found")}
            </TabsContent>

            <TabsContent value="students" className="mt-6">
              {renderUserList(students, "No students found")}
            </TabsContent>

            <TabsContent value="teachers" className="mt-6">
              {renderUserList(teachers, "No teachers found")}
            </TabsContent>

            <TabsContent value="admins" className="mt-6">
              {renderUserList(admins, "No admins found")}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Activity Dialog */}
      <Dialog open={showActivityDialog} onOpenChange={setShowActivityDialog}>
        <DialogContent className="glass border-white/10 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="gradient-text">User Activity Details</DialogTitle>
            <DialogDescription>
              Detailed activity information for {selectedUser?.full_name}
            </DialogDescription>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16 border-2 border-primary/30 bg-gradient-to-br from-sky-400 to-violet-500">
                  <AvatarFallback className="bg-transparent text-white font-bold text-xl">
                    {getInitials(selectedUser.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-lg">{selectedUser.full_name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                  <div className="flex gap-2 mt-1">
                    <Badge className={`text-xs ${getRoleBadgeColor(selectedUser.role)}`}>
                      {selectedUser.role.charAt(0).toUpperCase() + selectedUser.role.slice(1)}
                    </Badge>
                    <Badge className={`text-xs ${getStatusColor(selectedUser.is_blocked)}`}>
                      {selectedUser.is_blocked ? "Blocked" : "Active"}
                    </Badge>
                  </div>
                </div>
              </div>

              <Separator className="bg-white/10" />

              {userActivity ? (
                <>
                  {/* Student Activity */}
                  {selectedUser.role === "student" && (
                    <div className="grid grid-cols-2 gap-4">
                      <Card className="glass border-white/10">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/20">
                              <ShoppingCart className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="text-2xl font-bold">{userActivity.enrollments}</p>
                              <p className="text-xs text-muted-foreground">Courses Enrolled</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="glass border-white/10">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-green-500/20">
                              <CheckCircle className="w-5 h-5 text-green-400" />
                            </div>
                            <div>
                              <p className="text-2xl font-bold">{userActivity.completedCourses}</p>
                              <p className="text-xs text-muted-foreground">Completed</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="glass border-white/10 col-span-2">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-sky-500/20">
                              <Activity className="w-5 h-5 text-sky-400" />
                            </div>
                            <div>
                              <p className="text-2xl font-bold">
                                {formatCurrency(userActivity.totalSpent)}
                              </p>
                              <p className="text-xs text-muted-foreground">Total Spent</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {/* Teacher Activity */}
                  {selectedUser.role === "teacher" && (
                    <div className="grid grid-cols-2 gap-4">
                      <Card className="glass border-white/10">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-blue-500/20">
                              <BookOpen className="w-5 h-5 text-blue-400" />
                            </div>
                            <div>
                              <p className="text-2xl font-bold">{userActivity.coursesCreated}</p>
                              <p className="text-xs text-muted-foreground">Courses Created</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="glass border-white/10">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-green-500/20">
                              <Users className="w-5 h-5 text-green-400" />
                            </div>
                            <div>
                              <p className="text-2xl font-bold">{userActivity.totalStudents}</p>
                              <p className="text-xs text-muted-foreground">Total Students</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="glass border-white/10 col-span-2">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-sky-500/20">
                              <Activity className="w-5 h-5 text-sky-400" />
                            </div>
                            <div>
                              <p className="text-2xl font-bold">
                                {formatCurrency(userActivity.totalRevenue || 0)}
                              </p>
                              <p className="text-xs text-muted-foreground">Total Revenue Generated</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {/* Admin Activity */}
                  {selectedUser.role === "admin" && (
                    <Card className="glass border-white/10">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-violet-500/20">
                            <Shield className="w-5 h-5 text-violet-400" />
                          </div>
                          <div>
                            <p className="text-lg font-semibold">Administrator Account</p>
                            <p className="text-sm text-muted-foreground">Full system access and management privileges</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <Card className="glass border-white/10">
                    <CardContent className="p-4">
                      <h4 className="font-semibold mb-3">Account Information</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Joined Date:</span>
                          <span className="font-medium">{formatDate(selectedUser.created_at)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Last Updated:</span>
                          <span className="font-medium">{formatDate(selectedUser.updated_at)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Role:</span>
                          <span className="font-medium capitalize">{selectedUser.role}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Status:</span>
                          <span className={`font-medium ${selectedUser.is_blocked ? "text-red-400" : "text-green-400"}`}>
                            {selectedUser.is_blocked ? "Blocked" : "Active"}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </>
              ) : (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUsers;