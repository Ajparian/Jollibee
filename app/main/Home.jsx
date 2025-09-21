import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import { Provider } from "react-native-paper";
import { db } from "../../firebase/config";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [cart, setCart] = useState([]);
  const [modalProductVisible, setModalProductVisible] = useState(false);
  const [modalCartVisible, setModalCartVisible] = useState(false);

  const [isEdit, setIsEdit] = useState(false);
  const [editProductId, setEditProductId] = useState(null);
  const [productName, setProductName] = useState("");
  const [productDesc, setProductDesc] = useState("");
  const [productPrice, setProductPrice] = useState("");  // renamed
  const [productImage, setProductImage] = useState("");

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const colRef = collection(db, "products");
    const q = query(colRef, orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() });
      });
      setProducts(items);
      setLoadingProducts(false);
    });
    return () => unsubscribe();
  }, []);

  const resetProductForm = () => {
    setProductName("");
    setProductDesc("");
    setProductPrice("");  // updated here
    setProductImage("");
    setIsEdit(false);
    setEditProductId(null);
  };

  const openAddProductModal = () => {
    resetProductForm();
    setModalProductVisible(true);
  };

  const openEditProductModal = (product) => {
    setIsEdit(true);
    setEditProductId(product.id);
    setProductName(product.name);
    setProductDesc(product.description);
    setProductPrice(String(product.price));  // updated here
    setProductImage(product.imageUrl);
    setModalProductVisible(true);
  };

  const handleSaveProduct = async () => {
    if (!productName.trim()) {
      Alert.alert("Validation error", "Please enter product name");
      return;
    }
    if (!productPrice || isNaN(productPrice) || Number(productPrice) <= 0) {
      Alert.alert("Validation error", "Please enter a valid price");
      return;
    }
    if (!productImage.trim()) {
      Alert.alert("Validation error", "Please enter product image URL");
      return;
    }

    try {
      if (isEdit) {
        const productRef = doc(db, "products", editProductId);
        await updateDoc(productRef, {
          name: productName.trim(),
          description: productDesc.trim(),
          price: Number(productPrice),  // updated here
          imageUrl: productImage.trim(),
        });
      } else {
        await addDoc(collection(db, "products"), {
          name: productName.trim(),
          description: productDesc.trim(),
          price: Number(productPrice),  // updated here
          imageUrl: productImage.trim(),
          createdAt: serverTimestamp(),
        });
      }
      resetProductForm();
      setModalProductVisible(false);
    } catch (error) {
      console.error("Error saving product:", error);
      Alert.alert("Error", "Could not save product");
    }
  };

  const handleDeleteProduct = (productId) => {
    Alert.alert("Confirm Delete", "Are you sure you want to delete this product?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDoc(doc(db, "products", productId));
            setCart((c) => c.filter((item) => item.id !== productId));
          } catch (error) {
            console.error("Error deleting product:", error);
            Alert.alert("Error", "Could not delete product");
          }
        },
      },
    ]);
  };

  const addToCart = (product) => {
    const existingIndex = cart.findIndex((item) => item.id === product.id);
    if (existingIndex !== -1) {
      const newCart = [...cart];
      newCart[existingIndex].cartQuantity += 1;
      setCart(newCart);
    } else {
      setCart([...cart, { ...product, cartQuantity: 1 }]);
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter((item) => item.id !== productId));
  };

  const incrementCartItem = (productId) => {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === productId ? { ...item, cartQuantity: item.cartQuantity + 1 } : item
      )
    );
  };

  const decrementCartItem = (productId) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.id === productId
            ? { ...item, cartQuantity: item.cartQuantity - 1 }
            : item
        )
        .filter((item) => item.cartQuantity > 0)
    );
  };

  const handleSubmitOrder = async () => {
    if (cart.length === 0) {
      Alert.alert("Cart is empty", "Please add products to your cart before submitting.");
      return;
    }
    setSubmitting(true);
    try {
      const orderItems = cart.map(({ id, name, cartQuantity }) => ({
        productId: id,
        name,
        quantity: cartQuantity,
      }));

      await addDoc(collection(db, "orders"), {
        items: orderItems,
        createdAt: serverTimestamp(),
      });

      Alert.alert("Order submitted", "Thank you for your order!");
      setCart([]);
      setModalCartVisible(false);
    } catch (error) {
      console.error("Error submitting order:", error);
      Alert.alert("Error", "Could not submit order");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Provider>
      <LinearGradient colors={["#b41203ff", "#b41203ff", "#b41203ff"]} style={{ flex: 1 }}>
        <View style={{ flex: 1, padding: 16 }}>
          <Text style={styles.header}>Product Menu</Text>

          {loadingProducts ? (
            <ActivityIndicator size="large" color="#007AFF" />
          ) : products.length === 0 ? (
            <Text style={styles.emptyText}>No products added yet.</Text>
          ) : (
            <ScrollView style={{ flex: 1, marginBottom: 10 }}>
              {products.map((product) => (
                <View key={product.id} style={styles.productCard}>
                  <Text style={styles.productName}>{product.name}</Text>
                  <Text style={styles.productDesc}>{product.description}</Text>
                  <Text style={styles.productQty}>Price: ${product.price}</Text> {/* updated */}

                  {product.imageUrl ? (
                    <View style={{ height: 100, marginVertical: 8 }}>
                      <Image
                        source={{ uri: product.imageUrl }}
                        style={{ width: "100%", height: "100%", borderRadius: 8 }}
                        resizeMode="cover"
                      />
                    </View>
                  ) : null}

                  <View style={styles.productButtonsRow}>
                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: "#540000ff" }]}
                      onPress={() => addToCart(product)}
                    >
                      <Text style={styles.actionButtonText}>Add to Cart</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: "#650303ff" }]}
                      onPress={() => openEditProductModal(product)}
                    >
                      <Ionicons name="create-outline" size={20} color="white" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: "#2b0106ff" }]}
                      onPress={() => handleDeleteProduct(product.id)}
                    >
                      <Ionicons name="trash-outline" size={20} color="white" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          )}

          {/* FABs */}
          <TouchableOpacity style={[styles.fab, { bottom: 90, right: 24 }]} onPress={openAddProductModal}>
            <Ionicons name="add" size={28} color="white" />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.fab, { bottom: 24, right: 24 }]} onPress={() => setModalCartVisible(true)}>
            <Ionicons name="cart-outline" size={28} color="white" />
            {cart.length > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cart.length}</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Product Modal */}
          <Modal visible={modalProductVisible} animationType="slide" transparent>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>{isEdit ? "Edit Product" : "Add New Product"}</Text>
                <TextInput style={styles.input} placeholder="Product Name" value={productName} onChangeText={setProductName} />
                <TextInput style={[styles.input, { height: 80 }]} placeholder="Description" value={productDesc} onChangeText={setProductDesc} multiline />
                <TextInput style={styles.input} placeholder="Price" value={productPrice} onChangeText={setProductPrice} keyboardType="numeric" />
                <TextInput style={styles.input} placeholder="Image URL" value={productImage} onChangeText={setProductImage} autoCapitalize="none" />

                <View style={styles.modalButtons}>
                  <TouchableOpacity onPress={() => { resetProductForm(); setModalProductVisible(false); }} style={[styles.button, { backgroundColor: "gray" }]}>
                    <Text style={styles.buttonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleSaveProduct} style={[styles.button, { backgroundColor: "#ff2200ff" }]}>
                    <Text style={styles.buttonText}>{isEdit ? "Save" : "Add"}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          {/* Cart Modal */}
          <Modal visible={modalCartVisible} animationType="slide" transparent>
            <View style={styles.modalOverlay}>
              <View style={[styles.modalContent, { maxHeight: "80%" }]}>
                <Text style={styles.modalTitle}>Your Cart</Text>

                {cart.length === 0 ? (
                  <Text style={styles.emptyText}>Your cart is empty.</Text>
                ) : (
                  <ScrollView>
                    {cart.map((item) => (
                      <View key={item.id} style={styles.cartItem}>
                        <Text style={styles.cartItemName}>{item.name}</Text>
                        <View style={styles.quantityControls}>
                          <TouchableOpacity onPress={() => decrementCartItem(item.id)} style={styles.quantityButton}>
                            <Ionicons name="remove" size={16} color="white" />
                          </TouchableOpacity>
                          <Text style={styles.cartItemQty}>{item.cartQuantity}</Text>
                          <TouchableOpacity onPress={() => incrementCartItem(item.id)} style={styles.quantityButton}>
                            <Ionicons name="add" size={16} color="white" />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => removeFromCart(item.id)} style={styles.removeButton}>
                            <Ionicons name="trash-outline" size={20} color="white" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))}
                  </ScrollView>
                )}

                <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 20 }}>
                  <TouchableOpacity style={[styles.button, { backgroundColor: "gray", flex: 1, marginRight: 10 }]} onPress={() => setModalCartVisible(false)}>
                    <Text style={styles.buttonText}>Close</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.button, { backgroundColor: "#eb0808ff", flex: 1 }]} onPress={handleSubmitOrder} disabled={submitting}>
                    <Text style={styles.buttonText}>{submitting ? "Submitting..." : "Submit Order"}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </View>
      </LinearGradient>
    </Provider>
  );
}

