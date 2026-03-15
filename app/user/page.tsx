import { getUsers } from '@/lib/appwrite';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Server Component
export default async function UsersPage() {
  const users = await getUsers();

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">
          Daftar User
        </h1>

        <Card>
          <CardHeader>
            <CardTitle>Data User dari Appwrite</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-25">ID</TableHead>
                    <TableHead>Username</TableHead>
                    <TableHead>Nama</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead className="text-red-500">Password</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center">
                        Belum ada data user.
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.map((user: any) => (
                      <TableRow key={user.$id}>
                        <TableCell className="font-mono text-xs text-gray-500">
                          {user.$id}
                        </TableCell>
                        <TableCell className="font-medium">
                          {user.username || '-'}
                        </TableCell>
                        <TableCell>
                          {user.name || '-'}
                        </TableCell>
                        <TableCell>
                          {user.email || '-'}
                        </TableCell>
                        {/* ⚠️ PERINGATAN: Jangan tampilkan password asli di production */}
                        <TableCell className="font-mono text-red-600">
                          {user.password ? '********' : '-'} 
                          {/* Jika ingin melihat password untuk testing development, hapus tanda bintang di atas */}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}