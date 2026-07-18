import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ProductCard from "./ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useProductsByCategory } from "@/hooks/useProducts";
import { PRODUCT_CATEGORIES, CATEGORY_META } from "@/data/products";

const Products = () => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeTap, setActiveTap] = useState<string | null>(null); // For mobile tap highlight
  const navigate = useNavigate();

  // Category tiles are built from the single source of truth.
  const categories = PRODUCT_CATEGORIES.map((title) => ({
    title,
    description: CATEGORY_META[title].description,
    image: CATEGORY_META[title].image,
  }));

  // Products for the active category come from Supabase.
  const {
    data: currentProducts,
    isLoading,
    isError,
  } = useProductsByCategory(activeCategory);

  const handleProductClick = (slug: string) => {
    navigate(`/product/${slug}`);
  };

  const gridVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.06 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 14 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section id="products" className="py-14 md:py-20 bg-muted/30 scroll-mt-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-12">
        <div className="text-center mb-10 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-brand-blue-dark mb-3 md:mb-4">
            Our Products
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Explore our range of electrical, mechanical, automation, and tooling
            products.
          </p>
        </div>

        {/* Category Grid */}
        {!activeCategory && (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 max-w-7xl mx-auto"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={gridVariants}
          >
            {categories.map((category) => (
              <motion.button
                key={category.title}
                onClick={() => {
                  setActiveCategory(category.title);
                  setActiveTap(category.title);
                }}
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 300, damping: 22 }}
                variants={itemVariants}
                className="group flex flex-col h-full text-left bg-white rounded-2xl overflow-hidden shadow-md transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 md:hover:shadow-xl"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.title}
                    className="block w-full h-full object-cover transition-transform duration-300 md:group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="flex-1 p-4 sm:p-5">
                  <h3
                    className={`text-lg sm:text-xl font-semibold transition-colors duration-300 ${
                      activeTap === category.title
                        ? "text-[#FFD700]"
                        : "text-brand-blue-dark md:group-hover:text-[#FFD700]"
                    }`}
                  >
                    {category.title}
                  </h3>
                  <p className="mt-1 text-sm sm:text-base text-gray-600">
                    {category.description}
                  </p>
                </div>
              </motion.button>
            ))}
          </motion.div>
        )}

        {/* Sub-products Grid */}
        {activeCategory && (
          <div className="mt-8 md:mt-12">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
              <button
                onClick={() => {
                  setActiveCategory(null);
                  setActiveTap(null);
                }}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-sm sm:text-base"
              >
                ← Back to Categories
              </button>
              <h3 className="text-2xl sm:text-3xl font-bold text-brand-blue-dark text-center w-full sm:w-auto">
                {activeCategory}
              </h3>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-7xl mx-auto">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-72 w-full rounded-2xl" />
                ))}
              </div>
            ) : isError ? (
              <div className="text-center py-16 text-gray-500">
                Couldn't load products right now. Please try again later.
              </div>
            ) : !currentProducts || currentProducts.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                No products in this category yet.
              </div>
            ) : (
              <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-7xl mx-auto"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={gridVariants}
              >
                {currentProducts.map((product) => (
                  <motion.div
                    key={product.id}
                    variants={itemVariants}
                    whileHover={{ y: -6 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                  >
                    <ProductCard
                      title={product.title}
                      description={product.description}
                      image={product.image}
                      imageAlt={product.image_alt}
                      onToggle={() => handleProductClick(product.slug)}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default Products;
