import ProductCard from "@/components/ProductCard/ProductCard.jsx";
import "./ProductGrid.css";

// quickSize / quickSizeLabel: see ProductCard ("دودو بيكبر معاك" adds the next size in one tap)
// headingLevel: 2 when the page has no section heading above the grid (shop, search, favourites)
// atTop: the grid starts in the first screen — its first cards load right away (the first two first)
export default function ProductGrid({ products, quickSize, quickSizeLabel, headingLevel = 3, atTop = false }) {
  const priority = (index) => (!atTop || index >= 4 ? null : index < 2 ? "high" : "eager");
  return (
    <ul className="product-grid">
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard product={product} quickSize={quickSize} quickSizeLabel={quickSizeLabel} headingLevel={headingLevel} priority={priority(index)} />
        </li>
      ))}
    </ul>
  );
}
