// BEEP SOUND

const beep=

new Audio(

"https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg"

);

beep.preload="auto";



// ================= LOCAL STORAGE =================

let products =
  JSON.parse(localStorage.getItem("products")) || [];

let editIndex = null;

let categoryChart;
let inventoryChart;

// CART
let cart=[];



let salesHistory=

JSON.parse(
localStorage.getItem(
"salesHistory"
)
)||[];

/* CUSTOMER COUPONS */

let customerCoupons=

JSON.parse(

localStorage.getItem(
"customerCoupons"
)

)||[];

/* BILLING COUPON */

let couponDiscount=0;



// ================= GENERATE SKU =================

function generateSKU(){

let skuCounter=

Number(

localStorage.getItem(
"skuCounter"
)

)||1;

const sku=

"SKU-"+

String(

skuCounter

).padStart(
3,
"0"
);

localStorage.setItem(

"skuCounter",

skuCounter+1

);

return sku;

}



// ================= GENERATE BARCODE =================

function generateBarcode(){

return Date.now().toString();

}



// ================= GENERATE INVOICE =================

function generateInvoiceNumber(){

const now=

new Date();

const year=

now.getFullYear();

const month=

String(

now.getMonth()+1

).padStart(
2,
"0"
);

const day=

String(

now.getDate()

).padStart(
2,
"0"
);

let invoiceCounter=

Number(

localStorage.getItem(
"invoiceCounter"
)

)||1;

const invoice=

`INV-${year}${month}${day}-${

String(

invoiceCounter

).padStart(
4,
"0"
)

}`;

localStorage.setItem(

"invoiceCounter",

invoiceCounter+1

);

return invoice;

}





// ================= PRODUCT STATUS =================

function getStockStatus(quantity, expiry) {

  const today = new Date();

  today.setHours(0, 0, 0, 0);

  let differenceDays = null;

  if (expiry) {

    const expiryDate =
      new Date(expiry);

    expiryDate.setHours(0, 0, 0, 0);

    const differenceTime =
      expiryDate - today;

    differenceDays =
      Math.ceil(
        differenceTime /
        (1000 * 60 * 60 * 24)
      );
  }



  // OUT OF STOCK

  if (quantity <= 0) {

    return "Out Of Stock";

  }



  // EXPIRED

  if (
    differenceDays !== null &&
    differenceDays < 0
  ) {

    return "Expired";

  }



  // EXPIRE SOON

  if (
    differenceDays !== null &&
    differenceDays <= 7
  ) {

    return "Expire Soon";

  }



  // LOW STOCK

  if (quantity <= 5) {

    return "Low Stock";

  }



  // AVAILABLE

  return "Available";

}



// ================= SAVE LOCAL =================

function saveToLocal(){

  localStorage.setItem(

    "products",

    JSON.stringify(products)

  );

  localStorage.setItem(

    "salesHistory",

    JSON.stringify(salesHistory)

  );

}



// ================= OPEN MODAL =================

function openProductModal(){

document.getElementById(
"productModal"
)
.classList.remove(
"hidden"
);

if(editIndex===null){

document.getElementById(
"barcode"
).value=

generateBarcode();

}

}



// ================= CLOSE MODAL =================

function closeProductModal() {

  document.getElementById("productModal")
    .classList.add("hidden");

  resetForm();

}



// ================= RESET FORM =================

function resetForm(){

document.getElementById("name").value="";
document.getElementById("category").value="";
document.getElementById("supplier").value="";
document.getElementById("price").value="";
document.getElementById("gst").value="";
document.getElementById("quantity").value="";
document.getElementById("unit").value="";
document.getElementById("mfd").value="";
document.getElementById("expiry").value="";

document.getElementById("barcode").value=
generateBarcode();

editIndex=null;

}


// ================= ADD PRODUCT =================

function addProduct() {

  const name =
    document.getElementById("name")
      .value.trim();

  const barcode =

editIndex !== null

?

products[editIndex].barcode

:

generateBarcode();

  const category =
    document.getElementById("category")
      .value;

  const supplier =
    document.getElementById("supplier")
      .value;

  const price =
    Number(
      document.getElementById("price")
        .value
    );

  const gst =
    Number(
      document.getElementById("gst")
        .value
    );

  const quantity =
    Number(
      document.getElementById("quantity")
        .value
    );

  const unit =
    document.getElementById("unit")
      .value;

  const mfd =
    document.getElementById("mfd")
      .value;

  const expiry =
    document.getElementById("expiry")
      .value;



  // VALIDATION
if (

name === "" ||
barcode === "" ||
category === "" ||
supplier === "" ||
unit === "" ||
mfd === "" ||
expiry === "" ||
price <= 0 ||
gst < 0 ||
quantity < 0

){

    alert("Please fill all fields correctly");

    return;

  }



  if (!Number.isInteger(quantity)) {

    alert("Quantity must be whole number");

    return;

  }



  const today = new Date();

  today.setHours(0, 0, 0, 0);

  const mfdDate =
    new Date(mfd);

  const expiryDate =
    new Date(expiry);

  mfdDate.setHours(0, 0, 0, 0);

  expiryDate.setHours(0, 0, 0, 0);



  if (mfdDate > today) {

    alert(
      "Manufacturing date cannot be future"
    );

    return;

  }

  if (expiryDate < today) {

    alert(
      "Expiry date cannot be previous date"
    );

    document.getElementById("expiry")
      .focus();

    return;

  }

  if (expiryDate <= mfdDate) {

    alert(
      "Expiry must be after manufacturing date"
    );

    return;

  }



  // PRODUCT OBJECT

  const product = {

    sku:
      editIndex !== null
        ? products[editIndex].sku
        : generateSKU(products.length + 1),

    barcode:
  barcode,

    invoice:
      editIndex !== null
        ? products[editIndex].invoice
        : generateInvoiceNumber(),

    supplier,

    name,

    category,

    price,

    gst,

    mfd,

    expiry,

    quantity,

    unit,

    status:
      getStockStatus(quantity, expiry)

  };



  if (editIndex !== null) {

    products[editIndex] = product;

    editIndex = null;

  }

  else {

    products.push(product);
    console.log(
"Products Before Save",
products
);


  }



  saveToLocal();
  console.log(
"Saved Products",
localStorage.getItem("products")
);

  renderProducts();

  updateDashboard();

  updateNotifications();

  closeProductModal();

}



// ================= RENDER PRODUCTS =================

function renderProducts() {

const table =
document.getElementById("productTable");

table.innerHTML="";

// UPDATE STATUS

products.forEach(product=>{

product.status=

getStockStatus(

product.quantity,

product.expiry

);

});

saveToLocal();

// SEARCH + FILTERS

const search=

document.getElementById(
"productSearch"
)?.value
.toLowerCase()||"";

const filterGST=

document.getElementById(
"filterGST"
)?.value||"";

const filterStatus=

document.getElementById(
"filterStatus"
)?.value||"";

const filterPrice=

document.getElementById(
"filterPrice"
)?.value||"";

const filterCategory=

document.getElementById(
"filterCategory"
)?.value||"";

// FILTER PRODUCTS

const filteredProducts=

products.filter(product=>{

return(

(

String(product.name)
.toLowerCase()
.includes(search)

||

String(product.supplier)
.toLowerCase()
.includes(search)

||

String(product.sku)
.toLowerCase()
.includes(search)

||

String(product.invoice)
.toLowerCase()
.includes(search)

||

String(product.category)
.toLowerCase()
.includes(search)

||

String(product.barcode)
.toLowerCase()
.includes(search)

)

&&

(!filterGST||

product.gst==filterGST)

&&

(!filterStatus||

product.status===filterStatus)

&&

(!filterCategory||

product.category===filterCategory)

&&

(

!filterPrice

||

(

filterPrice==="low"

&&

product.price<=500

)

||

(

filterPrice==="medium"

&&

product.price>500

&&

product.price<=5000

)

||

(

filterPrice==="high"

&&

product.price>5000

)

)

);

});

// EMPTY

if(filteredProducts.length===0){

table.innerHTML=`

<tr>

<td
colspan="14"
class="p-8 text-center"
>

No Products Found

</td>

</tr>

`;

return;

}

// TABLE ROWS

filteredProducts.forEach((product,index)=>{

table.innerHTML+=`

<tr
class="border-b hover:bg-gray-50"
>

<td class="p-4">

${product.sku}

</td>

<td class="p-4">

<svg
id="barcode-${index}"
></svg>

<br>

<button

onclick="downloadBarcode(${index})"

class="bg-blue-500 text-white px-1 py-0.5 rounded text-[10px] "
>

Download

</button>

</td>
<td class="p-4">

${product.invoice}

</td>

<td class="p-4">

${product.supplier}

</td>

<td class="p-4">

${product.name}

</td>

<td class="p-4">

${product.category}

</td>

<td class="p-4">

₹${product.price}

</td>

<td class="p-4">

${product.gst}%

</td>

<td class="p-4">

${product.mfd}

</td>

<td class="p-4">

${product.expiry}

</td>

<td class="p-4">

${product.quantity}

</td>

<td class="p-4">

${product.unit}

</td>

<td class="p-4">

<span class="
inline-flex
items-center
justify-center
min-w-[120px]
px-3
py-2
rounded-full
text-white
font-semibold
text-sm
whitespace-nowrap

${

product.status==="Available"

?

'bg-green-500'

:

product.status==="Low Stock"

?

'bg-yellow-500'

:

product.status==="Out Of Stock"

?

'bg-red-500'

:

product.status==="Expire Soon"

?

'bg-orange-500'

:

product.status==="Expired"

?

'bg-purple-600'

:

'bg-gray-500'

}

">

${product.status}

</span>

</td>

<td class="p-4">

<div
class="flex gap-2 justify-center"
>

<button

onclick="editProduct(${index})"

class="bg-blue-100 text-blue-600 px-4 py-2 rounded-lg"

>

Edit

</button>

<button

onclick="deleteProduct(${index})"

class="bg-red-100 text-red-600 px-4 py-2 rounded-lg"

>

Delete

</button>

</div>

</td>

</tr>

`;

});

// GENERATE BARCODE

filteredProducts.forEach((product,index)=>{

if(product.barcode){

JsBarcode(

`#barcode-${index}`,

String(product.barcode),

{

format:"CODE128",

width:2,

height:40,

displayValue:true

}

);

}

});

}
// ================= PRODUCT HELPERS =================

