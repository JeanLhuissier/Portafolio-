// Variable global para almacenar todos los productos cargados de la API
let allProducts = [];
// Variable global para almacenar los productos en el carrito
let cart = [];

// Clase Producto: Define la estructura y comportamiento de cada producto
class Producto {
  /**
   * Constructor para crear una nueva instancia de Producto.
   * @param {number} id - Identificador único del producto.
   * @param {string} nombre - Nombre del producto.
   * @param {number} precio - Precio del producto.
   * @param {string} categoria - Categoría a la que pertenece el producto.
   * @param {string} descripcion - Breve descripción del producto.
   * @param {string} imagen - URL de la imagen del producto.
   */
  constructor(id, nombre, precio, categoria, descripcion, imagen) {
    this.id = id;
    this.nombre = nombre;
    this.precio = precio;
    this.categoria = categoria;
    this.descripcion = descripcion;
    this.imagen = imagen;
  }

  /**
   * Método para generar una cadena de texto con la información legible del producto.
   * Utiliza template literals para una interpolación de cadenas sencilla.
   * @returns {string} - Una cadena formateada con la información del producto.
   */
  mostrarInfo = () => { // Función de flecha para mantener el 'this' contextual
    return `
      ID: ${this.id}
      Nombre: ${this.nombre}
      Precio: $${this.precio.toFixed(2)}
      Categoría: ${this.categoria}
      Descripción: ${this.descripcion}
    `;
  }
}

// Función asincrónica para obtener productos de una API externa (Fake Store API)
const fetchProducts = async () => {
  const productListDiv = document.getElementById('product-list');
  const errorMessageDiv = document.getElementById('error-message');
  const errorTextSpan = document.getElementById('error-text');

  // Ocultar mensaje de error al iniciar la carga
  errorMessageDiv.classList.add('hidden');
  productListDiv.innerHTML = '<p class="col-span-full text-center text-gray-600 text-lg">Cargando productos...</p>';

  try {
    const response = await fetch('https://fakestoreapi.com/products');

    // Manejo de errores HTTP: Si la respuesta no es exitosa (ej. 404, 500)
    if (!response.ok) {
      throw new Error(`Error de red o servidor: ${response.status} - ${response.statusText}`);
    }

    const data = await response.json();

    // Mapear los datos de la API a instancias de la clase Producto
    // Aquí se aplica la desestructuración para extraer las propiedades relevantes del objeto 'item'
    allProducts = data.map(item => new Producto(
      item.id,
      item.title, // 'title' de la API se mapea a 'nombre'
      item.price,
      item.category,
      item.description,
      item.image // 'image' de la API se mapea a 'imagen'
    ));

    // Renderizar los productos en el DOM una vez que se han obtenido
    renderProducts(allProducts);

    // Opcional: Mostrar información del primer producto en consola usando desestructuración
    if (allProducts.length > 0) {
      const [firstProduct] = allProducts; // Desestructuración de array
      const { nombre, precio, categoria } = firstProduct; // Desestructuración de objeto
      console.log(`Primer producto cargado: ${nombre} | Precio: $${precio.toFixed(2)} | Categoría: ${categoria}`);
      console.log('Información completa del primer producto:', firstProduct.mostrarInfo());
    }

  } catch (error) {
    // Manejo de errores: Captura cualquier error durante la petición o procesamiento
    console.error('Error al obtener los productos:', error);
    productListDiv.innerHTML = ''; // Limpiar "Cargando productos..."
    errorTextSpan.textContent = `Hubo un problema al cargar los productos: ${error.message}. Por favor, inténtalo de nuevo más tarde.`;
    errorMessageDiv.classList.remove('hidden'); // Mostrar el mensaje de error
  }
};

// Función para renderizar los productos en el DOM
const renderProducts = (productsToRender) => {
  const productListDiv = document.getElementById('product-list');
  productListDiv.innerHTML = ''; // Limpiar la lista antes de añadir nuevos productos

  if (productsToRender.length === 0) {
    productListDiv.innerHTML = '<p class="col-span-full text-center text-gray-600 text-lg">No se encontraron productos.</p>';
    return;
  }

  productsToRender.forEach(product => {
    // Desestructuración para obtener propiedades del objeto producto más fácilmente
    const { id, nombre, precio, descripcion, imagen } = product;

    const productCard = document.createElement('div');
    productCard.classList.add('product-card', 'p-4', 'rounded-lg', 'shadow-md', 'flex', 'flex-col');
    productCard.innerHTML = `
      <img src="${imagen}" alt="${nombre}" class="w-full h-48 object-contain mb-4 rounded-t-lg bg-gray-50 p-2">
      <div class="product-info flex-grow">
        <h3 class="text-xl font-semibold mb-2">${nombre}</h3>
        <p class="text-gray-700 text-sm mb-4 flex-grow">${descripcion.substring(0, 100)}...</p>
        <span class="product-price text-2xl font-bold text-green-600 mt-auto">$${precio.toFixed(2)}</span>
      </div>
      <button class="add-to-cart-btn bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 transition-colors duration-300 mt-4 self-center w-11/12" data-product-id="${id}">
        Agregar al Carrito
      </button>
    `;
    productListDiv.appendChild(productCard);
  });
};

