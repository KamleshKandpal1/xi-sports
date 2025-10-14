"use client";
import { useEffect, useState } from "react";
const ProductPage = () => {
  const [prodData, setProdData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(
          "https://xi-sports-backend.vercel.app/api/v1/product/get_products"
        );
        if (!response.ok)
          throw new Error(`HTTP error! Status: ${response?.status}`);

        const data = await response.json();
        console.log("Fetched products:", data);

        // ✅ Correct path
        setProdData(data.data?.productsData || []);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, []);

  // const handleBuy = async (productId) => {
  //   try {
  //     const response = await fetch(
  //       "http://localhost:4567/api/v1/payment/create_Payment",
  //       {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify({
  //           orderId: productId,
  //           provider: "razorpay",
  //         }),
  //       }
  //     );

  //     if (!response.ok) throw new Error("Http error!");
  //     const data = await response.json();
  //     console.log("Payment response:", data);
  //   } catch (error) {
  //     console.error("Payment failed", error);
  //   }
  // };

  if (loading) return <p>Loading products...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Products</h1>
      {prodData.length > 0 ? (
        <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {prodData.map((product) => (
            <li
              key={product._id}
              className="p-4 border rounded-lg shadow-md hover:shadow-lg transition"
            >
              {/* <Image
                src={product.productImgs?.[0]?.url || "/placeholder.png"}
                alt={product.productName}
                width={200}
                height={200}
                className="rounded-lg object-cover mb-3"
              /> */}
              <h2 className="text-lg font-medium">{product.productName}</h2>
              <p className="text-gray-600">₹{product.price}</p>
              {/* <button onClick={()=>handleBuy(product._id)}
              className="cursor-pointer"
              >Buy</button> */}
            </li>
          ))}
        </ul>
      ) : (
        <p>No products available.</p>
      )}
    </div>
  );
};

export default ProductPage;
