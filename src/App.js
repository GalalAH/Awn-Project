// import React, { useContext } from 'react'
// import { apiValue } from './Data/AllData'
import { CartProvider } from 'react-use-cart'
import Navbar from './Temp/Navbar'
import Hero from './Home/Hero'
import Footer from './Temp/Footer'
import Impact from './Home/Impact'

function App() {
  // const data = useContext(apiValue);
  return (
    <CartProvider>
      <Navbar/>
      <Hero/>
      <Impact/>
      <Footer/>
    </CartProvider>
  )
}

export default App