import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Github, Linkedin, Mail, Phone, Upload, Award, Briefcase, GraduationCap, Code, Database, Globe, MessageSquare } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { toast } from "sonner";
import profileImage from "@/assets/profile.jpg";

const Home = () => {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const loadProfilePhoto = async () => {
      if (!user) return;

      const { data } = await supabase
        .from("profiles")
        .select("profile_photo_url")
        .eq("id", user.id)
        .maybeSingle();

      if (data?.profile_photo_url) {
        setProfilePhotoUrl(data.profile_photo_url);
      }
    };

    loadProfilePhoto();
  }, [user]);

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      if (!event.target.files || event.target.files.length === 0) {
        return;
      }

      if (!user) {
        toast.error("You must be logged in to upload a photo");
        return;
      }

      const file = event.target.files[0];
      const fileExt = file.name.split(".").pop();
      const filePath = `${user.id}-${Math.random()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("profile-photos")
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("profile-photos").getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ profile_photo_url: publicUrl })
        .eq("id", user.id);

      if (updateError) {
        throw updateError;
      }

      setProfilePhotoUrl(publicUrl);
      toast.success("Profile photo updated successfully!");
    } catch (error) {
      toast.error("Error uploading photo");
      console.error("Error:", error);
    } finally {
      setUploading(false);
    }
  };


  const projects = [
  {
    title: "Indian Heritage App",
    description: "Built using Pygame - Won 1st place in Hackathon",
    year: "1st Year",
  },
  {
    title: "Drug Inventory & Supply Management System",
    description: "College-level prize winner",
    year: "2nd Year",
  },
  {
    title: "API Downfall Detection & Alert System",
    description:
      "Developed for monitoring API downtime, latency spikes, and failures — received special recognition in department-level hackathon",
    year: "3rd Year",
  },
];

  const currentPhoto = profilePhotoUrl || profileImage;

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="relative group">
              <div className="w-64 h-64 rounded-full overflow-hidden border-4 border-primary shadow-glow">
                <img
                  src={currentPhoto}
                  alt="Rithanya Paramasivam"
                  className="w-full h-full object-cover"
                />
              </div>
              {user && (
                <label className="absolute bottom-4 right-4 cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                  <Button
                    size="icon"
                    className="rounded-full shadow-glow"
                    disabled={uploading}
                    asChild
                  >
                    <span>
                      <Upload className="h-4 w-4" />
                    </span>
                  </Button>
                </label>
              )}
            </div>

            <div className="flex-1 text-center md:text-left">
              <h1 className="text-5xl md:text-6xl font-bold mb-4">
                Rithanya Paramasivam
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                Aspiring Web Developer, Trainer/Teaching Professional
              </p>
              
              {/* Contact Buttons */}
              <div className="flex flex-wrap gap-3 justify-center md:justify-start mb-8">
                <Button variant="outline" asChild>
                  <a href="https://www.linkedin.com/in/rithanyaparamasivam/" target="_blank" rel="noopener noreferrer">
                    <Linkedin className="mr-2 h-4 w-4" />
                    LinkedIn
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="https://github.com/RITHANYAPARAMASIVAM" target="_blank" rel="noopener noreferrer">
                    <Github className="mr-2 h-4 w-4" />
                    GitHub
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="mailto:rithanyaparamasivam7@gmail.com">
                    <Mail className="mr-2 h-4 w-4" />
                    Email
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="tel:9345748455">
                    <Phone className="mr-2 h-4 w-4" />
                    Call
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Education Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl font-bold mb-12 text-center">Education</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="p-6 hover:shadow-glow transition-shadow">
              <GraduationCap className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-2xl font-bold mb-2">Kongu Engineering College</h3>
              <p className="text-muted-foreground mb-2">MSc Software Systems - 3rd Year</p>
              <Badge variant="secondary">Department Secretary</Badge>
            </Card>
            <Card className="p-6 hover:shadow-glow transition-shadow">
              <GraduationCap className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-2xl font-bold mb-2">Vijay Vikas International School</h3>
              <p className="text-muted-foreground mb-2">School Education</p>
              <Badge variant="secondary">
                <Award className="h-4 w-4 mr-1" />
                Versatile Performer
              </Badge>
            </Card>
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section className="py-20 px-4 bg-card/50">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl font-bold mb-4 text-center">Technical Skills</h2>
          <p className="text-center text-muted-foreground mb-12 text-lg">
            Technologies and expertise I work with
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Programming Card */}
            <Card className="p-6 hover:shadow-glow transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Code className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-4">Programming</h3>
              <div className="flex flex-wrap gap-2">
                {["C", "C++", "Java", "Python"].map((skill) => (
                  <Badge key={skill} variant="secondary" className="text-sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            </Card>

            {/* Database Card */}
            <Card className="p-6 hover:shadow-glow transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Database className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-4">Database</h3>
              <div className="flex flex-wrap gap-2">
                {["SQL", "MongoDB"].map((skill) => (
                  <Badge key={skill} variant="secondary" className="text-sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            </Card>

            {/* Web Technologies Card */}
            <Card className="p-6 hover:shadow-glow transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Globe className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-4">Web Technologies</h3>
              <div className="flex flex-wrap gap-2">
                {["HTML", "CSS", "JavaScript", "Spring Boot"].map((skill) => (
                  <Badge key={skill} variant="secondary" className="text-sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            </Card>

            {/* Soft Skills Card */}
            <Card className="p-6 hover:shadow-glow transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-4">Soft Skills</h3>
              <div className="flex flex-wrap gap-2">
                {["Communication", "Leadership"].map((skill) => (
                  <Badge key={skill} variant="secondary" className="text-sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Projects Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl font-bold mb-12 text-center">Projects</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {projects.map((project) => (
              <Card key={project.title} className="p-6 hover:shadow-glow transition-shadow">
                <Badge className="mb-4">{project.year}</Badge>
                <h3 className="text-2xl font-bold mb-3">{project.title}</h3>
                <p className="text-muted-foreground">{project.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Career Goals Section */}
      <section className="py-20 px-4 bg-card/50">
        <div className="container mx-auto max-w-6xl text-center">
          <Briefcase className="h-16 w-16 text-primary mx-auto mb-6" />
          <h2 className="text-4xl font-bold mb-6">Career Goals</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Aspiring to become a skilled Web Developer, and Trainer/Teacher, 
            combining technical expertise with a passion for education and mentorship.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border">
        <div className="container mx-auto text-center text-muted-foreground">
          <p>© 2025 Rithanya Paramasivam. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;