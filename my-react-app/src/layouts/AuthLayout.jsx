import { Outlet } from "react-router-dom";
import AuthHeader from "../components/AuthHeader/AuthHeader";
// import AuthHeader from "../components/AuthHeader/AuthHeader"; // menu riêng nếu có

export default function AuthLayout() {
  return (
    <>
      {/* Menu riêng cho auth */}
      {/* <AuthHeader /> */}
      <AuthHeader brand="Thanh Thiên" />
      <Outlet />
      {/* Không có Footer */}
    </>
  );
}
