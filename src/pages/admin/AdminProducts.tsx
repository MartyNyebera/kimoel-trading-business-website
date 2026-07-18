import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useProducts, useDeleteProduct } from "@/hooks/useProducts";
import type { Product } from "@/data/products";
import ProductForm from "@/components/admin/ProductForm";
import SiteStatsForm from "@/components/admin/SiteStatsForm";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Pencil, Trash2, LogOut, ExternalLink } from "lucide-react";

const AdminProducts = () => {
  const { signOut, user } = useAuth();
  const { data: products, isLoading, isError } = useProducts();
  const deleteProduct = useDeleteProduct();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [toDelete, setToDelete] = useState<Product | null>(null);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteProduct.mutateAsync({
        id: toDelete.id,
        image: toDelete.image,
      });
      toast.success("Product deleted.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete product."
      );
    } finally {
      setToDelete(null);
    }
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Top bar */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-brand-blue-dark">
              Product Management
            </h1>
            {user?.email && (
              <p className="text-xs text-gray-500">Signed in as {user.email}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Link to="/products" target="_blank">
              <Button variant="outline" size="sm">
                <ExternalLink className="w-4 h-4 mr-1" /> View site
              </Button>
            </Link>
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut className="w-4 h-4 mr-1" /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 lg:px-12 py-8">
        {/* Editable homepage stats */}
        <SiteStatsForm />

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-700">
            {products ? `${products.length} products` : "Products"}
          </h2>
          <Button
            onClick={openCreate}
            className="bg-brand-blue-primary hover:bg-brand-blue-primary/90 text-white"
          >
            <Plus className="w-4 h-4 mr-1" /> Add Product
          </Button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : isError ? (
            <div className="p-10 text-center text-gray-500">
              Couldn't load products. Check your Supabase connection.
            </div>
          ) : !products || products.length === 0 ? (
            <div className="p-10 text-center text-gray-500">
              No products yet. Click <strong>Add Product</strong> to create your
              first one.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">Image</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Model</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100">
                          {product.image && (
                            <img
                              src={product.image}
                              alt={product.image_alt}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-brand-blue-dark">
                        {product.title}
                      </TableCell>
                      <TableCell className="text-gray-600">
                        {product.category}
                      </TableCell>
                      <TableCell className="text-gray-600">
                        {product.model}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(product)}
                            aria-label="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setToDelete(product)}
                            aria-label="Delete"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </main>

      {/* Create / edit dialog */}
      <ProductForm
        open={formOpen}
        onOpenChange={setFormOpen}
        product={editing}
      />

      {/* Delete confirmation */}
      <AlertDialog
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this product?</AlertDialogTitle>
            <AlertDialogDescription>
              "{toDelete?.title}" will be permanently removed from the website.
              This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminProducts;
