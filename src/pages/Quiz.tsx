import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CheckCircle, Loader2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
// import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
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

const Quiz = () => {
  const { id } = useParams(); // course_id
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    if (id && user) {
      checkAccessAndFetchQuestions();
    }
  }, [id, user]);

  const checkAccessAndFetchQuestions = async () => {
    try {
      setLoading(true);

      // Check if user has access (purchased the course)
      const { data: enrollment, error: enrollError } = await supabase
        .from("enrollments")
        .select("*")
        .eq("student_id", user?.id)
        .eq("course_id", id)
        .eq("status", "completed")
        .single();

      if (enrollError || !enrollment) {
        toast({
          title: "Access Denied",
          description: "Please purchase this course to access the quiz",
          variant: "destructive",
        });
        navigate("/dashboard/all-courses");
        return;
      }

      setHasAccess(true);

      // Fetch quiz questions for this course
      const { data: questionsData, error: questionsError } = await supabase
        .from("course_questions")
        .select("*")
        .eq("course_id", id)
        .order("created_at", { ascending: true });

      if (questionsError) throw questionsError;

      if (!questionsData || questionsData.length === 0) {
        toast({
          title: "No Questions",
          description: "This course doesn't have any quiz questions yet",
          variant: "destructive",
        });
        navigate(`/course/${id}`);
        return;
      }

      setQuestions(questionsData);
    } catch (error: any) {
      console.error("Error:", error);
      toast({
        title: "Error",
        description: "Failed to load quiz questions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (answer: string) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestion] = answer;
    setSelectedAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResults(true);
      updateProgress();
    }
  };

  const updateProgress = async () => {
    try {
      const score = calculateScore();
      
      // Update enrollment progress
      await supabase
        .from("enrollments")
        .update({
          progress: score >= 70 ? 100 : 50, // 100% if passed, 50% if failed
          quiz_score: score,
        })
        .eq("student_id", user?.id)
        .eq("course_id", id);
    } catch (error) {
      console.error("Error updating progress:", error);
    }
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((q, index) => {
      if (selectedAnswers[index] === q.correct_answer) {
        correct++;
      }
    });
    return Math.round((correct / questions.length) * 100);
  };

  const getQuestionOptions = (question: Question) => {
    return [
      { label: "A", text: question.option_a },
      { label: "B", text: question.option_b },
      { label: "C", text: question.option_c },
      { label: "D", text: question.option_d },
    ];
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (!hasAccess || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">No Quiz Available</h2>
          <p className="text-muted-foreground mb-6">
            This course doesn't have any quiz questions yet.
          </p>
          <Button onClick={() => navigate(`/course/${id}`)}>
            Back to Course
          </Button>
        </div>
      </div>
    );
  }

  if (showResults) {
    const score = calculateScore();
    const passed = score >= 70;
    
    return (
      <div className="min-h-screen">
        {/* <Navbar /> */}
        <div className="pt-24 pb-12 min-h-screen flex items-center justify-center">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center">
              <div className="glass-strong p-12 rounded-3xl animate-fade-in">
                <div className={`w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-6 animate-float ${
                  passed 
                    ? "bg-gradient-to-br from-green-400 to-emerald-500"
                    : "bg-gradient-to-br from-orange-400 to-red-500"
                }`}>
                  <span className="text-5xl font-bold text-white">{score}%</span>
                </div>
                <h1 className="text-4xl font-bold mb-4">Quiz Completed!</h1>
                <p className="text-xl text-muted-foreground mb-4">
                  {passed 
                    ? "🎉 Congratulations! You passed!" 
                    : "Keep practicing to improve your score."}
                </p>
                <p className="text-sm text-muted-foreground mb-8">
                  You answered {questions.filter((q, i) => selectedAnswers[i] === q.correct_answer).length} out of {questions.length} questions correctly.
                </p>

                {/* Score breakdown */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                  <div className="glass p-4 rounded-xl">
                    <p className="text-2xl font-bold text-green-400">
                      {questions.filter((q, i) => selectedAnswers[i] === q.correct_answer).length}
                    </p>
                    <p className="text-sm text-muted-foreground">Correct</p>
                  </div>
                  <div className="glass p-4 rounded-xl">
                    <p className="text-2xl font-bold text-red-400">
                      {questions.filter((q, i) => selectedAnswers[i] !== q.correct_answer).length}
                    </p>
                    <p className="text-sm text-muted-foreground">Wrong</p>
                  </div>
                  <div className="glass p-4 rounded-xl">
                    <p className="text-2xl font-bold text-primary">
                      {score}%
                    </p>
                    <p className="text-sm text-muted-foreground">Score</p>
                  </div>
                </div>

                <div className="flex gap-4 justify-center">
                  <Button
                    onClick={() => navigate(`/course/${id}`)}
                    className="bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500"
                  >
                    Back to Course
                  </Button>
                  <Button
                    onClick={() => {
                      setCurrentQuestion(0);
                      setSelectedAnswers([]);
                      setShowResults(false);
                    }}
                    variant="outline"
                    className="glass"
                  >
                    Retake Quiz
                  </Button>
                </div>

                {passed && (
                  <Button
                    onClick={() => navigate(`/certificate?courseId=${id}`)}
                    className="w-full mt-4 bg-gradient-to-r from-green-400 to-emerald-500"
                  >
                    Get Your Certificate
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const question = questions[currentQuestion];
  const options = getQuestionOptions(question);

  return (
    <div className="min-h-screen">
      {/* <Navbar /> */}
      
      <div className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            {/* Progress */}
            <div className="mb-8">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">
                  Question {currentQuestion + 1} of {questions.length}
                </span>
                <span className="text-primary font-semibold">
                  {Math.round(((currentQuestion + 1) / questions.length) * 100)}%
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500 transition-all duration-300"
                  style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Question Card */}
            <div className="glass-strong rounded-3xl p-8 mb-8 animate-fade-in">
              {/* Difficulty Badge */}
              <div className="mb-4">
                <span className={`text-xs px-3 py-1 rounded-full ${
                  question.difficulty === 'easy' 
                    ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                    : question.difficulty === 'medium'
                    ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50'
                    : 'bg-red-500/20 text-red-400 border border-red-500/50'
                }`}>
                  {question.difficulty.toUpperCase()}
                </span>
              </div>

              <h2 className="text-2xl font-bold mb-8">{question.question_text}</h2>
              
              <div className="space-y-4">
                {options.map((option) => (
                  <button
                    key={option.label}
                    onClick={() => handleAnswer(option.label)}
                    className={`w-full text-left p-6 rounded-xl transition-all duration-300 ${
                      selectedAnswers[currentQuestion] === option.label
                        ? "bg-gradient-to-r from-sky-400/20 via-indigo-400/20 to-violet-500/20 border-2 border-primary glow-cyan"
                        : "glass hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                          selectedAnswers[currentQuestion] === option.label
                            ? "border-primary bg-primary"
                            : "border-muted"
                        }`}
                      >
                        <span className={`font-bold ${
                          selectedAnswers[currentQuestion] === option.label
                            ? "text-white"
                            : "text-muted-foreground"
                        }`}>
                          {option.label}
                        </span>
                      </div>
                      <span className="text-lg">{option.text}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between">
              <Button
                variant="outline"
                className="glass"
                onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                disabled={currentQuestion === 0}
              >
                Previous
              </Button>
              <Button
                onClick={handleNext}
                disabled={selectedAnswers[currentQuestion] === undefined}
                className="bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500 hover:shadow-lg hover:shadow-primary/50"
              >
                {currentQuestion === questions.length - 1 ? "Submit Quiz" : "Next Question"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Quiz;