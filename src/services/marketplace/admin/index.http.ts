import { marketplaceAPI } from "@/services/http.config";


async function getProducts(limit: number, skip: number) {
    const res = await marketplaceAPI.get(`/products?limit=${limit}&skip=${skip}`);
    return res.data;
}

async function getProduct(productId: string) {
    const res = await marketplaceAPI.get(`/products/${productId}`);
}

async function getAccountProduct(accountId: string, productId: string) {
    const res = await marketplaceAPI.get(`/products/${accountId}/${productId}`);
    return res.data;
}


export {
    getProducts,
    getProduct,
    getAccountProduct   
}