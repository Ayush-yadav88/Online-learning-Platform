import { Link } from "react-router-dom";
import { ArrowRight, Users, Target, Award, TrendingUp, CheckCircle, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-500/20 via-indigo-500/20 to-violet-500/20 animate-glow" />
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-sky-400/30 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-violet-500/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-indigo-400/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-5xl mx-auto text-center space-y-8 animate-fade-in">
            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              Transform Your Future with{" "}
              <span className="gradient-text">EduVerse</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto">
              Join a global community of learners and educators. Build skills, grow your career, and make an impact.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
              <Link to="/signup/student">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500 hover:shadow-2xl hover:shadow-primary/50 hover:scale-105 transition-all duration-300 text-lg px-8 py-6 group"
                >
                  Get Started
                  <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link to="/my-team">
                <Button
                  size="lg"
                  variant="outline"
                  className="glass border-primary/50 hover:border-primary hover:bg-primary/10 hover:scale-105 transition-all duration-300 text-lg px-8 py-6"
                >
                  Meet Our Team
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 pt-16 max-w-3xl mx-auto">
              <div className="glass-strong p-6 rounded-2xl">
                <div className="text-4xl font-bold gradient-text mb-2">50K+</div>
                <div className="text-sm text-muted-foreground">Active Students</div>
              </div>
              <div className="glass-strong p-6 rounded-2xl">
                <div className="text-4xl font-bold gradient-text mb-2">1000+</div>
                <div className="text-sm text-muted-foreground">Expert Teachers</div>
              </div>
              <div className="glass-strong p-6 rounded-2xl">
                <div className="text-4xl font-bold gradient-text mb-2">500+</div>
                <div className="text-sm text-muted-foreground">Courses</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Why <span className="gradient-text">EduVerse?</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              We provide the best learning experience for students and opportunities for educators
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="glass-strong p-8 border-primary/20 hover:scale-105 hover:glow-cyan transition-all duration-300 group">
              <div className="w-16 h-16 bg-gradient-to-br from-sky-400 to-indigo-500 rounded-2xl flex items-center justify-center mb-6 group-hover:animate-float">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Global Community</h3>
              <p className="text-muted-foreground">
                Connect with learners and experts from around the world
              </p>
            </Card>

            <Card className="glass-strong p-8 border-primary/20 hover:scale-105 hover:glow-purple transition-all duration-300 group">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-400 to-violet-500 rounded-2xl flex items-center justify-center mb-6 group-hover:animate-float">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Personalized Learning</h3>
              <p className="text-muted-foreground">
                Customized learning paths tailored to your goals and pace
              </p>
            </Card>

            <Card className="glass-strong p-8 border-primary/20 hover:scale-105 hover:glow-cyan transition-all duration-300 group">
              <div className="w-16 h-16 bg-gradient-to-br from-violet-400 to-pink-500 rounded-2xl flex items-center justify-center mb-6 group-hover:animate-float">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Certified Programs</h3>
              <p className="text-muted-foreground">
                Industry-recognized certificates to boost your career
              </p>
            </Card>

            <Card className="glass-strong p-8 border-primary/20 hover:scale-105 hover:glow-purple transition-all duration-300 group">
              <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-rose-500 rounded-2xl flex items-center justify-center mb-6 group-hover:animate-float">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Career Growth</h3>
              <p className="text-muted-foreground">
                Real skills that translate to real career opportunities
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* What We Offer Section */}
      <section className="py-24 relative bg-gradient-to-b from-transparent via-primary/5 to-transparent">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              What We <span className="gradient-text">Offer</span>
            </h2>
            <p className="text-xl text-muted-foreground">
              Everything you need to succeed in your learning journey
            </p>
          </div>

          <div className="max-w-4xl mx-auto space-y-6">
            {[
              "Live interactive classes with expert instructors",
              "Self-paced courses with lifetime access",
              "Real-world projects and hands-on assignments",
              "Career counseling and job placement support",
              "24/7 community support and mentorship",
              "Regular assessments and progress tracking"
            ].map((feature, index) => (
              <div
                key={index}
                className="glass-strong p-6 rounded-2xl flex items-start gap-4 hover:scale-105 transition-all duration-300"
              >
                <CheckCircle className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                <p className="text-lg">{feature}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Student <span className="gradient-text">Success Stories</span>
            </h2>
            <p className="text-xl text-muted-foreground">
              Hear from our amazing community of learners
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Sarah Johnson",
                role: "Full Stack Developer",
                text: "EduVerse transformed my career! The courses are practical and the instructors are amazing.",
                rating: 5
              },
              {
                name: "Michael Chen",
                role: "Data Scientist",
                text: "Best online learning platform I've used. The community support is incredible.",
                rating: 5
              },
              {
                name: "Emily Rodriguez",
                role: "UX Designer",
                text: "I landed my dream job thanks to the skills I learned here. Highly recommended!",
                rating: 5
              }
            ].map((testimonial, index) => (
              <Card key={index} className="glass-strong p-8 border-primary/20 hover:scale-105 transition-all duration-300">
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-6 italic">"{testimonial.text}"</p>
                <div>
                  <div className="font-bold text-lg">{testimonial.name}</div>
                  <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="glass-strong p-12 md:p-16 rounded-3xl text-center max-w-4xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Start Your <span className="gradient-text">Learning Journey?</span>
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of students who are already learning with us. Start your free trial today!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup/student">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500 hover:shadow-2xl hover:shadow-primary/50 hover:scale-105 transition-all duration-300 text-lg px-8 py-6"
                >
                  Start Learning Now
                </Button>
              </Link>
              <Link to="/career">
                <Button
                  size="lg"
                  variant="outline"
                  className="glass border-primary/50 hover:border-primary hover:bg-primary/10 hover:scale-105 transition-all duration-300 text-lg px-8 py-6"
                >
                  Explore Careers
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;