function findProductByBarcode(barcode){

const products=

JSON.parse(
localStorage.getItem(
"products"
)
)||[];

barcode=

String(barcode)
.trim();

const product=

products.find(

p=>

String(
p.barcode
)
.trim()

===barcode

);

if(!product){

alert(
"Product Not Found"
);

return;

}

addToCart(
product
);

}


// ================= SCANNER =================

function startScanner(){

const reader=

document.getElementById(
"reader"
);

if(!reader)
return;

Quagga.init({

inputStream:{

name:"Live",

type:"LiveStream",

target:reader

},

decoder:{

readers:[

"ean_reader",

"code_128_reader"

]

}

},

function(err){

if(err){

console.log(err);

return;

}

Quagga.start();

}

);

Quagga.onDetected(

function(result){

const barcode=

result.codeResult.code;

console.log(

"Detected Barcode:",

barcode

);

findProductByBarcode(
barcode
);

Quagga.stop();

}

);

}



// ================= DOWNLOAD BARCODE =================
function downloadBarcode(index){

const svg=

document.getElementById(
`barcode-${index}`
);

if(!svg){

alert(
"Barcode Missing"
);

return;

}

const svgData=

new XMLSerializer()
.serializeToString(
svg
);

const canvas=

document.createElement(
"canvas"
);

const ctx=

canvas.getContext(
"2d"
);

const img=

new Image();

img.onload=function(){

canvas.width=

img.width||300;

canvas.height=

img.height||100;

ctx.fillStyle=
"white";

ctx.fillRect(

0,
0,

canvas.width,

canvas.height

);

ctx.drawImage(

img,

0,

0

);

const image=

canvas.toDataURL(
"image/png"
);

const container=

document.createElement(
"div"
);

container.style.textAlign=
"center";

container.style.padding=
"20px";

container.innerHTML=

`

<h2>

Product Barcode

</h2>

<img

src="${image}"

width="300"

/>

<p>

Barcode Download

</p>

`;

setTimeout(()=>{

html2pdf()

.from(
container
)

.set({

margin:10,

filename:

`barcode-${index}.pdf`,

image:{

type:"jpeg",

quality:1

},

html2canvas:{

scale:2

},

jsPDF:{

unit:"mm",

format:"a4",

orientation:"portrait"

}

})

.save();

},300);

};

img.onerror=function(){

alert(

"Barcode Image Failed"

);

};

img.src=

"data:image/svg+xml;base64,"+

btoa(

unescape(

encodeURIComponent(
svgData
)

)

);

}
// ================= DASHBOARD =================

function updateDashboard() {

  // ================= TOTAL PRODUCTS =================

  document.getElementById("totalProducts")
    .innerText =
    products.length;



  // ================= TOTAL STOCK =================

  const totalStock =
    products.reduce((sum, product) => {

      return sum + product.quantity;

    }, 0);

  document.getElementById("totalStock")
    .innerText =
    totalStock;



  // ================= AVAILABLE =================

  const available =
    products.filter(product =>
      product.status === "Available"
    ).length;



  // ================= LOW STOCK =================

  const lowStock =
    products.filter(product =>
      product.status === "Low Stock"
    ).length;



  // ================= OUT OF STOCK =================

  const outStock =
    products.filter(product =>
      product.status === "Out Of Stock"
    ).length;



  // ================= EXPIRE SOON =================

  const expireSoon =
    products.filter(product =>
      product.status === "Expire Soon"
    ).length;



  // ================= EXPIRED =================

  const expired =
    products.filter(product =>
      product.status === "Expired"
    ).length;



  // ================= UPDATE DASHBOARD =================

  document.getElementById("availableProducts")
    .innerText =
    available;

  document.getElementById("lowStock")
    .innerText =
    lowStock;

  document.getElementById("outOfStock")
    .innerText =
    outStock;

  document.getElementById("expireSoon")
    .innerText =
    expireSoon;

  document.getElementById("expiredProducts")
    .innerText =
    expired;



  // ================= UPDATE CHARTS =================

  createCharts();

}


// ================= CHARTS =================

function createCharts() {

  if (categoryChart) {
    categoryChart.destroy();
  }

  if (inventoryChart) {
    inventoryChart.destroy();
  }



  const categoryCount = {};

  products.forEach(product => {

    if (categoryCount[product.category]) {

      categoryCount[product.category]++;

    }

    else {

      categoryCount[product.category] = 1;

    }

  });



  // PIE CHART

  categoryChart = new Chart(

    document.getElementById("categoryChart"),

    {

      type: "pie",

      data: {

        labels:
          Object.keys(categoryCount),

        datasets: [{

          data:
            Object.values(categoryCount),

          backgroundColor: [

            "#3b82f6",
            "#22c55e",
            "#f59e0b",
            "#ef4444",
            "#8b5cf6"

          ]

        }]

      }

    }

  );



  // BAR CHART

  inventoryChart = new Chart(

    document.getElementById("inventoryChart"),

    {

      type: "bar",

      data: {

        labels: [

          "Available",
          "Low Stock",
          "Out Of Stock",
          "Expire Soon",
          "Expired"

        ],

        datasets: [{

          data: [

            products.filter(p =>
              p.status === "Available"
            ).length,

            products.filter(p =>
              p.status === "Low Stock"
            ).length,

            products.filter(p =>
              p.status === "Out Of Stock"
            ).length,

            products.filter(p =>
              p.status === "Expire Soon"
            ).length,

            products.filter(p =>
              p.status === "Expired"
            ).length

          ],

          backgroundColor: [

            "#22c55e",
            "#facc15",
            "#ef4444",
            "#f97316",
            "#9333ea"

          ],

          borderRadius: 10

        }]

      },

      options: {

        responsive: true,

        plugins: {

          legend: {

            display: false

          }

        }

      }

    }

  );

}



// ================= NOTIFICATIONS =================

function updateNotifications() {

  const lowStock =
    products.filter(product =>
      product.status === "Low Stock"
    ).length;

  const outStock =
    products.filter(product =>
      product.status === "Out Of Stock"
    ).length;

  const expireSoon =
    products.filter(product =>
      product.status === "Expire Soon"
    ).length;

  const expired =
    products.filter(product =>
      product.status === "Expired"
    ).length;

  document.getElementById("notificationCount")
    .innerText =
    lowStock +
    outStock +
    expireSoon +
    expired;

}



// ================= SHOW NOTIFICATIONS =================

function showNotifications() {

  const lowStock =
    products.filter(product =>
      product.status === "Low Stock"
    ).length;

  const outStock =
    products.filter(product =>
      product.status === "Out Of Stock"
    ).length;

  const expireSoon =
    products.filter(product =>
      product.status === "Expire Soon"
    ).length;

  const expired =
    products.filter(product =>
      product.status === "Expired"
    ).length;

  alert(

    `🔔 Notifications

⚠️ Low Stock : ${lowStock}

❌ Out Of Stock : ${outStock}

⏳ Expire Soon : ${expireSoon}

🚫 Expired : ${expired}`

  );

}



// ================= DELETE PRODUCT =================

function deleteProduct(index) {

  const confirmDelete =
    confirm("Delete this product?");

  if (!confirmDelete) return;

  products.splice(index, 1);

  saveToLocal();

  renderProducts();

  updateDashboard();

  updateNotifications();

}



// ================= EDIT PRODUCT =================

function editProduct(index) {

  const product =
    products[index];

  document.getElementById("name").value =
    product.name;

  document.getElementById("barcode").value =
    product.barcode || "";

  document.getElementById("category").value =
    product.category;

  document.getElementById("supplier").value =
    product.supplier;

  document.getElementById("price").value =
    product.price;

  document.getElementById("gst").value =
    product.gst;

  document.getElementById("quantity").value =
    product.quantity;

  document.getElementById("unit").value =
    product.unit;

  document.getElementById("mfd").value =
    product.mfd;

  document.getElementById("expiry").value =
    product.expiry;

  editIndex = index;

  openProductModal();

}



// ================= GLOBAL SEARCH =================

const searchBox =

document.getElementById(
"searchInput"
);

if(searchBox){

searchBox.addEventListener(

"keyup",

()=>{

const search=

searchBox.value
.toLowerCase();

const rows=

document.querySelectorAll(
".searchable-row"
);

rows.forEach(row=>{

const text=

row.innerText
.toLowerCase();

row.style.display=

text.includes(search)

? ""

: "none";

});

}

);

}



// ================= LIVE DATE & TIME =================

