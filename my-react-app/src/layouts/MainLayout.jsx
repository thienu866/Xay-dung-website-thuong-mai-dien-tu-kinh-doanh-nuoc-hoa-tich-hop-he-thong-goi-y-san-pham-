import { Outlet } from "react-router-dom";
import Header from "../components/Header/header";
import Footer from "../components/footer/footer";
import ChatBox from "../components/ChatBox/ChatBox.jsx";

export default function MainLayout() {
  return (
    <>
      <Header />
      <Outlet />
      <ChatBox />
      <Footer />
    </>
  );
}
