import { Outlet } from "react-router-dom";
import ProfileHeader from "../components/ProfileHeader/ProfileHeader";
import ProfileFooter from "../components/ProfileFooter/ProfileFooter";
import ChatBox from "../components/ChatBox/ChatBox.jsx";

export default function ProfileLayout() {
  return (
    <>
      <ProfileHeader />
      <Outlet />
      <ChatBox />
      <ProfileFooter />
    </>
  );
}
