import React, { useEffect, useState } from "react";
import { destinationAPI, tripAPI } from "../Services/api";
import PaymentPage from "./PaymentPage";

function HotelCard({ hotel, onPay }) {
  return (
    <div className="card hotel-card">
      <div>
        <div className="hotel-name">{hotel.name}</div>
        <div className="hotel-location">📍 {hotel.address}</div>
        <div className="hotel-price">
          ₹{hotel.price_per_night}/night
        </div>
      </div>

      <button
        className="btn btn-primary"
        onClick={() => onPay(hotel)}
      >
        💳 Book & Pay
      </button>
    </div>
  );
}

export default function Planner({ goToTransport }) {
  const [step, setStep] = useState(1);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [trip, setTrip] = useState(null);
  const [tab, setTab] = useState("itinerary");
  const [selectedHotel, setSelectedHotel] = useState(null);

  const [form, setForm] = useState({
    destination_id: "",
    num_days: 3,
    start_date: new Date().toISOString().split("T")[0],
    num_travelers: 1,
    budget_preference: "mid",
  });

  useEffect(() => {
    loadDestinations();
  }, []);

  const loadDestinations = async () => {
    try {
      const { data } = await destinationAPI.list();
      setDestinations(data);
    } catch {
      alert("Failed to load destinations");
    }
  };

  const generateTrip = async (e) => {
    e.preventDefault();

    if (!form.destination_id) {
      alert("Please select destination");
      return;
    }

    setLoading(true);

    try {
      const { data } = await tripAPI.generate(form);
      setTrip(data);
      setStep(2);
      setTab("itinerary");
    } catch {
      alert("Failed to generate trip");
    }

    setLoading(false);
  };

  if (selectedHotel) {
    return (
      <PaymentPage
        hotel={selectedHotel}
        onBack={() => setSelectedHotel(null)}
      />
    );
  }

  if (step === 1) {
    return (
      <div className="page-wrap">
        <div className="card generate-box">
          <h1 className="page-title">Plan Trip</h1>

          <form onSubmit={generateTrip}>
            <select
              className="form-control"
              value={form.destination_id}
              onChange={(e) =>
                setForm({
                  ...form,
                  destination_id: e.target.value,
                })
              }
            >
              <option value="">
                Select Destination
              </option>

              {destinations.map((d) => (
                <option
                  key={d.id}
                  value={d.id}
                >
                  {d.name}
                </option>
              ))}
            </select>

            <br />

            <button className="btn btn-primary btn-lg">
              {loading
                ? "Generating..."
                : "Generate Trip"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const dest = trip.destination;
  const places = trip.places || [];

  return (
    <div className="page-wrap">
      <h1 className="page-title">
        Trip to {dest.name}
      </h1>

      <p className="page-subtitle">
        {trip.num_days} Days •{" "}
        {trip.num_travelers} Traveler
      </p>

      <div className="tab-buttons">
        {[
          "itinerary",
          "hotels",
          "transport",
        ].map((item) => (
          <button
            key={item}
            className={`btn btn-ghost ${
              tab === item ? "active-tab" : ""
            }`}
            onClick={() => setTab(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {/* ITINERARY */}
{tab === "itinerary" && (
  <div className="card trip-card">
    <h2 style={{ marginBottom: "20px" }}>
      🧳 Day Wise Itinerary
    </h2>

    {[...Array(Number(trip.num_days))].map(
      (_, index) => {
        const day = index + 1;

        const place1 =
          places[index * 2];

        const place2 =
          places[index * 2 + 1];

        return (
          <div
            key={index}
            className="card"
            style={{
              padding: "18px",
              marginBottom: "16px",
              borderLeft:
                "4px solid #f97316",
            }}
          >
            <h3
              style={{
                marginBottom:
                  "10px",
              }}
            >
              Day {day}
            </h3>

            {/* DAY 1 */}
            {day === 1 && (
              <>
                <p>
                  🛬 Arrival at{" "}
                  {dest.name}
                </p>

                <p>
                  🏨 Check in at{" "}
                  {dest.name} Grand Hotel
                </p>

                {place1 && (
                  <p>
                    📍 Visit{" "}
                    {place1.name}
                  </p>
                )}

                {place2 && (
                  <p>
                    📍 Visit{" "}
                    {place2.name}
                  </p>
                )}

                <p>
                  🍽️ Lunch at{" "}
                  {dest.name} Food Court
                </p>

                <p>
                  ☕ Evening snacks at{" "}
                  {dest.name} Veg Delight
                </p>

                <p>
                  🍽️ Dinner at{" "}
                  {dest.name} Premium Dine
                </p>
              </>
            )}

            {/* DAY 2 */}
            {day === 2 && (
              <>
                <p>
                  🌅 Breakfast at hotel
                </p>

                {place1 && (
                  <p>
                    📍 Visit{" "}
                    {place1.name}
                  </p>
                )}

                {place2 && (
                  <p>
                    📍 Visit{" "}
                    {place2.name}
                  </p>
                )}

                <p>
                  🛍️ Shopping at local market
                </p>

                <p>
                  🍽️ Lunch at{" "}
                  {dest.name} Food Court
                </p>

                <p>
                  🌇 Relax at beach /
                  city evening
                </p>

                <p>
                  🍽️ Dinner at{" "}
                  {dest.name} Premium Dine
                </p>
              </>
            )}

            {/* DAY 3+ */}
            {day >= 3 && (
              <>
                <p>
                  🌅 Breakfast at hotel
                </p>

                {place1 && (
                  <p>
                    📍 Visit{" "}
                    {place1.name}
                  </p>
                )}

                {place2 && (
                  <p>
                    📍 Visit{" "}
                    {place2.name}
                  </p>
                )}

                <p>
                  📸 Free time &
                  photography
                </p>

                <p>
                  🍽️ Lunch at{" "}
                  {dest.name} Veg Delight
                </p>

                {day ===
                  Number(
                    trip.num_days
                  ) && (
                  <p
                    style={{
                      color:
                        "#f97316",
                      fontWeight:
                        "600",
                    }}
                  >
                    ✈️ Return Journey
                  </p>
                )}
              </>
            )}
          </div>
        );
      }
    )}
  </div>
)}

      {/* HOTELS */}
      {tab === "hotels" && (
        <div className="hotel-list">
          {trip.all_hotels?.map(
            (hotel) => (
              <HotelCard
                key={hotel.id}
                hotel={hotel}
                onPay={
                  setSelectedHotel
                }
              />
            )
          )}
        </div>
      )}

      {/* TRANSPORT */}
      {tab === "transport" && (
        <div className="card trip-card">
          <h2>
            🚂 Book Transport
          </h2>

          <p>
            Find buses, trains and
            flights to {dest.name}
          </p>

          <br />

          <button
            className="btn btn-primary"
            onClick={() =>
              goToTransport(
                dest.name
              )
            }
          >
            Search Transport
          </button>
        </div>
      )}
    </div>
  );
}