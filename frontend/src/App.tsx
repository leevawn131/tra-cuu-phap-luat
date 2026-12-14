import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import ContractPage from "./pages/ContractPage";
import SamplesPage from "./pages/SamplesPage";
import NewsPage from "./pages/NewsPage";
import ComingSoonPage from "./pages/ComingSoonPage";
import "./styles.css";
import "./styles/layout.css";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <a className="skip-link" href="#main">Bỏ qua, đến nội dung chính</a>
      <Header />
      <div id="main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/hop-dong" element={<ContractPage />} />
          <Route path="/hop-dong-mau" element={<SamplesPage />} />
          <Route path="/tin-tuc" element={<NewsPage />} />
          <Route path="*" element={<ComingSoonPage />} />
        </Routes>
      </div>
      <Footer />
    </BrowserRouter>
  );
}
