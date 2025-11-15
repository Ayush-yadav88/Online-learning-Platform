import { Briefcase, Users, TrendingUp, Heart, MapPin, Clock, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";

const Career = () => {
  const openPositions = [
    {
      title: "Senior Full Stack Developer",
      department: "Engineering",
      location: "Remote / San Francisco",
      type: "Full-time",
      salary: "$120k - $180k",
      description: "Build scalable web applications and mentor junior developers in our growing team."
    },
    {
      title: "Product Designer",
      department: "Design",
      location: "Remote / New York",
      type: "Full-time",
      salary: "$100k - $150k",
      description: "Design beautiful and intuitive learning experiences for millions of students."
    },
    {
      title: "Content Creator",
      department: "Content",
      location: "Remote",
      type: "Full-time",
      salary: "$70k - $100k",
      description: "Create engaging course content and work with expert instructors worldwide."
    },
    {
      title: "Customer Success Manager",
      department: "Customer Support",
      location: "Remote / London",
      type: "Full-time",
      salary: "$60k - $90k",
      description: "Help our users succeed and build lasting relationships with educational institutions."
    },
    {
      title: "Marketing Specialist",
      department: "Marketing",
      location: "Remote",
      type: "Full-time",
      salary: "$65k - $95k",
      description: "Drive growth through creative campaigns and data-driven marketing strategies."
    },
    {
      title: "Data Analyst",
      department: "Analytics",
      location: "Remote / San Francisco",
      type: "Full-time",
      salary: "$85k - $125k",
      description: "Transform data into insights that drive product and business decisions."
    }
  ];

  const benefits = [
    "Competitive salary and equity packages",
    "Comprehensive health insurance",
    "Flexible work arrangements",
    "Professional development budget",
    "Unlimited PTO policy",
    "Home office setup stipend"
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-500/20 via-indigo-500/20 to-violet-500/20" />
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-sky-400/30 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-violet-500/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold leading-tight">
              Build Your Career with{" "}
              <span className="gradient-text">EduVerse</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground">
              Join our mission to transform education and make learning accessible to everyone
            </p>
          </div>
        </div>
      </section>

      {/* Why Join Us Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Why Work at <span className="gradient-text">EduVerse?</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              We're building the future of education with an amazing team
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            <Card className="glass-strong p-8 border-primary/20 hover:scale-105 hover:glow-cyan transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-br from-sky-400 to-indigo-500 rounded-2xl flex items-center justify-center mb-6">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Great Team</h3>
              <p className="text-muted-foreground">
                Work with passionate people from diverse backgrounds
              </p>
            </Card>

            <Card className="glass-strong p-8 border-primary/20 hover:scale-105 hover:glow-purple transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-400 to-violet-500 rounded-2xl flex items-center justify-center mb-6">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Growth</h3>
              <p className="text-muted-foreground">
                Continuous learning and career development opportunities
              </p>
            </Card>

            <Card className="glass-strong p-8 border-primary/20 hover:scale-105 hover:glow-cyan transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-br from-violet-400 to-pink-500 rounded-2xl flex items-center justify-center mb-6">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Impact</h3>
              <p className="text-muted-foreground">
                Make a real difference in millions of learners' lives
              </p>
            </Card>

            <Card className="glass-strong p-8 border-primary/20 hover:scale-105 hover:glow-purple transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-rose-500 rounded-2xl flex items-center justify-center mb-6">
                <Briefcase className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Flexibility</h3>
              <p className="text-muted-foreground">
                Remote-first culture with work-life balance
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gradient-to-b from-transparent via-primary/5 to-transparent">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Benefits & <span className="gradient-text">Perks</span>
            </h2>
            <p className="text-xl text-muted-foreground">
              We take care of our team members
            </p>
          </div>

          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="glass-strong p-6 rounded-2xl flex items-center gap-4 hover:scale-105 transition-all duration-300"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl">✓</span>
                </div>
                <p className="text-lg">{benefit}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Positions Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Open <span className="gradient-text">Positions</span>
            </h2>
            <p className="text-xl text-muted-foreground">
              Find your next opportunity with us
            </p>
          </div>

          <div className="max-w-5xl mx-auto space-y-6">
            {openPositions.map((position, index) => (
              <Card key={index} className="glass-strong p-8 border-primary/20 hover:scale-[1.02] transition-all duration-300">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <h3 className="text-2xl font-bold">{position.title}</h3>
                      <Badge variant="outline" className="bg-primary/20 border-primary/50">
                        {position.department}
                      </Badge>
                    </div>
                    
                    <p className="text-muted-foreground mb-4">{position.description}</p>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {position.location}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        {position.type}
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        {position.salary}
                      </div>
                    </div>
                  </div>
                  
                  <Link to="/contact">
                    <Button className="bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500 hover:shadow-lg hover:shadow-primary/50 whitespace-nowrap">
                      Apply Now
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Card className="glass-strong p-12 md:p-16 border-primary/20 text-center max-w-4xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Don't See Your Role?
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              We're always looking for talented people. Send us your resume and let's talk!
            </p>
            <Link to="/contact">
              <Button
                size="lg"
                className="bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500 hover:shadow-2xl hover:shadow-primary/50 hover:scale-105 transition-all duration-300 text-lg px-8 py-6"
              >
                Get in Touch
              </Button>
            </Link>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Career;