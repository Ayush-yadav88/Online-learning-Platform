import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Trash2, Edit, Loader2, Save, ArrowLeft } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";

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

interface Course {
  id: string;
  course_name: string;
  title: string;
  description: string;
  price: number;
  category: string;
  status: string;
}

const EditCourse = () => {
  // ✅ FIX: URL se "id" parameter extract kar rahe hain aur use "courseId" naam de rahe hain
  const { id: courseId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [course, setCourse] = useState<Course | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState<string | null>(null);

  const [questionForm, setQuestionForm] = useState({
    question_text: "",
    option_a: "",
    option_b: "",
    option_c: "",
    option_d: "",
    correct_answer: "A",
    explanation: "",
    difficulty: "medium",
  });

  useEffect(() => {
    if (courseId && user) {
      fetchCourseAndQuestions();
    }
  }, [courseId, user]);

  const fetchCourseAndQuestions = async () => {
    try {
      setLoading(true);

      // Fetch course details - Only teacher's own course
      const { data: courseData, error: courseError } = await supabase
        .from("courses")
        .select("*")
        .eq("id", courseId)  // ✅ Specific course ID
        .eq("teacher_id", user?.id)  // ✅ Only teacher's course
        .single();

      if (courseError) throw courseError;
      setCourse(courseData);

      // Fetch questions - Only for THIS specific course
      const { data: questionsData, error: questionsError } = await supabase
        .from("course_questions")
        .select("*")
        .eq("course_id", courseId)  // ✅ Only THIS course ke questions
        .order("created_at", { ascending: true });

      if (questionsError) throw questionsError;
      setQuestions(questionsData || []);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      toast({
        title: "Error",
        description: "Failed to load course details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddQuestion = () => {
    setEditingQuestion(null);
    setQuestionForm({
      question_text: "",
      option_a: "",
      option_b: "",
      option_c: "",
      option_d: "",
      correct_answer: "A",
      explanation: "",
      difficulty: "medium",
    });
    setIsDialogOpen(true);
  };

  const handleEditQuestion = (question: Question) => {
    setEditingQuestion(question);
    setQuestionForm({
      question_text: question.question_text,
      option_a: question.option_a,
      option_b: question.option_b,
      option_c: question.option_c,
      option_d: question.option_d,
      correct_answer: question.correct_answer,
      explanation: question.explanation || "",
      difficulty: question.difficulty,
    });
    setIsDialogOpen(true);
  };

  const handleSaveQuestion = async () => {
    if (!questionForm.question_text || !questionForm.option_a || !questionForm.option_b || 
        !questionForm.option_c || !questionForm.option_d) {
      toast({
        title: "Validation Error",
        description: "Please fill all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      setSaving(true);

      if (editingQuestion) {
        // Update existing question
        const { error } = await supabase
          .from("course_questions")
          .update(questionForm)
          .eq("id", editingQuestion.id);

        if (error) throw error;

        toast({
          title: "Question updated",
          description: "The question has been updated successfully",
        });
      } else {
        // Add new question
        const { error } = await supabase
          .from("course_questions")
          .insert([
            {
              course_id: courseId,
              ...questionForm,
            },
          ]);

        if (error) throw error;

        toast({
          title: "Question added",
          description: "The question has been added successfully",
        });
      }

      setIsDialogOpen(false);
      fetchCourseAndQuestions();
    } catch (error: any) {
      console.error("Error saving question:", error);
      toast({
        title: "Error",
        description: "Failed to save question",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuestion = async () => {
    if (!questionToDelete) return;

    try {
      const { error } = await supabase
        .from("course_questions")
        .delete()
        .eq("id", questionToDelete);

      if (error) throw error;

      toast({
        title: "Question deleted",
        description: "The question has been deleted successfully",
      });

      fetchCourseAndQuestions();
    } catch (error: any) {
      console.error("Error deleting question:", error);
      toast({
        title: "Error",
        description: "Failed to delete question",
        variant: "destructive",
      });
    } finally {
      setDeleteDialogOpen(false);
      setQuestionToDelete(null);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-500/20 text-green-400 border-green-500/50";
      case "medium":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
      case "hard":
        return "bg-red-500/20 text-red-400 border-red-500/50";
      default:
        return "bg-blue-500/20 text-blue-400 border-blue-500/50";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Course not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/teacher/my-courses")}
            className="mb-2"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to My Courses
          </Button>
          <h1 className="text-3xl font-bold gradient-text mb-2">
            Manage Course Quiz
          </h1>
          <p className="text-muted-foreground">{course.course_name}</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={handleAddQuestion}
              className="gap-2 bg-gradient-to-r from-sky-400 to-violet-500"
            >
              <Plus className="w-4 h-4" />
              Add Question
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingQuestion ? "Edit Question" : "Add New Question"}
              </DialogTitle>
              <DialogDescription>
                Create a quiz question for your course
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {/* Question Text */}
              <div className="space-y-2">
                <Label htmlFor="question">Question *</Label>
                <Textarea
                  id="question"
                  placeholder="Enter your question here..."
                  value={questionForm.question_text}
                  onChange={(e) =>
                    setQuestionForm({ ...questionForm, question_text: e.target.value })
                  }
                  rows={3}
                  required
                />
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="option_a">Option A *</Label>
                  <Input
                    id="option_a"
                    placeholder="Option A"
                    value={questionForm.option_a}
                    onChange={(e) =>
                      setQuestionForm({ ...questionForm, option_a: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="option_b">Option B *</Label>
                  <Input
                    id="option_b"
                    placeholder="Option B"
                    value={questionForm.option_b}
                    onChange={(e) =>
                      setQuestionForm({ ...questionForm, option_b: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="option_c">Option C *</Label>
                  <Input
                    id="option_c"
                    placeholder="Option C"
                    value={questionForm.option_c}
                    onChange={(e) =>
                      setQuestionForm({ ...questionForm, option_c: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="option_d">Option D *</Label>
                  <Input
                    id="option_d"
                    placeholder="Option D"
                    value={questionForm.option_d}
                    onChange={(e) =>
                      setQuestionForm({ ...questionForm, option_d: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              {/* Correct Answer & Difficulty */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Correct Answer *</Label>
                  <Select
                    value={questionForm.correct_answer}
                    onValueChange={(value) =>
                      setQuestionForm({ ...questionForm, correct_answer: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">Option A</SelectItem>
                      <SelectItem value="B">Option B</SelectItem>
                      <SelectItem value="C">Option C</SelectItem>
                      <SelectItem value="D">Option D</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Difficulty</Label>
                  <Select
                    value={questionForm.difficulty}
                    onValueChange={(value) =>
                      setQuestionForm({ ...questionForm, difficulty: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Explanation */}
              <div className="space-y-2">
                <Label htmlFor="explanation">Explanation (Optional)</Label>
                <Textarea
                  id="explanation"
                  placeholder="Explain why this answer is correct..."
                  value={questionForm.explanation}
                  onChange={(e) =>
                    setQuestionForm({ ...questionForm, explanation: e.target.value })
                  }
                  rows={2}
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveQuestion}
                disabled={saving}
                className="bg-gradient-to-r from-sky-400 to-violet-500"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Question
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Questions List */}
      <Card className="glass border-white/10 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">
            Quiz Questions ({questions.length})
          </h2>
        </div>

        {questions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              No questions added yet. Create your first quiz question!
            </p>
            <Button
              onClick={handleAddQuestion}
              className="gap-2 bg-gradient-to-r from-sky-400 to-violet-500"
            >
              <Plus className="w-4 h-4" />
              Add First Question
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((question, index) => (
              <Card key={question.id} className="glass border-white/10 p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-semibold text-primary">
                        Q{index + 1}
                      </span>
                      <span
                        className={`text-xs px-2 py-1 rounded-md border ${getDifficultyColor(
                          question.difficulty
                        )}`}
                      >
                        {question.difficulty}
                      </span>
                    </div>
                    <p className="font-medium mb-3">{question.question_text}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                      <div
                        className={`p-2 rounded-md ${
                          question.correct_answer === "A"
                            ? "bg-green-500/20 border border-green-500/50"
                            : "bg-white/5"
                        }`}
                      >
                        <span className="font-semibold">A:</span>{" "}
                        {question.option_a}
                      </div>
                      <div
                        className={`p-2 rounded-md ${
                          question.correct_answer === "B"
                            ? "bg-green-500/20 border border-green-500/50"
                            : "bg-white/5"
                        }`}
                      >
                        <span className="font-semibold">B:</span>{" "}
                        {question.option_b}
                      </div>
                      <div
                        className={`p-2 rounded-md ${
                          question.correct_answer === "C"
                            ? "bg-green-500/20 border border-green-500/50"
                            : "bg-white/5"
                        }`}
                      >
                        <span className="font-semibold">C:</span>{" "}
                        {question.option_c}
                      </div>
                      <div
                        className={`p-2 rounded-md ${
                          question.correct_answer === "D"
                            ? "bg-green-500/20 border border-green-500/50"
                            : "bg-white/5"
                        }`}
                      >
                        <span className="font-semibold">D:</span>{" "}
                        {question.option_d}
                      </div>
                    </div>
                    {question.explanation && (
                      <p className="text-sm text-muted-foreground mt-3 italic">
                        Explanation: {question.explanation}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEditQuestion(question)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="border-destructive/50 text-destructive hover:bg-destructive/10"
                      onClick={() => {
                        setQuestionToDelete(question.id);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this question. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteQuestion}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default EditCourse;