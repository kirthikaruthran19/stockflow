// =================================================
    // PRODUCTS FROM PRODUCT SECTION
    // =================================================

    let products =
      JSON.parse(
        localStorage.getItem("products")
      ) || [];

    // =================================================
    // CART
    // =================================================

    let cart =
      JSON.parse(
        localStorage.getItem("cart")
      ) || [];

    // =================================================
    // SALES HISTORY
    // =================================================

    let salesHistory =
      JSON.parse(
        localStorage.getItem("salesHistory")
      ) || [];

    // =================================================
    // SHOW PRODUCTS IN BILLING
    // =================================================

    function searchBillingProducts() {

      const searchInput =
        document.getElementById(
          "billingSearch"
        );

      const container =
        document.getElementById(
          "billingSearchResults"
        );

      if (!searchInput || !container) return;

      const search =
        searchInput.value.toLowerCase();

      container.innerHTML = "";

      // SHOW ALL PRODUCTS

      let filteredProducts = products;

      // SEARCH FILTER

      if (search) {

        filteredProducts =
          products.filter(product =>

            String(product.name)
              .toLowerCase()
              .includes(search)

          );
      }

      // NO PRODUCTS

      if (filteredProducts.length === 0) {

        container.innerHTML = `

      <div class="col-span-full text-center py-10 text-gray-500">

        No Products Found

      </div>
    `;

        return;
      }

      // DISPLAY PRODUCTS

      filteredProducts.forEach(product => {

        container.innerHTML += `

      <div class="bg-white rounded-2xl shadow p-4 border">

        <h2 class="text-xl font-bold">

          ${product.name}

        </h2>

        <div class="space-y-2 mt-3 text-sm">

          <p>

            <span class="font-semibold">
              SKU :
            </span>

            ${product.sku}

          </p>

          <p>

            <span class="font-semibold">
              Barcode :
            </span>

            ${product.barcode || "-"}

          </p>
          <!-- REAL BARCODE -->

  <div class="mt-3 flex justify-center">

    <svg
      id="barcode-${product.sku}">
    </svg>

  </div>

          <p>

            <span class="font-semibold">
              Price :
            </span>

            ₹${product.price}

          </p>

          <p>

            <span class="font-semibold">
              GST :
            </span>

            ${product.gst}%

          </p>

          <p>

            <span class="font-semibold">
              Stock :
            </span>

            ${product.quantity}

          </p>

        </div>

        <button
  onclick='addProductToCart("${product.sku}")'
  class="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl"

  ${product.quantity <= 0 ? "disabled" : ""}

>

  ${product.quantity <= 0
            ? "Out Of Stock"
            : "Add To Cart"
          }

</button>

      </div>
    `;
      });
      // =================================================
// GENERATE BARCODE IMAGES
// =================================================

setTimeout(() => {

  filteredProducts.forEach(product => {

    try {

      JsBarcode(

        `#barcode-${product.sku}`,

        String(product.barcode),

        {

          format: "CODE128",

          width: 1.5,

          height: 40,

          displayValue: false,

          margin: 0

        }

      );

    }

    catch (error) {

      console.log(error);

    }

  });

}, 100);
    }
    

    // =================================================
    // ADD PRODUCT USING SKU
    // =================================================

    function addProductToCart(sku) {

      // CHECK SKU

      if (!sku) {

        alert("Invalid product SKU");

        return;
      }

      // FIND PRODUCT

      const product =
        products.find(
          p =>
            String(p.sku).trim()
            === String(sku).trim()
        );

      // PRODUCT NOT FOUND

      if (!product) {

        alert("Product not found!");

        return;
      }

      // OUT OF STOCK

      if (product.quantity <= 0) {

        alert("Out Of Stock!");

        return;
      }

      // ADD TO CART

      addToCart(product);
    }

    // =================================================
    // BARCODE SCAN
    // =================================================

    function scanBarcode(event) {

      if (event.key === "Enter") {

        const barcode =
          document.getElementById(
            "barcodeInput"
          ).value.trim();

        const product =
          products.find(
            p =>
              String(p.barcode)
              === barcode
          );

        if (product) {

          addToCart(product);

        } else {

          alert("Product not found!");
        }

        document.getElementById(
          "barcodeInput"
        ).value = "";
      }
    }

    // =================================================
    // ADD TO CART
    // =================================================

    function addToCart(product) {

      if (!product) return;

      // EXISTING PRODUCT

      const existing =
        cart.find(
          item =>
            item.sku === product.sku
        );

      // STOCK CHECK

      if (
        existing &&
        existing.qty >= product.quantity
      ) {

        alert(
          "Stock limit reached!"
        );

        return;
      }

      // PRODUCT EXISTS

      if (existing) {

        existing.qty += 1;

      } else {

        // NEW PRODUCT

        cart.push({

          ...product,

          qty: 1

        });
      }

      // SAVE CART

      localStorage.setItem(

        "cart",

        JSON.stringify(cart)

      );

      // RENDER CART

      renderCart();

      console.log(
        "Cart Updated :",
        cart
      );
    }

    // =================================================
    // RENDER CART
    // =================================================

    function renderCart() {

      const table =
        document.getElementById(
          "billingTable"
        );

      if (!table) return;

      // =================================================
      // CLEAR TABLE
      // =================================================

      table.innerHTML = "";

      let subtotal = 0;

      let gstTotal = 0;

      // =================================================
      // RENDER ITEMS
      // =================================================

      cart.forEach((item, index) => {

        const itemSubtotal =
          item.price * item.qty;

        const gst =
          (itemSubtotal * item.gst) / 100;

        const total =
          itemSubtotal + gst;

        subtotal += itemSubtotal;

        gstTotal += gst;

        table.innerHTML += `

      <tr class="border-b">

        <td class="p-4 font-semibold">

          ${item.name}

        </td>

        <td class="p-4">

          ₹${item.price}

        </td>

        <td class="p-4">

          <div class="flex justify-center items-center gap-2">

            <button
              onclick="changeQty(${index}, -1)"
              class="bg-red-500 text-white w-8 h-8 rounded-full">

              -

            </button>

            <span class="font-bold">

              ${item.qty}

            </span>

            <button
              onclick="changeQty(${index}, 1)"
              class="bg-green-500 text-white w-8 h-8 rounded-full">

              +

            </button>

          </div>

        </td>

        <td class="p-4">

          ${item.gst}%

        </td>

        <td class="p-4 font-bold text-green-600">

          ₹${total.toFixed(2)}

        </td>

        <td class="p-4">

          <button
            onclick="removeCartItem(${index})"
            class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl">

            Remove

          </button>

        </td>

      </tr>
    `;
      });

      // =================================================
      // DISCOUNT
      // =================================================

      const discountPercent =
        Number(
          document.getElementById(
            "discount"
          )?.value
        ) || 0;

      const discountAmount =
        (subtotal * discountPercent) / 100;

      const finalTotal =
        subtotal + gstTotal - discountAmount;

      // =================================================
      // UPDATE TOTALS
      // =================================================

      document.getElementById(
        "subTotal"
      ).innerText =
        `₹${subtotal.toFixed(2)}`;

      document.getElementById(
        "gstTotal"
      ).innerText =
        `₹${gstTotal.toFixed(2)}`;

      document.getElementById(
        "discountAmount"
      ).innerText =
        `₹${discountAmount.toFixed(2)}`;

      document.getElementById(
        "grandTotal"
      ).innerText =
        `₹${finalTotal.toFixed(2)}`;

      // =================================================
      // CART UI
      // =================================================

      const cartContainer =
        document.getElementById(
          "cartContainer"
        );

      const emptyCartMessage =
        document.getElementById(
          "emptyCartMessage"
        );

      const cartCount =
        document.getElementById(
          "cartCount"
        );

      // =================================================
      // TOTAL ITEMS
      // =================================================

      const totalItems =

        cart.reduce(

          (total, item) =>

            total + item.qty,

          0

        );

      // UPDATE BADGE

      cartCount.innerText =

        `${totalItems} Items`;

      // =================================================
      // SHOW / HIDE CART
      // =================================================

      if (cart.length > 0) {

        cartContainer.classList.remove(
          "hidden"
        );

        emptyCartMessage.classList.add(
          "hidden"
        );

      }

      else {

        cartContainer.classList.add(
          "hidden"
        );

        emptyCartMessage.classList.remove(
          "hidden"
        );

      }

    }
    // =================================================
    // CHANGE QUANTITY
    // =================================================

    function changeQty(index, value) {

      const item = cart[index];

      if (!item) return;

      // STOCK LIMIT

      if (

        value > 0 &&

        item.qty >= item.quantity

      ) {

        alert("Stock limit reached!");

        return;
      }

      item.qty += value;

      // REMOVE IF 0

      if (item.qty <= 0) {

        cart.splice(index, 1);
      }

      // SAVE CART

      localStorage.setItem(

        "cart",

        JSON.stringify(cart)

      );

      // RENDER

      renderCart();
    }

    // =================================================
    // REMOVE ITEM
    // =================================================

    function removeCartItem(index) {

      cart.splice(index, 1);

      // SAVE CART

      localStorage.setItem(

        "cart",

        JSON.stringify(cart)

      );

      // RENDER

      renderCart();
    }

    // =================================================
    // CLEAR CART
    // =================================================

    function clearCart() {

      cart = [];

      localStorage.removeItem(
        "cart"
      );

      renderCart();
    }
    // =================================================
    // GENERATE INVOICE
    // =================================================

    function generateInvoice() {

      // EMPTY CART CHECK

      if (cart.length === 0) {

        alert("Cart is empty!");

        return;
      }
      // =================================================
      // VALIDATION
      // =================================================

      const customerName =
        document.getElementById(
          "customerName"
        ).value.trim();

      const customerPhone =
        document.getElementById(
          "customerPhone"
        ).value.trim();

      const paymentMethod =
        document.getElementById(
          "paymentMethod"
        ).value;

      // CUSTOMER NAME

      if (customerName.length < 3) {

        alert(
          "Enter valid customer name"
        );

        return;
      }

      // PHONE NUMBER

      if (
        !/^[0-9]{10}$/.test(
          customerPhone
        )
      ) {

        alert(
          "Enter valid 10 digit phone number"
        );

        return;
      }

      // PAYMENT METHOD

      if (!paymentMethod) {

        alert(
          "Select payment method"
        );

        return;
      }
      // =================================================
      // CUSTOMER DETAILS
      // =================================================

      const customer =
        document.getElementById(
          "customerName"
        )?.value.trim() ||

        "Walk-in Customer";

      const phone =
        document.getElementById(
          "customerPhone"
        )?.value.trim() ||

        "";

      const payment =
        document.getElementById(
          "paymentMethod"
        )?.value ||

        "Cash";

      // =================================================
      // PHONE VALIDATION
      // =================================================

      if (
        phone &&
        !/^[0-9]{10}$/.test(phone)
      ) {

        alert(
          "Please enter valid 10 digit phone number"
        );

        return;
      }

      // =================================================
      // AUTO INVOICE NUMBER
      // =================================================

      const year =
        new Date().getFullYear();

      const lastInvoice =
        Number(
          localStorage.getItem(
            "invoiceCount"
          )
        ) || 1001;

      const invoiceNo =
        `INV-${year}-${lastInvoice}`;

      localStorage.setItem(

        "invoiceCount",

        lastInvoice + 1
      );

      // =================================================
      // TOTALS
      // =================================================

      let subtotal = 0;

      let gstTotal = 0;

      let grandTotal = 0;

      let totalItems = 0;

      // =================================================
      // STOCK CHECK + TOTAL CALCULATION
      // =================================================

      for (let item of cart) {

        const product =
          products.find(
            p => p.sku === item.sku
          );

        // PRODUCT NOT FOUND

        if (!product) {

          alert(
            `${item.name} not found`
          );

          return;
        }

        // STOCK VALIDATION

        if (
          product.quantity <
          item.qty
        ) {

          alert(
            `${item.name} has only ${product.quantity} stock left`
          );

          return;
        }

        const itemSubtotal =
          item.price * item.qty;

        const gst =
          (itemSubtotal * item.gst) / 100;

        subtotal += itemSubtotal;

        gstTotal += gst;

        grandTotal +=
          itemSubtotal + gst;

        totalItems += item.qty;
      }

      // =================================================
      // DISCOUNT
      // =================================================

      const discountPercent =
        Number(
          document.getElementById(
            "discount"
          )?.value
        ) || 0;

      const discountAmount =
        (subtotal * discountPercent) / 100;

      grandTotal =
        grandTotal - discountAmount;

      // =================================================
      // SAVE INVOICE
      // =================================================

      const invoiceData = {

        invoiceNo,

        customer,

        phone: phone || "-",

        payment,

        subtotal,

        gst: gstTotal,

        discount: discountAmount,

        amount: grandTotal,

        totalItems,

        items: [...cart],

        date:
          new Date()
            .toLocaleString()

      };

      // ADD TO HISTORY

      salesHistory.unshift(
        invoiceData
      );

      // SAVE HISTORY

      localStorage.setItem(

        "salesHistory",

        JSON.stringify(
          salesHistory
        )

      );

      // =================================================
      // UPDATE PRODUCT STOCK
      // =================================================

      cart.forEach(cartItem => {

        const product =
          products.find(
            p =>
              p.sku === cartItem.sku
          );

        if (product) {

          product.quantity -=
            cartItem.qty;

          // PREVENT NEGATIVE STOCK

          if (
            product.quantity < 0
          ) {

            product.quantity = 0;
          }
        }
      });

      // SAVE PRODUCTS

      localStorage.setItem(

        "products",

        JSON.stringify(products)

      );

      // =================================================
      // LOW STOCK ALERT
      // =================================================

      const lowStockProducts =
        products.filter(
          p => p.quantity <= 5
        );

      if (
        lowStockProducts.length > 0
      ) {

        console.log(
          "Low Stock Products :",
          lowStockProducts
        );
      }

      // =================================================
      // REFRESH UI
      // =================================================

      loadInvoices();

      searchBillingProducts();

      clearCart();

      // =================================================
      // SUCCESS ALERT
      // =================================================

      alert(

        `Invoice Generated Successfully!

Invoice No : ${invoiceNo}

Customer : ${customer}

Total Items : ${totalItems}

Discount : ₹${discountAmount.toFixed(2)}

Grand Total : ₹${grandTotal.toFixed(2)}`

      );
    }
    // =================================================
    // LOAD INVOICES
    // =================================================

    function loadInvoices() {

      const table =
        document.getElementById(
          "invoiceHistoryTable"
        );

      if (!table) return;

      table.innerHTML = "";

      salesHistory.forEach(invoice => {

        table.innerHTML += `

      <tr class="border-b">

        <td class="p-4">

          ${invoice.invoiceNo}

        </td>

        <td class="p-4">

          ${invoice.customer}

        </td>

        <td class="p-4">

          ${invoice.phone}

        </td>

        <td class="p-4">

          ${invoice.payment}

        </td>

        <td class="p-4">

          ₹${invoice.amount.toFixed(2)}

        </td>

        <td class="p-4">

          ${invoice.date}

        </td>

      </tr>
    `;
      });
    }

    // =================================================
    // SEARCH INVOICE
    // =================================================

    function searchInvoices() {

      const search =
        document.getElementById(
          "invoiceSearch"
        ).value.toLowerCase();

      const table =
        document.getElementById(
          "invoiceHistoryTable"
        );

      if (!table) return;

      table.innerHTML = "";

      const filtered =
        salesHistory.filter(invoice =>

          invoice.invoiceNo
            .toLowerCase()
            .includes(search)

        );

      filtered.forEach(invoice => {

        table.innerHTML += `

      <tr class="border-b">

        <td class="p-4">

          ${invoice.invoiceNo}

        </td>

        <td class="p-4">

          ${invoice.customer}

        </td>

        <td class="p-4">

          ${invoice.phone}

        </td>

        <td class="p-4">

          ${invoice.payment}

        </td>

        <td class="p-4">

          ₹${invoice.amount.toFixed(2)}

        </td>

        <td class="p-4">

          ${invoice.date}

        </td>

      </tr>
    `;
      });
    }
