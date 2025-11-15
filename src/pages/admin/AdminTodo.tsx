import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, CheckSquare, Loader2, RefreshCw } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { useToast } from "@/hooks/use-toast";

interface TodoItem {
  id: string;
  admin_id: string;
  text: string;
  completed: boolean;
  priority: "high" | "medium" | "low";
  created_at: string;
  updated_at: string;
  completed_at?: string;
}

const AdminTodo = () => {
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [newTodo, setNewTodo] = useState("");
  const [selectedPriority, setSelectedPriority] = useState<"high" | "medium" | "low">("medium");
  const [showAddDialog, setShowAddDialog] = useState(false);

  useEffect(() => {
    // Get current user
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    
    getCurrentUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      fetchTodos();
      
      // Real-time subscription
      const subscription = supabase
        .channel('admin-todos')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'admin_todos',
            filter: `admin_id=eq.${user.id}`
          },
          () => {
            fetchTodos();
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [user]);

  const fetchTodos = async () => {
    if (!user) return;

    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("admin_todos")
        .select("*")
        .eq("admin_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setTodos(data || []);
    } catch (error: any) {
      console.error("Error fetching todos:", error);
      toast({
        title: "Error",
        description: "Failed to load todos",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async () => {
    if (!user || !newTodo.trim()) return;

    try {
      setActionLoading("add");

      const { data, error } = await supabase
        .from("admin_todos")
        .insert([
          {
            admin_id: user.id,
            text: newTodo.trim(),
            completed: false,
            priority: selectedPriority,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setTodos([data, ...todos]);
      setNewTodo("");
      setSelectedPriority("medium");
      setShowAddDialog(false); // Close dialog

      toast({
        title: "✅ Success",
        description: "Todo added successfully!",
      });
    } catch (error: any) {
      console.error("Error adding todo:", error);
      toast({
        title: "Error",
        description: "Failed to add todo",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const toggleTodo = async (todoId: string, currentStatus: boolean) => {
    try {
      setActionLoading(todoId);

      const { error } = await supabase
        .from("admin_todos")
        .update({
          completed: !currentStatus,
        })
        .eq("id", todoId);

      if (error) throw error;

      setTodos(
        todos.map((todo) =>
          todo.id === todoId ? { ...todo, completed: !currentStatus } : todo
        )
      );

      toast({
        title: !currentStatus ? "✅ Completed" : "↩️ Reopened",
        description: !currentStatus ? "Todo marked as complete" : "Todo reopened",
      });
    } catch (error: any) {
      console.error("Error toggling todo:", error);
      toast({
        title: "Error",
        description: "Failed to update todo",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const deleteTodo = async (todoId: string) => {
    try {
      setActionLoading(todoId);

      const { error } = await supabase
        .from("admin_todos")
        .delete()
        .eq("id", todoId);

      if (error) throw error;

      setTodos(todos.filter((todo) => todo.id !== todoId));

      toast({
        title: "🗑️ Deleted",
        description: "Todo deleted successfully",
      });
    } catch (error: any) {
      console.error("Error deleting todo:", error);
      toast({
        title: "Error",
        description: "Failed to delete todo",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500/20 text-red-400 border-red-500/50";
      case "medium":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
      case "low":
        return "bg-green-500/20 text-green-400 border-green-500/50";
      default:
        return "";
    }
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

  const completedCount = todos.filter((t) => t.completed).length;
  const pendingCount = todos.length - completedCount;
  const highPriorityPending = todos.filter(
    (t) => !t.completed && t.priority === "high"
  ).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading todos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold gradient-text mb-2">Todo List</h1>
          <p className="text-muted-foreground">Manage your administrative tasks</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={fetchTodos}
            className="glass"
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
          
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Add Todo
              </Button>
            </DialogTrigger>
            <DialogContent className="glass border-white/10">
              <DialogHeader>
                <DialogTitle className="gradient-text">Add New Task</DialogTitle>
                <DialogDescription>
                  Create a new task to manage your administrative work
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="todo-text">Task Description</Label>
                  <Textarea
                    id="todo-text"
                    placeholder="Enter your task details..."
                    value={newTodo}
                    onChange={(e) => setNewTodo(e.target.value)}
                    className="glass border-white/20 min-h-[100px]"
                    disabled={actionLoading === "add"}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority Level</Label>
                  <select
                    id="priority"
                    value={selectedPriority}
                    onChange={(e) =>
                      setSelectedPriority(e.target.value as "high" | "medium" | "low")
                    }
                    className="w-full glass border-white/20 bg-background text-foreground rounded-md px-3 py-2"
                    disabled={actionLoading === "add"}
                  >
                    <option value="high">🔴 High Priority</option>
                    <option value="medium">🟡 Medium Priority</option>
                    <option value="low">🟢 Low Priority</option>
                  </select>
                </div>
              </div>
              
              <div className="flex gap-3 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowAddDialog(false);
                    setNewTodo("");
                    setSelectedPriority("medium");
                  }}
                  disabled={actionLoading === "add"}
                  className="glass"
                >
                  Cancel
                </Button>
                <Button
                  onClick={addTodo}
                  disabled={actionLoading === "add" || !newTodo.trim()}
                >
                  {actionLoading === "add" ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Task
                    </>
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass border-white/10">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Tasks</p>
                <p className="text-2xl font-bold gradient-text">{todos.length}</p>
              </div>
              <CheckSquare className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-400">{pendingCount}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center">
                <span className="text-yellow-400 font-bold">!</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-400">{completedCount}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckSquare className="w-5 h-5 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-white/10">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">High Priority</p>
                <p className="text-2xl font-bold text-red-400">{highPriorityPending}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center">
                <span className="text-red-400 font-bold">⚠</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="glass border-white/10">
        <CardHeader>
          <CardTitle>
            Tasks ({pendingCount} pending, {completedCount} completed)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {todos.length === 0 ? (
            <div className="text-center py-12">
              <CheckSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg text-muted-foreground">No todos yet</p>
              <p className="text-sm text-muted-foreground mt-2">
                Add your first task to get started
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {todos.map((todo) => (
                <div
                  key={todo.id}
                  className={`glass rounded-lg p-4 flex items-center gap-4 transition-all hover:border-primary/30 ${
                    todo.completed ? "opacity-60" : ""
                  }`}
                >
                  <Checkbox
                    checked={todo.completed}
                    onCheckedChange={() => toggleTodo(todo.id, todo.completed)}
                    disabled={actionLoading === todo.id}
                    className="border-primary/50"
                  />
                  <div className="flex-1">
                    <p
                      className={`font-medium ${
                        todo.completed ? "line-through text-muted-foreground" : ""
                      }`}
                    >
                      {todo.text}
                    </p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span>Created: {formatDate(todo.created_at)}</span>
                      {todo.completed_at && (
                        <span>• Completed: {formatDate(todo.completed_at)}</span>
                      )}
                    </div>
                  </div>
                  <Badge className={getPriorityColor(todo.priority)}>
                    {todo.priority}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteTodo(todo.id)}
                    disabled={actionLoading === todo.id}
                    className="hover:bg-destructive/20 hover:text-destructive"
                  >
                    {actionLoading === todo.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminTodo;