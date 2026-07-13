import { Outlet } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import BottomNav from './BottomNav'
import WhatsAppChannelPrompt from '../../../features/auth/components/WhatsAppChannelPrompt'

export default function MainLayout() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow main-content">
        <Outlet />
      </main>
      <BottomNav />
      <Footer />
      <WhatsAppChannelPrompt />
    </div>
  )
}