function updateDateTime() {

  const now = new Date();

  document.getElementById("liveDate")
    .innerText =
    now.toLocaleDateString("en-IN");

  document.getElementById("liveTime")
    .innerText =
    now.toLocaleTimeString("en-IN");

}

setInterval(updateDateTime, 1000);

updateDateTime();



// ================= EXPORT CSV =================

function exportProductsCSV() {

  if (products.length === 0) {

    alert("No products available");

    return;

  }

  let csv = [[

    "SKU",
    "Barcode",
    "Invoice",
    "Supplier",
    "Product",
    "Category",
    "Price",
    "GST",
    "MFD",
    "Expiry",
    "Quantity",
    "Unit",
    "Status"

  ]];



  products.forEach(product => {

    csv.push([

      product.sku,
      product.barcode,
      product.invoice,
      product.supplier,
      product.name,
      product.category,
      product.price,
      product.gst,
      product.mfd,
      product.expiry,
      product.quantity,
      product.unit,
      product.status

    ]);

  });



  const csvContent =
    csv.map(row => row.join(","))
      .join("\n");



  const blob =
    new Blob([csvContent], {

      type: "text/csv"

    });



  const url =
    URL.createObjectURL(blob);

  const a =
    document.createElement("a");

  a.href = url;

  a.download =
    "Products_Inventory.csv";

  a.click();

}



// ================= PAGE LOAD =================

window.onload=()=>{

renderProducts();

updateDashboard();

updateNotifications();

document.getElementById("barcode").value=
generateBarcode();

};

// ================= SPA SECTION SWITCH =================

function showSection(
sectionId,
button
){

document
.querySelectorAll(
"main section"
)
.forEach(
section=>{

section.classList.add(
"hidden"
);

}
);

const target=

document.getElementById(
sectionId
);

if(!target){

console.log(
"Section Missing:",
sectionId
);

return;

}

target.classList.remove(
"hidden"
);


/* REPORT */

if(
sectionId==="reportsSection"
){

loadReports();

}


/* ANALYTICS */

if(
sectionId==="analyticsSection"
){

loadAnalytics();

}


/* CUSTOMER */

if(
sectionId==="customerSection"
){

loadCustomers();

loadCustomerCoupons();

}

}
// ================= REPORTS =================

function loadReports() {

  const supplierTable =
    document.getElementById("supplierReportTable");

  const lowStockTable =
    document.getElementById("lowStockReportTable");

  const expiryTable =
    document.getElementById("expiryReportTable");

  // SAFETY CHECK
  if (!supplierTable ||
      !lowStockTable ||
      !expiryTable) {

    return;

  }

  // CLEAR TABLES
  supplierTable.innerHTML = "";
  lowStockTable.innerHTML = "";
  expiryTable.innerHTML = "";

  // ================= REPORT COUNTS =================

  const suppliers =
    [...new Set(products.map(p => p.supplier))];

  document.getElementById("reportSuppliers")
    .innerText =
    suppliers.length;

  // LOW STOCK
  const lowStockProducts =
    products.filter(product =>
      product.quantity <= 5
    );

  document.getElementById("reportLowStock")
    .innerText =
    lowStockProducts.length;

  // EXPIRED
  const today = new Date();

  const expiredProducts =
    products.filter(product => {

      if (!product.expiry) return false;

      return new Date(product.expiry) < today;

    });

  document.getElementById("reportExpired")
    .innerText =
    expiredProducts.length;

  

  // ================= SUPPLIER TABLE =================

  suppliers.forEach(supplier => {

    const supplierProducts =
      products.filter(product =>
        product.supplier === supplier
      );

    const totalStock =
      supplierProducts.reduce(
        (sum, product) =>
          sum + product.quantity,
        0
      );

    supplierTable.innerHTML += `

      <tr class="border-b hover:bg-gray-50">

        <td class="p-3">
          ${supplier}
        </td>

        <td class="p-3">
          ${supplierProducts.length}
        </td>

        <td class="p-3">
          ${totalStock}
        </td>

      </tr>

    `;

  });

  // ================= LOW STOCK TABLE =================

  lowStockProducts.forEach(product => {

    lowStockTable.innerHTML += `

      <tr class="border-b hover:bg-gray-50">

        <td class="p-3">
          ${product.name}
        </td>

        <td class="p-3">
          ${product.quantity}
        </td>

        <td class="p-3 text-red-500 font-bold">

          Low Stock

        </td>

      </tr>

    `;

  });

  // ================= EXPIRY TABLE =================

  products.forEach(product => {

    if (!product.expiry) return;

    const expiryDate =
      new Date(product.expiry);

    let status = "Valid";

    if (expiryDate < today) {

      status = "Expired";

    }

    expiryTable.innerHTML += `

      <tr class="border-b hover:bg-gray-50">

        <td class="p-3">
          ${product.name}
        </td>

        <td class="p-3">
          ${product.expiry}
        </td>

        <td class="p-3 font-bold
          ${status === "Expired"
            ? "text-red-500"
            : "text-green-500"}">

          ${status}

        </td>

      </tr>

    `;

  });

}
// ================= INVOICE REPORT =================

const invoiceTable =
  document.getElementById("invoiceReportTable");

if (invoiceTable) {

  invoiceTable.innerHTML = "";

  products.forEach(product => {

    const quantity =
      Number(product.quantity) || 0;

    const price =
      Number(product.price) || 0;

    const totalAmount =
      quantity * price;

    const invoiceDate =
      product.mfd || "-";

    invoiceTable.innerHTML += `

      <tr class="border-b hover:bg-gray-50">

        <td class="p-3">
          ${product.invoice || "-"}
        </td>

        <td class="p-3">
          ${product.name || "-"}
        </td>

        <td class="p-3">
          ${product.supplier || "-"}
        </td>

        <td class="p-3">
          ${quantity}
        </td>

        <td class="p-3">
          ₹${totalAmount}
        </td>

        <td class="p-3">
          ${invoiceDate}
        </td>

      </tr>

    `;

  });

}

// ================= DEFAULT PAGE =================

window.addEventListener(

"DOMContentLoaded",

()=>{

const section=

document.getElementById(
"dashboardSection"
);

if(section){

showSection(
"dashboardSection"
);

}

renderProducts();

updateDashboard();

updateNotifications();

loadInvoices();

loadAnalytics();

loadCustomers();

loadCustomerCoupons();

}
);
// ================= EXPORT REPORTS CSV =================

function exportReportsCSV() {

  if (products.length === 0) {

    alert("No report data available");

    return;

  }

  let csv = [[

    "Invoice No",
    "Product",
    "Supplier",
    "Category",
    "Price",
    "Quantity",
    "Amount",
    "Status",
    "Expiry"

  ]];

  products.forEach(product => {

    const amount =
      Number(product.price) *
      Number(product.quantity);

    csv.push([

      product.invoice || "-",
      product.name || "-",
      product.supplier || "-",
      product.category || "-",
      product.price || 0,
      product.quantity || 0,
      amount,
      product.status || "-",
      product.expiry || "-"

    ]);

  });

  const csvContent =
    csv.map(row => row.join(","))
      .join("\n");

  const blob =
    new Blob([csvContent], {

      type: "text/csv"

    });

  const url =
    URL.createObjectURL(blob);

  const link =
    document.createElement("a");

  link.href = url;

  link.download =
    "Inventory_Report.csv";

  link.click();

}
// ================= SETTINGS SECTION =================

// Open Settings Page
function openSettings() {

  // Hide All Sections
  document.getElementById("dashboardSection")
    ?.classList.add("hidden");

  document.getElementById("productSection")
    ?.classList.add("hidden");

  document.getElementById("supplierSection")
    ?.classList.add("hidden");

  document.getElementById("salesSection")
    ?.classList.add("hidden");

  document.getElementById("reportsSection")
    ?.classList.add("hidden");

  // Show Settings
  document.getElementById("settingsSection")
    .classList.remove("hidden");

  // Load Saved Settings
  loadSettings();
}

// ================= DARK MODE =================

function toggleDarkMode() {

  document.body.classList.toggle("dark");

  const darkEnabled =
    document.body.classList.contains("dark");

  localStorage.setItem(
    "darkMode",
    darkEnabled
  );
}

// Load Dark Mode
if (localStorage.getItem("darkMode") === "true") {
  document.body.classList.add("dark");
}

// ================= THEME COLOR =================

function changeThemeColor() {

  const color =
    document.getElementById("themeColor").value;

  document.documentElement.style
    .setProperty("--theme-color", color);

  localStorage.setItem(
    "themeColor",
    color
  );
}

// Load Theme Color
const savedTheme =
  localStorage.getItem("themeColor");

if (savedTheme) {

  document.documentElement.style
    .setProperty("--theme-color", savedTheme);

  const themeInput =
    document.getElementById("themeColor");

  if (themeInput) {
    themeInput.value = savedTheme;
  }
}

// ================= SAVE SETTINGS =================

function saveInventorySettings() {

  const settings = {

    lowStockLimit:
      document.getElementById("lowStockLimit").value,

    expiryAlertDays:
      document.getElementById("expiryAlertDays").value,

    gst:
      document.getElementById("gstSetting").value,

    invoicePrefix:
      document.getElementById("invoicePrefix").value,

    lowStockNotification:
      document.getElementById("lowStockNotification").checked,

    expiryNotification:
      document.getElementById("expiryNotification").checked,

    dailySalesNotification:
      document.getElementById("dailySalesNotification").checked,
  };

  localStorage.setItem(
    "inventorySettings",
    JSON.stringify(settings)
  );

  alert("✅ Settings Saved Successfully");
}

