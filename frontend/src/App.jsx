import Navbar from './components/Navbar/Navbar';
import Hero from './components/Hero/Hero';
import StrategyFlow from './components/StrategyFlow/StrategyFlow';
import FileUpload from './components/FileUpload/FileUpload';
import styles from './App.module.css';

export default function App() {
  return (
    <div className={styles.app}>
      <Navbar />
      <main>
        <Hero />
        <StrategyFlow />
        <FileUpload />
      </main>
      <footer className={styles.footer}>
        <p>© 2026 SniperThink. Built with precision.</p>
      </footer>
    </div>
  );
}
