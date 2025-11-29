'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getToken, removeTokens } from '@/lib/auth';
import { getCurrentUser, getItems, createItem, deleteItem } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { User, Item, PaginatedResponse } from '@/types';
import { ItemModal } from '@/components/ItemModal';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [items, setItems] = useState<PaginatedResponse<Item> | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deleteItemId, setDeleteItemId] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!getToken()) {
      router.push('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const [userData, itemsData] = await Promise.all([
          getCurrentUser(),
          getItems(page),
        ]);
        setUser(userData);
        setItems(itemsData);
      } catch {
        removeTokens();
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router, page]);

  const handleLogout = () => {
    removeTokens();
    router.push('/');
  };

  const handleCreateItem = async (data: { title: string; description?: string }) => {
    await createItem(data);
    const itemsData = await getItems(page);
    setItems(itemsData);
    setShowModal(false);
  };

  const handleDeleteItem = async () => {
    if (!deleteItemId) return;
    await deleteItem(deleteItemId);
    const itemsData = await getItems(page);
    setItems(itemsData);
    setDeleteItemId(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              {user?.full_name || user?.email}
            </span>
            <button onClick={handleLogout} className="btn-secondary text-sm">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-medium">My Items</h2>
          <button onClick={() => setShowModal(true)} className="btn-primary">
            Create Item
          </button>
        </div>

        {items && items.items.length > 0 ? (
          <>
            <div className="grid gap-4">
              {items.items.map((item) => (
                <div key={item.id} className="card flex justify-between items-start">
                  <div>
                    <h3 className="font-medium">{item.title}</h3>
                    {item.description && (
                      <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-2">
                      Created {formatDate(item.created_at)}
                    </p>
                  </div>
                  <button
                    onClick={() => setDeleteItemId(item.id)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>

            {items.total_pages > 1 && (
              <div className="flex justify-center gap-2 mt-6">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn-secondary"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-sm">
                  Page {page} of {items.total_pages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(items.total_pages, p + 1))}
                  disabled={page === items.total_pages}
                  className="btn-secondary"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="card text-center text-gray-500">
            <p>No items yet. Create your first item!</p>
          </div>
        )}
      </main>

      {showModal && (
        <ItemModal
          onClose={() => setShowModal(false)}
          onSubmit={handleCreateItem}
        />
      )}

      <AlertDialog open={deleteItemId !== null} onOpenChange={() => setDeleteItemId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Item</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this item? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteItem}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
