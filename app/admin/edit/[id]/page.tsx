"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";

import {
  getWisataById,
  getGalleryByWisataId,
  updateWisata,
  uploadFile,
  createGallery,
  deleteGallery,
  deleteFile,
  getFileUrl,
} from "@/lib/appwrite";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { ArrowLeft, ImageIcon, Plus, Save, Trash2 } from "lucide-react";

export default function EditWisataPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);

  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  const [wisataData, setWisataData] = useState({
    nama: "",
    kategori: "",
    lokasi: "",
    alamat: "",
    deskripsi: "",
  });

  const [thumbnail, setThumbnail] = useState<any>(null);
  const [gallery, setGallery] = useState<any[]>([]);

  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);

  const [newGalleryFiles, setNewGalleryFiles] = useState<File[]>([]);
  const [newGalleryPreview, setNewGalleryPreview] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const wisata = await getWisataById(id);
      const galleryData = await getGalleryByWisataId(id);

      setWisataData({
        nama: wisata?.nama,
        kategori: wisata?.kategori,
        lokasi: wisata?.lokasi,
        alamat: wisata?.alamat,
        deskripsi: wisata?.deskripsi,
      });

      const thumb = galleryData.find((g: any) => g.status === "thumbnail");
      const gal = galleryData.filter((g: any) => g.status === "gallery");

      setThumbnail(thumb || null);
      setGallery(gal);
    };

    fetchData();
  }, [id]);

  const handleChange = (e: any) => {
    const { name, value } = e.target;

    setWisataData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleThumbnailChange = (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setThumbnailFile(file);
    setThumbnailPreview(URL.createObjectURL(file));
  };

  const handleGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    setNewGalleryFiles((prev) => [...prev, ...files]);

    const previews = files.map((file) => URL.createObjectURL(file));

    setNewGalleryPreview((prev) => [...prev, ...previews]);
  };

  const removeThumbnail = async () => {
    try {
      if (thumbnail) {
        await deleteFile(thumbnail.fileId);
        await deleteGallery(thumbnail.$id);
      }

      setThumbnail(null);
      setThumbnailFile(null);
      setThumbnailPreview(null);
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus thumbnail");
    }
  };

  const removeGallery = async (
    galleryId: string,
    fileId: string,
    index: number,
  ) => {
    try {
      await deleteFile(fileId);
      await deleteGallery(galleryId);

      setGallery((prev) => prev.filter((_, i) => i !== index));
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus gambar");
    }
  };

  const removeNewGallery = (index: number) => {
    setNewGalleryFiles((prev) => prev.filter((_, i) => i !== index));
    setNewGalleryPreview((prev) => prev.filter((_, i) => i !== index));
  };

  const triggerThumbnailInput = () => {
    thumbnailInputRef.current?.click();
  };

  const triggerGalleryInput = () => {
    galleryInputRef.current?.click();
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);

    try {
      await updateWisata(id, wisataData);

      if (thumbnailFile) {
        const uploaded = await uploadFile(thumbnailFile);

        const newThumb = await createGallery({
          wisataId: id,
          fileId: uploaded.$id,
          status: "thumbnail",
        });

        if (thumbnail) {
          await deleteFile(thumbnail.fileId);
          await deleteGallery(thumbnail.$id);
        }

        setThumbnail(newThumb);
      }

      if (newGalleryFiles.length > 0) {
        await Promise.all(
          newGalleryFiles.map(async (file) => {
            const uploaded = await uploadFile(file);

            await createGallery({
              wisataId: id,
              fileId: uploaded.$id,
              status: "gallery",
            });
          }),
        );
      }

      alert("Wisata berhasil diperbarui");
      router.push("/admin");
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat menyimpan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 md:p-8">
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
          <CardTitle>Edit Wisata</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Perbarui informasi wisata, termasuk detail lokasi, deskripsi, dan
            gambar.
          </p>
        </CardHeader>

        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* INFORMASI UTAMA */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div className="space-y-2">
                <Label>Nama Wisata</Label>
                <Input
                  name="nama"
                  value={wisataData.nama}
                  onChange={handleChange}
                  placeholder="Nama wisata"
                />
              </div>

              <div className="space-y-2">
                <Label>Kategori</Label>
                <Input
                  name="kategori"
                  value={wisataData.kategori}
                  onChange={handleChange}
                  placeholder="Kategori"
                />
              </div>

              <div className="space-y-2">
                <Label>Lokasi</Label>
                <Input
                  name="lokasi"
                  value={wisataData.lokasi}
                  onChange={handleChange}
                  placeholder="Kota / Kabupaten"
                />
              </div>

              <div className="space-y-2">
                <Label>Alamat</Label>
                <Input
                  name="alamat"
                  value={wisataData.alamat}
                  onChange={handleChange}
                  placeholder="Alamat lengkap"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Deskripsi</Label>
              <Textarea
                name="deskripsi"
                value={wisataData.deskripsi}
                onChange={handleChange}
                placeholder="Deskripsi wisata"
                rows={5}
              />
            </div>

            {/* ================= THUMBNAIL ================= */}

            <div className="space-y-3">
              <h3 className="font-semibold">Thumbnail</h3>

              {(thumbnail || thumbnailPreview) && (
                <div className="relative w-full h-44 md:h-52 rounded-xl overflow-hidden border">
                  <img
                    src={
                      thumbnailPreview
                        ? thumbnailPreview
                        : getFileUrl(thumbnail.fileId)
                    }
                    className="w-full h-full object-cover"
                  />

                  <div className="absolute bottom-0 inset-x-0 bg-black/60 flex gap-2 px-3 py-2 justify-between items-center">
                    <span className="text-white text-xs font-medium truncate max-w-[55%]">
                      {thumbnailFile?.name}
                    </span>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="bg-white cursor-pointer"
                        onClick={triggerThumbnailInput}
                        disabled={loading}
                      >
                        Ganti
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        className="bg-red-600 hover:bg-red-700 text-white cursor-pointer"
                        onClick={removeThumbnail}
                        disabled={loading}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Hapus
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {!thumbnail && !thumbnailPreview && (
                <button
                  type="button"
                  onClick={triggerThumbnailInput}
                  disabled={loading}
                  className="w-full h-36 md:h-44 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-blue-50 hover:border-blue-400 transition-all flex flex-col items-center justify-center gap-2 text-gray-500 hover:text-blue-500 cursor-pointer"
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

              <input
                type="file"
                ref={thumbnailInputRef}
                onChange={handleThumbnailChange}
                className="hidden"
              />
            </div>

            {/* ================= GALLERY ================= */}

            <div className="space-y-3">
              <h3 className="font-semibold">Gallery</h3>

              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2 md:gap-4">
                {/* ===== Gallery lama dari database ===== */}
                {gallery.map((img, index) => {
                  const loaded = loadedImages[img.$id];

                  return (
                    <div
                      key={img.$id}
                      className="relative group h-24 w-full rounded-lg border overflow-hidden"
                    >
                      {!loaded && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                          <div className="w-5 h-5 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                        </div>
                      )}

                      <img
                        src={getFileUrl(img.fileId)}
                        onLoad={() =>
                          setLoadedImages((prev) => ({
                            ...prev,
                            [img.$id]: true,
                          }))
                        }
                        className={`h-24 w-full object-cover transition-opacity duration-300 ${
                          loaded ? "opacity-100" : "opacity-0"
                        }`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          removeGallery(img.$id, img.fileId, index)
                        }
                        className="absolute top-1 right-1 w-8 h-8 rounded-sm bg-red-600 text-white flex items-center justify-center text-xs hover:bg-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}

                {/* ===== Preview gallery baru ===== */}
                {newGalleryPreview.map((img, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={img}
                      className="h-24 w-full object-cover rounded-lg border"
                    />

                    <button
                      type="button"
                      onClick={() => removeNewGallery(index)}
                      className="absolute top-1 right-1 w-8 h-8 rounded-sm bg-red-600 text-white flex items-center justify-center text-xs hover:bg-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <input
                type="file"
                multiple
                ref={galleryInputRef}
                onChange={handleGalleryChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={triggerGalleryInput}
                disabled={loading}
                className="w-full h-36 md:h-44 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-blue-50 hover:border-blue-400 transition-all flex flex-col items-center justify-center gap-2 text-gray-500 hover:text-blue-500 cursor-pointer"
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
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {loading ? "Menyimpan..." : "Update Wisata"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
