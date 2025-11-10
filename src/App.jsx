import { useScene } from './hooks/useScene'
import LoadingOverlay from './components/LoadingOverlay'
import DebugInfo from './components/DebugInfo'
import Backgrounds from './components/Backgrounds'
import Header from './components/Header'
import LeftColumn from './components/LeftColumn'
import Featured from './components/Featured'
import RightColumn from './components/RightColumn'
import FooterProgress from './components/FooterProgress'
import EndSection from './components/EndSection'

export default function App() {
  useScene()
  return (
    <div className="scroll-container" id="scroll-container">
      <LoadingOverlay />
      <DebugInfo />
      <div className="fixed-section" id="fixed-section">
        <div className="fixed-container" id="fixed-container">
          <Backgrounds />
          <div className="grid-container">
            <Header />
            <div className="content">
              <LeftColumn />
              <Featured />
              <RightColumn />
            </div>
            <FooterProgress />
          </div>
        </div>
      </div>
      <EndSection />
    </div>
  )
}
