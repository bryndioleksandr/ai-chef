import {env} from "../config/env";

const api = 'https://api.unsplash.com';

export interface UnsplashPhoto {
    id: string;
    urls: {
        regular: string;
        small: string;
    };
    alt_description: string | null;
    user: {
        name: string;
        links: {
            html: string;
        };
    };
    links: {
        html: string;
    };
}

interface UnsplashSearchResponse {
    results: UnsplashPhoto[];
}

export const searchRecipeImage = async (searchQuery: string, signal?:AbortSignal)=> {
        if(!searchQuery) return;
        const params = new URLSearchParams({query: searchQuery, per_page: '1', orientation: 'landscape'});
        const res = await fetch(`${api}/search/photos?${params}`, {
            method: 'GET',
            headers: {
                Authorization: `Client-ID ${env.UNSPLASH_ACCESS_KEY}`,
                'Accept-Version': 'v1',
            },
            signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(5000)]) : AbortSignal.timeout(5000),
        });

        if(!res.ok) throw new Error(`Unsplash API error: ${res.status}`);

        const data = await res.json() as UnsplashSearchResponse;
        const photo = data.results[0];
        if (!photo) return null;
        return {
            id: photo.id,
            alt_description: photo.alt_description,
            user: photo.user,
            urls: photo.urls,
            links: photo.links
        }
}