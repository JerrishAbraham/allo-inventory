async function getProducts() {

  const res = await fetch(
    "http://localhost:3000/api/products",
    {
      cache: "no-store",
    }
  );

  return res.json();
}

export default async function Home() {

  const products = await getProducts();

  return (
    <div className="p-10">

      <h1 className="text-3xl font-bold mb-6">
        Allo Inventory
      </h1>

      {products.map((product: any) => (

        <div
          key={product.id}
          className="border rounded p-4 mb-4"
        >

          <h2 className="text-xl font-bold">
            {product.name}
          </h2>

          {product.inventories.map((inv: any) => (

            <div
              key={inv.warehouseId}
              className="mt-4 border-t pt-2"
            >

              <p>
                Warehouse:
                {" "}
                {inv.warehouseName}
              </p>

              <p>
                Available:
                {" "}
                {inv.available}
              </p>

              <form
                action="/api/reservations"
                method="POST"
                className="mt-2"
              >

                <input
                  type="hidden"
                  name="productId"
                  value={product.id}
                />

                <input
                  type="hidden"
                  name="warehouseId"
                  value={inv.warehouseId}
                />

                <input
                  type="hidden"
                  name="quantity"
                  value="1"
                />

                <button
                  type="submit"
                  className="bg-black text-white px-4 py-2 rounded"
                >
                  Reserve
                </button>

              </form>

            </div>
          ))}

        </div>
      ))}
    </div>
  );
}