import axios from 'axios';
// import fetchAdapter from '@vespaiach/axios-fetch-adapter';

function httpBase(URL: string, contentType = "application/json") {
    return axios.create({
        baseURL: URL,
        withCredentials: true,
        headers: {
            "content-type": contentType
        },
        // timeout: 7000
        // adapter: fetchAdapter
    });
}

export const APIBaseURI = `${process.env.NEXT_PUBLIC_API_URL}/v1`;
export const APIBase2URI = `${process.env.NEXT_PUBLIC_API_URL}/v2`;
export const marketplaceAPIBaseURI = `${process.env.BACKEND_API_URL}/v1`;

export const backendAPI = httpBase(APIBaseURI);
export const backendAPIV2 = httpBase(APIBase2URI);
export const marketplaceAPI = httpBase(marketplaceAPIBaseURI);