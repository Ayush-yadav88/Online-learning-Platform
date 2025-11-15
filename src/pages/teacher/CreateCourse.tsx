import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, X, FileVideo, Image as ImageIcon, CheckCircle, Loader2, Folder } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabaseClient";

const CreateCourse = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    courseName: "",
    title: "",
    description: "",
    price: "",
    category: "",
  });
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState<string>("");
  const [videoFiles, setVideoFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentUploadingFile, setCurrentUploadingFile] = useState("");

  // Helper function to sanitize filenames
  const sanitizeFileName = (fileName: string): string => {
    // Get file extension
    const lastDotIndex = fileName.lastIndexOf('.');
    const nameWithoutExt = lastDotIndex > 0 ? fileName.substring(0, lastDotIndex) : fileName;
    const extension = lastDotIndex > 0 ? fileName.substring(lastDotIndex) : '';
    
    // Clean the name: only keep alphanumeric, dots, hyphens, underscores
    const cleanName = nameWithoutExt
      .toLowerCase()                          // Convert to lowercase
      .replace(/[^a-z0-9._-]/g, '_')         // Replace special chars with underscore
      .replace(/\s+/g, '_')                  // Replace spaces with underscore
      .replace(/_+/g, '_')                   // Replace multiple underscores with single
      .replace(/^_|_$/g, '')                 // Remove leading/trailing underscores
      .substring(0, 50);                     // Limit length to 50 chars
    
    return cleanName + extension.toLowerCase();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCoverImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Cover image must be less than 5MB",
          variant: "destructive",
        });
        return;
      }
      setCoverImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (files.length === 0) return;

    // Validate video files
    const validVideoTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/mkv', 'video/webm'];
    const invalidFiles = files.filter(file => !validVideoTypes.includes(file.type) && !file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i));
    
    if (invalidFiles.length > 0) {
      toast({
        title: "Invalid file type",
        description: "Please upload only video files (MP4, AVI, MOV, MKV, WEBM)",
        variant: "destructive",
      });
      return;
    }

    // Check individual file size (Supabase free tier: max 50MB per file)
    const maxFileSize = 50 * 1024 * 1024; // 50MB
    const oversizedFiles = files.filter(file => file.size > maxFileSize);
    
    if (oversizedFiles.length > 0) {
      toast({
        title: "File too large",
        description: `Each video must be less than 50MB. ${oversizedFiles.length} file(s) exceed this limit.`,
        variant: "destructive",
      });
      return;
    }

    // Check total size (max 500MB for all videos combined)
    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    const maxTotalSize = 500 * 1024 * 1024; // 500MB total
    
    if (totalSize > maxTotalSize) {
      toast({
        title: "Total size too large",
        description: "Total video size must be less than 500MB",
        variant: "destructive",
      });
      return;
    }

    setVideoFiles(files);
    toast({
      title: "✅ Videos selected",
      description: `${files.length} video(s) ready to upload (${formatFileSize(totalSize)})`,
    });
  };

  const uploadCoverImage = async (courseId: string): Promise<string | null> => {
    if (!coverImage) return null;

    try {
      const fileExt = coverImage.name.split('.').pop()?.toLowerCase() || 'jpg';
      const fileName = `${courseId}_cover.${fileExt}`;
      const filePath = `course-covers/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('courses')
        .upload(filePath, coverImage, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data } = supabase.storage
        .from('courses')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (error: any) {
      console.error("Error uploading cover image:", error);
      throw error;
    }
  };

  const uploadVideosToFolder = async (courseId: string): Promise<string[]> => {
    if (videoFiles.length === 0) return [];

    const uploadedVideoUrls: string[] = [];

    try {
      const totalVideos = videoFiles.length;

      for (let i = 0; i < videoFiles.length; i++) {
        const video = videoFiles[i];
        
        // Sanitize filename to remove special characters
        const sanitizedFileName = sanitizeFileName(video.name);
        const timestamp = Date.now();
        const fileName = `video_${String(i + 1).padStart(2, '0')}_${timestamp}_${sanitizedFileName}`;
        const filePath = `course-videos/${courseId}/${fileName}`;

        setCurrentUploadingFile(`Uploading: ${video.name} (${i + 1}/${totalVideos})`);
        
        // Calculate progress
        const baseProgress = 20 + (i / totalVideos) * 70;
        setUploadProgress(Math.round(baseProgress));

        console.log('Uploading to path:', filePath); // Debug log

        // Upload video
        const { error: uploadError } = await supabase.storage
          .from('courses')
          .upload(filePath, video, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          console.error('Upload error for file:', fileName, uploadError);
          throw uploadError;
        }

        // Get public URL
        const { data } = supabase.storage
          .from('courses')
          .getPublicUrl(filePath);

        uploadedVideoUrls.push(data.publicUrl);
        
        console.log('Successfully uploaded:', fileName); // Debug log
      }

      setCurrentUploadingFile("");
      return uploadedVideoUrls;
    } catch (error: any) {
      console.error("Error uploading videos:", error);
      throw error;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please login to create a course",
        variant: "destructive",
      });
      return;
    }

    // Get user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', user.id)
      .single();

    if (!formData.courseName || !formData.title || !formData.price || !coverImage || videoFiles.length === 0) {
      toast({
        title: "Missing fields",
        description: "Please fill all required fields and upload files",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Generate unique course ID
      const courseId = `course_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      setUploadProgress(10);
      setCurrentUploadingFile("Uploading cover image...");

      // Upload cover image
      const coverImageUrl = await uploadCoverImage(courseId);
      
      setUploadProgress(20);
      setCurrentUploadingFile("Starting video uploads...");

      // Upload videos to folder
      const videoUrls = await uploadVideosToFolder(courseId);
      
      setUploadProgress(95);
      setCurrentUploadingFile("Saving course data...");

      // ✅ MAIN FIX: Auto-publish course on creation
      const { error: dbError } = await supabase
        .from('courses')
        .insert([
          {
            id: courseId,
            course_name: formData.courseName,
            title: formData.title,
            description: formData.description,
            price: parseFloat(formData.price),
            category: formData.category,
            cover_image_url: coverImageUrl,
            video_urls: videoUrls,
            video_count: videoFiles.length,
            teacher_id: user.id,
            teacher_name: profile?.full_name || "Teacher",
            teacher_email: profile?.email || user.email,
            status: 'published', // ✅ CHANGED FROM 'draft' TO 'published'
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ]);

      if (dbError) throw dbError;

      setUploadProgress(100);
      setCurrentUploadingFile("Course published successfully!");

      toast({
        title: "✅ Course published successfully!",
        description: `Your course is now live with ${videoFiles.length} videos`,
      });

      // Reset form
      setFormData({
        courseName: "",
        title: "",
        description: "",
        price: "",
        category: "",
      });
      setCoverImage(null);
      setCoverImagePreview("");
      setVideoFiles([]);

      setTimeout(() => {
        navigate("/teacher/my-courses");
      }, 1500);

    } catch (error: any) {
      console.error("Error creating course:", error);
      toast({
        title: "Upload failed",
        description: error.message || "Failed to create course. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
      setCurrentUploadingFile("");
    }
  };

  const removeVideo = (index: number) => {
    setVideoFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text mb-2">Create New Course</h1>
          <p className="text-muted-foreground">Upload your course videos in a folder structure</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="glass border-white/10 p-8">
          <div className="space-y-6">
            {/* Course Name */}
            <div className="space-y-2">
              <Label htmlFor="courseName" className="text-base">Course Name *</Label>
              <Input
                id="courseName"
                name="courseName"
                placeholder="e.g., Complete React Masterclass"
                value={formData.courseName}
                onChange={handleInputChange}
                className="glass border-white/10"
                required
                disabled={uploading}
              />
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title" className="text-base">Course Title *</Label>
              <Input
                id="title"
                name="title"
                placeholder="e.g., Master React from Beginner to Advanced"
                value={formData.title}
                onChange={handleInputChange}
                className="glass border-white/10"
                required
                disabled={uploading}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-base">Course Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe what students will learn..."
                value={formData.description}
                onChange={handleInputChange}
                className="glass border-white/10 min-h-[120px]"
                rows={5}
                disabled={uploading}
              />
            </div>

            {/* Price and Category */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="price" className="text-base">Price (₹) *</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  step="0.01"
                  placeholder="999"
                  value={formData.price}
                  onChange={handleInputChange}
                  className="glass border-white/10"
                  required
                  disabled={uploading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category" className="text-base">Category</Label>
                <Input
                  id="category"
                  name="category"
                  placeholder="e.g., Web Development"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="glass border-white/10"
                  disabled={uploading}
                />
              </div>
            </div>

            {/* Cover Image Upload */}
            <div className="space-y-2">
              <Label className="text-base">Course Cover Image *</Label>
              <div className="relative">
                {coverImagePreview ? (
                  <div className="relative glass border-white/10 rounded-xl p-4">
                    <img
                      src={coverImagePreview}
                      alt="Cover preview"
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-6 right-6"
                      onClick={() => {
                        setCoverImage(null);
                        setCoverImagePreview("");
                      }}
                      disabled={uploading}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <label
                    htmlFor="cover-upload"
                    className={`flex flex-col items-center justify-center glass border-2 border-dashed border-white/20 rounded-xl p-12 cursor-pointer hover:border-primary/50 transition-all duration-300 ${
                      uploading ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    <div className="p-4 rounded-full bg-primary/10 mb-4">
                      <ImageIcon className="w-8 h-8 text-primary" />
                    </div>
                    <p className="text-sm font-medium mb-1">Click to upload cover image</p>
                    <p className="text-xs text-muted-foreground">PNG, JPG up to 5MB</p>
                    <Input
                      id="cover-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleCoverImageChange}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Video Files Upload */}
            <div className="space-y-2">
              <Label className="text-base">Course Videos *</Label>
              <div className="relative">
                {videoFiles.length > 0 ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 glass border-white/10 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-lg bg-green-400/10">
                          <Folder className="w-6 h-6 text-green-400" />
                        </div>
                        <div>
                          <p className="font-medium">{videoFiles.length} videos selected</p>
                          <p className="text-sm text-muted-foreground">
                            Total size: {formatFileSize(videoFiles.reduce((sum, f) => sum + f.size, 0))}
                          </p>
                        </div>
                      </div>
                      {!uploading && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setVideoFiles([])}
                        >
                          Clear All
                        </Button>
                      )}
                    </div>

                    <div className="max-h-[300px] overflow-y-auto space-y-2">
                      {videoFiles.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 glass border-white/10 rounded-lg"
                        >
                          <div className="flex items-center gap-3 flex-1">
                            <FileVideo className="w-5 h-5 text-primary" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{file.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatFileSize(file.size)}
                              </p>
                            </div>
                          </div>
                          {!uploading && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeVideo(index)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <label
                    htmlFor="video-upload"
                    className={`flex flex-col items-center justify-center glass border-2 border-dashed border-white/20 rounded-xl p-12 cursor-pointer hover:border-primary/50 transition-all duration-300 ${
                      uploading ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    <div className="p-4 rounded-full bg-primary/10 mb-4">
                      <FileVideo className="w-8 h-8 text-primary" />
                    </div>
                    <p className="text-sm font-medium mb-1">Click to select video files</p>
                    <p className="text-xs text-muted-foreground">Select multiple videos (MP4, AVI, MOV, MKV, WEBM)</p>
                    <p className="text-xs text-muted-foreground mt-1">⚠️ Each video max 50MB | Total max 500MB</p>
                    <p className="text-xs text-yellow-400 mt-1">💡 Tip: Compress large videos before uploading</p>
                    <Input
                      id="video-upload"
                      type="file"
                      accept="video/*"
                      multiple
                      onChange={handleVideoFilesChange}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Upload Progress */}
            {uploading && (
              <div className="space-y-2 p-4 glass border-white/10 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">{currentUploadingFile}</span>
                  <span className="text-sm text-muted-foreground">{uploadProgress}%</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-sky-400 to-violet-500 h-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex gap-4 pt-6">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => navigate("/teacher/my-courses")}
                disabled={uploading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-sky-400 to-violet-500 hover:from-sky-500 hover:to-violet-600"
                disabled={uploading}
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading... {uploadProgress}%
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Create & Publish Course
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>
      </form>
    </div>
  );
};

export default CreateCourse;