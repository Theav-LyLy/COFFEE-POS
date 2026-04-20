import { LucideStars } from "lucide-react";

function BestSelling({ loading, products }) {
  const headers = ["#", "Name", "Price", "Orders", "Amount"];

  const SkeletonRow = () => (
    <tr className="animate-pulse">
      {Array.from({ length: headers.length }).map((_, idx) => (
        <td key={idx} className="px-6 py-2 text-sm text-gray-800">
          <div className="bg-gray-200 h-4 w-16 rounded"></div>
        </td>
      ))}
    </tr>
  );

  return (
    <div className="bg-white mt-4 p-4 rounded-lg h-fit">
      <div className="flex gap-2 items-center">
        <LucideStars className="text-yellow-500" />
        <h1 className="font-semibold">Best Selling Products</h1>
      </div>

      <div className="overflow-x-auto mt-4 max-h-[350px] [-webkit-overflow-scrolling:touch] [scrollbar-width:none]">
        <table className="min-w-full rounded-lg overflow-hidden shadow-sm">
          <tbody>
            {loading
              ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
              : products
                  .slice(0, 10)
                  .sort((a, b) => b.total_sold - a.total_sold)
                  .map((product, index) => (
                    <tr
                      key={product.product_id}
                      className="hover:bg-blue-50 transition duration-200"
                    >
                      <td className="px-6 py-2 text-sm text-gray-800">
                        {index + 1}
                      </td>
                      <td className="px-6 py-2 text-sm text-gray-800 whitespace-nowrap">
                        {product.product_name}
                      </td>
                      <td className="px-6 py-2 text-sm text-gray-800 text-center whitespace-nowrap">
                        $ {product.product_price} <br /> Price
                      </td>
                      <td className="px-6 py-2 text-sm text-gray-800 text-center">
                        {product.total_sold} <br /> Orders
                      </td>
                      <td className="px-6 py-2 text-sm text-gray-800 text-end">
                        $
                        {(product.product_price * product.total_sold).toFixed(
                          2
                        )}
                        <br /> Amount
                      </td>
                    </tr>
                  ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default BestSelling;