// ================= LOAD SETTINGS =================

function loadSettings() {

  const settings =
    JSON.parse(
      localStorage.getItem("inventorySettings")
    );

  if (!settings) return;

  document.getElementById("lowStockLimit").value =
    settings.lowStockLimit || "";

  document.getElementById("expiryAlertDays").value =
    settings.expiryAlertDays || "";

  document.getElementById("gstSetting").value =
    settings.gst || "";

  document.getElementById("invoicePrefix").value =
    settings.invoicePrefix || "";

  document.getElementById("lowStockNotification").checked =
    settings.lowStockNotification || false;

  document.getElementById("expiryNotification").checked =
    settings.expiryNotification || false;

  document.getElementById("dailySalesNotification").checked =
    settings.dailySalesNotification || false;
}

// ================= EXPORT DATA =================

function exportData() {

  const backupData = {

    products:
      JSON.parse(localStorage.getItem("products")) || [],

    suppliers:
      JSON.parse(localStorage.getItem("suppliers")) || [],

    sales:
      JSON.parse(localStorage.getItem("sales")) || [],

    settings:
      JSON.parse(localStorage.getItem("inventorySettings")) || {}
  };

  const blob = new Blob(
    [JSON.stringify(backupData, null, 2)],
    { type: "application/json" }
  );

  const link =
    document.createElement("a");

  link.href =
    URL.createObjectURL(blob);

  link.download =
    "inventory-backup.json";

  link.click();

  alert("✅ Data Exported");
}

// ================= IMPORT DATA =================

function importData(event) {

  const file =
    event.target.files[0];

  if (!file) return;

  const reader =
    new FileReader();

  reader.onload = function (e) {

    const data =
      JSON.parse(e.target.result);

    localStorage.setItem(
      "products",
      JSON.stringify(data.products || [])
    );

    localStorage.setItem(
      "suppliers",
      JSON.stringify(data.suppliers || [])
    );

    localStorage.setItem(
      "sales",
      JSON.stringify(data.sales || [])
    );

    localStorage.setItem(
      "inventorySettings",
      JSON.stringify(data.settings || {})
    );

    alert("✅ Data Imported Successfully");

    location.reload();
  };

  reader.readAsText(file);
}

// ================= BACKUP SYSTEM =================

function backupSystem() {

  exportData();

  alert("✅ Backup Created");
}

// ================= CHANGE PASSWORD =================

function changePassword() {

  const newPassword =
    document.getElementById("newPassword").value;

  const confirmPassword =
    document.getElementById("confirmPassword").value;

  if (newPassword.length < 4) {

    alert(
      "❌ Password must be at least 4 characters"
    );

    return;
  }

  if (newPassword !== confirmPassword) {

    alert("❌ Passwords do not match");

    return;
  }

  localStorage.setItem(
    "adminPassword",
    newPassword
  );

  alert("✅ Password Updated");

  document.getElementById("newPassword").value = "";

  document.getElementById("confirmPassword").value = "";
}

// ================= AUTO LOAD SETTINGS =================

loadSettings();
// ================= DARK MODE =================

function toggleDarkMode() {

  document.body.classList.toggle("dark");

  const enabled =
    document.body.classList.contains("dark");

  localStorage.setItem(
    "darkMode",
    enabled
  );

  // Update Status
  document.getElementById("themeStatus")
    .innerText = enabled
    ? "Dark Mode"
    : "Light Mode";
}

// LOAD DARK MODE
window.addEventListener("DOMContentLoaded", () => {

  const darkMode =
    localStorage.getItem("darkMode") === "true";

  if (darkMode) {

    document.body.classList.add("dark");

    document.getElementById("darkModeToggle")
      .checked = true;

    document.getElementById("themeStatus")
      .innerText = "Dark Mode";
  }
});

// ================= THEME COLOR =================

function changeThemeColor() {

  const color =
    document.getElementById("themeColor").value;

  document.documentElement.style
    .setProperty("--theme-color", color);

  localStorage.setItem(
    "themeColor",
    color
  );
}

// LOAD THEME
window.addEventListener("DOMContentLoaded", () => {

  const savedColor =
    localStorage.getItem("themeColor");

  if (savedColor) {

    document.documentElement.style
      .setProperty("--theme-color", savedColor);

    document.getElementById("themeColor")
      .value = savedColor;
  }
});

// ================= FONT SIZE =================

function changeFontSize() {

  const size =
    document.getElementById("fontSize").value;

  document.body.style.fontSize = size;

  localStorage.setItem(
    "fontSize",
    size
  );
}

// LOAD FONT SIZE
window.addEventListener("DOMContentLoaded", () => {

  const savedSize =
    localStorage.getItem("fontSize");

  if (savedSize) {

    document.body.style.fontSize =
      savedSize;

    document.getElementById("fontSize")
      .value = savedSize;
  }
});
// ================= SAVE INVENTORY SETTINGS =================

function saveInventorySettings() {

  // GET VALUES
  const lowStockLimit =
    document.getElementById("lowStockLimit").value.trim();

  const expiryAlertDays =
    document.getElementById("expiryAlertDays").value.trim();

  const gst =
    document.getElementById("gstSetting").value.trim();

  // ================= VALIDATION =================

  // Empty Validation
  if (
    lowStockLimit === "" ||
    expiryAlertDays === "" ||
    gst === ""
  ) {

    alert("❌ Please fill all inventory settings");

    return;
  }

  // Number Validation
  if (
    Number(lowStockLimit) <= 0
  ) {

    alert("❌ Low Stock Limit must be greater than 0");

    return;
  }

  if (
    Number(expiryAlertDays) <= 0
  ) {

    alert("❌ Expiry Alert Days must be greater than 0");

    return;
  }

  // GST Validation
  if (
    Number(gst) < 0 ||
    Number(gst) > 100
  ) {

    alert("❌ GST must be between 0 and 100");

    return;
  }

  // ================= SAVE SETTINGS =================

  const inventorySettings = {

    lowStockLimit:
      Number(lowStockLimit),

    expiryAlertDays:
      Number(expiryAlertDays),

    gst:
      Number(gst)
  };

  // Save To LocalStorage
  localStorage.setItem(
    "inventorySettings",
    JSON.stringify(inventorySettings)
  );

  alert("✅ Inventory Settings Saved");
}

// ================= LOAD INVENTORY SETTINGS =================

function loadInventorySettings() {

  const savedSettings =
    JSON.parse(
      localStorage.getItem("inventorySettings")
    );

  // If No Settings
  if (!savedSettings) return;

  // Load Saved Values
  document.getElementById("lowStockLimit").value =
    savedSettings.lowStockLimit || "";

  document.getElementById("expiryAlertDays").value =
    savedSettings.expiryAlertDays || "";

  document.getElementById("gstSetting").value =
    savedSettings.gst || "";
}

// ================= AUTO LOAD =================

window.addEventListener(
  "DOMContentLoaded",
  loadInventorySettings
);
// ================= SAVE NOTIFICATION SETTINGS =================

function saveNotificationSettings() {

  const lowStock =
    document.getElementById("lowStockNotification").checked;

  const expiry =
    document.getElementById("expiryNotification").checked;

  const dailySales =
    document.getElementById("dailySalesNotification").checked;

  // VALIDATION
  if (
    !lowStock &&
    !expiry &&
    !dailySales
  ) {

    alert(
      "❌ Please select at least one notification"
    );

    return;
  }

  // SAVE SETTINGS
  const notificationSettings = {

    lowStockNotification: lowStock,

    expiryNotification: expiry,

    dailySalesNotification: dailySales
  };

  localStorage.setItem(
    "notificationSettings",
    JSON.stringify(notificationSettings)
  );

  alert("✅ Notification Settings Saved");
}
// ================= LOAD NOTIFICATION SETTINGS =================

function loadNotificationSettings() {

  const savedNotifications =
    JSON.parse(
      localStorage.getItem("notificationSettings")
    );

  // If No Settings
  if (!savedNotifications) return;

  // Load Saved States
  document.getElementById("lowStockNotification").checked =
    savedNotifications.lowStockNotification || false;

  document.getElementById("expiryNotification").checked =
    savedNotifications.expiryNotification || false;

  document.getElementById("dailySalesNotification").checked =
    savedNotifications.dailySalesNotification || false;
}

// ================= AUTO LOAD =================

window.addEventListener(
  "DOMContentLoaded",
  loadNotificationSettings
);
function toggleSidebar() {

  document.getElementById("sidebar")
    .classList.toggle("-translate-x-full");
}









// =================================================
// SEARCH BILLING PRODUCTS
// =================================================

function searchBillingProducts(){

const input=

document.getElementById(
"billingSearch"
);

const search=

input.value
.toLowerCase()
.trim();

const box=

document.getElementById(
"billingSuggestions"
);

if(!box)return;

box.innerHTML="";

if(search===""){

box.classList.add(
"hidden"
);

return;

}

// EXACT SKU CHECK

const skuProduct=

products.find(

product=>

String(product.sku)
.toLowerCase()

===

search

);

if(skuProduct){

if(skuProduct.quantity<=0){

alert(
"Out Of Stock"
);

return;

}

addToCart(
skuProduct.sku
);

input.value="";

box.classList.add(
"hidden"
);

return;

}

// PRODUCT SEARCH

const filtered=

products.filter(

product=>

product.name
.toLowerCase()
.includes(search)

||

String(product.sku)
.toLowerCase()
.includes(search)

);

if(filtered.length===0){

box.classList.add(
"hidden"
);

return;

}

box.classList.remove(
"hidden"
);

filtered.forEach(product=>{

box.innerHTML+=`

<div

onclick=

"selectBillingProduct(

'${product.sku}'

)"

class="

p-3
cursor-pointer
hover:bg-blue-50
border-b
last:border-none
transition
duration-200
flex
justify-between
items-center

"

>

<span>

${product.name}

</span>

<span
class="text-gray-400 text-sm"
>

${product.sku}

</span>

</div>

`;

});

}



