import { useState, useEffect } from "react";
import { Search, Star, Loader2, BookOpen } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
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
  status: string;
  created_at: string;
}

const AllCourses = () => {
  const { toast } = useToast();
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    filterCourses();
  }, [selectedCategory, searchQuery, allCourses]);

  const fetchCourses = async () => {
    try {
      setLoading(true);

      // ✅ FIX: Fetch ALL courses (published, draft, archived) - NO status filter
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        // ❌ Removed: .eq("status", "published") 
        // ✅ Now fetching ALL courses regardless of status
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Supabase error:", error);
        throw error;
      }

      console.log("✅ Fetched ALL courses:", data?.length || 0, "courses");
      console.log("📊 Course data:", data);

      // Check if data is empty
      if (!data || data.length === 0) {
        console.warn("⚠️ No courses found in database");
        toast({
          title: "No Courses Available",
          description: "No courses have been uploaded yet.",
          variant: "default",
        });
      }

      setAllCourses(data || []);

      // Extract unique categories
      const uniqueCategories = ["All"];
      data?.forEach((course) => {
        if (course.category && !uniqueCategories.includes(course.category)) {
          uniqueCategories.push(course.category);
        }
      });
      setCategories(uniqueCategories);
      
      console.log("📁 Categories found:", uniqueCategories);
    } catch (error: any) {
      console.error("❌ Error fetching courses:", error);
      
      // Better error messages
      let errorMessage = "Failed to load courses";
      
      if (error.message?.includes("JWT")) {
        errorMessage = "Session expired. Please login again.";
      } else if (error.message?.includes("permission")) {
        errorMessage = "You don't have permission to view courses.";
      } else if (error.code === "PGRST116") {
        errorMessage = "No courses found. Please try again later.";
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterCourses = () => {
    let filtered = allCourses;

    // Filter by category
    if (selectedCategory !== "All") {
      filtered = filtered.filter((course) => course.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (course) =>
          course.course_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.teacher_name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    console.log("🔍 Filtered courses:", filtered.length, "results");
    setFilteredCourses(filtered);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-4xl font-bold mb-2">
          <span className="gradient-text">All Courses</span>
        </h1>
        <p className="text-muted-foreground">
          Explore our complete course catalog ({allCourses.length} courses available)
        </p>
      </div>

      {/* Search */}
      <div className="glass rounded-xl p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search courses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 glass border-white/20"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-3">
        {categories.map((category) => (
          <Button
            key={category}
            variant={selectedCategory === category ? "default" : "outline"}
            onClick={() => setSelectedCategory(category)}
            className={`glass ${
              selectedCategory === category
                ? "bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500"
                : "hover:bg-primary/10"
            }`}
          >
            {category}
          </Button>
        ))}
      </div>

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <div className="text-center py-12 glass rounded-2xl">
          <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No courses found</h3>
          <p className="text-muted-foreground">
            {searchQuery
              ? "Try adjusting your search or filters"
              : "No courses available at the moment"}
          </p>
          {allCourses.length === 0 && (
            <Button 
              onClick={fetchCourses} 
              className="mt-4"
              variant="outline"
            >
              Refresh
            </Button>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="glass rounded-2xl p-6 hover:scale-105 hover:glow-cyan transition-all duration-300"
            >
              <div className="h-32 rounded-xl mb-4 overflow-hidden">
                {course.cover_image_url ? (
                  <img
                    src={course.cover_image_url}
                    alt={course.course_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="h-full bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center">
                    <BookOpen className="w-12 h-12 text-white" />
                  </div>
                )}
              </div>
              <h3 className="text-lg font-bold mb-2 line-clamp-2">
                {course.course_name}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {course.teacher_name}
              </p>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1">
                  <span className="text-sm font-semibold text-primary">
                    {formatPrice(course.price)}
                  </span>
                </div>
                {course.category && (
                  <span className="text-xs px-2 py-1 bg-primary/10 rounded-md">
                    {course.category}
                  </span>
                )}
              </div>
              <Link to={`/purchase/${course.id}`}>
                <Button className="w-full bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500">
                  Purchase Course
                </Button>
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* Results Summary */}
      <div className="text-center text-sm text-muted-foreground">
        Showing {filteredCourses.length} of {allCourses.length} courses
        {selectedCategory !== "All" && ` in ${selectedCategory}`}
        {searchQuery && ` matching "${searchQuery}"`}
      </div>
    </div>
  );
};

export default AllCourses;