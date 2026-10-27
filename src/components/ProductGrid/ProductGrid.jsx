import ProductCard from "@/components/ProductCard/ProductCard.jsx";
import "./ProductGrid.css";

export default function ProductGrid({ products }) {
  return (
    <ul className="product-grid">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
