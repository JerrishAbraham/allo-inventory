async function getReservation(id: string) {

  const res = await fetch(
    `http://localhost:3000/api/reservations/${id}`,
    {
      cache: "no-store",
    }
  );

  return res.json();
}

export default async function ReservationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {

  const { id } = await params;

  const reservation =
    await getReservation(id);

  return (
    <div className="p-10">

      <h1 className="text-3xl font-bold mb-6">
        Reservation
      </h1>

      <div className="border p-4 rounded">

        <p>
          Status:
          {" "}
          {reservation.status}
        </p>

        <p>
          Quantity:
          {" "}
          {reservation.quantity}
        </p>

        <p>
  Expires:
  {" "}
  {new Date(
    reservation.expiresAt
  ).toLocaleString()}
</p>

{new Date() > new Date(reservation.expiresAt) && (
  <p className="text-red-500 mt-2">
    Reservation expired
  </p>
)}

        <div className="flex gap-4 mt-4">

          <form
            action={`/api/reservations/${id}/confirm`}
            method="POST"
          >

            <button
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              Confirm
            </button>

          </form>

          <form
            action={`/api/reservations/${id}/release`}
            method="POST"
          >

            <button
              className="bg-red-600 text-white px-4 py-2 rounded"
            >
              Cancel
            </button>

          </form>

        </div>

      </div>
    </div>
  );
}