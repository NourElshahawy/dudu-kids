import ProductCard from "@/components/ProductCard/ProductCard.jsx";
import "./ProductGrid.css";

// quickSize / quickSizeLabel: see ProductCard ("دودو بيكبر معاك" adds the next size in one tap)
export default function ProductGrid({ products, quickSize, quickSizeLabel }) {
  return (
    <ul className="product-grid">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} quickSize={quickSize} quickSizeLabel={quickSizeLabel} />
        </li>
      ))}
    </ul>
  );
}
