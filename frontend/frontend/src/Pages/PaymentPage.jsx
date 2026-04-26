import React, { useState } from "react";

export default function PaymentPage({
  hotel,
  onBack
}) {
  const [method, setMethod] =
    useState("upi");

  const [paid, setPaid] =
    useState(false);

  const item = hotel || {
    name: "Booking",
    price_per_night: 0
  };

  const handlePay = () => {
    setPaid(true);
  };

  if (paid) {
    return (
      <div
        style={{
          maxWidth: "600px",
          margin: "auto",
          padding: "2rem",
          textAlign: "center"
        }}
      >
        <h1>
          ✅ Payment Successful
        </h1>

        <h2>{item.name}</h2>

        <p>
          Amount Paid: ₹
          {
            item.price_per_night
          }
        </p>

        <button
          className="btn btn-primary"
          onClick={onBack}
        >
          Back
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "auto",
        padding: "2rem"
      }}
    >
      <h1>
        💳 Payment Page
      </h1>

      <h3>{item.name}</h3>

      <p>
        Amount: ₹
        {
          item.price_per_night
        }
      </p>

      <div
        style={{
          display: "flex",
          gap: "1rem",
          margin:
            "1rem 0"
        }}
      >
        <button
          onClick={() =>
            setMethod("upi")
          }
        >
          UPI
        </button>

        <button
          onClick={() =>
            setMethod(
              "card"
            )
          }
        >
          Card
        </button>

        <button
          onClick={() =>
            setMethod(
              "netbanking"
            )
          }
        >
          Net Banking
        </button>
      </div>

      {method === "upi" && (
        <input
          className="form-control"
          placeholder="Enter UPI ID"
        />
      )}

      {method === "card" && (
        <>
          <input
            className="form-control"
            placeholder="Card Number"
          />
          <input
            className="form-control"
            placeholder="CVV"
          />
        </>
      )}

      {method ===
        "netbanking" && (
        <input
          className="form-control"
          placeholder="Bank Name"
        />
      )}

      <br />

      <button
        className="btn btn-primary"
        onClick={handlePay}
      >
        Pay Now
      </button>
    </div>
  );
}