// src/app/wisata/[id]/page.tsx
import Link from 'next/link';
import { getWisataById, getThumbnail, getGallery, getFileUrl } from '@/lib/appwrite';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, MapPin, Image as ImageIcon, GalleryVerticalEnd } from 'lucide-react';

export default async function WisataDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const wisata = await getWisataById(id);
  
  if (!wisata) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Wisata tidak ditemukan</h1>
          <Link href="/wisata">
            <Button>Kembali ke Daftar</Button>
          </Link>
        </div>
      </div>
    );
  }

  const thumbnailUrl = await getThumbnail(wisata.$id);
  const gallery = await getGallery(wisata.$id);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <Link href="/wisata">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Button>
        </Link>

        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900">{wisata.nama}</h1>
          <Badge variant="secondary" className="text-lg">{wisata.kategori}</Badge>
        </div>

        <Card className="overflow-hidden">
          <div className="h-96 bg-gray-200 relative">
            {thumbnailUrl ? (
              <img
                src={thumbnailUrl}
                alt={wisata.nama}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <ImageIcon className="h-20 w-20 text-gray-400" />
              </div>
            )}
          </div>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Deskripsi</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 whitespace-pre-line">
                {wisata.deskripsi}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Lokasi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <MapPin className="h-4 w-4 text-blue-500" />
                <span>{wisata.lokasi}</span>
              </div>
              <div className="flex items-start gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4 text-blue-500 mt-0.5" />
                <span>{wisata.alamat}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {gallery.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GalleryVerticalEnd className="h-5 w-5" />
                Galeri Foto ({gallery.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {gallery.map((item: any) => (
                  <div key={item.$id} className="relative group">
                    <img
                      src={getFileUrl(item.fileId)}
                      alt="Gallery"
                      className="w-full h-48 object-cover rounded-lg hover:opacity-80 transition-opacity"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GalleryVerticalEnd className="h-5 w-5" />
                Galeri Foto
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center py-8">
              <p className="text-gray-500">Belum ada foto galeri untuk wisata ini.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}