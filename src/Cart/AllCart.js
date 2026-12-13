import React from 'react'
import { CartProvider, useCart } from 'react-use-cart'
function Cart() {
    const {items,updateItemQuantity,totalItems,cartTotal,removeItem,emptyCart,isEmpty,totalUniqueItems} = useCart()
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