// =================================================
// SELECT PRODUCT
// =================================================

function selectBillingProduct(sku){

const product=

products.find(

p=>

String(p.sku)

===

String(sku)

);

if(!product)
return;

if(product.quantity<=0){

alert(
"Out Of Stock"
);

return;

}

addToCart(
sku
);

document
.getElementById(
"billingSearch"
)

.value="";

document
.getElementById(
"billingSuggestions"
)

.classList.add(
"hidden"
);

}
// =================================================
// BARCODE SCAN
// =================================================

function scanBarcode(){

const input=
document.getElementById(
"barcodeInput"
);

if(!input)
return;

const barcode=
input.value
.replace(/\s/g,"")
.trim();

if(barcode==="")
return;

console.log(
"Scanned Barcode:",
barcode
);

const product=
products.find(

p=>

String(
p.barcode
)

.replace(/\s/g,"")
.trim()

===

barcode

);

console.log(
"Found Product:",
product
);

if(!product){

alert(
"Product Not Found"
);

input.value="";
return;

}

if(product.quantity<=0){

alert(
"Out Of Stock"
);

input.value="";
return;

}

beep.currentTime=0;

beep.play();

addToCart(
product.sku
);

input.value="";

input.focus();

}
// =================================================
// ADD TO CART
// =================================================

function addToCart(sku){

const product=

products.find(

p=>String(p.sku)===String(sku)

);

if(!product)return;

const existing=

cart.find(

item=>item.sku===product.sku

);

if(existing){

if(

existing.qty>=product.quantity

){

alert("No Stock");

return;

}

existing.qty++;

}

else{

if(product.quantity<=0){

alert("Out Of Stock");

return;

}

cart.push({

...product,

qty:1

});

}

saveCart();

renderCart();

}
//Increase Qty (From Cart)=====================//

function increaseQty(sku){

const cartItem=

cart.find(

item=>

String(item.sku)

===

String(sku)

);

const product=

products.find(

p=>

String(p.sku)

===

String(sku)

);

if(

!cartItem||

!product

)return;

if(

cartItem.qty>=

product.quantity

){

alert("No Stock");

return;

}

cartItem.qty++;

saveCart();

renderCart();

}
// Decrease Qty (From Cart)=====================//

function decreaseQty(sku){

const cartItem=

cart.find(

item=>

String(item.sku)

===

String(sku)

);

if(!cartItem)
return;

cartItem.qty--;

if(cartItem.qty<=0){

cart=

cart.filter(

item=>

String(item.sku)

!==

String(sku)

);

}

saveCart();

renderCart();

}

// =================================================
// SAVE CART
// =================================================

function saveCart(){

localStorage.setItem(

"cart",

JSON.stringify(
cart
)

);

}

// =================================================
// CHANGE QTY
// =================================================

function changeQty(

index,

value

){

const item=

cart[index];

if(!item)
return;

if(

value>0

&&

item.qty>=

item.quantity

){

alert(
"Stock Limit"
);

return;

}

item.qty+=value;

if(item.qty<=0){

cart.splice(

index,

1

);

}

saveCart();

renderCart();

}

// =================================================
// REMOVE ITEM
// =================================================

function removeCart(index){

cart.splice(

index,

1

);

saveCart();

renderCart();

}

// =================================================
// APPLY COUPON
// =================================================

function applyCoupon(){

customerCoupons=

JSON.parse(

localStorage.getItem(
"customerCoupons"
)

)||[];

const code=

document
.getElementById(
"coupon"
)

.value

.trim()

.toUpperCase();

const coupon=

customerCoupons.find(

c=>

c.code
.toUpperCase()

===

code

);

if(!coupon){

alert(
"Invalid Coupon"
);

couponDiscount=0;

renderCart();

return;

}

couponDiscount=

Number(
coupon.discount
);

alert(

coupon.code+

" Applied"

);

renderCart();

}
// =================================================
// RENDER CART
// =================================================

function renderCart(){

const container=

document.getElementById(
"cartItems"
);

if(!container)
return;

container.innerHTML="";

let subtotal=0;

let gstTotal=0;


/* EMPTY CART */

if(cart.length===0){

container.innerHTML=`

<tr>

<td
colspan="6"
class="text-center p-4 text-gray-500"
>

Cart Empty

</td>

</tr>

`;

document.getElementById(
"subTotal"
).innerText="₹0.00";

document.getElementById(
"gstAmount"
).innerText="₹0.00";

document.getElementById(
"grandTotal"
).innerText="₹0.00";

const couponBox=

document.getElementById(
"couponDiscountValue"
);

if(couponBox){

couponBox.innerText=
"₹0.00";

}

saveCart();

return;

}


/* CART ITEMS */

cart.forEach(

(item,index)=>{

const amount=

item.price*
item.qty;

const gst=

(
amount*
(item.gst||0)
)
/100;

subtotal+=amount;

gstTotal+=gst;

container.innerHTML+=`

<tr>

<td class="p-3">

${item.name}

</td>

<td>

₹${item.price}

</td>

<td>

<div
class="flex justify-center gap-2"
>

<button

onclick=

"changeQty(

${index},

-1

)"

class=

"bg-gray-200 px-3 rounded"

>

-

</button>

<span>

${item.qty}

</span>

<button

onclick=

"changeQty(

${index},

1

)"

class=

"bg-gray-200 px-3 rounded"

>

+

</button>

</div>

</td>

<td>

${item.gst||0}%

</td>

<td>

₹${amount.toFixed(2)}

</td>

<td>

<button

onclick=

"removeCart(

${index}

)"

class=

"text-red-500"

>

Remove

</button>

</td>

</tr>

`;

}

);


/* MANUAL DISCOUNT */

const discount=

Number(

document.getElementById(
"discount"
)?.value

)||0;

const discountAmount=

subtotal*
discount/
100;


/* COUPON */

const couponAmount=

subtotal*
couponDiscount/
100;


/* FINAL TOTAL */

const total=

subtotal+

gstTotal-

discountAmount-

couponAmount;


/* UPDATE UI */

document.getElementById(
"subTotal"
).innerText=

"₹"+

subtotal.toFixed(2);

document.getElementById(
"gstAmount"
).innerText=

"₹"+

gstTotal.toFixed(2);


const couponBox=

document.getElementById(
"couponDiscountValue"
);

if(couponBox){

couponBox.innerText=

"₹"+

couponAmount.toFixed(2);

}


document.getElementById(
"grandTotal"
).innerText=

"₹"+

Math.max(
0,
total
).toFixed(2);

saveCart();

}

// =================================================
// CLEAR CART
// =================================================

function clearCart(){

cart=[];

saveCart();

renderCart();


/* CUSTOMER */

const customerName=

document.getElementById(
"customerName"
);

const customerPhone=

document.getElementById(
"customerPhone"
);

const customerEmail=

document.getElementById(
"customerEmail"
);


if(customerName){

customerName.value="";

customerName.dispatchEvent(
new Event("input")
);

}

if(customerPhone){

customerPhone.value="";

customerPhone.dispatchEvent(
new Event("input")
);

}

if(customerEmail){

customerEmail.value="";

customerEmail.dispatchEvent(
new Event("input")
);

}


/* PAYMENT */

document.getElementById(
"paymentMethod"
).selectedIndex=0;

document.getElementById(
"paymentStatus"
).selectedIndex=0;


/* DISCOUNT */

document.getElementById(
"discount"
).value=0;

couponDiscount=0;


const coupon=

document.getElementById(
"coupon"
);

if(coupon){

coupon.value="";

}


/* TOTAL */

document.getElementById(
"subTotal"
).innerText="₹0.00";

document.getElementById(
"gstAmount"
).innerText="₹0.00";

document.getElementById(
"grandTotal"
).innerText="₹0.00";


/* FORCE REMOVE AUTOFILL */

setTimeout(()=>{

customerName.value="";

customerPhone.value="";

customerEmail.value="";

},50);


alert(
"Cart Cleared"
);

}
// =================================================
// GENERATE BILL
// =================================================

function generateInvoice(){

if(cart.length===0){

alert(
"Cart Empty"
);

return;

}

const customer=

document.getElementById(
"customerName"
)

.value

.trim();

const phone=

document.getElementById(
"customerPhone"
)

.value

.trim();

if(customer.length<3){

alert(
"Customer Invalid"
);

return;

}

if(

!/^[0-9]{10}$/

.test(phone)

){

alert(
"Phone Invalid"
);

return;

}


/* REDUCE STOCK */

cart.forEach(item=>{

const index=

products.findIndex(

p=>

String(p.sku)===

String(item.sku)

);

if(index!==-1){

products[index].quantity=

Math.max(

0,

Number(
products[index].quantity
)

-

Number(
item.qty
)

);

products[index].status=

getStockStatus(

products[index].quantity,

products[index].expiry

);

}

});


/* SAVE PRODUCT STOCK */

localStorage.setItem(

"products",

JSON.stringify(
products)

);


/* REFRESH PRODUCTS */

products=

JSON.parse(

localStorage.getItem(
"products"
)

)||[];


/* PRINT BILL */

window.print();


/* CLEAR CART AFTER PRINT */

cart=[];

saveCart();

renderCart();


/* RESET FORM */

document.getElementById(
"customerName"
).value="";

document.getElementById(
"customerPhone"
).value="";

document.getElementById(
"discount"
).value=0;


/* REFRESH UI */

renderProducts();

updateDashboard();

updateNotifications();

loadInvoices();

saveToLocal();


alert(
"Bill Generated"
);

}


