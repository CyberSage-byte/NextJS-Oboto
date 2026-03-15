import Link from "next/link";
import { getWisata, getGallery, deleteWisata } from "@/lib/appwrite";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  LayoutDashboard,
  MapPin,
  Image as ImageIcon,
  PlusCircle,
  Settings,
} from "lucide-react";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const wisata = await getWisata();
  const allGallery = await getGallery("");

  const totalWisata = wisata.length;
  const totalGallery = allGallery.length;
  const totalThumbnail = allGallery.filter(
    (g: any) => g.status === "thumbnail",
  ).length;
  const totalGalleryImages = allGallery.filter(
    (g: any) => g.status === "gallery",
  ).length;

  async function handleDelete(formData: FormData) {
    "use server";

    const id = formData.get("id") as string;

    if (!id) return;

    await deleteWisata(id);

    revalidatePath("/admin");
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Dashboard Admin
            </h1>
            <p className="text-gray-600">Kelola data wisata dan galeri</p>
          </div>

          <div className="flex gap-2">
            <Link href="/admin/upload">
              <Button>
                <PlusCircle className="h-4 w-4 mr-2" />
                Tambah Wisata
              </Button>
            </Link>

            <Link href="/wisata">
              <Button variant="outline">
                <MapPin className="h-4 w-4 mr-2" />
                Lihat Wisata
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Wisata
              </CardTitle>
              <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-2xl font-bold">{totalWisata}</div>
              <p className="text-xs text-muted-foreground">Destinasi wisata</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Gallery
              </CardTitle>
              <ImageIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-2xl font-bold">{totalGallery}</div>
              <p className="text-xs text-muted-foreground">Foto galeri</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Thumbnail</CardTitle>
              <ImageIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-2xl font-bold">{totalThumbnail}</div>
              <p className="text-xs text-muted-foreground">Gambar thumbnail</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Gallery Images
              </CardTitle>
              <ImageIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-2xl font-bold">{totalGalleryImages}</div>
              <p className="text-xs text-muted-foreground">
                Foto galeri detail
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Wisata Terbaru</CardTitle>
          </CardHeader>

          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Lokasi</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {wisata.map((item: any) => (
                  <TableRow key={item.$id}>
                    <TableCell className="font-medium">{item.nama}</TableCell>

                    <TableCell>
                      <Badge variant="secondary">{item.kategori}</Badge>
                    </TableCell>

                    <TableCell>{item.lokasi}</TableCell>

                    <TableCell className="text-right space-x-2">
                      <Link href={`/wisata/${item.$id}`}>
                        <Button variant="ghost" size="sm">
                          Lihat
                        </Button>
                      </Link>

                      <form action={handleDelete} className="inline">
                        <input type="hidden" name="id" value={item.$id} />
                        <Button variant="destructive" size="sm">
                          Hapus
                        </Button>
                      </form>

                      <Link href={`/admin/edit/${item.$id}`}>
                        <Button variant="secondary" size="sm">
                          Edit
                        </Button>
                      </Link>

                    </TableCell>
                  </TableRow>
                ))}

                {wisata.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      Belum ada data wisata.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Gallery Terbaru</CardTitle>
          </CardHeader>

          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>File ID</TableHead>
                  <TableHead>Wisata ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {allGallery.slice(0, 5).map((item: any) => (
                  <TableRow key={item.$id}>
                    <TableCell className="font-mono text-xs">
                      {item.fileId?.substring(0, 8)}...
                    </TableCell>

                    <TableCell className="font-mono text-xs">
                      {item.wisataId?.substring(0, 8)}...
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={
                          item.status === "thumbnail" ? "default" : "secondary"
                        }
                      >
                        {item.status}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}

                {allGallery.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      Belum ada data gallery.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Aksi Cepat</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <Link href="/admin/upload">
                <Button className="w-full" variant="outline">
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Upload File
                </Button>
              </Link>

              <Link href="/admin/wisata">
                <Button className="w-full" variant="outline">
                  <MapPin className="h-4 w-4 mr-2" />
                  Kelola Wisata
                </Button>
              </Link>

              <Link href="/admin/settings">
                <Button className="w-full" variant="outline">
                  <Settings className="h-4 w-4 mr-2" />
                  Pengaturan
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <div className="text-center text-sm text-gray-500">
          <p>Admin Dashboard © 2024 | Powered by Next.js + Appwrite + Shadcn</p>
        </div>
      </div>
    </div>
  );
}
