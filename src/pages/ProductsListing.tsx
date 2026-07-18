import React, { useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import ProductHero from "@/components/ProductHero";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProducts } from "@/hooks/useProducts";
import { PRODUCT_CATEGORIES } from "@/data/products";

// Public product listing at /products. Optional ?category= filter powers the
// "View More {category} Products" links from the detail page.
const ProductsListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeCategory = searchParams.get("category");

  const { data: products, isLoading, isError } = useProducts();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  const filtered =
    activeCategory && products
      ? products.filter((p) => p.category === activeCategory)
      : products ?? [];

  const gridVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.06 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 14 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <ProductHero category={activeCategory || "All"} />

      <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-8 md:py-12">
        {/* Category filter chips */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          <button
            onClick={() => setSearchParams({})}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              !activeCategory
                ? "bg-brand-blue-primary text-white"
                : "bg-gray-200 hover:bg-gray-300 text-gray-700"
            }`}
          >
            All
          </button>
          {PRODUCT_CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setSearchParams({ category: c })}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeCategory === c
                  ? "bg-brand-blue-primary text-white"
                  : "bg-gray-200 hover:bg-gray-300 text-gray-700"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-7xl mx-auto">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-72 w-full rounded-2xl" />
            ))}
          </div>
        ) : isError ? (
          <div className="text-center py-20 text-gray-500">
            Couldn't load products right now. Please try again later.
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-600 mb-6">
              No products found{activeCategory ? ` in ${activeCategory}` : ""}.
            </p>
            <Link to="/">
              <Button variant="outline">Back to Home</Button>
            </Link>
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-7xl mx-auto"
            initial="hidden"
            animate="visible"
            variants={gridVariants}
          >
            {filtered.map((product) => (
              <motion.div key={product.id} variants={itemVariants}>
                <ProductCard
                  title={product.title}
                  description={product.description}
                  image={product.image}
                  imageAlt={product.image_alt}
                  onToggle={() => navigate(`/product/${product.slug}`)}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ProductsListing;
