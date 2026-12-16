
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Explore from "./pages/Explore";
import TripPlanner from "./pages/TripPlanner";
import Hotels from "./pages/Hotels";
import Weather from "./pages/Weather";
import Currency from "./pages/Currency";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import MyTrips from "./pages/MyTrips";
import Wishlist from "./pages/Wishlist";
import Packing from "./pages/Packing";
import BudgetPlanner from "./pages/BudgetPlanner";



function App() {
  return (
    <BrowserRouter>
      <Navbar />
      

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/trip-planner" element={<TripPlanner />} />
        <Route path="/hotels" element={<Hotels />} />
        <Route path="/weather" element={<Weather />} />
        <Route path="/currency" element={<Currency />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/my-trips" element={<MyTrips />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/packing" element={<Packing />} />
        <Route path="/travel-budget" element={<BudgetPlanner />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
