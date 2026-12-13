import React from 'react'
import { CartProvider, useCart } from 'react-use-cart'

function Page() {
    const { addItem } = useCart();
    return (
        <div>

        </div>
    )
}
function AllProducts() {
    return (
        <CartProvider>
            {/* Navbar Here */}
            <Page />
        </CartProvider>
    )
}

export default AllProducts