// ======================================
// GENERATE CUSTOMER BILL
// ======================================

function generateInvoice(){

if(cart.length===0){

alert("Cart Empty");

return;

}

const customer=
document.getElementById(
"customerName"
)
.value.trim();

const phone=
document.getElementById(
"customerPhone"
)
.value.trim();

if(customer.length<3){

alert("Customer Invalid");

return;

}

if(!/^[0-9]{10}$/.test(phone)){

alert("Phone Invalid");

return;

}

let subtotal=0;

let gstTotal=0;

let rows="";

cart.forEach(item=>{

const amount=
item.price*item.qty;

const gst=
amount*
(item.gst||0)
/100;

subtotal+=amount;

gstTotal+=gst;

rows+=`

<tr>

<td>${item.name}</td>

<td>${item.qty}</td>

<td>₹${item.price}</td>

<td>${item.gst||0}%</td>

<td>₹${(amount+gst).toFixed(2)}</td>

</tr>

`;

});

const grandTotal=
subtotal+gstTotal;

const bill=
window.open(
"",
"",
"width=800,height=700"
);

bill.document.write(`

<html>

<head>

<title>Customer Bill</title>

<style>

body{

font-family:Arial;

padding:20px;

}

h2{

text-align:center;

}

table{

width:100%;

border-collapse:collapse;

margin-top:15px;

}

th,td{

border:1px solid black;

padding:8px;

text-align:center;

}

.total{

text-align:right;

font-size:18px;

font-weight:bold;

margin-top:10px;

}

</style>

</head>

<body>

<h2>

STOCKZEN SMART INVENTORY

</h2>

<p>

Date :
${new Date()
.toLocaleDateString()}

</p>

<p>

Time :
${new Date()
.toLocaleTimeString()}

</p>

<p>

Customer :
${customer}

</p>

<p>

Phone :
${phone}

</p>

<table>

<tr>

<th>Product</th>

<th>Qty</th>

<th>Price</th>

<th>GST</th>

<th>Total</th>

</tr>

${rows}

</table>

<div class="total">

Subtotal :
₹${subtotal.toFixed(2)}

</div>

<div class="total">

GST :
₹${gstTotal.toFixed(2)}

</div>

<div class="total">

Grand Total :
₹${grandTotal.toFixed(2)}

</div>

<center>

Thank You 😊

<br>

Visit Again

</center>

</body>

</html>

`);

bill.document.close();

bill.print();


// REDUCE STOCK

cart.forEach(item=>{

const index=
products.findIndex(
p=>
String(p.sku)===
String(item.sku)
);

if(index!==-1){

products[index].quantity=

Math.max(
0,
Number(products[index].quantity)
-
Number(item.qty)
);

products[index].status=

getStockStatus(
products[index].quantity,
products[index].expiry
);

}

});

localStorage.setItem(
"products",
JSON.stringify(products)
);

products=
JSON.parse(
localStorage.getItem("products")
)||[];

saveToLocal();

cart=[];

saveCart();

renderCart();

renderProducts();

updateDashboard();

updateNotifications();

alert("Bill Generated");

}



// ======================================
// SAVE INVOICE TABLE
// ======================================

function saveInvoiceRecord(){

if(cart.length===0){

alert("Cart Empty");

return;

}

const invoice={

invoiceNo:
generateInvoiceNumber(),

customer:
document.getElementById(
"customerName"
).value||
"Walk In",

phone:
document.getElementById(
"customerPhone"
).value,

payment:
document.getElementById(
"paymentMethod"
).value,

date:

new Date()

.toLocaleString(
"en-IN"
),

total:
document.getElementById(
"grandTotal"
).innerText,

items:[...cart]

};

salesHistory.unshift(
invoice
);

localStorage.setItem(

"salesHistory",

JSON.stringify(
salesHistory
)

);

loadInvoices();

alert(
"Invoice Saved"
);

}
// =================================================
// CALCULATE BALANCE
// =================================================

function calculateBalance(){

const total=

Number(

document.getElementById(
"grandTotal"
)

.innerText

.replace(
"₹",
""

)

)||0;

const cash=

Number(

document.getElementById(
"cashReceived"
)?.value

)||0;

const balance=

cash-total;

document.getElementById(
"balance"
).value=

balance>=0

?

"₹"+balance.toFixed(2)

:

"Insufficient";

}


// =================================================
// LOAD INVOICES
// =================================================

function loadInvoices(){

const table=

document.getElementById(
"invoiceTable"
);

if(!table)
return;

table.innerHTML="";

if(salesHistory.length===0){

table.innerHTML=`

<tr>

<td
colspan="7"
class="p-4 text-gray-500"
>

No Invoice Found

</td>

</tr>

`;

return;

}

salesHistory.forEach(

(invoice,index)=>{

table.innerHTML+=`

<tr
class="border-b hover:bg-gray-50"
>

<td>

${invoice.invoiceNo}

</td>

<td>

${invoice.date}

</td>

<td>

${invoice.customer}

</td>

<td>

${invoice.phone}

</td>

<td>

${invoice.payment}

</td>

<td
class="font-bold text-green-600"
>

${invoice.total}

</td>

<td>

<div
class="flex justify-center gap-2"
>

<button

onclick="viewInvoice(${index})"

class="

bg-blue-600
text-white
px-3
py-1
rounded

"

>

View

</button>

<button

onclick="deleteInvoice(${index})"

class="

bg-red-600
text-white
px-3
py-1
rounded

"

>

Delete

</button>

</div>

</td>

</tr>

`;

}

);

}

// =================================================
// VIEW INVOICE
// =================================================

function viewInvoice(index){

const invoice=

salesHistory[index];

if(!invoice)
return;

let items="";

invoice.items?.forEach(item=>{

items+=`

<tr>

<td>

${item.name}

</td>

<td>

${item.qty}

</td>

<td>

₹${item.price}

</td>

<td>

${item.gst}%

</td>

<td>

₹${item.qty*item.price}

</td>

</tr>

`;

});

const win=

window.open(

"",

"Invoice",

"width=800,height=700"

);

win.document.write(`

<html>

<head>

<title>

${invoice.invoiceNo}

</title>

<style>

body{

font-family:Arial;

padding:20px;

}

h2{

text-align:center;

color:#2563eb;

}

.info{

margin-bottom:15px;

}

table{

width:100%;

border-collapse:collapse;

margin-top:20px;

}

th,td{

border:1px solid #ddd;

padding:10px;

text-align:center;

}

th{

background:#2563eb;

color:white;

}

.total{

margin-top:20px;

font-size:22px;

font-weight:bold;

color:green;

}

.footer{

text-align:center;

margin-top:25px;

font-weight:bold;

}

.printBtn{

background:#16a34a;

color:white;

padding:10px 20px;

border:none;

border-radius:8px;

cursor:pointer;

margin-top:20px;

font-size:16px;

}

@media print{

.printBtn{

display:none;

}

}

</style>

</head>

<body>

<h2>

Invoice Details

</h2>

<div class="info">

<p>

Invoice :

${invoice.invoiceNo}

</p>

<p>

Date :

${invoice.date}

</p>

<p>

Customer :

${invoice.customer}

</p>

<p>

Phone :

${invoice.phone}

</p>

<p>

Payment :

${invoice.payment}

</p>

</div>

<table>

<tr>

<th>

Product

</th>

<th>

Qty

</th>

<th>

Price

</th>

<th>

GST

</th>

<th>

Total

</th>

</tr>

${items}

</table>

<div class="total">

Grand Total :

${invoice.total}

</div>

<div class="footer">

Thank You For Shopping ❤️

</div>

<center>

<button

class="printBtn"

onclick="window.print()"

>

🖨 Print Invoice

</button>

</center>

</body>

</html>

`);

win.document.close();

}

// =================================================
// DELETE INVOICE
// =================================================

function deleteInvoice(index){

const ok=

confirm(
"Delete Invoice?"
);

if(!ok)
return;

salesHistory.splice(

index,

1

);

localStorage.setItem(

"salesHistory",

JSON.stringify(
salesHistory)

);

loadInvoices();

alert(
"Invoice Deleted"
);

}

// =================================================
// SEARCH INVOICES
// =================================================

