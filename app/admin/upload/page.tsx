"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createWisata, uploadFile, createGallery } from "@/lib/appwrite";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Upload,
  ArrowLeft,
  Plus,
  Image as ImageIcon,
  X,
  Trash2,
} from "lucide-react";

export default function UploadWisataPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Form data wisata
  const [wisataData, setWisataData] = useState({
    nama: "",
    deskripsi: "",
    kategori: "",
    lokasi: "",
    alamat: "",
  });

  // File uploads
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<
    { fileId: string; status: string }[]
  >([]);

  const handleWisataChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setWisataData((prev) => ({ ...prev, [name]: value }));
  };

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setThumbnailFile(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const handleGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setGalleryFiles((prev) => [...prev, ...files]);
      const previews = files.map((file) => URL.createObjectURL(file));
      setGalleryPreviews((prev) => [...prev, ...previews]);
    }
  };

  const removeThumbnail = () => {
    setThumbnailFile(null);
    setThumbnailPreview(null);
    if (thumbnailInputRef.current) {
      thumbnailInputRef.current.value = "";
    }
  };

  const removeGalleryFile = (index: number) => {
    setGalleryFiles((prev) => prev.filter((_, i) => i !== index));
    setGalleryPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const triggerThumbnailInput = () => {
    thumbnailInputRef.current?.click();
  };

  const triggerGalleryInput = () => {
    galleryInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const wisata = await createWisata(wisataData);
      const wisataId = wisata.$id;

      if (thumbnailFile) {
        const thumbnail = await uploadFile(thumbnailFile);
        await createGallery({
          fileId: thumbnail.$id,
          wisataId: wisataId,
          status: "thumbnail",
        });
        setUploadedFiles((prev) => [
          ...prev,
          { fileId: thumbnail.$id, status: "thumbnail" },
        ]);
      }

      for (const file of galleryFiles) {
        const gallery = await uploadFile(file);
        await createGallery({
          fileId: gallery.$id,
          wisataId: wisataId,
          status: "gallery",
        });
        setUploadedFiles((prev) => [
          ...prev,
          { fileId: gallery.$id, status: "gallery" },
        ]);
      }

      alert("Wisata berhasil ditambahkan!");
      router.push("/admin");
    } catch (error) {
      console.error("Error:", error);
      alert("Terjadi kesalahan!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 md:p-8">
      <div className="mx-auto space-y-6">
        <Button
          variant="outline"
          onClick={() => router.push("/admin")}
          className="mb-5 flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Button>
        <Card>
          {/* HEADER */}

          <CardHeader className="border-b">
            <CardTitle>Tambah Destinasi</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Tambahkan destinasi wisata baru beserta informasi lokasi,
              deskripsi, dan gambar.
            </p>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <div className="space-y-2">
                  <Label htmlFor="nama">Nama Wisata *</Label>
                  <Input
                    id="nama"
                    name="nama"
                    value={wisataData.nama}
                    onChange={handleWisataChange}
                    placeholder="Contoh: Pantai Kuta"
                    className="rounded-sm"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="kategori">Kategori *</Label>
                  <Select
                    onValueChange={(value) =>
                      setWisataData((prev) => ({ ...prev, kategori: value }))
                    }
                  >
                    <SelectTrigger className="w-full rounded-sm">
                      <SelectValue placeholder="Pilih kategori" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pantai">Pantai</SelectItem>
                      <SelectItem value="Gunung">Gunung</SelectItem>
                      <SelectItem value="Danau">Danau</SelectItem>
                      <SelectItem value="Hutan">Hutan</SelectItem>
                      <SelectItem value="Sejarah">Sejarah</SelectItem>
                      <SelectItem value="Lainnya">Lainnya</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lokasi">Lokasi *</Label>
                  <Input
                    id="lokasi"
                    name="lokasi"
                    value={wisataData.lokasi}
                    onChange={handleWisataChange}
                    placeholder="Contoh: Bali"
                    className="rounded-sm"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="alamat">Alamat Lengkap *</Label>
                  <Input
                    id="alamat"
                    name="alamat"
                    value={wisataData.alamat}
                    onChange={handleWisataChange}
                    placeholder="Contoh: Jl. Pantai Kuta No. 123"
                    className="rounded-sm"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="deskripsi">Deskripsi *</Label>
                <Textarea
                  id="deskripsi"
                  name="deskripsi"
                  value={wisataData.deskripsi}
                  onChange={handleWisataChange}
                  placeholder="Tulis deskripsi wisata..."
                  rows={4}
                  required
                />
              </div>

              {/* ───── Thumbnail Upload ───── */}
              <div className="grid gap-2">
                <Label>Thumbnail *</Label>

                {/* Hidden input */}
                <Input
                  ref={thumbnailInputRef}
                  id="thumbnail"
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailChange}
                  disabled={loading}
                  className="hidden"
                />

                {thumbnailPreview ? (
                  /* Preview state */
                  <div className="relative w-full h-44 md:h-52 rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                    <img
                      src={thumbnailPreview}
                      alt="Thumbnail Preview"
                      className="w-full h-full object-cover"
                    />
                    {/* Bottom overlay bar */}
                    <div className="absolute bottom-0 inset-x-0 bg-black/60 backdrop-blur-sm flex items-center justify-between px-3 py-2 gap-2">
                      <span className="text-white text-xs font-medium truncate max-w-[55%]">
                        {thumbnailFile?.name}
                      </span>
                      <div className="flex gap-2 shrink-0">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="bg-white text-gray-800 border-white hover:bg-gray-100 text-xs h-7 px-2"
                          onClick={triggerThumbnailInput}
                          disabled={loading}
                        >
                          Ganti
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          className="bg-red-600 hover:bg-red-700 text-white border-0 text-xs h-7 px-2"
                          onClick={removeThumbnail}
                          disabled={loading}
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1" />
                          Hapus
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Empty state */
                  <button
                    type="button"
                    onClick={triggerThumbnailInput}
                    disabled={loading}
                    className="w-full h-44 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-blue-50 hover:border-blue-400 transition-all flex flex-col items-center justify-center gap-2 text-gray-500 hover:text-blue-500 cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                      <ImageIcon className="h-6 w-6 text-gray-400" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium">
                        Klik untuk pilih thumbnail
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        JPG, PNG, WebP — Maks. 5MB
                      </p>
                    </div>
                  </button>
                )}
              </div>

              {/* ───── Gallery Upload ───── */}
              <div className="grid gap-2">
                <Label>
                  Galeri Foto{" "}
                  <span className="text-gray-400 font-normal">(Opsional)</span>
                </Label>

                {/* Hidden input */}
                <Input
                  ref={galleryInputRef}
                  id="gallery"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryChange}
                  disabled={loading}
                  className="hidden"
                />

                {/* Grid preview */}
                {galleryPreviews.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2 md:gap-4">
                    {galleryPreviews.map((preview, index) => (
                      <div
                        key={index}
                        className="relative rounded-xl overflow-hidden border border-gray-200 shadow-sm aspect-square bg-gray-100 flex items-center justify-center"
                      >
                        <img
                          src={preview}
                          alt={`Gallery ${index + 1}`}
                          className="max-w-full max-h-full object-contain"
                        />

                        <button
                          type="button"
                          onClick={() => removeGalleryFile(index)}
                          disabled={loading}
                          className="absolute top-2 right-2 h-8 w-8 rounded-lg bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-md transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}

                    {/* Add more tile */}
                    <button
                      type="button"
                      onClick={triggerGalleryInput}
                      disabled={loading}
                      className="aspect-square rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-blue-50 hover:border-blue-400 transition-all flex flex-col items-center justify-center gap-1 text-gray-400 hover:text-blue-500"
                    >
                      <Plus className="h-6 w-6" />
                      <span className="text-xs font-medium">Tambah</span>
                    </button>
                  </div>
                )}

                {/* Empty state */}
                {galleryPreviews.length === 0 && (
                  <button
                    type="button"
                    onClick={triggerGalleryInput}
                    disabled={loading}
                    className="w-full h-44 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-blue-50 hover:border-blue-400 transition-all flex flex-col items-center justify-center gap-2 text-gray-500 hover:text-blue-500 cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                      <Plus className="h-6 w-6 text-gray-400" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium">
                        Klik untuk tambah foto galeri
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Bisa pilih lebih dari satu foto
                      </p>
                    </div>
                  </button>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2">
                <Button type="submit" className="flex-1 cursor-pointer" disabled={loading}>
                  <Upload className="h-4 w-4" />
                  {loading ? "Menyimpan..." : "Simpan Wisata"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Summary */}
        {uploadedFiles.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Ringkasan Upload</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <ImageIcon className="h-4 w-4 text-blue-500" />
                    <span className="capitalize">{file.status}</span>
                    <span className="text-gray-500">({index + 1})</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