const styles = StyleSheet.create({
  header: { fontSize: 24, fontWeight: "bold", marginBottom: 12, color: "white", fontFamily: "Cursive" },
  emptyText: { color: "white", fontStyle: "italic", marginBottom: 12, textAlign: "center" },
  productCard: { backgroundColor: "rgba(98, 20, 5, 0.15)", padding: 12,  borderRadius: 10, marginBottom: 12 },
  productName: { color: "white", fontSize: 18, fontWeight: "bold" },
  productDesc: { color: "#ccccccff", marginVertical: 6 },
  productQty: { color: "white", fontWeight: "600" },
  productButtonsRow: { flexDirection: "row", marginTop: 10, justifyContent: "flex-start" },
  actionButton: { marginRight: 10, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, justifyContent: "center", alignItems: "center" },
  actionButtonText: { color: "white", fontWeight: "bold" },
  fab: { position: "absolute", backgroundColor: "#ff1e05ff", width: 60, height: 60, borderRadius: 30, justifyContent: "center", alignItems: "center", elevation: 5 },
  cartBadge: { position: "absolute", top: 4, right: 4, backgroundColor: "#fefefeff", borderRadius: 50, width: 25, height: 25, justifyContent: "center", alignItems: "center" },
  cartBadgeText: { color: "red", fontWeight: "bold", fontSize: 12 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", padding: 20 },
  modalContent: { backgroundColor: "white", padding: 20, borderRadius: 12, width: "100%", maxWidth: 450 },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 14, textAlign: "center" },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 12, borderRadius: 8, marginBottom: 12, fontSize: 16 },
  modalButtons: { flexDirection: "row", justifyContent: "space-between" },
  button: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "bold" },
  cartItem: { backgroundColor: "rgba(0,0,0,0.3)", padding: 10, borderRadius: 10, marginBottom: 8 },
  cartItemName: { color: "black", fontSize: 16, marginBottom: 8 },
  quantityControls: { flexDirection: "row", alignItems: "center", gap: 10 },
  quantityButton: { backgroundColor: "#650303", padding: 6, borderRadius: 4 },
  cartItemQty: { color: "white", fontWeight: "bold", fontSize: 16, minWidth: 20, textAlign: "center" },
  removeButton: { backgroundColor: "#ff3b30", padding: 6, borderRadius: 6 },
});
