let products = [
    {id:"1", title:"Mobile", price:12345, quantity:10, category:"Electronics"},
    {id:"2", title:"Headphone", price:345, quantity:15, category:"Electronics"},
    {id:"3", title:"T-Shirt", price:945, quantity:20, category:"Clothing"},
]
const shipping_charges = 100
const discount = 5
let editID = null

const renderProductsElmt = document.querySelector("#renderProducts")
const titleElmt = document.querySelector("#title")
const categoryElmt = document.querySelector("#category")
const priceElmt = document.querySelector("#price")
const quantityElmt = document.querySelector("#quantity")
const addUpdateBTN = document.querySelector("#add-and-update")
const resetBTN = document.querySelector('button[type="reset"]')
const cartRenderElmt = document.querySelector("#cartList")
const amtDetailsElmt = document.querySelector("#amtDetails")

function saveToLocal(prodList = products){
    localStorage.setItem("B104-6", JSON.stringify(prodList))
}
function getFromLocal(){
    return JSON.parse(localStorage.getItem("B104-6")) || []
}
function saveCartToLocal(cartList){
    localStorage.setItem("cart_B104-6", JSON.stringify(cartList))
}
function getCartFromLocal(){
    return JSON.parse(localStorage.getItem("cart_B104-6")) || []
}
function updateCartCount(){
    const badge = document.querySelector("#cartLength")
    if(badge) badge.textContent = getCartFromLocal().length
}

function renderProducts(){
    if(!renderProductsElmt) return
    const cart = getCartFromLocal()
    renderProductsElmt.innerHTML = getFromLocal().map((prod)=>{
        const added = cart.some((c)=>c.prod_id == prod.id)
        const soldOut = prod.quantity < 1
        return `
        <div class="col-sm-12 col-md-6 col-lg-3 mb-3">
            <div class="card text-bg-secondary h-100">
                <div class="card-body">
                    <h5 class="card-title">${prod.title} <span>(${prod.quantity})</span></h5>
                    <span class="badge text-bg-warning">${prod.category}</span>
                    <p class="card-text">Price : &#8377; <i>${prod.price}</i></p>
                    <button class="btn btn-success" onclick="EditProduct(${prod.id})">Edit</button>
                    <button class="btn btn-danger" onclick="deleteProd(${prod.id})">Delete</button>
                    <button class="btn ${added ? "btn-dark" : "btn-primary"}"
                        onclick="addToCart(${prod.id})" ${added || soldOut ? "disabled" : ""}>
                        ${added ? "Added &#10003;" : soldOut ? "Sold Out" : "Add To Cart"}
                    </button>
                </div>
            </div>
        </div>`
    }).join("")
}

function clearForm(){
    titleElmt.value = categoryElmt.value = priceElmt.value = quantityElmt.value = ""
    editID = null
    addUpdateBTN.textContent = "Add New Product"
}

function EditProduct(ID){
    const prod = getFromLocal().find((p)=>p.id == ID)
    titleElmt.value = prod.title
    categoryElmt.value = prod.category
    priceElmt.value = prod.price
    quantityElmt.value = prod.quantity
    editID = ID
    addUpdateBTN.textContent = "Update Product"
}

function AddAndUpdate(){
    const data = {
        title: titleElmt.value.trim(),
        category: categoryElmt.value,
        price: Number(priceElmt.value),
        quantity: Number(quantityElmt.value)
    }
    if(!data.title || !data.category || !priceElmt.value || !quantityElmt.value){
        alert("Please fill all fields")
        return
    }
    const prods = getFromLocal()
    if(editID !== null){
        const index = prods.findIndex((p)=>p.id == editID)
        Object.assign(prods[index], data)
        saveCartToLocal(getCartFromLocal().map((c)=> c.prod_id == editID
            ? {...c, prod_title:data.title, prod_price:data.price} : c))
    }else{
        prods.push({id: Date.now(), ...data})
    }
    saveToLocal(prods)
    clearForm()
    renderProducts()
}

function deleteProd(ID){
    saveToLocal(getFromLocal().filter((p)=>p.id != ID))
    if(editID == ID) clearForm()
    removeFromCart(ID)
}

function addToCart(ID){
    const prod = getFromLocal().find((p)=>p.id == ID)
    if(!prod || prod.quantity < 1){
        alert("Product Not Available")
        return
    }
    const cart = getCartFromLocal()
    if(!cart.some((c)=>c.prod_id == ID)){
        cart.push({prod_id:prod.id, prod_title:prod.title, prod_price:prod.price, prod_quantity:1})
        saveCartToLocal(cart)
    }
    updateCartCount()
    renderProducts()
    showPopup(`${prod.title} added to cart`)
}

function showPopup(message){
    document.querySelector("#popup")?.remove()
    const popup = document.createElement("div")
    popup.id = "popup"
    popup.className = "alert alert-success position-fixed top-0 start-50 translate-middle-x mt-3 shadow"
    popup.style.zIndex = 2000
    popup.setAttribute("role", "alert")
    popup.textContent = message
    document.body.appendChild(popup)
    setTimeout(()=> popup.remove(), 2000)
}

function changeQty(ID, step){
    const stock = getFromLocal().find((p)=>p.id == ID)?.quantity || 0
    const cart = getCartFromLocal()
    const item = cart.find((c)=>c.prod_id == ID)
    item.prod_quantity = Math.max(1, Math.min(stock, item.prod_quantity + step))
    saveCartToLocal(cart)
    renderCart()
}

function removeFromCart(ID){
    saveCartToLocal(getCartFromLocal().filter((c)=>c.prod_id != ID))
    updateCartCount()
    renderProducts()
    renderCart()
}

function renderCart(){
    if(!cartRenderElmt) return
    const cart = getCartFromLocal()
    cartRenderElmt.innerHTML = cart.map((p,i)=>`
        <tr>
            <th>${i+1}</th>
            <td>${p.prod_title}</td>
            <td>${p.prod_price}</td>
            <td>
                <button class="btn btn-sm btn-secondary" onclick="changeQty(${p.prod_id}, -1)">-</button>
                ${p.prod_quantity}
                <button class="btn btn-sm btn-secondary" onclick="changeQty(${p.prod_id}, 1)">+</button>
            </td>
            <td>${p.prod_quantity * p.prod_price}</td>
            <td><button class="btn btn-sm btn-danger" onclick="removeFromCart(${p.prod_id})">Remove</button></td>
        </tr>`).join("")

    const amount = cart.reduce((s,p)=> s + p.prod_price * p.prod_quantity, 0)
    const discountAmt = amount * discount / 100
    const shipping = cart.length ? shipping_charges : 0
    amtDetailsElmt.innerHTML = `
        <p>Amount Of All Products : &#8377; ${amount}</p>
        <p>Discount (${discount}%) : &#8377; ${discountAmt.toFixed(2)}</p>
        <p>Shipping : &#8377; ${shipping}</p>
        <h4>Total Amount : &#8377; ${(amount - discountAmt + shipping).toFixed(2)}</h4>`
}

if(addUpdateBTN) addUpdateBTN.addEventListener("click", AddAndUpdate)
if(resetBTN) resetBTN.addEventListener("click", clearForm)

if(!localStorage.getItem("B104-6")) saveToLocal()
updateCartCount()
renderProducts()
renderCart()