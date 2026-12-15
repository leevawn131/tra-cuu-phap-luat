import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import ContractLookupPage from "./pages/ContractLookupPage";
import TemplatesPage from "./pages/TemplatesPage";
import TemplateEditorPage from "./pages/TemplateEditorPage";
import DocsPage from "./pages/DocsPage";
import DocDetailPage from "./pages/DocDetailPage";
import AiPage from "./pages/AiPage";
import MyContractsPage from "./pages/MyContractsPage";
import AddContractPage from "./pages/AddContractPage";
import ContractEditPage from "./pages/ContractEditPage";
import ContractDetailPage from "./pages/ContractDetailPage";
import NotificationsPage from "./pages/NotificationsPage";
import LawyersPage from "./pages/LawyersPage";
import LawyerProfilePage from "./pages/LawyerProfilePage";
import AskLawyerPage from "./pages/AskLawyerPage";
import ConsultationsPage from "./pages/ConsultationsPage";
import LawyerPortalPage from "./pages/LawyerPortalPage";
import UtilitiesPage from "./pages/UtilitiesPage";
import TrafficFinePage from "./pages/TrafficFinePage";
import PlateLookupPage from "./pages/PlateLookupPage";
import DeadlineCalcPage from "./pages/DeadlineCalcPage";
import DictionaryPage from "./pages/DictionaryPage";
import PricingPage from "./pages/PricingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AccountPage from "./pages/AccountPage";
import SettingsPage from "./pages/SettingsPage";
import PaymentPage from "./pages/PaymentPage";
import AboutPage from "./pages/AboutPage";
import { ForgotPasswordPage, ResetPasswordPage, VerifyEmailPage } from "./pages/AuthFlowPages";
import { PrivacyPage, TermsPage } from "./pages/LegalPages";
import NewsPage from "./pages/NewsPage";
import NewsDetailPage from "./pages/NewsDetailPage";
import NotFoundPage from "./pages/NotFoundPage";
import "./styles.css";
import "./styles/layout.css";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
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
          <Route path="/hop-dong" element={<ContractLookupPage />} />
          <Route path="/hop-dong-mau" element={<TemplatesPage />} />
          <Route path="/hop-dong-mau/:id" element={<TemplateEditorPage />} />
          <Route path="/van-ban" element={<DocsPage mode="all" />} />
          <Route path="/van-ban/luat" element={<DocsPage mode="luat" />} />
          <Route path="/van-ban/nghi-dinh" element={<DocsPage mode="nghi-dinh" />} />
          <Route path="/van-ban/thong-tu" element={<DocsPage mode="thong-tu" />} />
          <Route path="/van-ban/moi" element={<DocsPage mode="moi" />} />
          <Route path="/van-ban/xem/:id" element={<DocDetailPage />} />
          <Route path="/ai" element={<AiPage />} />
          <Route path="/hop-dong-cua-toi" element={<MyContractsPage />} />
          <Route path="/hop-dong-cua-toi/them" element={<AddContractPage />} />
          <Route path="/hop-dong-cua-toi/:id" element={<ContractDetailPage />} />
          <Route path="/hop-dong-cua-toi/:id/sua" element={<ContractEditPage />} />
          <Route path="/thong-bao" element={<NotificationsPage />} />
          <Route path="/ho-tro" element={<Navigate to="/ho-tro/luat-su" replace />} />
          <Route path="/ho-tro/luat-su" element={<LawyersPage />} />
          <Route path="/ho-tro/luat-su/:id" element={<LawyerProfilePage />} />
          <Route path="/ho-tro/hoi-luat-su" element={<AskLawyerPage />} />
          <Route path="/ho-tro/lich-tu-van" element={<ConsultationsPage />} />
          <Route path="/ho-tro/danh-cho-luat-su" element={<LawyerPortalPage />} />
          <Route path="/tien-ich" element={<UtilitiesPage />} />
          <Route path="/tien-ich/phat-nguoi" element={<PlateLookupPage />} />
          <Route path="/tien-ich/muc-phat" element={<TrafficFinePage />} />
          <Route path="/tien-ich/thoi-hieu" element={<DeadlineCalcPage />} />
          <Route path="/tien-ich/tu-dien" element={<DictionaryPage />} />
          <Route path="/bang-gia" element={<PricingPage />} />
          <Route path="/dang-nhap" element={<LoginPage />} />
          <Route path="/dang-ky" element={<RegisterPage />} />
          <Route path="/tai-khoan" element={<AccountPage />} />
          <Route path="/tai-khoan/cai-dat" element={<SettingsPage />} />
          <Route path="/thanh-toan" element={<PaymentPage />} />
          <Route path="/gioi-thieu" element={<AboutPage />} />
          <Route path="/quen-mat-khau" element={<ForgotPasswordPage />} />
          <Route path="/dat-lai-mat-khau" element={<ResetPasswordPage />} />
          <Route path="/xac-thuc-email" element={<VerifyEmailPage />} />
          <Route path="/dieu-khoan-su-dung" element={<TermsPage />} />
          <Route path="/chinh-sach-bao-mat" element={<PrivacyPage />} />
          <Route path="/tin-tuc" element={<NewsPage />} />
          <Route path="/tin-tuc/:id" element={<NewsDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      <Footer />
    </BrowserRouter>
  );
}
