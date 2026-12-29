
import React, { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Navbar from "./Pages/Navbar/Navbar";
import Footer from "./Pages/Footer/Footer";

import About from "./Pages/About/About";
import RoomAndSuits from "./Pages/RoomAndSuits/RoomAndSuits";
import RoomDetails from "./Pages/RoomDetails/RoomDetails";
import BookingReview from "./Pages/BookingReview/BookingReview";
import Gallary from "./Pages/Gallary/Gallary";

import News from "./Pages/News/News";
import Blog from "./Pages/Blog/Blog";
import Service from "./Pages/Service/Service";
import OurHappyClients from "./Pages/OurHappyClients/OurHappyClients";
import FandQ from "./Pages/FandQ/FandQ";

import OfferdetailsMain from "./Components/OfferdetailsMain/OfferdetailsMain";
import Homepage from "./Pages/Homepage/Homepage";
import Contact from "./Components/Contact/Contact";
import FloatingIcons from "./Components/FloatingIcons/FloatingIcons";
import EnquiryForm from "./Components/EnquiryForm/EnquiryForm";
import Offer from "./Pages/Offer/Offer";

import PageLoader from "./Components/PageLoader/PageLoader";
import PrivacyPolicy from "./Components/PrivacyPolicy/PrivacyPolicy";
import TermAndCondition from "./Components/TermAndCondition/TermAndCondition";
import UserLogin from "./Pages/Auth/UserLogin";
import AccountPage from "./Pages/Account/AccountPage";


const AppContent = () => {

  const [loading, setLoading] = useState(true);

  // Loader runs only once when the website initially opens
  useEffect(() => {

    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);

  }, []);


  return (
    <>
      {/* Show only loader during initial website loading */}
      {loading ? (

        <PageLoader />

      ) : (

        /* Show complete website after loader finishes */
        <>
          <Navbar />

          <Routes>
            <Route path="/" element={<Homepage />} />

            <Route path="/about" element={<About />} />

            <Route path="/rooms" element={<RoomAndSuits />} />

            <Route path="/rooms/:slug" element={<RoomDetails />} />

            <Route
              path="/booking-review"
              element={<BookingReview />}
            />

            <Route path="/gallery" element={<Gallary />} />

            <Route path="/clients" element={<OurHappyClients />} />

            <Route path="/faq" element={<FandQ />} />

            <Route path="/news" element={<News />} />

            <Route path="/news/:slug" element={<Blog />} />

            <Route path="/services" element={<Service />} />

            <Route
              path="/offer-details"
              element={<OfferdetailsMain />}
            />

            <Route path="/contact" element={<Contact />} />

            <Route path="/offer" element={<Offer />} />

            <Route path="/privacy" element={<PrivacyPolicy/>} />

            <Route path="/terms" element={<TermAndCondition/>} />

            <Route path="/login" element={<UserLogin />} />

            <Route path="/myprofile" element={<AccountPage />} />

            <Route path="/account" element={<AccountPage />} />

          </Routes>

          <Footer />

          <EnquiryForm />

          <FloatingIcons />
        </>

      )}

    </>
  );
};


const App = () => {

  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );

};

export default App;
