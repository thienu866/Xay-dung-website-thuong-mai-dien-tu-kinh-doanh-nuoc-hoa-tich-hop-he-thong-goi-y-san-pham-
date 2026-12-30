import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext"; // Lưu ý đường dẫn này có thể là ../../context/AuthContext tùy vào vị trí file Home.jsx của bạn

import Hero from "../components/hero/hero";
import EauDeParfum from "../section/EauDeParfum/EauDeParfum";
import FeatureSection from "../section/Feature/FeatureSection";
import FragranceGrid from "../section/Fragrance/FragranceGrid";
import DivinitySection from "../section/divinity/DivinitySection";
import GenderBanners from "../section/Gender/GenderBanners";
import Recommendation from "../components/Recommendation/Recommendation"; // Import component Recommendation

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:5000"
).replace(/\/+$/, "");

export default function Home() {
  const { user } = useAuth();
  const [recommendedItems, setRecommendedItems] = useState([]);

  // Tự động gọi API lấy sản phẩm dựa trên sở thích (scentProfile) của user
  useEffect(() => {
    if (user?.scentProfile?.gender) {
      const { gender, occasion, longevity } = user.scentProfile;
      const query = new URLSearchParams({ gender, occasion, longevity }).toString();

      fetch(`${API_BASE}/api/products?${query}`)
        .then((res) => res.json())
        .then((data) => {
          setRecommendedItems(data.items || []);
        })
        .catch((err) => console.error("Lỗi tải gợi ý:", err));
    }
  }, [user]);

  return (
    <>
      <Hero />
      <Recommendation />
      <EauDeParfum />
      <FeatureSection />
      <FragranceGrid />
      <DivinitySection />
      <GenderBanners />
    </>
  );
}