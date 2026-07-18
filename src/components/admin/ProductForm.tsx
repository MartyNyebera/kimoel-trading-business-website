import React, { useEffect, useRef, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import {
  PRODUCT_CATEGORIES,
  slugify,
  type Product,
} from "@/data/products";
import {
  useCreateProduct,
  useUpdateProduct,
  uploadProductImage,
  type ProductInput,
} from "@/hooks/useProducts";

const schema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().min(2, "A short description is required"),
  category: z.enum(PRODUCT_CATEGORIES, {
    errorMap: () => ({ message: "Choose a category" }),
  }),
  brand: z.string().min(1, "Brand is required"),
  model: z.string().min(1, "Model is required"),
  type: z.string().min(1, "Type is required"),
  about: z.string().min(2, "An about section is required"),
  specifications: z
    .array(z.object({ value: z.string().min(1, "Cannot be empty") }))
    .min(1, "Add at least one specification"),
});

type FormData = z.infer<typeof schema>;

interface ProductFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null; // present = edit mode
}

const emptyValues: FormData = {
  title: "",
  description: "",
  category: PRODUCT_CATEGORIES[0],
  brand: "KIMOEL",
  model: "",
  type: "",
  about: "",
  specifications: [{ value: "" }],
};

const ProductForm: React.FC<ProductFormProps> = ({
  open,
  onOpenChange,
  product,
}) => {
  const isEdit = !!product;
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: emptyValues,
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "specifications",
  });

  // Populate (or reset) the form whenever the dialog opens.
  useEffect(() => {
    if (!open) return;
    setFile(null);
    if (product) {
      form.reset({
        title: product.title,
        description: product.description,
        category: product.category as FormData["category"],
        brand: product.brand,
        model: product.model,
        type: product.type,
        about: product.about,
        specifications:
          product.specifications.length > 0
            ? product.specifications.map((value) => ({ value }))
            : [{ value: "" }],
      });
      setPreview(product.image || null);
    } else {
      form.reset(emptyValues);
      setPreview(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, product]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    setFile(selected);
    if (selected) setPreview(URL.createObjectURL(selected));
  };

  const onSubmit = async (data: FormData) => {
    // Image is required on create; on edit we keep the existing one if unchanged.
    if (!isEdit && !file) {
      toast.error("Please upload a product image.");
      return;
    }

    try {
      // Slug is derived from the title automatically. Keep an existing product's
      // slug stable on edit so its URL never changes.
      const slug = isEdit && product ? product.slug : slugify(data.title);

      let imageUrl = product?.image ?? "";
      if (file) {
        imageUrl = await uploadProductImage(file, slug);
      }

      const input: ProductInput = {
        slug,
        title: data.title,
        description: data.description,
        image: imageUrl,
        // Alt text (for accessibility / screen readers) is set from the title.
        image_alt: data.title,
        category: data.category,
        brand: data.brand,
        model: data.model,
        type: data.type,
        about: data.about,
        specifications: data.specifications
          .map((s) => s.value.trim())
          .filter(Boolean),
      };

      if (isEdit && product) {
        await updateProduct.mutateAsync({
          id: product.id,
          input,
          previousImage: product.image,
        });
        toast.success("Product updated.");
      } else {
        await createProduct.mutateAsync(input);
        toast.success("Product created.");
      }
      onOpenChange(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";
      // The slug is derived from the title, so a collision means a product with
      // this name already exists.
      toast.error(
        message.includes("duplicate") || message.includes("unique")
          ? "A product with this name already exists. Please change the name."
          : message
      );
    }
  };

  const submitting = createProduct.isPending || updateProduct.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[680px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-brand-blue-dark">
            {isEdit ? "Edit Product" : "Add Product"}
          </DialogTitle>
          <DialogDescription>
            Fill in the details below. All fields are required.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            {/* Image upload */}
            <div>
              <FormLabel className="font-semibold text-gray-700">
                Product Image
              </FormLabel>
              <div className="mt-2 flex items-center gap-4">
                <div className="w-28 h-28 rounded-xl overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0 border">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-gray-400 text-center px-2">
                      No image
                    </span>
                  )}
                </div>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={onFileChange}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {preview ? "Change Image" : "Upload Image"}
                  </Button>
                  <p className="text-xs text-gray-500 mt-2">
                    JPG or PNG. {isEdit ? "Leave as-is to keep the current image." : "Required."}
                  </p>
                </div>
              </div>
            </div>

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-gray-700">
                    Title
                  </FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter the product name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-gray-700">
                    Short Description (shown on cards)
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Enter a brief one-line summary"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-gray-700">
                    Category
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {PRODUCT_CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="brand"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-gray-700">
                      Brand
                    </FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter the brand" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="model"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-gray-700">
                      Model
                    </FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter the model number" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-gray-700">
                      Type
                    </FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter the product type" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="about"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-gray-700">
                    About This Product
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={4}
                      placeholder="Write a detailed description of the product"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Specifications (repeatable) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <FormLabel className="font-semibold text-gray-700">
                  Specifications
                </FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ value: "" })}
                >
                  <Plus className="w-4 h-4 mr-1" /> Add
                </Button>
              </div>
              <div className="space-y-2">
                {fields.map((f, index) => (
                  <FormField
                    key={f.id}
                    control={form.control}
                    name={`specifications.${index}.value`}
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center gap-2">
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Enter a specification"
                            />
                          </FormControl>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => remove(index)}
                            disabled={fields.length === 1}
                            aria-label="Remove specification"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
              </div>
              {form.formState.errors.specifications?.root && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.specifications.root.message}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-brand-blue-primary hover:bg-brand-blue-primary/90 text-white"
              >
                {submitting
                  ? "Saving..."
                  : isEdit
                    ? "Save Changes"
                    : "Create Product"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default ProductForm;