function searchInvoices(){

const search=

document
.getElementById(
"invoiceSearch"
)
.value
.toLowerCase()
.trim();

const table=

document.getElementById(
"invoiceTable"
);

if(!table)
return;

table.innerHTML="";

const filtered=

salesHistory.filter(

invoice=>

invoice.customer
?.toLowerCase()
.includes(search)

||

invoice.invoiceNo
?.toLowerCase()
.includes(search)

||

String(
invoice.phone||""
)
.toLowerCase()
.includes(search)

);

if(filtered.length===0){

table.innerHTML=`

<tr>

<td
colspan="7"
class="p-5"
>

No Invoice Found

</td>

</tr>

`;

return;

}

filtered.forEach(

(invoice,index)=>{

table.innerHTML+=`

<tr
class="
border-b
hover:bg-gray-50
"
>

<td>

${invoice.invoiceNo}

</td>

<td>

${invoice.date}

</td>

<td>

${invoice.customer}

</td>

<td>

${invoice.phone}

</td>

<td>

${invoice.payment}

</td>

<td>

${invoice.total}

</td>

<td>

<button

onclick=

"viewInvoice(${index})"

class=

"bg-blue-500 text-white px-3 py-1 rounded"

>

View

</button>

<button

onclick=

"deleteInvoice(${index})"

class=

"bg-red-500 text-white px-3 py-1 rounded ml-2"

>

Delete

</button>

</td>

</tr>

`;

}

);

}


// =================================================
// LOAD BILLING
// =================================================

window.addEventListener(

"DOMContentLoaded",

()=>{

renderCart();

loadInvoices();

searchBillingProducts();

}

);




// ================= CAMERA BARCODE SCAN =================

function startScanner(){

const reader=
document.getElementById("reader");

if(!reader){

alert("Reader Missing");

return;

}

reader.innerHTML="";

try{

Quagga.stop();

}catch(e){

console.log(
"Scanner not running"
);

}

Quagga.init({

inputStream:{

name:"Live",

type:"LiveStream",

target:reader,

constraints:{

width:1280,

height:720,

facingMode:"environment"

}

},

locator:{

patchSize:"large",

halfSample:false

},

decoder:{

readers:[

"code_128_reader",

"ean_reader",

"ean_8_reader",

"upc_reader",

"upc_e_reader",

"code_39_reader",

"codabar_reader"

]

},

frequency:10,

locate:true

},

function(err){

if(err){

console.log(err);

alert("Camera Error");

return;

}

Quagga.start();

console.log("Camera Started");

}

);

Quagga.offDetected();

Quagga.onDetected(

function(result){

const barcode=

String(
result.codeResult.code
)

.replace(/\s/g,"")

.trim();

console.log(
"Detected Barcode:",
barcode
);

const product=

products.find(

p=>

String(
p.barcode
)

.replace(/\s/g,"")

.trim()

===

barcode

);

if(product){

beep.currentTime=0;

beep.play();
let scans=

parseInt(
localStorage.getItem(
"barcodeScans"
)
)||0;

scans++;

localStorage.setItem(
"barcodeScans",
scans
);

addToCart(
product.sku
);

alert(
product.name+
" Added To Cart"
);

try{

Quagga.stop();

}catch(e){}

reader.innerHTML="";

}
else{

alert(
"Product Not Found"
);

}

}

);

}

// ================= ANALYTICS =================

let weeklyChart;
let revenueChart;
let profitRevenueChart;


// SAFE DATE

function getSafeDate(dateValue){

if(!dateValue)
return new Date();

let date=new Date(dateValue);

if(!isNaN(date))
return date;

if(typeof dateValue==="string"){

const parts=

dateValue.match(/(\d+)/g);

if(parts?.length>=3){

date=

new Date(
parts[2],
parts[1]-1,
parts[0]
);

if(!isNaN(date))
return date;

}

}

return new Date();

}


// GET AMOUNT

function getAmount(sale){

const amount=

sale.total||

sale.grandTotal||

sale.invoiceTotal||

sale.finalTotal||

0;

return Number(

String(amount)

.replace(/₹/g,"")

.replace(/,/g,"")

.trim()

)||0;

}

// HELPERS

function setText(id,value){

const el=

document.getElementById(id);

if(el)
el.innerText=value;

}


function setHTML(id,value){

const el=

document.getElementById(id);

if(el)
el.innerHTML=value;

}



// MAIN LOAD

function loadAnalytics(){

const products=

JSON.parse(
localStorage.getItem(
"products"
)
)||[];

const sales=

JSON.parse(
localStorage.getItem(
"salesHistory"
)
)||[];

const scans=

parseInt(
localStorage.getItem(
"barcodeScans"
)
)||0;


// Revenue

const revenue=

sales.reduce(

(sum,sale)=>

sum+

getAmount(sale),

0

);


// Profit

const PROFIT_PERCENT=20;

const profit=

revenue*

(
PROFIT_PERCENT/100
);


// KPI

setText(
"analyticsRevenue",
"₹"+revenue.toFixed(2)
);

setText(
"analyticsProfit",
"₹"+profit.toFixed(2)
);

setText(
"analyticsInvoices",
sales.length
);

setText(
"analyticsScans",
scans
);


// Average Bill

const avgBill=

sales.length

?

(
revenue/
sales.length
).toFixed(2)

:

0;


setText(
"avgBill",
"₹"+avgBill
);


// Today Sales

const today=

new Date()
.toDateString();

const todaySales=

sales.filter(

sale=>

getSafeDate(
sale.date
)

.toDateString()

===today

)

.reduce(

(sum,sale)=>

sum+

getAmount(sale),

0

);

setText(
"todaySales",
"₹"+todaySales
);


// Stock Value

const stockValue=

products.reduce(

(sum,item)=>

sum+

(

(item.price||0)

*

(item.quantity||0)

),

0

);

setText(
"stockValue",
"₹"+stockValue
);


// Growth

const growth=

sales.length

?

(
revenue/
sales.length/
100
)

.toFixed(1)

:

0;

setText(
"growthPercent",
growth+"%"
);


// Low Stock

const low=

products.filter(

item=>

(item.quantity||0)<=5

);

setHTML(

"analyticsLowStock",

low.length

?

low.map(

item=>

`<p>

${item.name}

-

${item.quantity}

Left

</p>`

).join("")

:

"No Low Stock"

);


// Top Selling

let sold={};

sales.forEach(

sale=>{

sale.items?.forEach(

item=>{

sold[item.name]=

(
sold[item.name]||0
)

+

(
item.qty||0
);

}

);

}

);

setHTML(

"analyticsTop",

Object.entries(sold)

.sort(

(a,b)=>

b[1]-a[1]

)

.slice(0,5)

.map(

item=>

`<p>

${item[0]}

-

${item[1]}

Sold

</p>`

)

.join("")

);


// Inventory

setHTML(

"inventoryMove",

products.map(

item=>

`

<p>

${item.name}

(${item.quantity})

</p>

<progress

value=

"${item.quantity}"

max="100">

</progress>

`

).join("")

);


// Payment

const payment={};

sales.forEach(

sale=>{

const method=

sale.payment||

"Cash";

payment[method]=

(
payment[method]||0
)

+

getAmount(sale);

}

);

setHTML(

"paymentAnalytics",

Object.entries(payment)

.map(

item=>

`<p>

${item[0]}

:

₹${item[1]}

</p>`

)

.join("")

);


// Customer

setHTML(

"customerAnalytics",

`

<p>

Customers :

${sales.length}

</p>

<p>

Average Bill :

₹${avgBill}

</p>

`

);


// Prediction

setHTML(

"predictionBox",

products.map(

item=>{

const days=

Math.ceil(

(item.quantity||0)

/5

);

return`

<p>

${item.name}

→

${days}

Days Left

</p>

`;

}

).join("")

);


// VALID SALES

const validSales=

sales.filter(

sale=>

getAmount(
sale
)>0

);

console.log(
"Sales Data:",
sales
);

console.log(
"Valid Sales:",
validSales
);

console.log(
"Revenue:",

validSales.reduce(

(sum,sale)=>

sum+

getAmount(
sale),

0

)

);


// LOAD CHARTS

drawWeeklyChart(
validSales
);

drawRevenueChart(
validSales
);

loadProfitRevenueChart();

}



// WEEKLY CHART

