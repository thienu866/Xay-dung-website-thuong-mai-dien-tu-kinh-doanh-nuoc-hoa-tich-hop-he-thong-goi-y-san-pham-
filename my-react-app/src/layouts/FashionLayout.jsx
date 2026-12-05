import FashionFooter from "../components/FashionFooter/FashionFooter";
import FashionHeader from "../components/FashionHeader/FashionHeader";
import ChatBox from "../components/ChatBox/ChatBox.jsx";

export default function FashionLayout({ children }) {
  return (
    <>
      <FashionHeader />
      {children}
      <ChatBox />
      <FashionFooter/>
    </>
  );
}
