import React from "react";
import { Outlet } from "react-router-dom";
import CheckoutHeader from "../components/CheckoutHeader/CheckoutHeader";
import ChatBox from "../components/ChatBox/ChatBox.jsx";

export default function CheckoutLayout() {
  return (
    <div>
      <CheckoutHeader />
      <Outlet />
      {/* Checkout thường không cần footer (nếu muốn thì tạo CheckoutFooter riêng) */}
      <ChatBox />
    </div>
  );
}