// Función para agregar un producto al carrito
const addToCart = (productId) => {
  const productToAdd = allProducts.find(product => product.id === parseInt(productId));
  if (productToAdd) {
    const existingCartItem = cart.find(item => item.id === productToAdd.id);
    if (existingCartItem) {
      existingCartItem.quantity++;
    } else {
      cart.push({ ...productToAdd, quantity: 1 }); // Usar spread operator para copiar el objeto
    }
    updateCartDisplay();
    saveCart(); // se agrego esta linea
    console.log(`"${productToAdd.nombre}" agregado al carrito.`);
  }
};

// Función para reducir la cantidad del producto y eliminar
const removeFromCart = (productId) => {
  const itemIndex = cart.findIndex(item => item.id === parseInt(productId));

  if (itemIndex > -1) {
    if (cart[itemIndex].quantity > 1) {
      cart[itemIndex].quantity--; // Reducir la cantidad
      console.log(`Cantidad de "${cart[itemIndex].nombre}" reducida a ${cart[itemIndex].quantity}.`);
    } else {
      cart.splice(itemIndex, 1); // Eliminar el ítem si la cantidad es 1
      console.log(`Producto con ID ${productId} eliminado del carrito.`);
    }
    updateCartDisplay();
    saveCart(); 
  }
};

// Función para actualizar la visualización del carrito (modal y contador)
const updateCartDisplay = () => {
  const cartCountSpan = document.getElementById('cart-count');
  const cartItemsList = document.getElementById('cart-items');
  const cartTotalSpan = document.getElementById('cart-total');

  let totalItems = 0;
  let totalPrice = 0;

  cartItemsList.innerHTML = ''; // Limpiar la lista del carrito

  if (cart.length === 0) {
    cartItemsList.innerHTML = '<li class="text-gray-600 text-center py-4">El carrito está vacío.</li>';
  } else {
    cart.forEach(item => {
      totalItems += item.quantity;
      totalPrice += item.precio * item.quantity;

      const listItem = document.createElement('li');
      listItem.classList.add('flex', 'justify-between', 'items-center', 'py-2');
      listItem.innerHTML = `
        <span class="cart-item-name">${item.nombre} (x${item.quantity})</span>
        <span class="cart-item-price">$${(item.precio * item.quantity).toFixed(2)}</span>
        <button class="remove-item-btn" data-product-id="${item.id}">&times;</button>
      `;
      cartItemsList.appendChild(listItem);
    });
  }

  cartCountSpan.textContent = totalItems;
  cartTotalSpan.textContent = totalPrice.toFixed(2);
};

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
  loadCart(); // se agrego esta linea
  updateCartDisplay(); // se agrego esta linea
  fetchProducts(); // Cargar productos al cargar la página

  // Delegación de eventos para los botones "Agregar al Carrito"
  document.getElementById('product-list').addEventListener('click', (event) => {
    if (event.target.classList.contains('add-to-cart-btn')) {
      const productId = event.target.dataset.productId;
      addToCart(productId);
    }
  });

  // Delegación de eventos para los botones de eliminar en el carrito
  document.getElementById('cart-items').addEventListener('click', (event) => {
    if (event.target.classList.contains('remove-item-btn')) {
      const productId = event.target.dataset.productId;
      removeFromCart(productId);
    }
  });

  // Mostrar/Ocultar el modal del carrito
  const cartButton = document.getElementById('cart-button');
  const cartModal = document.getElementById('cart-modal');
  const closeCartModalButton = document.getElementById('close-cart-modal');

  cartButton.addEventListener('click', () => {
    cartModal.classList.remove('hidden');
  });

  closeCartModalButton.addEventListener('click', () => {
    cartModal.classList.add('hidden');
  });

  // Cerrar modal al hacer clic fuera de él
  cartModal.addEventListener('click', (event) => {
    if (event.target === cartModal) {
      cartModal.classList.add('hidden');
    }
  });
});


// Función para guardar el carrito en el almacenamiento local
const saveCart = () => {
  localStorage.setItem('shoppingCart', JSON.stringify(cart));
};

// Función para cargar el carrito desde el almacenamiento local
const loadCart = () => {
  const storedCart = localStorage.getItem('shoppingCart');
  if (storedCart) {
    // Al cargar, aseguramos que los items del carrito sean de la clase Producto si fuera necesario,
    // pero para este caso solo necesitamos los datos ya que la lógica está en las funciones de manejo del carrito.
    cart = JSON.parse(storedCart);
  }
};