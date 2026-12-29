import { Navbar, Welcome, Footer, Services, Transactions } from "./components";

const App = () => (
  <div className="min-h-screen app-bg">
    <Navbar />
    <main>
      <Welcome />
      <Services />
      <Transactions />
    </main>
    <Footer />
  </div>
);

export default App;
