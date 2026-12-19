import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import "./App.css";
import About from "./components/About";
import AdminMessages from "./components/AdminMessages";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Home from "./components/Home";
import HowItWorks from "./components/HowItWorks";
import Navbar from "./components/Navbar";
import ScrollManager from "./components/ScrollManager";

function App() {
  return (
    <Router>
      <ScrollManager />
      <a className="skip-link" href="#icerik">İçeriğe geç</a>
      <Navbar />
      <main id="icerik" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/nasil-calisir" element={<HowItWorks />} />
          <Route path="/hakkimizda" element={<About />} />
          <Route path="/iletisim" element={<Contact />} />
          <Route path="/admin/mesajlar" element={<AdminMessages />} />
        </Routes>
      </main>
      <Footer />
    </Router>
  );
}

export default App;