// =================================================
// SCAN BARCODE
// =================================================

function scanBarcode() {

  // INPUT VALUE

  const barcode =

    document.getElementById(
      "barcodeInput"
    ).value.trim();

  // EMPTY

  if (!barcode) return;

  // FIND PRODUCT

  const product =

    products.find(

      p =>

        String(p.barcode).trim()

        ===

        String(barcode).trim()

    );

  // PRODUCT FOUND

  if (product) {

    addProductToCart(
      product.sku
    );

    // CLEAR INPUT

    document.getElementById(
      "barcodeInput"
    ).value = "";

    // AUTO FOCUS AGAIN

    document.getElementById(
      "barcodeInput"
    ).focus();

  }

  // NOT FOUND

  else {

    alert(
      "Product Not Found!"
    );

  }

}


    // =================================================
    // PAGE LOAD
    // =================================================

    window.addEventListener(

"DOMContentLoaded",

()=>{

 searchBillingProducts();

 renderCart();

 loadInvoices();

}

);

// ADD HERE

const barcodeInput =

document.getElementById(
"barcodeInput"
);

if(barcodeInput){

barcodeInput.addEventListener(

"input",

function(){

const barcode=
this.value.trim();

if(!barcode)return;

products=

JSON.parse(
localStorage.getItem(
"products"
)
)||[];

const product=

products.find(

p=>

String(
p.barcode
).trim()

===

barcode

);

if(product){

addToCart(product);

renderCart();

this.value="";

}

}

);

}
    // =================================================
    // GENERATE CUSTOMER BILL
    // =================================================

    function generateCustomerBill() {

      if (cart.length === 0) {

        alert("Cart is empty!");

        return;
      }

      const customer =
        document.getElementById(
          "customerName"
        ).value || "Walk-in Customer";

      const phone =
        document.getElementById(
          "customerPhone"
        ).value || "-";

      const payment =
        document.getElementById(
          "paymentMethod"
        ).value;

      let subtotal = 0;

      let gstTotal = 0;

      let billRows = "";

      // PRODUCTS

      cart.forEach((item, index) => {

        const itemSubtotal =
          item.price * item.qty;

        const gst =
          (itemSubtotal * item.gst) / 100;

        const total =
          itemSubtotal + gst;

        subtotal += itemSubtotal;

        gstTotal += gst;

        billRows += `

      <tr>

        <td style="
          border:1px solid #ccc;
          padding:10px;
        ">

          ${index + 1}

        </td>

        <td style="
          border:1px solid #ccc;
          padding:10px;
        ">

          ${item.name}

        </td>

        <td style="
          border:1px solid #ccc;
          padding:10px;
        ">

          ${item.qty}

        </td>

        <td style="
          border:1px solid #ccc;
          padding:10px;
        ">

          ${item.gst}%

        </td>

        <td style="
          border:1px solid #ccc;
          padding:10px;
        ">

          ₹${total.toFixed(2)}

        </td>

      </tr>
    `;
      });

      const grandTotal =
        subtotal + gstTotal;

      // CUSTOMER BILL HTML

      const billHTML = `

    <div style="
      padding:30px;
      font-family:Arial;
    ">

      <h1 style="
        text-align:center;
        color:#2563eb;
        margin-bottom:20px;
      ">

        CUSTOMER BILL

      </h1>

      <hr>

      <div style="
        margin-top:20px;
        line-height:2;
      ">

        <p>

          <b>Customer :</b>

          ${customer}

        </p>

        <p>

          <b>Phone :</b>

          ${phone}

        </p>

        <p>

          <b>Payment :</b>

          ${payment}

        </p>

        <p>

          <b>Date :</b>

          ${new Date().toLocaleString()}

        </p>

      </div>

      <!-- TABLE -->

      <table
        width="100%"
        cellspacing="0"
        cellpadding="0"
        style="
          border-collapse:collapse;
          margin-top:20px;
          text-align:center;
        ">

        <thead>

          <tr style="
            background:#2563eb;
            color:white;
          ">

            <th style="
              padding:12px;
              border:1px solid #ccc;
            ">

              S.No

            </th>

            <th style="
              padding:12px;
              border:1px solid #ccc;
            ">

              Product

            </th>

            <th style="
              padding:12px;
              border:1px solid #ccc;
            ">

              Qty

            </th>

            <th style="
              padding:12px;
              border:1px solid #ccc;
            ">

              GST

            </th>

            <th style="
              padding:12px;
              border:1px solid #ccc;
            ">

              Total

            </th>

          </tr>

        </thead>

        <tbody>

          ${billRows}

        </tbody>

      </table>

      <!-- TOTALS -->

      <div style="
        margin-top:30px;
        text-align:right;
        line-height:2;
      ">

        <h2>

          Subtotal :
          ₹${subtotal.toFixed(2)}

        </h2>

        <h2>

          GST :
          ₹${gstTotal.toFixed(2)}

        </h2>

        <h1 style="
          color:green;
        ">

          Grand Total :
          ₹${grandTotal.toFixed(2)}

        </h1>

      </div>

      <p style="
        text-align:center;
        margin-top:40px;
        color:gray;
      ">

        Thank You For Shopping ❤️

      </p>

    </div>
  `;
      // =================================================
      // VALIDATION
      // =================================================

      const customerName =
        document.getElementById(
          "customerName"
        ).value.trim();

      const customerPhone =
        document.getElementById(
          "customerPhone"
        ).value.trim();

      const paymentMethod =
        document.getElementById(
          "paymentMethod"
        ).value;

      // CUSTOMER NAME

      if (customerName.length < 3) {

        alert(
          "Enter valid customer name"
        );

        return;
      }

      // PHONE NUMBER

      if (
        !/^[0-9]{10}$/.test(
          customerPhone
        )
      ) {

        alert(
          "Enter valid 10 digit phone number"
        );

        return;
      }

      // PAYMENT METHOD

      if (!paymentMethod) {

        alert(
          "Select payment method"
        );

        return;
      }
      // CREATE WINDOW

      const printWindow =
        window.open(
          "",
          "_blank"
        );

      printWindow.document.write(
        billHTML
      );

      printWindow.document.close();

      printWindow.print();
    }


function startScanner() {

  Quagga.stop();

  Quagga.init({

    inputStream: {

      name: "Live",

      type: "LiveStream",

      target: document.querySelector("#reader"),

      constraints: {

        facingMode: "environment"

      }

    },

    decoder: {

      readers: [

        "ean_reader",

        "ean_8_reader",

        "code_128_reader",

        "upc_reader"

      ]

    }

  },

  function(err){

    if(err){

      console.log(err);

      alert("Camera Error");

      return;

    }

    Quagga.start();

  });

  Quagga.offDetected();

  Quagga.onDetected(function(result){

 let barcode =

 String(
 result.codeResult.code
 ).trim();

 console.log(
 "Scanned:",
 barcode
 );

 document.getElementById(
 "barcodeInput"
 ).value =
 barcode;

 products =

 JSON.parse(

 localStorage.getItem(
 "products"

 )) || [];

 let product =

 products.find(

 p =>

 String(
 p.barcode
 ).trim()

 ===

 barcode

 );

 console.log(
 "Found:",
 product
 );

 if(product){

   addToCart(product);

   document.getElementById(
   "barcodeInput"
   ).value="";

   document.getElementById(
   "reader"
   ).innerHTML="";

   renderCart();

   Quagga.stop();

}
 else{

   alert(
   "Product Not Found"
   );

 }

});
}