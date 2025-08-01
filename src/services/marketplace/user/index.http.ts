import { marketplaceAPI } from "@/services/http.config";

async function getProducts(limit: number, skip: number) {
    const res = await marketplaceAPI.get(`/products?limit=${limit}&skip=${skip}`);
    return res.data;
}

async function getProduct(productId: string) {
    const res = await marketplaceAPI.get(`/products/${productId}`);
    return res.data;
}

async function getAccountProduct(accountId: string, productId: string) {
    const res = await marketplaceAPI.get(`/products/${accountId}/${productId}`);
    return res.data;
}

async function searchProducts(accountId: string, query: string) {
    const res = await marketplaceAPI.get(`/products/search?q=${query}&id${accountId}`);
    return res.data;
}

async function deleteProduct(accountId: string, productId: string) {
    const res = await marketplaceAPI.get(`/products/delete/${accountId}/${productId}`);
    return res.data;
}


interface UpdateProductData {
    productId: string
    accountId: string

}

async function updateProduct(update: any) {
    const res = await marketplaceAPI.get(`/products/update/${update.productId}`, update);
    return res.data;
}


export {
    getProducts,
    getProduct,
    getAccountProduct,
    searchProducts,
    deleteProduct, 
    updateProduct  
}