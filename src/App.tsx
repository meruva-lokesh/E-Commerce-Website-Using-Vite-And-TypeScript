import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Router from "./router";

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Router />
      </main>
      <Footer />
    </>
  );
}