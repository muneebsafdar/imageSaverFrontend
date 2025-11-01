import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Upload, LogOut, Image, X, Loader2 } from "lucide-react"; // ✅ Added Loader2 icon

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [images, setImages] = useState([]);
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploading, setUploading] = useState(false); // ✅ Upload loader
  const [deletingId, setDeletingId] = useState(null); // ✅ Delete loader

  const fetchImages = async () => {
    const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/images`, {
      headers: { Authorization: `Bearer ${user.token}` },
    });
    setImages(res.data);
  };

  useEffect(() => {
    if (user) fetchImages();
  }, [user]);

  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [file]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert("Select an image");

    try {
      setUploading(true); // ✅ Start loader
      const formData = new FormData();
      formData.append("image", file);

      await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/images/upload`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${user.token}`,
        },
      });

      setFile(null);
      setPreviewUrl(null);
      fetchImages();
    } catch (error) {
      console.error(error);
      alert("Upload failed. Please try again.");
    } finally {
      setUploading(false); // ✅ Stop loader
    }
  };

  const handleDelete = async (id) => {
    try {
      setDeletingId(id); // ✅ Start delete loader for this specific card
      await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/images/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      fetchImages();
    } catch (error) {
      console.error(error);
      alert("Failed to delete image.");
    } finally {
      setDeletingId(null); // ✅ Stop loader
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith("image/")) {
      setFile(droppedFile);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreviewUrl(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 sticky top-0 z-50 backdrop-blur-sm bg-white/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Image className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Image Gallery</h1>
                <p className="text-sm text-slate-500">Welcome back, {user?.name}</p>
              </div>
            </div>
            <Button 
              onClick={logout} 
              variant="outline" 
              className="flex items-center space-x-2 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all duration-200"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upload Section */}
        <Card className="mb-8 border-slate-200 shadow-lg hover:shadow-xl transition-shadow duration-300">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
            <CardTitle className="flex items-center space-x-2">
              <Upload className="w-5 h-5 text-blue-600" />
              <span>Upload New Image</span>
            </CardTitle>
            <CardDescription>Drag and drop or click to select an image file</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 ${
                  isDragging
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-300 hover:border-slate-400 bg-slate-50"
                }`}
              >
                {previewUrl ? (
                  <div className="relative inline-block">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="max-h-64 rounded-lg shadow-md"
                    />
                    <Button
                      type="button"
                      onClick={clearFile}
                      variant="destructive"
                      size="icon"
                      className="absolute -top-2 -right-2 rounded-full shadow-lg"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto">
                      <Upload className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <label htmlFor="file-upload" className="cursor-pointer">
                        <span className="text-blue-600 hover:text-blue-700 font-medium">
                          Choose a file
                        </span>
                        <span className="text-slate-600"> or drag and drop</span>
                      </label>
                      <Input
                        id="file-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </div>
                    <p className="text-sm text-slate-500">PNG, JPG, GIF up to 10MB</p>
                  </div>
                )}
              </div>
              <Button
                onClick={handleUpload}
                disabled={!file || uploading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Image
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Gallery Section */}
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Your Images</h2>
          <p className="text-slate-600">
            {images.length} {images.length === 1 ? "image" : "images"} uploaded
          </p>
        </div>

        {images.length === 0 ? (
          <Card className="border-slate-200 shadow-md">
            <CardContent className="py-16 text-center">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Image className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No images yet</h3>
              <p className="text-slate-600">Upload your first image to get started</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {images.map((img) => (
              <Card
                key={img._id}
                className="group overflow-hidden border-slate-200 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="relative aspect-square overflow-hidden bg-slate-100">
                  <img
                    src={img.imageUrl}
                    alt="uploaded"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <Button
                    onClick={() => handleDelete(img._id)}
                    variant="destructive"
                    size="icon"
                    disabled={deletingId === img._id}
                    className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg hover:scale-110"
                  >
                    {deletingId === img._id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
