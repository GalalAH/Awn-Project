import React from 'react'
import { CartProvider } from 'react-use-cart'
function Cart() {
    return (
        <div>
            {/* loop items (map) */}
        </div>
    )
}
function AllCart() {
    return (
        <CartProvider>
            {/* Navbar Here */}
            <Cart />
        </CartProvider>
    )
}

export default AllCart