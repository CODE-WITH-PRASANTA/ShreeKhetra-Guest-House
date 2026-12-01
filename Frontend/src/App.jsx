
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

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

  

const App = () => {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        
        <Route path="/about" element={<About/>} />
         <Route path="/rooms" element={<RoomAndSuits/>} />
         <Route path="/rooms/:slug" element={<RoomDetails/>} />
         <Route path="/booking-review" element={<BookingReview/>} />
         <Route path="/gallery" element={<Gallary/>} />
         <Route path="/clients" element={<OurHappyClients/>}/>
        <Route path="/faq" element={<FandQ/> }/>
         <Route path="/news" element={<News/>}/>
         <Route path="/news/:slug" element={<Blog/>}/>
         <Route path="/services" element={<Service/>}/>
         <Route path="/offer-details" element={<OfferdetailsMain/>}/>
         <Route path="/" element={<Homepage/>}/>
         <Route path="/contact" element={<Contact/>}/>
         <Route path="/offer" element={<Offer/>}/>
         

      </Routes>

      <Footer />
      <EnquiryForm/>
      <FloatingIcons/>
    </BrowserRouter>
  );
};

export default App;
