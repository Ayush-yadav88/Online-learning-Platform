import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Check, X, Mail, Calendar, GraduationCap, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { useToast } from "@/hooks/use-toast";

interface PendingTeacher {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
  avatar_url?: string;
  approval_status: string;
}

const ApproveTeachers = () => {
  const { toast } = useToast();
  const [pendingTeachers, setPendingTeachers] = useState<PendingTeacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchPendingTeachers();

    // Set up real-time subscription
    const subscription = supabase
      .channel('teacher-approvals')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles',
          filter: 'role=eq.teacher'
        },
        () => {
          fetchPendingTeachers();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchPendingTeachers = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("role", "teacher")
        .eq("approval_status", "pending")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setPendingTeachers(data || []);
    } catch (error: any) {
      console.error("Error fetching pending teachers:", error);
      toast({
        title: "Error",
        description: "Failed to load pending teachers",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (teacherId: string, teacherName: string) => {
    try {
      setActionLoading(teacherId);

      const { error } = await supabase
        .from("profiles")
        .update({
          is_approved: true,
          approval_status: "approved",
          updated_at: new Date().toISOString(),
        })
        .eq("id", teacherId);

      if (error) throw error;

      // Remove from pending list
      setPendingTeachers(prev => prev.filter(t => t.id !== teacherId));

      toast({
        title: "✅ Teacher Approved",
        description: `${teacherName} has been approved and can now login`,
      });
    } catch (error: any) {
      console.error("Error approving teacher:", error);
      toast({
        title: "Error",
        description: "Failed to approve teacher",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (teacherId: string, teacherName: string) => {
    try {
      setActionLoading(teacherId);

      const { error } = await supabase
        .from("profiles")
        .update({
          is_approved: false,
          approval_status: "rejected",
          updated_at: new Date().toISOString(),
        })
        .eq("id", teacherId);

      if (error) throw error;

      // Remove from pending list
      setPendingTeachers(prev => prev.filter(t => t.id !== teacherId));

      toast({
        title: "❌ Application Rejected",
        description: `${teacherName}'s application has been rejected`,
        variant: "destructive",
      });
    } catch (error: any) {
      console.error("Error rejecting teacher:", error);
      toast({
        title: "Error",
        description: "Failed to reject teacher",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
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
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading pending teachers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-4xl font-bold gradient-text mb-2">Approve Teachers</h1>
        <p className="text-muted-foreground">
          Review and approve teacher applications ({pendingTeachers.length} pending)
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {pendingTeachers.length === 0 ? (
          <Card className="glass border-white/10">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <GraduationCap className="w-16 h-16 text-muted-foreground mb-4" />
              <p className="text-lg text-muted-foreground">No pending teacher applications</p>
              <p className="text-sm text-muted-foreground mt-2">
                All teacher applications have been reviewed
              </p>
            </CardContent>
          </Card>
        ) : (
          pendingTeachers.map((teacher) => (
            <Card
              key={teacher.id}
              className="glass border-white/10 hover:border-primary/30 transition-all"
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-6">
                  <Avatar className="w-16 h-16 border-2 border-primary/30 bg-gradient-to-br from-blue-400 to-indigo-500">
                    <AvatarFallback className="bg-transparent text-white font-bold text-xl">
                      {getInitials(teacher.full_name)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-bold text-foreground mb-1">
                          {teacher.full_name}
                        </h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Mail className="w-4 h-4" />
                            {teacher.email}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            Applied: {formatDate(teacher.created_at)}
                          </span>
                        </div>
                      </div>
                      <Badge
                        variant="secondary"
                        className="glass bg-yellow-500/20 text-yellow-400 border-yellow-500/50"
                      >
                        Pending Approval
                      </Badge>
                    </div>

                    <div className="flex gap-3 mt-4">
                      <Button
                        onClick={() => handleApprove(teacher.id, teacher.full_name)}
                        disabled={actionLoading === teacher.id}
                        className="bg-green-500/20 hover:bg-green-500/30 border border-green-500/50 text-green-400"
                      >
                        {actionLoading === teacher.id ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Check className="w-4 h-4 mr-2" />
                        )}
                        Approve
                      </Button>
                      <Button
                        onClick={() => handleReject(teacher.id, teacher.full_name)}
                        disabled={actionLoading === teacher.id}
                        variant="outline"
                        className="glass border-red-500/30 hover:border-red-500 hover:bg-red-500/10 text-red-400"
                      >
                        {actionLoading === teacher.id ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <X className="w-4 h-4 mr-2" />
                        )}
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default ApproveTeachers;