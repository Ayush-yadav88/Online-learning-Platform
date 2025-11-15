import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Star, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
// import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const categories = ["All", "Development", "Design", "Marketing", "AI", "Business"];

const courses = [
  {
    id: 1,
    title: "Complete Web Development Bootcamp",
    instructor: "Sarah Johnson",
    rating: 4.8,
    students: 12500,
    duration: "42 hours",
    category: "Development",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=250&fit=crop",
  },
  {
    id: 2,
    title: "UI/UX Design Masterclass",
    instructor: "Michael Chen",
    rating: 4.9,
    students: 8900,
    duration: "28 hours",
    category: "Design",
    image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=250&fit=crop",
  },
  {
    id: 3,
    title: "Digital Marketing Pro",
    instructor: "Emma Williams",
    rating: 4.7,
    students: 15200,
    duration: "35 hours",
    category: "Marketing",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=250&fit=crop",
  },
  {
    id: 4,
    title: "AI & Machine Learning Fundamentals",
    instructor: "David Park",
    rating: 4.9,
    students: 9800,
    duration: "50 hours",
    category: "AI",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=250&fit=crop",
  },
  {
    id: 5,
    title: "Business Strategy & Analytics",
    instructor: "Lisa Anderson",
    rating: 4.6,
    students: 7600,
    duration: "32 hours",
    category: "Business",
    image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=250&fit=crop",
  },
  {
    id: 6,
    title: "Advanced React & TypeScript",
    instructor: "James Wilson",
    rating: 4.8,
    students: 11200,
    duration: "38 hours",
    category: "Development",
    image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=250&fit=crop",
  },
];

const Courses = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCourses = courses.filter((course) => {
    const matchesCategory = selectedCategory === "All" || course.category === selectedCategory;
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen">
      {/* <Navbar /> */}
      
      <div className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-4">
              Explore <span className="gradient-text">Courses</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Discover thousands of courses from expert instructors
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 glass border-white/20 focus:border-primary h-14 text-lg"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-3 justify-center mb-12">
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
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((course) => (
              <Link key={course.id} to={`/course/${course.id}`}>
                <div className="glass rounded-2xl overflow-hidden group hover:scale-105 hover:glow-cyan transition-all duration-300">
                  <div className="relative overflow-hidden">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute top-4 right-4 glass px-3 py-1 rounded-full text-sm font-semibold">
                      {course.category}
                    </div>
                  </div>
                  
                  <div className="p-6 space-y-4">
                    <h3 className="text-xl font-bold line-clamp-2 group-hover:text-primary transition-colors">
                      {course.title}
                    </h3>
                    
                    <p className="text-muted-foreground">{course.instructor}</p>
                    
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{course.rating}</span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span>{course.duration}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-white/10">
                      <span className="text-muted-foreground text-sm">
                        {course.students.toLocaleString()} students
                      </span>
                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500 hover:shadow-lg hover:shadow-primary/50"
                      >
                        Enroll
                      </Button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Courses;