function drawWeeklyChart(sales){

const weekly={

Sun:0,
Mon:0,
Tue:0,
Wed:0,
Thu:0,
Fri:0,
Sat:0

};

sales.forEach(

sale=>{

const date=

getSafeDate(
sale.date
);

weekly[
["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]
[date.getDay()]
]

+=

getAmount(
sale
);

}

);

if(weeklyChart)
weeklyChart.destroy();

weeklyChart=

new Chart(

document
.getElementById(
"weeklyChart"
)
.getContext("2d"),

{

type:"bar",

data:{

labels:

Object.keys(
weekly
),

datasets:[{

label:
"Weekly Sales",

data:

Object.values(
weekly
),

backgroundColor:
"#10B981"

}]

}

}

);

}



// REVENUE CHART

function drawRevenueChart(sales){

const revenue={};

sales.forEach(

sale=>{

const month=

getSafeDate(
sale.date
)

.toLocaleString(

"default",

{
month:"short"
}

);

revenue[month]=

(
revenue[month]||0
)

+

getAmount(
sale
);

}

);

if(revenueChart)
revenueChart.destroy();

revenueChart=

new Chart(

document
.getElementById(
"revenueChart"
)
.getContext("2d"),

{

type:"line",

data:{

labels:

Object.keys(
revenue
),

datasets:[{

label:"Revenue",

data:

Object.values(
revenue
),

borderColor:"#F59E0B",

backgroundColor:

"rgba(245,158,11,.2)",

fill:true,

tension:0.4

}]

}

}

);

}



// PROFIT VS REVENUE

function loadProfitRevenueChart(){

const sales=

JSON.parse(
localStorage.getItem(
"salesHistory"
)
)||[];

const revenueMap={};

const profitMap={};

sales.forEach(sale=>{

const date=

getSafeDate(
sale.date
).toLocaleDateString();

if(!revenueMap[date]){

revenueMap[date]=0;
profitMap[date]=0;

}

const amount=

getAmount(
sale
);

revenueMap[date]+=amount;

profitMap[date]+=

amount*0.20;

});


const labels=

Object.keys(
revenueMap
);

const revenueData=

Object.values(
revenueMap
);

const profitData=

Object.values(
profitMap
);

const canvas=

document.getElementById(
"profitRevenueChart"
);

if(!canvas)
return;

if(
profitRevenueChart
){

profitRevenueChart.destroy();

}

profitRevenueChart=

new Chart(

canvas.getContext("2d"),

{

type:"line",

data:{

labels,

datasets:[

{

label:"Revenue",

data:revenueData,

borderColor:"#22c55e",

backgroundColor:"rgba(34,197,94,0.15)",

fill:true,

borderWidth:4,

tension:0.4,

pointRadius:5,

pointHoverRadius:7

},

{

label:"Profit",

data:profitData,

borderColor:"#2563eb",

backgroundColor:"rgba(37,99,235,0.15)",

fill:true,

borderWidth:4,

tension:0.4,

pointRadius:5,

pointHoverRadius:7


}

]

},

options:{

responsive:true,

maintainAspectRatio:false,

plugins:{

legend:{

position:"top"

}

},

elements:{

line:{

tension:0.4,

borderWidth:4

},

point:{

radius:5,

hoverRadius:7

}

},

scales:{

x:{

grid:{

display:false

}

},

y:{

beginAtZero:true,

ticks:{

callback:function(value){

return "₹"+value;

}

}

}

}

}



}

);

}






// ================= LOAD CUSTOMERS =================
function loadCustomers(){

const sales=

JSON.parse(
localStorage.getItem(
"salesHistory"
)
)||[];

const table=

document.getElementById(
"customerTable"
);

if(!table)
return;

table.innerHTML="";

const customers={};

let totalSales=0;

sales.forEach(sale=>{

const name=

sale.customer||
"Walk In";

if(!customers[name]){

customers[name]={

phone:
sale.phone||"-",

spent:0,

visits:0,

reward:0,

last:
sale.date||"-"

};

}

const amount=

Number(

String(
sale.total||0
)

.replace("₹","")

.replace(",","")

.trim()

)||0;

customers[name].spent+=amount;

customers[name].visits++;

customers[name].reward+=

Math.floor(
amount/100
);

customers[name].last=

new Date(

sale.date

).toLocaleString();

totalSales+=amount;

});

Object.entries(customers)

.forEach(([name,data])=>{

table.innerHTML+=`

<tr>

<td>${name}</td>

<td>${data.phone}</td>

<td>₹${data.spent}</td>

<td>${data.visits}</td>

<td>${data.reward} Pts</td>

<td>${data.last}</td>

<td>

<button>

Redeem

</button>

</td>

</tr>

`;

});

document.getElementById(
"customerCount"
).innerText=

Object.keys(customers).length;

document.getElementById(
"customerSales"
).innerText=

"₹"+

totalSales.toFixed(2);

document.getElementById(
"rewardUsers"
).innerText=

Object.keys(customers).length;

document.getElementById(
"loyalCustomers"
).innerText=

Object.values(customers)

.filter(c=>c.visits>=5)

.length;

}


// REDEEM REWARD
function redeemReward(name){

const sales=

JSON.parse(

localStorage.getItem(
"salesHistory"
)

)||[];

const customer=

sales.filter(

sale=>

sale.customer===name

);

let reward=0;

customer.forEach(sale=>{

let amount=0;

sale.items?.forEach(item=>{

amount+=

Number(
item.price||0
)

*

Number(
item.qty||0
);

});

reward+=

Math.floor(
amount/100
);

});

if(reward<100){

alert(

"Minimum 100 Reward Points Required"

);

return;

}

customerCoupons.push({

code:"POINT100",

discount:10,

minimum:0,

expiry:"",

status:"Active"

});

localStorage.setItem(

"customerCoupons",

JSON.stringify(
customerCoupons
)

);

alert(

"POINT100 Coupon Created"

);

loadCustomerCoupons();

}

// SEARCH CUSTOMERS
function searchCustomer(){

const search=

document
.getElementById(
"customerSearch"
)
.value
.toLowerCase()
.trim();

const rows=

document
.querySelectorAll(
"#customerTable tr"
);

rows.forEach(row=>{

const cols=

row.querySelectorAll(
"td"
);

if(cols.length===0)
return;

const customer=

cols[0]
?.innerText
.toLowerCase()

|| "";

const phone=

cols[1]
?.innerText
.toLowerCase()

|| "";

const match=

customer.includes(search)

||

phone.includes(search);

row.style.display=

match

? ""

: "none";

});

}

// CREATE COUPON
function createCustomerCoupon(){

const code=

document
.getElementById(
"couponCode"
)
.value
.trim();

const discount=

Number(

document
.getElementById(
"couponDiscount"
)
.value

);

const minimum=

Number(

document
.getElementById(
"couponMin"
)?.value

||0

);

const expiry=

document
.getElementById(
"couponExpiry"
)?.value

||"";

if(

!code||

discount<=0

){

alert(
"Enter Coupon Details"
);

return;

}

customerCoupons.push({

code,

discount,

minimum,

expiry,

status:

"Active",

created:

new Date()

.toISOString()

});

localStorage.setItem(

"customerCoupons",

JSON.stringify(
customerCoupons
)

);

document
.getElementById(
"couponCode"
)
.value="";

document
.getElementById(
"couponDiscount"
)
.value="";

if(

document
.getElementById(
"couponMin"
)

){

document
.getElementById(
"couponMin"
)
.value="";

}

if(

document
.getElementById(
"couponExpiry"
)

){

document
.getElementById(
"couponExpiry"
)
.value="";

}

loadCustomerCoupons();

alert(
"Coupon Created"
);

}

// LOAD CUSTOMER COUPONS
function loadCustomerCoupons(){

const body=

document
.getElementById(
"customerCouponTable"
);

if(!body)
return;

body.innerHTML="";

customerCoupons.forEach(c=>{

const expired=

c.expiry&&

new Date(
c.expiry
)

<

new Date();

body.innerHTML+=`

<tr
class="border-b text-center"
>

<td class="p-2">

${c.code}

</td>

<td class="p-2">

${c.discount}%

</td>

<td class="p-2">

₹${c.minimum||0}

</td>

<td class="p-2">

${c.expiry||"-"}

</td>

<td class="p-2">

${expired?

"Expired":

"Active"}

</td>

<td class="p-2">

<button

onclick=

"deleteCoupon(

'${c.code}'

)"

class=

"bg-red-500 text-white px-3 py-1 rounded"

>

Delete

</button>

</td>

</tr>

`;

});

}

// DELETE COUPON
function deleteCoupon(code){

customerCoupons=

customerCoupons.filter(

c=>

c.code!==code

);

localStorage.setItem(

"customerCoupons",

JSON.stringify(
customerCoupons
)

);

loadCustomerCoupons();

}


// EXPORT CUSTOMER DATA TO CSV
function exportCustomerCSV(){

const table=
document.getElementById(
"customerTable"
);

if(!table){

alert(
"No Customer Data"
);

return;

}

const rows=
table.querySelectorAll(
"tr"
);

let csv=[];

csv.push([

"Customer",
"Phone",
"Total Purchase",
"Visits",
"Reward",
"Last Visit"

]);

rows.forEach(row=>{

const cols=
row.querySelectorAll("td");

if(cols.length>=6){

const customer=

cols[0]
.innerText
.trim()
.replace(/\n/g," ");

const phone=

"'"+

cols[1]
.innerText
.trim();

const total=

cols[2]
.innerText
.trim()
.replace("₹","Rs ");

const visits=

cols[3]
.innerText
.trim();

const reward=

cols[4]
.innerText
.trim();

let lastVisit=

cols[5]
.innerText
.trim();

if(
lastVisit==="Invalid Date"
){

lastVisit="-";

}

csv.push([

customer,
phone,
total,
visits,
reward,
lastVisit

]);

}

});

const content=

"\uFEFF"+

csv.map(

row=>

row.map(

cell=>

`"${cell}"`

).join(",")

).join("\n");

const blob=

new Blob(

[content],

{

type:

"text/csv;charset=utf-8;"

}

);

const link=

document.createElement(
"a"
);

link.href=

URL.createObjectURL(
blob
);

link.download=

"Customers.csv";

link.click();

}


// EXPORT PDF OPTIONS

function openPDFOptions(){

document
.getElementById(
"pdfOptions"
)
.classList
.remove(
"hidden"
);

}

function closePDFOptions(){

document
.getElementById(
"pdfOptions"
)
.classList
.add(
"hidden"
);

}

function exportSelectedPDF(id){

const report=

document
.getElementById(id);

if(!report){

alert(
"Section Missing"
);

return;

}

const old=

document.body.innerHTML;

document.body.innerHTML=

`

<html>

<head>

<title>

Report

</title>

</head>

<body>

${report.innerHTML}

</body>

</html>

`;

window.print();

document.body.innerHTML=

old;

location.reload();

}


//Print Bill==================
function printBill(){

if(cart.length===0){

alert(
"Cart Empty"
);

return;

}

saveInvoiceRecord();

generateInvoice();

}