import { Client, Databases, ID, Query, Storage } from 'appwrite';

const client = new Client();

client
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!);

const databases = new Databases(client);
const storage = new Storage(client);

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;
const WISATA_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_WISATA_COLLECTION_ID!;
const GALLERY_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_GALLERY_COLLECTION_ID!;
const BUCKET_ID = process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID!;

const COLLECTION_ID = '69048102003c564dc118'; // Pastikan collection ini bernama 'user'


export const getWisata = async () => {
  try {
    const response = await databases.listDocuments(
      DATABASE_ID,
      WISATA_COLLECTION_ID,
      [Query.orderDesc('$createdAt')]
    );
    return response.documents;
  } catch (error) {
    console.error('Error fetching wisata:', error);
    return [];
  }
};

export const getWisataById = async (id: string) => {
  try {
    if (!id) {
      console.error('ID is missing');
      return null;
    }
    const response = await databases.getDocument(
      DATABASE_ID,
      WISATA_COLLECTION_ID,
      id
    );
    return response;
  } catch (error) {
    console.error('Error fetching wisata by id:', error);
    return null;
  }
};

export const getThumbnail = async (wisataId: string) => {
  try {
    const response = await databases.listDocuments(
      DATABASE_ID,
      GALLERY_COLLECTION_ID,
      [
        Query.equal('wisataId', wisataId),
        Query.equal('status', 'thumbnail'),
      ]
    );
    
    if (response.documents.length > 0) {
      const thumbnail = response.documents[0];
      return storage.getFileView(BUCKET_ID, thumbnail.fileId);
    }
    return null;
  } catch (error) {
    console.error('Error fetching thumbnail:', error);
    return null;
  }
};

export const getGallery = async (wisataId: string = '') => {
  try {
    const queries = [Query.orderDesc('$createdAt')];
    
    if (wisataId) {
      queries.push(Query.equal('wisataId', wisataId));
    }
    
    const response = await databases.listDocuments(
      DATABASE_ID,
      GALLERY_COLLECTION_ID,
      queries
    );
    return response.documents;
  } catch (error) {
    console.error('Error fetching gallery:', error);
    return [];
  }
};

export const createWisata = async (data: {
  nama: string;
  deskripsi: string;
  kategori: string;
  lokasi: string;
  alamat: string;
}) => {
  try {
    const response = await databases.createDocument(
      DATABASE_ID,
      WISATA_COLLECTION_ID,
      ID.unique(),
      data
    );
    return response;
  } catch (error) {
    console.error('Error creating wisata:', error);
    throw error;
  }
};

export const uploadFile = async (file: File) => {
  try {
    const response = await storage.createFile(
      BUCKET_ID,
      ID.unique(),
      file
    );
    return response;
  } catch (error) {
    console.error('Error uploading file:', error);
    throw error;
  }
};

export const createGallery = async (data: {
  fileId: string;
  wisataId: string;
  status: string;
}) => {
  try {
    const response = await databases.createDocument(
      DATABASE_ID,
      GALLERY_COLLECTION_ID,
      ID.unique(),
      data
    );
    return response;
  } catch (error) {
    console.error('Error creating gallery:', error);
    throw error;
  }
};

export const deleteWisata = async (wisataId: string) => {
  try {
    if (!wisataId) {
      throw new Error("Wisata ID is required");
    }

    // 1. Ambil semua gallery yang berhubungan dengan wisata ini
    const galleryResponse = await databases.listDocuments(
      DATABASE_ID,
      GALLERY_COLLECTION_ID,
      [Query.equal("wisataId", wisataId)]
    );

    const galleries = galleryResponse.documents;

    // 2. Hapus semua file di storage
    for (const gallery of galleries) {
      if (gallery.fileId) {
        await storage.deleteFile(BUCKET_ID, gallery.fileId);
      }
    }

    // 3. Hapus semua dokumen gallery
    for (const gallery of galleries) {
      await databases.deleteDocument(
        DATABASE_ID,
        GALLERY_COLLECTION_ID,
        gallery.$id
      );
    }

    // 4. Hapus dokumen wisata
    await databases.deleteDocument(
      DATABASE_ID,
      WISATA_COLLECTION_ID,
      wisataId
    );

    return { success: true };
  } catch (error) {
    console.error("Error deleting wisata:", error);
    throw error;
  }
};

export const getGalleryByWisataId = async (wisataId: string) => {
  try {
    const response = await databases.listDocuments(
      DATABASE_ID,
      GALLERY_COLLECTION_ID,
      [Query.equal('wisataId', wisataId)]
    );

    return response.documents;
  } catch (error) {
    console.error('Error fetching gallery:', error);
    return [];
  }
};

export const updateWisata = async (
  id: string,
  data: {
    nama: string;
    deskripsi: string;
    kategori: string;
    lokasi: string;
    alamat: string;
  }
) => {
  try {
    const response = await databases.updateDocument(
      DATABASE_ID,
      WISATA_COLLECTION_ID,
      id,
      data
    );

    return response;
  } catch (error) {
    console.error("Error updating wisata:", error);
    throw error;
  }
};

export const deleteGallery = async (galleryId: string) => {
  try {
    await databases.deleteDocument(
      DATABASE_ID,
      GALLERY_COLLECTION_ID,
      galleryId
    );
  } catch (error) {
    console.error('Error deleting gallery:', error);
    throw error;
  }
};

export const deleteFile = async (fileId: string) => {
  try {
    await storage.deleteFile(
      BUCKET_ID,
      fileId
    );
  } catch (error) {
    console.error('Error deleting file:', error);
    throw error;
  }
};

export const getFileUrl = (fileId: string) => {
  return storage.getFileView(BUCKET_ID, fileId);
};

export const getUsers = async () => {
  try {
    const response = await databases.listDocuments(
      DATABASE_ID,
      COLLECTION_ID,
      [Query.orderDesc('$createdAt')] // Urutkan dari yang terbaru
    );
    return response.documents;
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
};