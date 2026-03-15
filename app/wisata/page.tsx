// src/app/wisata/page.tsx
import Link from 'next/link';
import { getWisata, getThumbnail } from '@/lib/appwrite';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Info, Image as ImageIcon } from 'lucide-react';


export default async function WisataPage() {
  const wisata = await getWisata();

  const wisataWithThumbnail = await Promise.all(
    wisata.map(async (item: any) => {
      const thumbnailUrl = await getThumbnail(item.$id);
      return { ...item, thumbnailUrl };
    })
  );

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900">
            Destinasi Wisata
          </h1>
          <p className="text-gray-600">
            Jelajahi keindahan tempat wisata terbaik
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {wisataWithThumbnail.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <Info className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500">Belum ada data wisata.</p>
            </div>
          ) : (
            wisataWithThumbnail.map((item: any) => (
              <Link href={`/wisata/${item.$id}`} key={item.$id}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="h-48 bg-gray-200 relative">
                    {item.thumbnailUrl ? (
                      <img
                        src={item.thumbnailUrl}
                        alt={item.nama}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <ImageIcon className="h-12 w-12 text-gray-400" />
                      </div>
                    )}
                  </div>

                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-xl">{item.nama}</CardTitle>
                      <Badge variant="secondary">{item.kategori}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-gray-600 line-clamp-3">
                      {item.deskripsi}
                    </p>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <MapPin className="h-4 w-4 text-blue-500" />
                        <span>{item.lokasi}</span>
                      </div>
                      <div className="flex items-start gap-2 text-sm text-gray-600">
                        <MapPin className="h-4 w-4 text-blue-500 mt-0.5" />
                        <span>{item.alamat}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}