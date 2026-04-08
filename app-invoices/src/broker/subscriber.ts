import { orders } from "./channels/orders.ts";

orders.consume(
  "orders",
  (message) => {
    if (!message) {
      return null;
    }

    console.log(message?.content.toString());

    orders.ack(message);
  },
  {
    noAck: false, // Acknowledgment of the message
  },
);
